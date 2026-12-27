-- Run once in Supabase > SQL Editor, after supabase-v3.sql. Safe to run again.
alter table public.payments add column if not exists comment text;

-- One payment for a customer: covers the oldest utang first
create or replace function public.pay_customer_oldest(p_name text, p_amount numeric, p_comment text)
returns void language plpgsql as $$
declare
  d record;
  remaining numeric := p_amount;
  part numeric;
begin
  if p_amount is null or p_amount <= 0 then raise exception 'Payment must be greater than 0'; end if;
  for d in select id, amount - paid as due from public.debts
           where lower(trim(name)) = lower(trim(p_name)) and paid < amount
           order by id for update
  loop
    exit when remaining <= 0;
    part := least(remaining, d.due);
    insert into public.payments (debt_id, amount, comment) values (d.id, part, p_comment);
    remaining := remaining - part;
  end loop;
  if remaining > 0 then raise exception 'Payment is more than the balance'; end if;
end $$;

revoke execute on function public.pay_customer_oldest(text, numeric, text) from public;
grant execute on function public.pay_customer_oldest(text, numeric, text) to service_role;
notify pgrst, 'reload schema';
