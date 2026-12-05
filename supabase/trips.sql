create table public.trips (
    id uuid primary key default gen_random_uuid(),
    owner_id uuid not null default auth.uid() references auth.users(id) on delete cascade,
    place_name text not null check (char_length(trim(place_name)) between 3 and 80),
    country text not null check (char_length(trim(country)) between 2 and 60),
    description text not null check (char_length(trim(description)) between 10 and 1000),
    visit_date date not null,
    would_visit_again boolean not null default false,
    photo_url text,
    created_at timestamptz not null default now()
);

create index trips_owner_date_idx on public.trips(owner_id, visit_date desc);

alter table public.trips enable row level security;
revoke all on public.trips from anon, authenticated;
grant select on public.trips to authenticated;

create policy "Read own trips" on public.trips
    for select to authenticated using ((select auth.uid()) = owner_id);
