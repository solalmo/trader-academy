-- Trader Academy : sauvegarde de la progression (synchro entre appareils)
create table if not exists public.progress (
  k text primary key check (k ~ '^[A-Z0-9]{12}$'),
  data jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.progress enable row level security;
revoke all on table public.progress from anon, authenticated;

create or replace function public.get_progress(p_k text)
returns jsonb language sql security definer set search_path = public as $$
  select data from public.progress where k = p_k;
$$;

create or replace function public.save_progress(p_k text, p_data jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_k !~ '^[A-Z0-9]{12}$' then raise exception 'code invalide'; end if;
  if pg_column_size(p_data) > 200000 then raise exception 'trop gros'; end if;
  insert into public.progress (k, data, updated_at) values (p_k, p_data, now())
  on conflict (k) do update set data = excluded.data, updated_at = now();
end;
$$;

revoke all on function public.get_progress(text) from public;
revoke all on function public.save_progress(text, jsonb) from public;
grant execute on function public.get_progress(text) to anon;
grant execute on function public.save_progress(text, jsonb) to anon;
