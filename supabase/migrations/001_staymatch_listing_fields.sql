-- Non-destructive migration to add StayMatch fields to public.listings

alter table public.listings
  add column if not exists "propertyType" text,
  add column if not exists city text,
  add column if not exists amenities text[] not null default '{}',
  add column if not exists rating numeric(2,1);

do $$
begin
  if not exists (
    select 1
    from pg_constraint
    where conname = 'listings_rating_range_check'
      and conrelid = 'public.listings'::regclass
  ) then
    alter table public.listings
      add constraint listings_rating_range_check
      check (rating is null or (rating >= 0 and rating <= 5));
  end if;
end $$;

create index if not exists idx_listings_property_type on public.listings("propertyType");
create index if not exists idx_listings_city on public.listings(city);
create index if not exists idx_listings_price on public.listings(price);
create index if not exists idx_listings_amenities on public.listings using gin (amenities);
