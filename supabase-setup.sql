-- מריצים פעם אחת ב-Supabase: SQL Editor -> New query -> Run
create table if not exists kv (
  key text primary key,
  value jsonb not null,
  by text,
  updated_at timestamptz default now()
);
alter table kv enable row level security;
create policy "logged-in users only" on kv for all to authenticated using (true) with check (true);
alter publication supabase_realtime add table kv;

insert into storage.buckets (id, name, public) values ('photos','photos',false) on conflict do nothing;
create policy "logged-in users photos" on storage.objects for all to authenticated
  using (bucket_id = 'photos') with check (bucket_id = 'photos');
