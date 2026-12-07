-- The Power Shift: admin sign-in for /admin.
-- Paste all of this into Supabase > SQL Editor and click Run. It is safe to run again.
-- It stores no password: only a one-way bcrypt hash, which can't be turned back into the password.

create extension if not exists pgcrypto with schema extensions;

create table if not exists public.admin_users (
  username text primary key check (char_length(username) between 1 and 60),
  password_hash text not null,
  created_at timestamptz not null default now()
);

-- Only the site's server may touch this table, with the secret key.
alter table public.admin_users enable row level security;
revoke all on public.admin_users from anon, authenticated;

-- True when the username and password match. The password is checked against its hash.
create or replace function public.admin_login(p_username text, p_password text)
returns boolean
language sql
stable
security definer
set search_path = public, extensions
as $$
  select exists (
    select 1
    from admin_users
    where username = p_username
      and password_hash = crypt(p_password, password_hash)
  );
$$;

revoke all on function public.admin_login(text, text) from public, anon, authenticated;
grant execute on function public.admin_login(text, text) to service_role;

-- To add someone, or change a password, run (with your own values):
--
--   insert into public.admin_users (username, password_hash)
--   values ('Admin_1', extensions.crypt('your-password', extensions.gen_salt('bf')))
--   on conflict (username) do update set password_hash = excluded.password_hash;
--
-- To remove someone:
--
--   delete from public.admin_users where username = 'Admin_1';
