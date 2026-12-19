-- Private, auditable follow-up scheduling for the inquiry CRM.
-- Apply after 20261219020000_create_admin_messaging.sql.

create table if not exists public.inquiry_admin_follow_ups (
  id uuid primary key default gen_random_uuid(),
  inquiry_id uuid not null references public.inquiries(id) on delete cascade,
  scheduled_for timestamptz not null,
  note text not null default '',
  status text not null default 'scheduled'
    check (status in ('scheduled', 'completed', 'superseded', 'cancelled')),
  created_by text not null,
  completed_by text,
  created_at timestamptz not null default now(),
  completed_at timestamptz,
  constraint inquiry_admin_follow_ups_note_length
    check (char_length(note) <= 1000),
  constraint inquiry_admin_follow_ups_created_by_nonempty
    check (length(btrim(created_by)) > 0),
  constraint inquiry_admin_follow_ups_completion_consistent
    check (
      (status = 'completed' and completed_at is not null and completed_by is not null)
      or
      (status <> 'completed' and completed_at is null and completed_by is null)
    )
);

-- Keep one active reminder per inquiry. Rescheduling closes the previous
-- scheduled row as superseded, retaining the complete history.
create unique index if not exists inquiry_admin_follow_ups_one_scheduled_idx
  on public.inquiry_admin_follow_ups (inquiry_id)
  where status = 'scheduled';

create index if not exists inquiry_admin_follow_ups_due_idx
  on public.inquiry_admin_follow_ups (scheduled_for asc)
  where status = 'scheduled';

create index if not exists inquiry_admin_follow_ups_history_idx
  on public.inquiry_admin_follow_ups (inquiry_id, created_at desc);

alter table public.inquiry_admin_follow_ups enable row level security;
revoke all on table public.inquiry_admin_follow_ups
  from public, anon, authenticated, service_role;

create or replace function public.admin_schedule_inquiry_follow_up(
  p_inquiry_id uuid,
  p_scheduled_for timestamptz,
  p_note text,
  p_actor_email text
)
returns table (
  id uuid,
  inquiry_id uuid,
  scheduled_for timestamptz,
  note text,
  status text,
  created_by text,
  completed_by text,
  created_at timestamptz,
  completed_at timestamptz
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_follow_up_id uuid;
  v_actor text;
begin
  v_actor := lower(btrim(coalesce(p_actor_email, '')));

  if p_inquiry_id is null then
    raise exception 'inquiry_required' using errcode = '22023';
  end if;

  if p_scheduled_for is null
     or p_scheduled_for < clock_timestamp() - interval '1 minute'
     or p_scheduled_for > clock_timestamp() + interval '365 days' then
    raise exception 'invalid_follow_up_date' using errcode = '22023';
  end if;

  if p_note is not null and char_length(p_note) > 1000 then
    raise exception 'follow_up_note_too_long' using errcode = '22023';
  end if;

  if v_actor = '' or char_length(v_actor) > 320 then
    raise exception 'actor_required' using errcode = '22023';
  end if;

  perform 1
  from public.inquiries as i
  where i.id = p_inquiry_id
  for update;

  if not found then
    raise exception 'inquiry_not_found' using errcode = 'P0002';
  end if;

  update public.inquiry_admin_follow_ups
  set status = 'superseded'
  where inquiry_admin_follow_ups.inquiry_id = p_inquiry_id
    and inquiry_admin_follow_ups.status = 'scheduled';

  insert into public.inquiry_admin_follow_ups (
    inquiry_id, scheduled_for, note, status, created_by
  )
  values (
    p_inquiry_id,
    p_scheduled_for,
    coalesce(btrim(p_note), ''),
    'scheduled',
    v_actor
  )
  returning inquiry_admin_follow_ups.id into v_follow_up_id;

  return query
  select
    f.id, f.inquiry_id, f.scheduled_for, f.note, f.status,
    f.created_by, f.completed_by, f.created_at, f.completed_at
  from public.inquiry_admin_follow_ups as f
  where f.id = v_follow_up_id;
end;
$function$;

revoke all on function public.admin_schedule_inquiry_follow_up(uuid, timestamptz, text, text)
  from public, anon, authenticated;
grant execute on function public.admin_schedule_inquiry_follow_up(uuid, timestamptz, text, text)
  to service_role;

create or replace function public.admin_complete_inquiry_follow_up(
  p_follow_up_id uuid,
  p_actor_email text
)
returns table (
  id uuid,
  inquiry_id uuid,
  scheduled_for timestamptz,
  note text,
  status text,
  created_by text,
  completed_by text,
  created_at timestamptz,
  completed_at timestamptz
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_follow_up public.inquiry_admin_follow_ups%rowtype;
  v_actor text;
begin
  v_actor := lower(btrim(coalesce(p_actor_email, '')));

  if p_follow_up_id is null or v_actor = '' or char_length(v_actor) > 320 then
    raise exception 'invalid_follow_up_completion' using errcode = '22023';
  end if;

  select * into v_follow_up
  from public.inquiry_admin_follow_ups as f
  where f.id = p_follow_up_id
  for update;

  if not found then
    raise exception 'follow_up_not_found' using errcode = 'P0002';
  end if;

  -- Completing an already completed reminder is idempotent.
  if v_follow_up.status = 'completed' then
    return query
    select
      f.id, f.inquiry_id, f.scheduled_for, f.note, f.status,
      f.created_by, f.completed_by, f.created_at, f.completed_at
    from public.inquiry_admin_follow_ups as f
    where f.id = p_follow_up_id;
    return;
  end if;

  if v_follow_up.status <> 'scheduled' then
    raise exception 'follow_up_not_active' using errcode = '22023';
  end if;

  update public.inquiry_admin_follow_ups as f
  set
    status = 'completed',
    completed_by = v_actor,
    completed_at = clock_timestamp()
  where f.id = p_follow_up_id;

  return query
  select
    f.id, f.inquiry_id, f.scheduled_for, f.note, f.status,
    f.created_by, f.completed_by, f.created_at, f.completed_at
  from public.inquiry_admin_follow_ups as f
  where f.id = p_follow_up_id;
end;
$function$;

revoke all on function public.admin_complete_inquiry_follow_up(uuid, text)
  from public, anon, authenticated;
grant execute on function public.admin_complete_inquiry_follow_up(uuid, text)
  to service_role;

create or replace function public.admin_list_inquiry_follow_ups(
  p_inquiry_id uuid,
  p_limit integer default 20
)
returns table (
  id uuid,
  inquiry_id uuid,
  scheduled_for timestamptz,
  note text,
  status text,
  created_by text,
  completed_by text,
  created_at timestamptz,
  completed_at timestamptz
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select
    f.id, f.inquiry_id, f.scheduled_for, f.note, f.status,
    f.created_by, f.completed_by, f.created_at, f.completed_at
  from public.inquiry_admin_follow_ups as f
  where f.inquiry_id = p_inquiry_id
  order by f.created_at desc
  limit greatest(1, least(coalesce(p_limit, 20), 100));
$function$;

revoke all on function public.admin_list_inquiry_follow_ups(uuid, integer)
  from public, anon, authenticated;
grant execute on function public.admin_list_inquiry_follow_ups(uuid, integer)
  to service_role;

-- Extend the existing CRM summary with operational follow-up indicators.
create or replace function public.admin_get_inquiry_summary()
returns jsonb
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select jsonb_build_object(
    'total', (select count(*) from public.inquiries),
    'new', (select count(*) from public.inquiries where status = 'new'),
    'in_progress', (select count(*) from public.inquiries where status = 'in_progress'),
    'responded', (select count(*) from public.inquiries where status = 'responded'),
    'archived', (select count(*) from public.inquiries where status = 'archived'),
    'urgent', (select count(*) from public.inquiries where priority = 'urgent'),
    'contact', (select count(*) from public.inquiries where kind = 'contact'),
    'institution', (select count(*) from public.inquiries where kind = 'institution'),
    'overdue_follow_ups', (
      select count(*)
      from public.inquiry_admin_follow_ups
      where status = 'scheduled' and scheduled_for < now()
    ),
    'due_next_24_hours', (
      select count(*)
      from public.inquiry_admin_follow_ups
      where status = 'scheduled'
        and scheduled_for >= now()
        and scheduled_for < now() + interval '24 hours'
    ),
    'scheduled_follow_ups', (
      select count(*)
      from public.inquiry_admin_follow_ups
      where status = 'scheduled'
    )
  );
$function$;

revoke all on function public.admin_get_inquiry_summary()
  from public, anon, authenticated;
grant execute on function public.admin_get_inquiry_summary()
  to service_role;
