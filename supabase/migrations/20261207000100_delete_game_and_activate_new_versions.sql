-- ---------------------------------------------------------------------------------------------
-- 1) A new version that passes the review becomes the one people play.
--
-- Until now only the first version of a game became active by itself; the next ones waited for the owner to press «Usar esta
-- versión», and an upload looked like it had not worked. Now the newest ready version takes over (an older one that finishes
-- later does not), and «Usar esta versión» stays to go back to an earlier one. A game that moderation hid or removed only gets
-- its first version, as before: its owner cannot change it.
--
-- 2) The owner can delete a game: delete_game(game) removes it with everything that hangs from it (versions, questions,
-- comments, likes, saves, plays, its updates, notifications) in one transaction, and returns the files the web then removes
-- from storage. A game that moderation hid or removed cannot be deleted (it is the evidence of a decision, and it can be
-- appealed), nor one whose zip the worker is reviewing right now. Reports keep their snapshot.
--
-- The daily upload limit counts the versions created in the last 24 hours. Deleting a game takes its versions with it, so the
-- uploads of the last day are written down in private.deleted_uploads and the limit keeps counting them: uploading, deleting
-- and uploading again does not get around it.
-- ---------------------------------------------------------------------------------------------

create or replace function worker.complete_version(
  p_version_id uuid,
  p_file_count integer,
  p_unpacked_bytes bigint,
  p_size_bytes bigint,
  p_needs_isolation boolean,
  p_scan_flags jsonb
) returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_game_id uuid;
  v_status text;
  v_number integer;
begin
  select v.game_id, v.status, v.number into v_game_id, v_status, v_number from public.game_versions v where v.id = p_version_id for update;
  if not found then
    raise exception 'version_not_found';
  end if;
  if v_status <> 'processing' then
    raise exception 'invalid_state';
  end if;

  update public.game_versions v
  set status = 'ready',
      file_count = p_file_count,
      unpacked_bytes = p_unpacked_bytes,
      size_bytes = p_size_bytes,
      needs_isolation = coalesce(p_needs_isolation, false),
      scan_flags = coalesce(p_scan_flags, '[]'::jsonb),
      error_code = null,
      error_params = '{}'::jsonb,
      processed_at = now(),
      locked_at = null,
      locked_by = null
  where v.id = p_version_id;

  update public.games g
  set active_version_id = p_version_id
  where g.id = v_game_id
    and (
      g.active_version_id is null
      or (
        g.status in ('draft', 'published')
        and (select a.number from public.game_versions a where a.id = g.active_version_id) < v_number
      )
    );
end;
$$;

create table private.deleted_uploads (
  owner_id uuid not null,
  created_at timestamptz not null
);

create index deleted_uploads_owner_created on private.deleted_uploads (owner_id, created_at);
revoke all on private.deleted_uploads from public, anon, authenticated;

create or replace function public.create_game_version(
  p_game_id uuid,
  p_declared_size_bytes bigint,
  p_label text default null,
  p_changelog text default ''
)
returns table (version_id uuid, version_number integer, quarantine_key text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  c_max_zip_bytes constant bigint := 209715200;
  c_daily_uploads constant integer := 5;
  v_uid uuid := (select auth.uid());
  v_id uuid := gen_random_uuid();
  v_number integer;
  v_key text;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;
  if not private.can_write() then
    raise exception 'account_restricted' using errcode = '42501';
  end if;

  perform pg_advisory_xact_lock(hashtextextended('create_game_version:' || v_uid::text, 0));
  perform 1 from public.games g where g.id = p_game_id and g.owner_id = v_uid and g.status in ('draft', 'published') for update;
  if not found then
    raise exception 'game_not_found';
  end if;

  if p_declared_size_bytes is null or p_declared_size_bytes <= 0 or p_declared_size_bytes > c_max_zip_bytes then
    raise exception 'invalid_size';
  end if;

  if (
    select count(*)
    from public.game_versions v
    join public.games g on g.id = v.game_id
    where g.owner_id = v_uid and v.created_at > now() - interval '24 hours'
  ) + (
    select count(*)
    from private.deleted_uploads d
    where d.owner_id = v_uid and d.created_at > now() - interval '24 hours'
  ) >= c_daily_uploads then
    raise exception 'daily_limit_reached';
  end if;

  select coalesce(max(v.number), 0) + 1 into v_number from public.game_versions v where v.game_id = p_game_id;
  v_key := p_game_id::text || '/' || v_id::text || '.zip';

  insert into public.game_versions (id, game_id, number, label, changelog, status, quarantine_key, declared_size_bytes)
  values (
    v_id,
    p_game_id,
    v_number,
    coalesce(nullif(btrim(p_label), ''), 'v' || v_number::text),
    coalesce(p_changelog, ''),
    'uploading',
    v_key,
    p_declared_size_bytes
  );

  return query select v_id, v_number, v_key;
end;
$$;


create function public.delete_game(p_game_id uuid) returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_game public.games;
  v_files jsonb;
begin
  if v_uid is null then
    raise exception 'not_authenticated' using errcode = '42501';
  end if;

  select g.* into v_game from public.games g where g.id = p_game_id and g.owner_id = v_uid for update;
  if not found then
    raise exception 'game_not_found';
  end if;
  if v_game.status not in ('draft', 'published') then
    raise exception 'game_moderated';
  end if;
  if exists (select 1 from public.game_versions v where v.game_id = p_game_id and v.status = 'processing') then
    raise exception 'game_busy';
  end if;

  v_files := jsonb_build_object(
    'objects', (
      select coalesce(jsonb_agg(o.path), '[]'::jsonb)
      from unnest(array[v_game.cover_path, v_game.gif_path]) as o(path)
      where o.path is not null
    ),
    'folders', (
      select coalesce(jsonb_agg(jsonb_build_object('bucket', f.bucket, 'prefix', f.prefix)), '[]'::jsonb)
      from (
        select 'quarantine' as bucket, v_game.id::text || '/' as prefix
        union all
        select 'games', v_game.public_id || '/'
        union all
        select 'media', 'posts/' || p.id::text || '/' from public.posts p where p.game_id = v_game.id
      ) f
    )
  );

  delete from private.deleted_uploads d where d.created_at <= now() - interval '24 hours';
  insert into private.deleted_uploads (owner_id, created_at)
  select v_uid, v.created_at from public.game_versions v where v.game_id = p_game_id and v.created_at > now() - interval '24 hours';

  delete from public.games g where g.id = p_game_id;
  return v_files;
end;
$$;

revoke all on function public.delete_game(uuid) from public;
grant execute on function public.delete_game(uuid) to authenticated;
