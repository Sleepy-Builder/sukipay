-- Many users: each account sees only its own utang.
-- Run in Supabase > SQL Editor. It includes supabase-v5.sql. Safe to run again.

-- 1. Every utang belongs to the user who added it
alter table public.debts add column if not exists owner_id uuid default auth.uid() references auth.users(id) on delete cascade;
create index if not exists debts_owner_id on public.debts (owner_id);
alter table public.payments add column if not exists comment text;

-- 2. Only logged-in users can touch the tables
revoke all on public.debts, public.payments from anon, authenticated;
grant select, insert, update, delete on public.debts to authenticated;
grant select, insert on public.payments to authenticated;

-- 3. RLS: the database itself hides other people's rows
alter table public.debts enable row level security;
alter table public.payments enable row level security;
drop policy if exists "own debts" on public.debts;
create policy "own debts" on public.debts for all to authenticated
  using (owner_id = (select auth.uid())) with check (owner_id = (select auth.uid()));
drop policy if exists "own payments" on public.payments;
create policy "own payments" on public.payments for all to authenticated
  using (exists (select 1 from public.debts d where d.id = debt_id and d.owner_id = (select auth.uid())))
  with check (exists (select 1 from public.debts d where d.id = debt_id and d.owner_id = (select auth.uid())));

-- 4. One payment for a customer: covers the oldest utang first (only your own rows, because of RLS)
create or replace function public.pay_customer_oldest(p_name text, p_amount numeric, p_comment text)
returns void language plpgsql set search_path = '' as $$
declare
  d record;
  remaining numeric := p_amount;
  part numeric;
begin
  if p_amount is null or p_amount <= 0 then raise exception 'Payment must be greater than 0'; end if;
  for d in select id, amount - paid as due from public.debts
           where lower(trim(name)) = lower(trim(p_name)) and paid < amount
             and owner_id = (select auth.uid())
           order by id for update
  loop
    exit when remaining <= 0;
    part := least(remaining, d.due);
    insert into public.payments (debt_id, amount, comment) values (d.id, part, p_comment);
    remaining := remaining - part;
  end loop;
  if remaining > 0 then raise exception 'Payment is more than the balance'; end if;
end $$;
revoke execute on function public.pay_customer_oldest(text, numeric, text) from public, anon;
grant execute on function public.pay_customer_oldest(text, numeric, text) to authenticated;
notify pgrst, 'reload schema';
