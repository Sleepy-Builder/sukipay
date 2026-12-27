create table public.debts (
  id bigint generated always as identity primary key,
  name text not null,
  phone text,
  category text not null,
  comment text,
  amount numeric not null check (amount > 0),
  paid numeric not null default 0 check (paid >= 0 and paid <= amount),
  due_date date,
  created_at timestamptz not null default now()
);
alter table public.debts enable row level security;
grant select, insert, update, delete on public.debts to service_role;
