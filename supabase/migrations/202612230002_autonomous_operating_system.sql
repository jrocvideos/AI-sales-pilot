-- Autonomous operating system: durable events, tasks, approvals, and scorecards.
-- Apply only after the initial schema. Server workers use service-role credentials
-- stored in Railway secrets; never expose them to browser clients.

create table if not exists public.department_definitions (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  department_key text not null,
  display_name text not null,
  mission text not null,
  objectives jsonb not null default '[]'::jsonb,
  success_metrics jsonb not null default '[]'::jsonb,
  allowed_actions jsonb not null default '[]'::jsonb,
  escalation_rules jsonb not null default '[]'::jsonb,
  enabled boolean not null default true,
  version integer not null default 1 check (version > 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(workspace_id, department_key)
);

create table if not exists public.operational_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  event_key text not null,
  event_type text not null,
  source text not null,
  payload jsonb not null default '{}'::jsonb,
  occurred_at timestamptz not null default now(),
  received_at timestamptz not null default now(),
  unique(workspace_id, event_key)
);
create index if not exists operational_events_workspace_time_idx
  on public.operational_events(workspace_id, received_at desc);

create table if not exists public.agent_tasks (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  event_id uuid references public.operational_events(id) on delete set null,
  department_key text not null,
  task_type text not null,
  idempotency_key text not null,
  priority smallint not null default 50 check (priority between 0 and 100),
  input jsonb not null default '{}'::jsonb,
  result jsonb not null default '{}'::jsonb,
  status text not null default 'queued'
    check (status in ('queued','running','waiting_approval','succeeded','failed','cancelled','dead_letter')),
  attempts integer not null default 0 check (attempts >= 0),
  max_attempts integer not null default 5 check (max_attempts between 1 and 20),
  available_at timestamptz not null default now(),
  lease_owner text,
  lease_expires_at timestamptz,
  last_error_code text,
  last_error_summary text,
  created_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz,
  unique(workspace_id, idempotency_key)
);
create index if not exists agent_tasks_claim_idx
  on public.agent_tasks(status, available_at, priority desc, created_at)
  where status in ('queued','running');

create table if not exists public.human_approvals (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  task_id uuid references public.agent_tasks(id) on delete cascade,
  request_id text not null,
  action text not null,
  requested_by text not null,
  requested_payload jsonb not null default '{}'::jsonb,
  status text not null default 'pending'
    check (status in ('pending','approved','rejected','expired','cancelled')),
  decided_by uuid references auth.users(id) on delete set null,
  decision_reason text,
  expires_at timestamptz not null,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  unique(workspace_id, request_id, action)
);
create index if not exists human_approvals_pending_idx
  on public.human_approvals(workspace_id, expires_at)
  where status = 'pending';

create table if not exists public.department_metric_snapshots (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  department_key text not null,
  metric_key text not null,
  metric_value numeric not null,
  unit text not null,
  period_start timestamptz not null,
  period_end timestamptz not null,
  sample_size integer not null default 0 check (sample_size >= 0),
  source text not null,
  recorded_at timestamptz not null default now(),
  check (period_end > period_start)
);
create index if not exists department_metrics_lookup_idx
  on public.department_metric_snapshots(workspace_id, department_key, metric_key, period_end desc);

create table if not exists public.improvement_proposals (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  department_key text not null,
  title text not null,
  hypothesis text not null,
  proposed_change jsonb not null,
  expected_metric text not null,
  baseline jsonb not null default '{}'::jsonb,
  status text not null default 'proposed'
    check (status in ('proposed','approved','rejected','experiment','adopted','rolled_back')),
  risk_level text not null default 'low' check (risk_level in ('low','medium','high','critical')),
  reviewed_by uuid references auth.users(id) on delete set null,
  review_reason text,
  created_at timestamptz not null default now(),
  reviewed_at timestamptz
);

alter table public.department_definitions enable row level security;
alter table public.operational_events enable row level security;
alter table public.agent_tasks enable row level security;
alter table public.human_approvals enable row level security;
alter table public.department_metric_snapshots enable row level security;
alter table public.improvement_proposals enable row level security;

create policy "members can view department definitions" on public.department_definitions
  for select using (public.is_workspace_member(workspace_id));
create policy "members can view operational events" on public.operational_events
  for select using (public.is_workspace_member(workspace_id));
create policy "members can view agent tasks" on public.agent_tasks
  for select using (public.is_workspace_member(workspace_id));
create policy "members can view human approvals" on public.human_approvals
  for select using (public.is_workspace_member(workspace_id));
create policy "members can view department metrics" on public.department_metric_snapshots
  for select using (public.is_workspace_member(workspace_id));
create policy "members can view improvement proposals" on public.improvement_proposals
  for select using (public.is_workspace_member(workspace_id));

-- Atomic worker claim with a lease. Multiple workers can safely compete.
create or replace function public.claim_agent_tasks(
  worker_name text,
  batch_size integer default 5,
  lease_seconds integer default 120
)
returns setof public.agent_tasks
language plpgsql
security definer
set search_path = public
as $$
begin
  if worker_name is null or length(trim(worker_name)) = 0
     or batch_size < 1 or batch_size > 50
     or lease_seconds < 15 or lease_seconds > 900 then
    raise exception 'invalid task claim parameters';
  end if;

  return query
  with candidates as (
    select id
    from public.agent_tasks
    where (
      status = 'queued' and available_at <= now()
    ) or (
      status = 'running' and lease_expires_at < now()
    )
    order by priority desc, available_at, created_at
    for update skip locked
    limit batch_size
  )
  update public.agent_tasks t
  set status = 'running',
      lease_owner = worker_name,
      lease_expires_at = now() + make_interval(secs => lease_seconds),
      attempts = t.attempts + 1,
      started_at = coalesce(t.started_at, now())
  from candidates c
  where t.id = c.id
  returning t.*;
end;
$$;

revoke all on function public.claim_agent_tasks(text, integer, integer) from public, anon, authenticated;
grant execute on function public.claim_agent_tasks(text, integer, integer) to service_role;

-- Service workers own writes. Authenticated clients can read only rows in their workspace.
