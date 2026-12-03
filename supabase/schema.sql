create table if not exists public.contact_submissions (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 120),
  email text check (
    email is null or (
      char_length(email) <= 254
      and email ~* '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$'
    )
  ),
  phone text not null check (char_length(btrim(phone)) between 5 and 40),
  qualification text check (qualification is null or char_length(qualification) <= 120),
  destination text check (destination is null or char_length(destination) <= 120),
  message text check (message is null or char_length(message) <= 5000),
  created_at timestamptz not null default now()
);

alter table public.contact_submissions enable row level security;

revoke all on table public.contact_submissions from anon, authenticated;
grant insert on table public.contact_submissions to anon;

drop policy if exists "Allow anonymous contact submissions" on public.contact_submissions;
create policy "Allow anonymous contact submissions"
  on public.contact_submissions
  for insert
  to anon
  with check (true);
