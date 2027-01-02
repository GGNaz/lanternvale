-- Lanternvale online accounts. Paste all of this into the SQL editor of your Supabase project and press Run.
-- It is safe to run again: it never deletes players or characters.

-- one saved character of each kind for every player
create table if not exists public.heroes (
  player   uuid not null default auth.uid() references auth.users (id) on delete cascade,
  kind     text not null check (kind in ('sword', 'archer', 'wizard', 'gunner', 'berserker')),
  data     jsonb not null check (jsonb_typeof(data) = 'object' and octet_length(data::text) <= 20000),
  rev      uuid not null,                       -- changes with every save, so two devices notice each other
  saved_at timestamptz not null default now(),
  primary key (player, kind)
);
-- databases made before the gunner and the berserker existed learn to accept them
alter table public.heroes drop constraint if exists heroes_kind_check;
alter table public.heroes add constraint heroes_kind_check check (kind in ('sword', 'archer', 'wizard', 'gunner', 'berserker'));

-- every player can read and change only their own characters; visitors who are not logged in see nothing
alter table public.heroes enable row level security;
revoke all on public.heroes from anon, authenticated;
grant select, delete on public.heroes to authenticated;
grant insert (kind, data, rev), update (data, rev) on public.heroes to authenticated;
drop policy if exists "read own"   on public.heroes;
drop policy if exists "add own"    on public.heroes;
drop policy if exists "change own" on public.heroes;
drop policy if exists "delete own" on public.heroes;
create policy "read own"   on public.heroes for select to authenticated using ((select auth.uid()) = player);
create policy "add own"    on public.heroes for insert to authenticated with check ((select auth.uid()) = player);
create policy "change own" on public.heroes for update to authenticated using ((select auth.uid()) = player) with check ((select auth.uid()) = player);
create policy "delete own" on public.heroes for delete to authenticated using ((select auth.uid()) = player);

create or replace function public.heroes_stamp() returns trigger language plpgsql set search_path = '' as $$
begin new.saved_at := now(); return new; end $$;
drop trigger if exists heroes_stamp on public.heroes;
create trigger heroes_stamp before insert or update on public.heroes for each row execute function public.heroes_stamp();

-- Accounts with a username are kept under an address nobody can own. Password accounts under any other address are refused:
-- otherwise a stranger could register someone's Gmail address first and share the account once its owner logs in with Google.
create or replace function public.accounts_guard() returns trigger language plpgsql set search_path = '' as $$
begin
  if tg_op = 'UPDATE' then
    if new.email is distinct from old.email or coalesce(new.email_change, '') not in ('', coalesce(old.email_change, '')) then raise exception 'The address of an account cannot change'; end if;
  elsif coalesce(new.raw_app_meta_data ->> 'provider', 'email') = 'email' and coalesce(new.email, '') !~ '^[a-z0-9_]{3,20}@players\.lanternvale\.invalid$' then
    raise exception 'Password accounts need a username';
  end if;
  return new;
end $$;
do $$ begin
  if not exists (select 1 from pg_trigger where tgname = 'accounts_guard' and tgrelid = 'auth.users'::regclass) then
    create trigger accounts_guard before insert or update on auth.users for each row execute function public.accounts_guard();
  end if;
end $$;

-- "Delete my account" removes the login and, with it, all characters of the player who asks
create or replace function public.delete_my_account() returns void language plpgsql security definer set search_path = '' as $$
begin
  delete from auth.users where id = (select auth.uid());
  if not found then raise exception 'The account was not deleted'; end if;
end $$;
revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;
