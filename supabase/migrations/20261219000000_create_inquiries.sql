-- Production inquiry storage and shared, atomic rate limiting.
-- Keep both tables inaccessible to browser roles. The application uses the
-- Supabase Secret API key exclusively from the server-side Route Handler.

create table if not exists public.inquiries (
  id uuid primary key default gen_random_uuid(),
  reference_code text not null unique,
  kind text not null check (kind in ('contact', 'institution')),
  locale text not null check (locale in ('ar', 'en')),
  payload jsonb not null,
  ip_hash text not null,
  privacy_notice_version text not null,
  privacy_consent_at timestamptz not null default now(),
  status text not null default 'new'
    check (status in ('new', 'reviewed', 'archived')),
  email_dispatched boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists inquiries_created_at_idx
  on public.inquiries (created_at desc);

create index if not exists inquiries_status_created_at_idx
  on public.inquiries (status, created_at desc);

alter table public.inquiries enable row level security;

grant usage on schema public to service_role;

revoke all on table public.inquiries
  from public, anon, authenticated, service_role;
grant insert on table public.inquiries to service_role;
grant select (reference_code) on table public.inquiries to service_role;
grant update (email_dispatched) on table public.inquiries to service_role;

create table if not exists public.inquiry_rate_limit_buckets (
  ip_hash text not null,
  window_started_at timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0),
  expires_at timestamptz not null,
  primary key (ip_hash, window_started_at)
);

create index if not exists inquiry_rate_limit_expires_at_idx
  on public.inquiry_rate_limit_buckets (expires_at);

alter table public.inquiry_rate_limit_buckets enable row level security;

-- No API role can read or mutate rate-limit rows directly. Only the
-- SECURITY DEFINER function below can update them.
revoke all on table public.inquiry_rate_limit_buckets
  from public, anon, authenticated, service_role;

create or replace function public.consume_inquiry_rate_limit(
  p_ip_hash text,
  p_max_requests integer default 6,
  p_window_seconds integer default 600
)
returns boolean
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_now timestamptz := clock_timestamp();
  v_window_started_at timestamptz;
  v_request_count integer;
begin
  if p_ip_hash is null
     or length(p_ip_hash) <> 64
     or p_max_requests is null
     or p_max_requests < 1
     or p_max_requests > 1000
     or p_window_seconds is null
     or p_window_seconds < 1
     or p_window_seconds > 86400 then
    return false;
  end if;

  v_window_started_at := to_timestamp(
    floor(extract(epoch from v_now) / p_window_seconds) * p_window_seconds
  );

  -- Expired buckets are removed on incoming traffic; the expiry index keeps
  -- this cleanup bounded as the table grows.
  delete from public.inquiry_rate_limit_buckets
  where ctid in (
    select ctid
    from public.inquiry_rate_limit_buckets
    where expires_at < v_now
    order by expires_at
    limit 100
  );

  insert into public.inquiry_rate_limit_buckets (
    ip_hash,
    window_started_at,
    request_count,
    expires_at
  )
  values (
    p_ip_hash,
    v_window_started_at,
    1,
    v_window_started_at + make_interval(secs => p_window_seconds + 86400)
  )
  on conflict (ip_hash, window_started_at)
  do update set
    request_count = public.inquiry_rate_limit_buckets.request_count + 1,
    expires_at = excluded.expires_at
  returning request_count into v_request_count;

  return v_request_count <= p_max_requests;
end;
$function$;

revoke all on function public.consume_inquiry_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_inquiry_rate_limit(text, integer, integer)
  to service_role;
