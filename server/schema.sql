create extension if not exists pgcrypto;

create table if not exists notes (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(trim(name)) > 0),
  content text not null check (length(trim(content)) > 0),
  link text not null check (length(trim(link)) > 0),
  img text not null check (length(trim(img)) > 0),
  created_at timestamptz not null default now()
);

create index if not exists notes_created_at_idx on notes (created_at desc);