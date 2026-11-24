insert into public.repair_rates (model, service, budget, premium)
select replace(model, '16', '17'), service, budget, premium
from public.repair_rates
where model in ('16e', '16', '16 Pro', '16 Pro Max')
on conflict (model, service) do nothing;
