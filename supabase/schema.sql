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
  "roomCount" integer not null,
  "bathroomCount" integer not null,
  "guestCount" integer not null,
  "locationValue" text not null,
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
create index if not exists idx_reservations_user_id on public.reservations("userId");
create index if not exists idx_reservations_listing_id on public.reservations("listingId");
create index if not exists idx_reviews_listing_id on public.reviews("listingId");
create index if not exists idx_reviews_user_id on public.reviews("userId");
