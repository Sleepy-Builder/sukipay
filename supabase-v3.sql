create table public.payments (
  id bigint generated always as identity primary key,
  debt_id bigint not null references public.debts(id) on delete cascade,
  amount numeric not null check (amount > 0),
  created_at timestamptz not null default now()
);
alter table public.payments enable row level security;
grant select, insert on public.payments to service_role;

-- each payment updates the utang; the old check blocks overpaying
create function public.apply_payment() returns trigger language plpgsql as $$
begin
  update public.debts set paid = paid + new.amount where id = new.debt_id;
  return new;
end $$;
create trigger apply_payment after insert on public.payments
for each row execute function public.apply_payment();
