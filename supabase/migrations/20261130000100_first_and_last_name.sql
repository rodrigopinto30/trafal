-- ---------------------------------------------------------------------------------------------
-- Name and surname. A profile has a first name and a last name, and the public name (display_name) is both together: only the
-- database writes it, so everything that already shows display_name (cards, comments, search, notifications) shows the full name.
--
-- Existing accounts keep what they wrote as their first name and have no last name yet: each one gets a notification (type
-- «profile», action «complete_name») asking to complete it, which leads to Settings → Profile. New accounts give both in the
-- onboarding. Nothing is deleted.
-- ---------------------------------------------------------------------------------------------

alter table public.profiles
  add column first_name text,
  add column last_name text;

update public.profiles set first_name = display_name;

-- The person writes first_name and last_name; display_name is composed from them. An insert that only gives display_name (the
-- database tests' helper) keeps working: that becomes the first name.
create or replace function private.profiles_before_write() returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  new.first_name := btrim(coalesce(new.first_name, new.display_name));
  new.last_name := nullif(btrim(new.last_name), '');
  new.display_name := concat_ws(' ', new.first_name, new.last_name);
  new.bio := btrim(new.bio);
  new.city := nullif(btrim(new.city), '');
  new.favorite_genres := coalesce(
    (select array_agg(distinct g order by g) from unnest(new.favorite_genres) as g where g is not null), '{}'
  );
  if exists (select 1 from unnest(new.favorite_genres) as g where g not in (select id from public.genres)) then
    raise exception 'invalid_genre' using errcode = '22023';
  end if;
  return new;
end;
$$;

alter table public.profiles
  alter column first_name set not null,
  drop constraint profiles_display_name_len,
  add constraint profiles_display_name_len check (char_length(display_name) between 1 and 101),
  add constraint profiles_first_name_len check (char_length(first_name) between 1 and 50),
  add constraint profiles_last_name_len check (last_name is null or char_length(last_name) between 1 and 50),
  add constraint profiles_first_name_plain check (not private.has_hidden_chars_or_breaks(first_name)),
  add constraint profiles_last_name_plain check (last_name is null or not private.has_hidden_chars_or_breaks(last_name));

revoke update (display_name) on public.profiles from authenticated;
grant update (first_name, last_name) on public.profiles to authenticated;

-- The search index includes the creator's name: it is rebuilt when either part changes (display_name changes with them).
drop trigger profiles_reindex_games on public.profiles;
create trigger profiles_reindex_games
  after update of username, display_name, first_name, last_name on public.profiles
  for each row
  when (old.username is distinct from new.username or old.display_name is distinct from new.display_name)
  execute function private.profiles_reindex_games();

-- Onboarding asks for both.
drop function public.complete_onboarding(text, text, text, boolean, boolean, text);

create function public.complete_onboarding(
  p_username text,
  p_first_name text,
  p_last_name text,
  p_terms_version text,
  p_accept_terms boolean,
  p_age_confirmed boolean,
  p_locale text default 'es'
) returns public.profiles
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_username text := lower(btrim(coalesce(p_username, '')));
  v_first text := btrim(coalesce(p_first_name, ''));
  v_last text := btrim(coalesce(p_last_name, ''));
  v_profile public.profiles;
begin
  if v_uid is null then
    raise exception 'not_authenticated';
  end if;
  if exists (select 1 from public.profiles where id = v_uid) then
    raise exception 'already_onboarded';
  end if;
  if not coalesce(p_age_confirmed, false) then
    raise exception 'age_confirmation_required';
  end if;
  if not coalesce(p_accept_terms, false) then
    raise exception 'terms_required';
  end if;
  if not private.is_valid_username(v_username) then
    raise exception 'invalid_username';
  end if;
  if private.is_reserved_username(v_username) then
    raise exception 'reserved_username';
  end if;
  if char_length(v_first) not between 1 and 50 or private.has_hidden_chars_or_breaks(v_first) then
    raise exception 'invalid_first_name';
  end if;
  if char_length(v_last) not between 1 and 50 or private.has_hidden_chars_or_breaks(v_last) then
    raise exception 'invalid_last_name';
  end if;
  if coalesce(char_length(p_terms_version), 0) not between 1 and 32 then
    raise exception 'invalid_terms_version';
  end if;

  begin
    insert into public.profiles (id, username, first_name, last_name)
    values (v_uid, v_username, v_first, v_last)
    returning * into v_profile;
  exception when unique_violation then
    raise exception 'username_taken';
  end;

  insert into public.profile_private (id, locale, terms_version, terms_accepted_at, age_confirmed_at)
  values (v_uid, case when p_locale in ('es', 'en') then p_locale else 'es' end, p_terms_version, now(), now());

  return v_profile;
end;
$$;

revoke all on function public.complete_onboarding(text, text, text, text, boolean, boolean, text) from public;
grant execute on function public.complete_onboarding(text, text, text, text, boolean, boolean, text) to authenticated;

-- The notice for the accounts that still have no last name.
alter table public.notifications drop constraint notifications_type_check;
alter table public.notifications add constraint notifications_type_check check (type in (
  'comment', 'reply', 'like', 'follow', 'helpful', 'version_ready', 'version_error', 'moderation', 'profile'
));

insert into public.notifications (user_id, type, data)
select p.id, 'profile', jsonb_build_object('action', 'complete_name')
from public.profiles p
where p.last_name is null;
