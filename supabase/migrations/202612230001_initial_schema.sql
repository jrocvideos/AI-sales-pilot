-- AI SalesPilot initial schema
-- Apply in a Supabase project after reviewing the project-specific auth model.
-- This migration creates data structures only. It does not enable platform publishing.

create extension if not exists pgcrypto;

create table if not exists public.workspaces (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  created_at timestamptz not null default now()
);

create table if not exists public.workspace_members (
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role text not null check (role in ('owner','admin','operator','viewer')),
  created_at timestamptz not null default now(),
  primary key (workspace_id, user_id)
);

create table if not exists public.knowledge_items (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  title text not null,
  content text not null,
  source text,
  category text not null default 'general',
  approved boolean not null default false,
  active boolean not null default true,
  effective_from timestamptz,
  effective_until timestamptz,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists knowledge_items_workspace_active_idx
  on public.knowledge_items(workspace_id, active, approved);

create table if not exists public.conversations (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  channel text not null check (channel in ('instagram','tiktok','web','other')),
  external_conversation_id text,
  customer_display_name text,
  status text not null default 'open' check (status in ('open','waiting_human','closed','opted_out')),
  intent text,
  qualification text,
  assigned_to uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (workspace_id, channel, external_conversation_id)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  direction text not null check (direction in ('inbound','outbound')),
  author_type text not null check (author_type in ('customer','ai','human','system')),
  body text not null,
  external_message_id text,
  delivery_status text not null default 'not_sent'
    check (delivery_status in ('not_sent','pending_approval','approved','sent','failed','suppressed')),
  created_at timestamptz not null default now(),
  unique (conversation_id, external_message_id)
);

create table if not exists public.agent_runs (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  conversation_id uuid references public.conversations(id) on delete set null,
  agent_name text not null,
  model_name text,
  prompt_version text,
  input_summary jsonb not null default '{}'::jsonb,
  output jsonb not null default '{}'::jsonb,
  status text not null check (status in ('completed','failed','escalated')),
  created_at timestamptz not null default now()
);

create table if not exists public.feedback (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  message_id uuid references public.messages(id) on delete set null,
  original_draft text not null,
  corrected_text text not null,
  rationale text not null,
  reusable_rule boolean not null default false,
  reviewer_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table if not exists public.audit_events (
  id uuid primary key default gen_random_uuid(),
  workspace_id uuid not null references public.workspaces(id) on delete cascade,
  actor_type text not null check (actor_type in ('human','agent','system')),
  actor_id text,
  action text not null,
  target_type text,
  target_id text,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

-- Workspace membership helper. SECURITY DEFINER avoids recursive RLS evaluation
-- when workspace_members itself is protected by RLS.
create or replace function public.is_workspace_member(target_workspace uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.workspace_members
    where workspace_id = target_workspace and user_id = auth.uid()
  );
$$;

alter table public.workspaces enable row level security;
alter table public.workspace_members enable row level security;
alter table public.knowledge_items enable row level security;
alter table public.conversations enable row level security;
alter table public.messages enable row level security;
alter table public.agent_runs enable row level security;
alter table public.feedback enable row level security;
alter table public.audit_events enable row level security;

create policy "members can view their workspaces" on public.workspaces
  for select using (public.is_workspace_member(id));
create policy "members can view workspace membership" on public.workspace_members
  for select using (public.is_workspace_member(workspace_id));
create policy "members can view knowledge" on public.knowledge_items
  for select using (public.is_workspace_member(workspace_id));
create policy "admins can manage knowledge" on public.knowledge_items
  for all using (exists (
    select 1 from public.workspace_members m
    where m.workspace_id = knowledge_items.workspace_id
      and m.user_id = auth.uid() and m.role in ('owner','admin')
  )) with check (exists (
    select 1 from public.workspace_members m
    where m.workspace_id = knowledge_items.workspace_id
      and m.user_id = auth.uid() and m.role in ('owner','admin')
  ));
create policy "members can view conversations" on public.conversations
  for select using (public.is_workspace_member(workspace_id));
create policy "members can view messages" on public.messages
  for select using (exists (
    select 1 from public.conversations c
    where c.id = messages.conversation_id and public.is_workspace_member(c.workspace_id)
  ));
create policy "members can view agent runs" on public.agent_runs
  for select using (public.is_workspace_member(workspace_id));
create policy "members can view feedback" on public.feedback
  for select using (public.is_workspace_member(workspace_id));
create policy "members can view audit events" on public.audit_events
  for select using (public.is_workspace_member(workspace_id));

-- Writes from trusted server workers should use a server-side Supabase client
-- with the service-role key, held only in Railway secrets. Never expose it to a browser.
