-- Secure CRM extensions for the private inquiry workspace.
-- Apply after 20261219000000_create_inquiries.sql.

-- Extend the previous status constraint before normalizing existing rows.
alter table public.inquiries
  drop constraint if exists inquiries_status_check;

update public.inquiries
set status = 'in_progress'
where status = 'reviewed';

alter table public.inquiries
  add constraint inquiries_status_check
  check (status in ('new', 'in_progress', 'responded', 'archived'));

alter table public.inquiries
  add column if not exists priority text not null default 'normal'
    check (priority in ('normal', 'high', 'urgent')),
  add column if not exists internal_note text,
  add column if not exists updated_at timestamptz not null default now();

create index if not exists inquiries_status_priority_created_idx
  on public.inquiries (status, priority, created_at desc);

create index if not exists inquiries_kind_created_idx
  on public.inquiries (kind, created_at desc);

-- Private audit trail. It deliberately excludes inquiry payloads and IP hashes.
create table if not exists public.inquiry_admin_events (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries(id) on delete cascade,
  actor_email text not null,
  action text not null check (action in ('updated')),
  changes jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists inquiry_admin_events_inquiry_created_idx
  on public.inquiry_admin_events (inquiry_id, created_at desc);

alter table public.inquiry_admin_events enable row level security;
revoke all on table public.inquiry_admin_events
  from public, anon, authenticated, service_role;

-- Separate login throttle buckets so public contact traffic cannot lock out
-- the private admin sign-in flow.
create table if not exists public.admin_login_rate_limit_buckets (
  ip_hash text not null,
  window_started_at timestamptz not null,
  request_count integer not null default 0 check (request_count >= 0),
  expires_at timestamptz not null,
  primary key (ip_hash, window_started_at)
);

create index if not exists admin_login_rate_limit_expires_idx
  on public.admin_login_rate_limit_buckets (expires_at);

alter table public.admin_login_rate_limit_buckets enable row level security;
revoke all on table public.admin_login_rate_limit_buckets
  from public, anon, authenticated, service_role;

create or replace function public.consume_admin_login_rate_limit(
  p_ip_hash text,
  p_max_requests integer default 6,
  p_window_seconds integer default 900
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
     or p_max_requests > 100
     or p_window_seconds is null
     or p_window_seconds < 1
     or p_window_seconds > 86400 then
    return false;
  end if;

  v_window_started_at := to_timestamp(
    floor(extract(epoch from v_now) / p_window_seconds) * p_window_seconds
  );

  delete from public.admin_login_rate_limit_buckets
  where ctid in (
    select ctid
    from public.admin_login_rate_limit_buckets
    where expires_at < v_now
    order by expires_at
    limit 100
  );

  insert into public.admin_login_rate_limit_buckets (
    ip_hash, window_started_at, request_count, expires_at
  )
  values (
    p_ip_hash,
    v_window_started_at,
    1,
    v_window_started_at + make_interval(secs => p_window_seconds + 86400)
  )
  on conflict (ip_hash, window_started_at)
  do update set
    request_count = public.admin_login_rate_limit_buckets.request_count + 1,
    expires_at = excluded.expires_at
  returning request_count into v_request_count;

  return v_request_count <= p_max_requests;
end;
$function$;

revoke all on function public.consume_admin_login_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.consume_admin_login_rate_limit(text, integer, integer)
  to service_role;

-- This RPC is only reachable from the server using the service-role secret.
-- Application routes additionally require a verified Supabase Auth user whose
-- email is included in ADMIN_EMAILS.
create or replace function public.admin_list_inquiries(
  p_status text default null,
  p_kind text default null,
  p_search text default null,
  p_limit integer default 25,
  p_offset integer default 0
)
returns table (
  id uuid,
  reference_code text,
  kind text,
  locale text,
  payload jsonb,
  status text,
  priority text,
  internal_note text,
  email_dispatched boolean,
  created_at timestamptz,
  updated_at timestamptz,
  total_count bigint
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select
    i.id,
    i.reference_code,
    i.kind,
    i.locale,
    i.payload,
    i.status,
    i.priority,
    i.internal_note,
    i.email_dispatched,
    i.created_at,
    i.updated_at,
    count(*) over() as total_count
  from public.inquiries as i
  where
    (p_status is null or p_status = 'all' or i.status = p_status)
    and (p_kind is null or p_kind = 'all' or i.kind = p_kind)
    and (
      nullif(btrim(p_search), '') is null
      or i.reference_code ilike '%' || btrim(p_search) || '%'
      or coalesce(i.payload ->> 'email', '') ilike '%' || btrim(p_search) || '%'
      or coalesce(i.payload ->> 'fullName', '') ilike '%' || btrim(p_search) || '%'
      or coalesce(i.payload ->> 'institutionName', '') ilike '%' || btrim(p_search) || '%'
      or coalesce(i.payload ->> 'contactPerson', '') ilike '%' || btrim(p_search) || '%'
    )
  order by i.created_at desc
  limit greatest(1, least(coalesce(p_limit, 25), 1000))
  offset greatest(0, coalesce(p_offset, 0));
$function$;

revoke all on function public.admin_list_inquiries(text, text, text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.admin_list_inquiries(text, text, text, integer, integer)
  to service_role;

create or replace function public.admin_get_inquiry_summary()
returns jsonb
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select jsonb_build_object(
    'total', count(*),
    'new', count(*) filter (where status = 'new'),
    'in_progress', count(*) filter (where status = 'in_progress'),
    'responded', count(*) filter (where status = 'responded'),
    'archived', count(*) filter (where status = 'archived'),
    'urgent', count(*) filter (where priority = 'urgent'),
    'contact', count(*) filter (where kind = 'contact'),
    'institution', count(*) filter (where kind = 'institution')
  )
  from public.inquiries;
$function$;

revoke all on function public.admin_get_inquiry_summary()
  from public, anon, authenticated;
grant execute on function public.admin_get_inquiry_summary()
  to service_role;

create or replace function public.admin_update_inquiry(
  p_id uuid,
  p_status text,
  p_priority text,
  p_internal_note text,
  p_actor_email text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_before public.inquiries%rowtype;
  v_after public.inquiries%rowtype;
begin
  if p_status is null or p_status not in ('new', 'in_progress', 'responded', 'archived') then
    raise exception 'invalid_status' using errcode = '22023';
  end if;

  if p_priority is null or p_priority not in ('normal', 'high', 'urgent') then
    raise exception 'invalid_priority' using errcode = '22023';
  end if;

  if p_internal_note is not null and length(p_internal_note) > 2000 then
    raise exception 'note_too_long' using errcode = '22023';
  end if;

  if p_actor_email is null or length(btrim(p_actor_email)) = 0 then
    raise exception 'actor_required' using errcode = '22023';
  end if;

  select * into v_before
  from public.inquiries
  where public.inquiries.id = p_id
  for update;

  if not found then
    raise exception 'inquiry_not_found' using errcode = 'P0002';
  end if;

  update public.inquiries
  set
    status = p_status,
    priority = p_priority,
    internal_note = nullif(btrim(p_internal_note), ''),
    updated_at = now()
  where public.inquiries.id = p_id
  returning * into v_after;

  insert into public.inquiry_admin_events (
    inquiry_id, actor_email, action, changes
  )
  values (
    p_id,
    lower(btrim(p_actor_email)),
    'updated',
    jsonb_build_object(
      'status', jsonb_build_object('from', v_before.status, 'to', v_after.status),
      'priority', jsonb_build_object('from', v_before.priority, 'to', v_after.priority),
      'internal_note_changed', v_before.internal_note is distinct from v_after.internal_note
    )
  );

  return jsonb_build_object(
    'id', v_after.id,
    'reference_code', v_after.reference_code,
    'status', v_after.status,
    'priority', v_after.priority,
    'internal_note', v_after.internal_note,
    'updated_at', v_after.updated_at
  );
end;
$function$;

revoke all on function public.admin_update_inquiry(uuid, text, text, text, text)
  from public, anon, authenticated;
grant execute on function public.admin_update_inquiry(uuid, text, text, text, text)
  to service_role;


create or replace function public.admin_list_inquiry_events(
  p_inquiry_id uuid,
  p_limit integer default 25
)
returns table (
  id uuid,
  actor_email text,
  action text,
  changes jsonb,
  created_at timestamptz
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select
    e.id,
    e.actor_email,
    e.action,
    e.changes,
    e.created_at
  from public.inquiry_admin_events as e
  where e.inquiry_id = p_inquiry_id
  order by e.created_at desc
  limit greatest(1, least(coalesce(p_limit, 25), 100));
$function$;

revoke all on function public.admin_list_inquiry_events(uuid, integer)
  from public, anon, authenticated;
grant execute on function public.admin_list_inquiry_events(uuid, integer)
  to service_role;
