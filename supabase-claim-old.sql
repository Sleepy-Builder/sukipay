-- Optional. Gives the utang you added before accounts existed to your own account.
-- Sign up in the app first, then put your email below and run this once.
update public.debts set owner_id = (select id from auth.users where email = 'you@example.com')
where owner_id is null;
