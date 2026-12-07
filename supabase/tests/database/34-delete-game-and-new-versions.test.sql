-- A version that passes the review becomes the active one (only if it is newer than the active one), and the owner can delete a
-- game with everything that hangs from it, except a game that moderation hid or removed or whose zip is being reviewed.
begin;
select no_plan();
select tests.wipe_app_data();

select tests.create_profile('a0000000-0000-0000-0000-000000000001', 'ana');
select tests.create_profile('b0000000-0000-0000-0000-000000000002', 'bruno');

create function pg_temp.game_id(p_title text) returns uuid language sql as $$ select id from public.games where title = p_title $$;
create function pg_temp.version_id(p_title text, p_number integer) returns uuid language sql as $$
  select id from public.game_versions where game_id = pg_temp.game_id(p_title) and number = p_number
$$;
create function pg_temp.active_number(p_title text) returns integer language sql as $$
  select v.number from public.games g join public.game_versions v on v.id = g.active_version_id where g.title = p_title
$$;
create function pg_temp.finish(p_title text, p_number integer) returns void language sql as $$
  update public.game_versions set status = 'processing' where id = pg_temp.version_id(p_title, p_number);
  select worker.complete_version(pg_temp.version_id(p_title, p_number), 1, 10, 10, false, '[]'::jsonb);
$$;

select tests.authenticate_as('a0000000-0000-0000-0000-000000000001');
insert into public.games (owner_id, title) values ('a0000000-0000-0000-0000-000000000001', 'Updated');
insert into public.games (owner_id, title) values ('a0000000-0000-0000-0000-000000000001', 'Doomed');
select public.create_game_version(pg_temp.game_id('Updated'), 100) from generate_series(1, 4);
select public.create_game_version(pg_temp.game_id('Doomed'), 100);
-- Bruno's games (five uploads a day per person).
select tests.authenticate_as('b0000000-0000-0000-0000-000000000002');
insert into public.games (owner_id, title) values ('b0000000-0000-0000-0000-000000000002', 'Hidden');
insert into public.games (owner_id, title) values ('b0000000-0000-0000-0000-000000000002', 'Busy');
select public.create_game_version(pg_temp.game_id('Hidden'), 100) from generate_series(1, 2);
select public.create_game_version(pg_temp.game_id('Busy'), 100);
select tests.clear_authentication();

-- ------------------------------------------------------------------ the new version takes over
select pg_temp.finish('Updated', 1);
select is(pg_temp.active_number('Updated'), 1, 'the first version becomes active');
select pg_temp.finish('Updated', 2);
select is(pg_temp.active_number('Updated'), 2, 'a newer version that passes the review becomes active too');
select pg_temp.finish('Updated', 4);
select is(pg_temp.active_number('Updated'), 4, 'and so does the next one');
select pg_temp.finish('Updated', 3);
select is(pg_temp.active_number('Updated'), 4, 'an older one that finishes later does not take over');

select tests.authenticate_as('a0000000-0000-0000-0000-000000000001');
select lives_ok($$ select public.set_active_version(pg_temp.version_id('Updated', 2)) $$, 'the owner can still go back to an older version');
select is(pg_temp.active_number('Updated'), 2, 'which is the active one now');
select tests.clear_authentication();

select pg_temp.finish('Hidden', 1);
update public.games set status = 'hidden' where title = 'Hidden';
select pg_temp.finish('Hidden', 2);
select is(pg_temp.active_number('Hidden'), 1, 'a game that moderation hid keeps its version');

-- ------------------------------------------------------------------ what a game takes with it
select pg_temp.finish('Doomed', 1);
update public.games set status = 'published', cover_path = 'covers/a0000000-0000-0000-0000-000000000001/' || repeat('a', 32) || '.png' where title = 'Doomed';
insert into public.posts (id, author_id, kind, body, game_id) values ('55555555-5555-5555-5555-555555555501', 'a0000000-0000-0000-0000-000000000001', 'avance', 'News about Doomed', pg_temp.game_id('Doomed'));
insert into public.posts (id, author_id, kind, body) values ('55555555-5555-5555-5555-555555555502', 'a0000000-0000-0000-0000-000000000001', 'avance', 'Something else');
insert into public.comments (author_id, game_id, body) values ('b0000000-0000-0000-0000-000000000002', pg_temp.game_id('Doomed'), 'Nice game');
insert into public.game_likes (user_id, game_id) values ('b0000000-0000-0000-0000-000000000002', pg_temp.game_id('Doomed'));
insert into public.game_saves (user_id, game_id) values ('b0000000-0000-0000-0000-000000000002', pg_temp.game_id('Doomed'));

create temp table doomed as select id, public_id from public.games where title = 'Doomed';
grant select on doomed to authenticated;

-- ------------------------------------------------------------------ who may delete it
select tests.authenticate_as('b0000000-0000-0000-0000-000000000002');
select throws_ok($$ select public.delete_game((select id from doomed)) $$, 'P0001', 'game_not_found', 'someone else cannot delete it');
select tests.authenticate_as_anon();
select throws_ok($$ select public.delete_game((select id from doomed)) $$, '42501', null, 'a visitor cannot either');

select tests.authenticate_as('b0000000-0000-0000-0000-000000000002');
select throws_ok($$ select public.delete_game(pg_temp.game_id('Hidden')) $$, 'P0001', 'game_moderated', 'a game that moderation hid cannot be deleted');
select tests.clear_authentication();
update public.game_versions set status = 'processing' where id = pg_temp.version_id('Busy', 1);
select tests.authenticate_as('b0000000-0000-0000-0000-000000000002');
select throws_ok($$ select public.delete_game(pg_temp.game_id('Busy')) $$, 'P0001', 'game_busy', 'nor one whose zip is being reviewed');
select tests.authenticate_as('a0000000-0000-0000-0000-000000000001');
delete from public.games where title = 'Doomed';
select is((select count(*) from public.games where title = 'Doomed'), 1::bigint, 'a game with versions is still not deleted directly');

-- ------------------------------------------------------------------ deleting it
select is(
  public.delete_game((select id from doomed)),
  jsonb_build_object(
    'objects', jsonb_build_array('covers/a0000000-0000-0000-0000-000000000001/' || repeat('a', 32) || '.png'),
    'folders', jsonb_build_array(
      jsonb_build_object('bucket', 'quarantine', 'prefix', (select id from doomed)::text || '/'),
      jsonb_build_object('bucket', 'games', 'prefix', (select public_id from doomed) || '/'),
      jsonb_build_object('bucket', 'media', 'prefix', 'posts/55555555-5555-5555-5555-555555555501/')
    )
  ),
  'the owner deletes it, and learns which files to remove'
);
select tests.clear_authentication();
select is((select count(*) from public.games where id = (select id from doomed)), 0::bigint, 'the game is gone');
select is((select count(*) from public.game_versions where game_id = (select id from doomed)), 0::bigint, 'with its versions');
select is((select count(*) from public.comments where game_id = (select id from doomed)), 0::bigint, 'its comments');
select is((select count(*) from public.game_likes where game_id = (select id from doomed)), 0::bigint, 'its likes');
select is((select count(*) from public.game_saves where game_id = (select id from doomed)), 0::bigint, 'and saves');
select is((select count(*) from public.posts where id = '55555555-5555-5555-5555-555555555501'), 0::bigint, 'and its updates');
select is((select count(*) from public.posts where id = '55555555-5555-5555-5555-555555555502'), 1::bigint, 'other updates of the owner stay');
select is(pg_temp.active_number('Updated'), 2, 'and the other games are untouched');

-- ------------------------------------------------------------------ deleting does not give uploads back
select is((select count(*) from private.deleted_uploads where owner_id = 'a0000000-0000-0000-0000-000000000001'), 1::bigint, 'the deleted game''s upload of today is written down');
select tests.authenticate_as('a0000000-0000-0000-0000-000000000001');
select throws_ok($$ select count(*) from private.deleted_uploads $$, '42501', null, 'and nobody reads that list from the API');
insert into public.games (owner_id, title) values ('a0000000-0000-0000-0000-000000000001', 'After');
select throws_ok($$ select public.create_game_version(pg_temp.game_id('After'), 100) $$, 'P0001', 'daily_limit_reached', 'so ana, who uploaded five today, still cannot upload a sixth');
select tests.clear_authentication();
update private.deleted_uploads set created_at = now() - interval '25 hours';
select tests.authenticate_as('a0000000-0000-0000-0000-000000000001');
select lives_ok($$ select public.create_game_version(pg_temp.game_id('After'), 100) $$, 'once a day has passed, that upload no longer counts');

select * from finish();
rollback;
