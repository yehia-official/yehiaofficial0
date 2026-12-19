-- Reliable, private email automation for new inquiries and CRM follow-ups.
-- Apply after 20261219030000_create_admin_follow_ups.sql.

create table if not exists public.inquiry_automation_notifications (
  id uuid primary key default gen_random_uuid(),
  notification_type text not null
    check (notification_type in ('new_inquiry', 'follow_up_reminder', 'follow_up_overdue')),
  inquiry_id uuid not null references public.inquiries(id) on delete cascade,
  follow_up_id uuid references public.inquiry_admin_follow_ups(id) on delete cascade,
  dedupe_key text not null unique,
  scheduled_at timestamptz not null default now(),
  status text not null default 'pending'
    check (status in ('pending', 'processing', 'sent', 'failed', 'unknown', 'cancelled')),
  attempts integer not null default 0 check (attempts >= 0 and attempts <= 100),
  next_attempt_at timestamptz not null default now(),
  first_attempt_at timestamptz,
  locked_until timestamptz,
  sent_at timestamptz,
  provider_message_id text,
  failure_code text,
  created_at timestamptz not null default now(),
  constraint inquiry_automation_notification_follow_up_consistency
    check (
      (notification_type = 'new_inquiry' and follow_up_id is null)
      or
      (notification_type <> 'new_inquiry' and follow_up_id is not null)
    )
);

create index if not exists inquiry_automation_notifications_due_idx
  on public.inquiry_automation_notifications (next_attempt_at, scheduled_at, created_at)
  where status = 'pending';

create index if not exists inquiry_automation_notifications_lock_idx
  on public.inquiry_automation_notifications (locked_until)
  where status = 'processing';

create index if not exists inquiry_automation_notifications_inquiry_idx
  on public.inquiry_automation_notifications (inquiry_id, created_at desc);

alter table public.inquiry_automation_notifications enable row level security;
revoke all on table public.inquiry_automation_notifications
  from public, anon, authenticated, service_role;

-- A new inquiry gets one durable notification record in the same transaction
-- as its insert. The outbox stores only references, never a second copy of PII.
create or replace function public.enqueue_new_inquiry_notification()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
begin
  insert into public.inquiry_automation_notifications (
    notification_type, inquiry_id, dedupe_key, scheduled_at
  )
  values (
    'new_inquiry',
    new.id,
    'new-inquiry:' || new.reference_code,
    clock_timestamp()
  )
  on conflict (dedupe_key) do nothing;

  return new;
end;
$function$;

drop trigger if exists inquiries_enqueue_automation_notification
  on public.inquiries;

create trigger inquiries_enqueue_automation_notification
after insert on public.inquiries
for each row
execute function public.enqueue_new_inquiry_notification();

-- Each active follow-up creates two independently idempotent events:
-- a reminder 30 minutes before the appointment, and an overdue alert 30
-- minutes after it. The scheduler polls every 15 minutes.
create or replace function public.enqueue_follow_up_notifications()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
begin
  if new.status <> 'scheduled' then
    return new;
  end if;

  insert into public.inquiry_automation_notifications (
    notification_type, inquiry_id, follow_up_id, dedupe_key, scheduled_at
  )
  values
    (
      'follow_up_reminder',
      new.inquiry_id,
      new.id,
      'follow-up-reminder:' || new.id::text,
      greatest(clock_timestamp(), new.scheduled_for - interval '30 minutes')
    ),
    (
      'follow_up_overdue',
      new.inquiry_id,
      new.id,
      'follow-up-overdue:' || new.id::text,
      new.scheduled_for + interval '30 minutes'
    )
  on conflict (dedupe_key) do nothing;

  return new;
end;
$function$;

drop trigger if exists follow_ups_enqueue_automation_notifications
  on public.inquiry_admin_follow_ups;

create trigger follow_ups_enqueue_automation_notifications
after insert on public.inquiry_admin_follow_ups
for each row
execute function public.enqueue_follow_up_notifications();

-- Completing, cancelling, or superseding a follow-up cancels any unsent
-- messages. Already-sent notifications remain in the audit history.
create or replace function public.cancel_inactive_follow_up_notifications()
returns trigger
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
begin
  if old.status = 'scheduled' and new.status <> 'scheduled' then
    update public.inquiry_automation_notifications
    set
      status = 'cancelled',
      locked_until = null,
      failure_code = 'follow_up_inactive'
    where follow_up_id = old.id
      and status in ('pending', 'processing');
  end if;

  return new;
end;
$function$;

drop trigger if exists follow_ups_cancel_automation_notifications
  on public.inquiry_admin_follow_ups;

create trigger follow_ups_cancel_automation_notifications
after update of status on public.inquiry_admin_follow_ups
for each row
execute function public.cancel_inactive_follow_up_notifications();

-- Backfill already-active follow-ups created before this migration was
-- deployed. Future reminders are preserved; already-past reminder windows
-- are skipped, while overdue notices become due immediately when necessary.
insert into public.inquiry_automation_notifications (
  notification_type, inquiry_id, follow_up_id, dedupe_key, scheduled_at
)
select
  'follow_up_reminder',
  f.inquiry_id,
  f.id,
  'follow-up-reminder:' || f.id::text,
  greatest(clock_timestamp(), f.scheduled_for - interval '30 minutes')
from public.inquiry_admin_follow_ups as f
where f.status = 'scheduled'
  and f.scheduled_for > clock_timestamp()
on conflict (dedupe_key) do nothing;

insert into public.inquiry_automation_notifications (
  notification_type, inquiry_id, follow_up_id, dedupe_key, scheduled_at
)
select
  'follow_up_overdue',
  f.inquiry_id,
  f.id,
  'follow-up-overdue:' || f.id::text,
  greatest(clock_timestamp(), f.scheduled_for + interval '30 minutes')
from public.inquiry_admin_follow_ups as f
where f.status = 'scheduled'
on conflict (dedupe_key) do nothing;

create or replace function public.admin_enqueue_new_inquiry_notification(
  p_reference_code text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_inquiry_id uuid;
  v_notification public.inquiry_automation_notifications%rowtype;
begin
  if p_reference_code is null or length(btrim(p_reference_code)) < 4
     or length(p_reference_code) > 80 then
    raise exception 'invalid_reference_code' using errcode = '22023';
  end if;

  select i.id into v_inquiry_id
  from public.inquiries as i
  where i.reference_code = btrim(p_reference_code);

  if not found then
    raise exception 'inquiry_not_found' using errcode = 'P0002';
  end if;

  insert into public.inquiry_automation_notifications (
    notification_type, inquiry_id, dedupe_key, scheduled_at
  )
  values (
    'new_inquiry',
    v_inquiry_id,
    'new-inquiry:' || btrim(p_reference_code),
    clock_timestamp()
  )
  on conflict (dedupe_key) do nothing;

  select n.* into v_notification
  from public.inquiry_automation_notifications as n
  where n.dedupe_key = 'new-inquiry:' || btrim(p_reference_code);

  return jsonb_build_object(
    'id', v_notification.id,
    'status', v_notification.status
  );
end;
$function$;

create or replace function public.admin_mark_new_inquiry_notification_sent(
  p_reference_code text,
  p_provider_message_id text default null
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_inquiry_id uuid;
  v_notification_id uuid;
begin
  update public.inquiry_automation_notifications as n
  set
    status = 'sent',
    sent_at = coalesce(n.sent_at, clock_timestamp()),
    provider_message_id = coalesce(p_provider_message_id, n.provider_message_id),
    failure_code = null,
    locked_until = null
  where n.dedupe_key = 'new-inquiry:' || btrim(coalesce(p_reference_code, ''))
    and n.notification_type = 'new_inquiry'
    and n.status in ('pending', 'processing')
  returning n.id, n.inquiry_id into v_notification_id, v_inquiry_id;

  if v_inquiry_id is not null then
    update public.inquiries
    set email_dispatched = true
    where id = v_inquiry_id;
  end if;

  return jsonb_build_object(
    'marked', v_notification_id is not null,
    'notification_id', v_notification_id
  );
end;
$function$;

-- Claim work with SKIP LOCKED so overlapping scheduler runs cannot send the
-- same notification concurrently. An expired lease can be reclaimed safely.
create or replace function public.admin_claim_automation_notifications(
  p_limit integer default 5,
  p_lock_seconds integer default 180
)
returns table (
  notification_id uuid,
  notification_type text,
  inquiry_id uuid,
  follow_up_id uuid,
  reference_code text,
  inquiry_kind text,
  inquiry_locale text,
  inquiry_status text,
  inquiry_priority text,
  inquiry_created_at timestamptz,
  inquiry_payload jsonb,
  follow_up_scheduled_for timestamptz,
  follow_up_note text,
  attempts integer
)
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_now timestamptz := clock_timestamp();
  v_lock_seconds integer := greatest(30, least(coalesce(p_lock_seconds, 180), 600));
begin
  -- A worker that crashed at the end of the retry window must not leave a
  -- permanently processing row.
  update public.inquiry_automation_notifications as n
  set
    status = 'unknown',
    locked_until = null,
    failure_code = 'retry_window_expired'
  where n.status = 'processing'
    and n.locked_until <= v_now
    and (
      n.attempts >= 8
      or n.first_attempt_at <= v_now - interval '23 hours'
    );

  return query
  with due as (
    select n.id
    from public.inquiry_automation_notifications as n
    where
      (
        (n.status = 'pending' and n.next_attempt_at <= v_now)
        or
        (n.status = 'processing' and n.locked_until <= v_now)
      )
      and n.attempts < 8
      and (
        n.first_attempt_at is null
        or n.first_attempt_at > v_now - interval '23 hours'
      )
      and (
        n.follow_up_id is null
        or exists (
          select 1
          from public.inquiry_admin_follow_ups as f
          where f.id = n.follow_up_id
            and f.status = 'scheduled'
        )
      )
    order by n.scheduled_at asc, n.created_at asc
    limit greatest(1, least(coalesce(p_limit, 5), 20))
    for update of n skip locked
  ),
  claimed as (
    update public.inquiry_automation_notifications as n
    set
      status = 'processing',
      attempts = n.attempts + 1,
      first_attempt_at = coalesce(n.first_attempt_at, v_now),
      locked_until = v_now + make_interval(secs => v_lock_seconds)
    from due
    where n.id = due.id
    returning
      n.id, n.notification_type, n.inquiry_id, n.follow_up_id, n.attempts
  )
  select
    c.id,
    c.notification_type,
    i.id,
    c.follow_up_id,
    i.reference_code,
    i.kind,
    i.locale,
    i.status,
    i.priority,
    i.created_at,
    i.payload,
    f.scheduled_for,
    f.note,
    c.attempts
  from claimed as c
  join public.inquiries as i on i.id = c.inquiry_id
  left join public.inquiry_admin_follow_ups as f on f.id = c.follow_up_id;
end;
$function$;

create or replace function public.admin_finish_automation_notification(
  p_notification_id uuid,
  p_outcome text,
  p_failure_code text default null,
  p_provider_message_id text default null
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_notification public.inquiry_automation_notifications%rowtype;
  v_now timestamptz := clock_timestamp();
  v_next_attempt_seconds integer;
  v_failure_code text := left(
    regexp_replace(coalesce(p_failure_code, ''), '[^a-zA-Z0-9_-]', '', 'g'),
    64
  );
begin
  if p_notification_id is null
     or p_outcome is null
     or p_outcome not in ('sent', 'failed', 'unknown') then
    raise exception 'invalid_notification_result' using errcode = '22023';
  end if;

  select n.* into v_notification
  from public.inquiry_automation_notifications as n
  where n.id = p_notification_id
  for update;

  if not found then
    raise exception 'notification_not_found' using errcode = 'P0002';
  end if;

  -- A follow-up may have been completed or rescheduled while an email was in
  -- flight. Never turn a cancelled row back into a pending notification.
  if v_notification.status <> 'processing' then
    return jsonb_build_object('status', v_notification.status);
  end if;

  if p_outcome = 'sent' then
    update public.inquiry_automation_notifications
    set
      status = 'sent',
      sent_at = v_now,
      provider_message_id = p_provider_message_id,
      failure_code = null,
      locked_until = null
    where id = p_notification_id;

    if v_notification.notification_type = 'new_inquiry' then
      update public.inquiries
      set email_dispatched = true
      where id = v_notification.inquiry_id;
    end if;

    return jsonb_build_object('status', 'sent');
  end if;

  if p_outcome = 'failed' then
    update public.inquiry_automation_notifications
    set
      status = 'failed',
      failure_code = coalesce(nullif(v_failure_code, ''), 'provider_rejected'),
      locked_until = null
    where id = p_notification_id;

    return jsonb_build_object('status', 'failed');
  end if;

  -- Resend retains idempotency keys for 24 hours. Stop retrying at 23 hours
  -- to leave a safety margin against provider-side duplicate delivery.
  if v_notification.attempts >= 8
     or v_notification.first_attempt_at <= v_now - interval '23 hours' then
    update public.inquiry_automation_notifications
    set
      status = 'unknown',
      failure_code = coalesce(nullif(v_failure_code, ''), 'retry_window_expired'),
      locked_until = null
    where id = p_notification_id;

    return jsonb_build_object('status', 'unknown');
  end if;

  v_next_attempt_seconds := least(
    3600,
    (60 * power(2, greatest(v_notification.attempts, 1)))::integer
  );

  update public.inquiry_automation_notifications
  set
    status = 'pending',
    next_attempt_at = v_now + make_interval(secs => v_next_attempt_seconds),
    failure_code = coalesce(nullif(v_failure_code, ''), 'network_result_unknown'),
    locked_until = null
  where id = p_notification_id;

  return jsonb_build_object('status', 'pending');
end;
$function$;

revoke all on function public.enqueue_new_inquiry_notification()
  from public, anon, authenticated;
revoke all on function public.enqueue_follow_up_notifications()
  from public, anon, authenticated;
revoke all on function public.cancel_inactive_follow_up_notifications()
  from public, anon, authenticated;

revoke all on function public.admin_enqueue_new_inquiry_notification(text)
  from public, anon, authenticated;
revoke all on function public.admin_mark_new_inquiry_notification_sent(text, text)
  from public, anon, authenticated;
revoke all on function public.admin_claim_automation_notifications(integer, integer)
  from public, anon, authenticated;
revoke all on function public.admin_finish_automation_notification(uuid, text, text, text)
  from public, anon, authenticated;

grant execute on function public.enqueue_new_inquiry_notification()
  to service_role;
grant execute on function public.enqueue_follow_up_notifications()
  to service_role;
grant execute on function public.cancel_inactive_follow_up_notifications()
  to service_role;
grant execute on function public.admin_enqueue_new_inquiry_notification(text)
  to service_role;
grant execute on function public.admin_mark_new_inquiry_notification_sent(text, text)
  to service_role;
grant execute on function public.admin_claim_automation_notifications(integer, integer)
  to service_role;
grant execute on function public.admin_finish_automation_notification(uuid, text, text, text)
  to service_role;
