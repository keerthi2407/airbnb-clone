-- Run this SQL in your Supabase project's SQL Editor (Dashboard -> SQL Editor -> New query)

create extension if not exists "pgcrypto";

create table if not exists public.users (
  id uuid primary key default gen_random_uuid(),
  name text,
  email text unique,
  "emailVerified" timestamptz,
  image text,
  "hashedPassword" text,
  "createdAt" timestamptz not null default now(),
  "updatedAt" timestamptz not null default now(),
  "favoriteIds" text[] not null default '{}'
);

create table if not exists public.accounts (
  id uuid primary key default gen_random_uuid(),
  "userId" uuid not null references public.users(id) on delete cascade,
  type text not null,
  provider text not null,
  "providerAccountId" text not null,
  refresh_token text,
  access_token text,
  expires_at integer,
  token_type text,
  scope text,
  id_token text,
  session_state text,
  unique (provider, "providerAccountId")
);

create table if not exists public.listings (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null,
  "imageSrc" text not null,
  "createdAt" timestamptz not null default now(),
  category text not null,
  "propertyType" text,
  "roomCount" integer not null,
  "bathroomCount" integer not null,
  "guestCount" integer not null,
  "locationValue" text not null,
  city text,
  amenities text[] not null default '{}',
  rating numeric(2,1) constraint listings_rating_range_check check (rating is null or (rating >= 0 and rating <= 5)),
  "userId" uuid not null references public.users(id) on delete cascade,
  price integer not null
);

create table if not exists public.reservations (
  id uuid primary key default gen_random_uuid(),
  "userId" uuid not null references public.users(id) on delete cascade,
  "listingId" uuid not null references public.listings(id) on delete cascade,
  "startDate" timestamptz not null,
  "endDate" timestamptz not null,
  "totalPrice" integer not null,
  "createdAt" timestamptz not null default now()
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  "userId" uuid not null references public.users(id) on delete cascade,
  "listingId" uuid not null references public.listings(id) on delete cascade,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text not null,
  "createdAt" timestamptz not null default now()
);

create index if not exists idx_accounts_user_id on public.accounts("userId");
create index if not exists idx_listings_user_id on public.listings("userId");
create index if not exists idx_listings_category on public.listings(category);
create index if not exists idx_listings_property_type on public.listings("propertyType");
create index if not exists idx_listings_city on public.listings(city);
create index if not exists idx_listings_price on public.listings(price);
create index if not exists idx_listings_amenities on public.listings using gin (amenities);
create index if not exists idx_reservations_user_id on public.reservations("userId");
create index if not exists idx_reservations_listing_id on public.reservations("listingId");
create index if not exists idx_reviews_listing_id on public.reviews("listingId");
create index if not exists idx_reviews_user_id on public.reviews("userId");

-- Incremental feature columns & tables
alter table public.users add column if not exists bio text;
alter table public.users add column if not exists phone text;

alter table public.listings add column if not exists images text[] not null default '{}';
alter table public.listings add column if not exists "listingType" text not null default 'Homes';

alter table public.reservations add column if not exists status text not null default 'Confirmed';
alter table public.reservations add column if not exists "paymentMethod" text;

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  "senderId" uuid not null references public.users(id) on delete cascade,
  "receiverId" uuid not null references public.users(id) on delete cascade,
  "listingId" text,
  content text not null,
  "createdAt" timestamptz not null default now()
);

create table if not exists public.wishlists (
  id uuid primary key default gen_random_uuid(),
  "userId" uuid not null references public.users(id) on delete cascade,
  name text not null,
  "listingIds" text[] not null default '{}',
  "createdAt" timestamptz not null default now()
);

create index if not exists idx_messages_sender_id on public.messages("senderId");
create index if not exists idx_messages_receiver_id on public.messages("receiverId");
create index if not exists idx_wishlists_user_id on public.wishlists("userId");
