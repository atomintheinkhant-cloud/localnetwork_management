create extension if not exists pgcrypto with schema extensions;
create table if not exists public.vouchers(
 id uuid primary key default gen_random_uuid(),code_hash text not null unique,code_last4 text not null,
 package_name text not null check(package_name in('30 Minutes','1 Hour','2 Hours','1 Day','31 Days','365 Days')),
 duration_seconds integer not null check(duration_seconds>0),device_limit integer not null default 1 check(device_limit between 1 and 5),
 status text not null default 'unused' check(status in('unused','active','expired','revoked')),
 created_by uuid references auth.users(id) on delete set null,created_at timestamptz not null default now(),activated_at timestamptz,expires_at timestamptz
);
create table if not exists public.voucher_devices(
 id uuid primary key default gen_random_uuid(),voucher_id uuid not null references public.vouchers(id) on delete cascade,
 device_fingerprint text not null,first_seen_at timestamptz not null default now(),last_seen_at timestamptz not null default now(),
 unique(voucher_id,device_fingerprint)
);
create index if not exists vouchers_status_created_idx on public.vouchers(status,created_at desc);
create index if not exists voucher_devices_voucher_idx on public.voucher_devices(voucher_id);
alter table public.vouchers enable row level security;
alter table public.voucher_devices enable row level security;
drop policy if exists "Admins can manage vouchers" on public.vouchers;
create policy "Admins can manage vouchers" on public.vouchers for all to authenticated
using((select auth.jwt()->'app_metadata'->>'role')='admin') with check((select auth.jwt()->'app_metadata'->>'role')='admin');
drop policy if exists "Admins can view voucher devices" on public.voucher_devices;
create policy "Admins can view voucher devices" on public.voucher_devices for select to authenticated
using((select auth.jwt()->'app_metadata'->>'role')='admin');
create or replace function public.activate_voucher(p_code text,p_device_fingerprint text)
returns jsonb language plpgsql security definer set search_path=public,extensions as $$
declare v public.vouchers%rowtype; h text; n integer;
begin
 if coalesce(auth.jwt()->>'role','')<>'service_role' then raise exception 'not_authorized'; end if;
 if p_code is null or length(trim(p_code))<8 or p_device_fingerprint is null or length(p_device_fingerprint)<16 then return jsonb_build_object('ok',false,'reason','invalid_input'); end if;
 h:=encode(extensions.digest(upper(regexp_replace(trim(p_code),'-','','g')),'sha256'),'hex');
 select * into v from public.vouchers where code_hash=h for update;
 if not found then return jsonb_build_object('ok',false,'reason','invalid_code'); end if;
 if v.status='revoked' then return jsonb_build_object('ok',false,'reason','revoked'); end if;
 if v.status='expired' or(v.expires_at is not null and v.expires_at<=now()) then update public.vouchers set status='expired' where id=v.id;return jsonb_build_object('ok',false,'reason','expired');end if;
 if v.status='unused' then update public.vouchers set status='active',activated_at=now(),expires_at=now()+make_interval(secs=>duration_seconds) where id=v.id returning * into v;end if;
 select count(*) into n from public.voucher_devices where voucher_id=v.id;
 if not exists(select 1 from public.voucher_devices where voucher_id=v.id and device_fingerprint=p_device_fingerprint) then
  if n>=v.device_limit then return jsonb_build_object('ok',false,'reason','device_limit');end if;
  insert into public.voucher_devices(voucher_id,device_fingerprint) values(v.id,p_device_fingerprint);
 else update public.voucher_devices set last_seen_at=now() where voucher_id=v.id and device_fingerprint=p_device_fingerprint;end if;
 return jsonb_build_object('ok',true,'status',v.status,'activated_at',v.activated_at,'expires_at',v.expires_at,'package_name',v.package_name);
end;$$;
revoke all on function public.activate_voucher(text,text) from public,anon,authenticated;
grant execute on function public.activate_voucher(text,text) to service_role;
grant select,insert,update,delete on public.vouchers to authenticated;
grant select on public.voucher_devices to authenticated;