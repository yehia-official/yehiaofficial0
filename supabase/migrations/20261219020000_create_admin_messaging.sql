-- Private customer communication history for the inquiry CRM.
-- Apply after 20261219010000_create_admin_crm.sql.

create table if not exists public.inquiry_admin_messages (
  id uuid primary key default gen_random_uuid(),
  request_key uuid not null unique,
  inquiry_id uuid not null references public.inquiries(id) on delete cascade,
  actor_email text not null,
  recipient_email text not null,
  subject text not null check (length(subject) between 1 and 180),
  body text not null check (length(body) between 1 and 12000),
  status text not null default 'pending'
    check (status in ('pending', 'sent', 'failed', 'unknown')),
  provider_message_id text,
  failure_code text,
  created_at timestamptz not null default now(),
  sent_at timestamptz
);

create index if not exists inquiry_admin_messages_inquiry_created_idx
  on public.inquiry_admin_messages (inquiry_id, created_at desc);

alter table public.inquiry_admin_messages enable row level security;
revoke all on table public.inquiry_admin_messages
  from public, anon, authenticated, service_role;

-- Creates or retrieves an idempotent outbound message. The recipient is read
-- from the stored inquiry, never accepted from the browser.
create or replace function public.admin_prepare_inquiry_message(
  p_inquiry_id uuid,
  p_request_key uuid,
  p_actor_email text,
  p_subject text,
  p_body text
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_reference_code text;
  v_locale text;
  v_recipient_email text;
  v_message public.inquiry_admin_messages%rowtype;
begin
  if p_request_key is null
     or p_inquiry_id is null
     or p_actor_email is null
     or length(btrim(p_actor_email)) = 0
     or p_subject is null
     or p_body is null
     or length(p_subject) < 1
     or length(p_subject) > 180
     or p_subject ~ E'[\r\n]'
     or length(p_body) < 1
     or length(p_body) > 12000 then
    raise exception 'invalid_message' using errcode = '22023';
  end if;

  select
    i.reference_code,
    i.locale,
    lower(btrim(coalesce(i.payload ->> 'email', '')))
  into
    v_reference_code,
    v_locale,
    v_recipient_email
  from public.inquiries as i
  where i.id = p_inquiry_id
  for share;

  if not found then
    raise exception 'inquiry_not_found' using errcode = 'P0002';
  end if;

  if v_recipient_email !~ '^[^[:space:]@]+@[^[:space:]@]+\.[^[:space:]@]+$' then
    raise exception 'recipient_email_invalid' using errcode = '22023';
  end if;

  insert into public.inquiry_admin_messages (
    request_key,
    inquiry_id,
    actor_email,
    recipient_email,
    subject,
    body
  )
  values (
    p_request_key,
    p_inquiry_id,
    lower(btrim(p_actor_email)),
    v_recipient_email,
    btrim(p_subject),
    btrim(p_body)
  )
  on conflict (request_key) do nothing;

  select * into v_message
  from public.inquiry_admin_messages
  where request_key = p_request_key
  for update;

  if v_message.inquiry_id is distinct from p_inquiry_id
     or v_message.recipient_email is distinct from v_recipient_email
     or v_message.subject is distinct from btrim(p_subject)
     or v_message.body is distinct from btrim(p_body)
     or v_message.actor_email is distinct from lower(btrim(p_actor_email)) then
    raise exception 'idempotency_conflict' using errcode = '22023';
  end if;

  return jsonb_build_object(
    'id', v_message.id,
    'request_key', v_message.request_key,
    'inquiry_id', v_message.inquiry_id,
    'actor_email', v_message.actor_email,
    'recipient_email', v_message.recipient_email,
    'subject', v_message.subject,
    'body', v_message.body,
    'status', v_message.status,
    'provider_message_id', v_message.provider_message_id,
    'failure_code', v_message.failure_code,
    'created_at', v_message.created_at,
    'sent_at', v_message.sent_at,
    'reference_code', v_reference_code,
    'locale', v_locale
  );
end;
$function$;

revoke all on function public.admin_prepare_inquiry_message(uuid, uuid, text, text, text)
  from public, anon, authenticated;
grant execute on function public.admin_prepare_inquiry_message(uuid, uuid, text, text, text)
  to service_role;

create or replace function public.admin_set_inquiry_message_result(
  p_message_id uuid,
  p_status text,
  p_provider_message_id text default null,
  p_failure_code text default null
)
returns jsonb
language plpgsql
security definer
set search_path = pg_catalog, public
as $function$
declare
  v_message public.inquiry_admin_messages%rowtype;
begin
  if p_message_id is null
     or p_status is null
     or p_status not in ('sent', 'failed', 'unknown')
     or length(coalesce(p_provider_message_id, '')) > 200
     or length(coalesce(p_failure_code, '')) > 80 then
    raise exception 'invalid_message_result' using errcode = '22023';
  end if;

  update public.inquiry_admin_messages
  set
    status = case
      when inquiry_admin_messages.status = 'sent' then 'sent'
      else p_status
    end,
    provider_message_id = coalesce(
      nullif(p_provider_message_id, ''),
      inquiry_admin_messages.provider_message_id
    ),
    failure_code = case
      when p_status = 'sent' then null
      else nullif(p_failure_code, '')
    end,
    sent_at = case
      when p_status = 'sent' then coalesce(inquiry_admin_messages.sent_at, now())
      else inquiry_admin_messages.sent_at
    end
  where id = p_message_id
  returning * into v_message;

  if not found then
    raise exception 'message_not_found' using errcode = 'P0002';
  end if;

  return jsonb_build_object(
    'id', v_message.id,
    'status', v_message.status,
    'provider_message_id', v_message.provider_message_id,
    'failure_code', v_message.failure_code,
    'created_at', v_message.created_at,
    'sent_at', v_message.sent_at
  );
end;
$function$;

revoke all on function public.admin_set_inquiry_message_result(uuid, text, text, text)
  from public, anon, authenticated;
grant execute on function public.admin_set_inquiry_message_result(uuid, text, text, text)
  to service_role;

create or replace function public.admin_list_inquiry_messages(
  p_inquiry_id uuid,
  p_limit integer default 30
)
returns table (
  id uuid,
  request_key uuid,
  inquiry_id uuid,
  actor_email text,
  recipient_email text,
  subject text,
  body text,
  status text,
  provider_message_id text,
  failure_code text,
  created_at timestamptz,
  sent_at timestamptz
)
language sql
stable
security definer
set search_path = pg_catalog, public
as $function$
  select
    m.id,
    m.request_key,
    m.inquiry_id,
    m.actor_email,
    m.recipient_email,
    m.subject,
    m.body,
    m.status,
    m.provider_message_id,
    m.failure_code,
    m.created_at,
    m.sent_at
  from public.inquiry_admin_messages as m
  where m.inquiry_id = p_inquiry_id
  order by m.created_at desc
  limit greatest(1, least(coalesce(p_limit, 30), 100));
$function$;

revoke all on function public.admin_list_inquiry_messages(uuid, integer)
  from public, anon, authenticated;
grant execute on function public.admin_list_inquiry_messages(uuid, integer)
  to service_role;
