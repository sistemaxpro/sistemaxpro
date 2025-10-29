-- Multi-agent orchestration schema
-- Creates tables to track jobs, steps, event logs and artifacts.

-- Ensure pgcrypto is available for UUID generation
create extension if not exists "pgcrypto";

create table if not exists agent_jobs (
  id uuid primary key default gen_random_uuid(),
  tenant_id uuid,
  tenant_slug text,
  status text not null default 'pending' check (
    status in (
      'pending',
      'queued',
      'in_progress',
      'completed',
      'failed',
      'cancelled'
    )
  ),
  created_at timestamptz not null default now(),
  started_at timestamptz,
  completed_at timestamptz,
  created_by uuid references auth.users (id),
  title text,
  description text,
  metadata jsonb default '{}'::jsonb,
  error_summary text
);

comment on table agent_jobs is 'Tracks multi-agent orchestration requests per tenant.';

create index if not exists agent_jobs_status_idx on agent_jobs (status);
create index if not exists agent_jobs_tenant_idx on agent_jobs (tenant_id, created_at desc);

create table if not exists agent_steps (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references agent_jobs (id) on delete cascade,
  role text not null,
  status text not null default 'pending' check (
    status in (
      'pending',
      'queued',
      'running',
      'succeeded',
      'failed',
      'skipped'
    )
  ),
  sequence int not null default 0,
  started_at timestamptz,
  completed_at timestamptz,
  prompt jsonb,
  input_payload jsonb,
  output_payload jsonb,
  error_details text,
  telemetry jsonb default '{}'::jsonb
);

comment on table agent_steps is 'Represents each agent role execution (PM, Data Engineer, Payload Generator, Validator).';

create index if not exists agent_steps_job_idx on agent_steps (job_id, sequence);
create index if not exists agent_steps_role_idx on agent_steps (role, status);

create table if not exists agent_events (
  id bigserial primary key,
  step_id uuid not null references agent_steps (id) on delete cascade,
  event_type text not null,
  message text,
  data jsonb default '{}'::jsonb,
  created_at timestamptz not null default now()
);

comment on table agent_events is 'Fine-grained event stream emitted by the orchestration runtime.';

create index if not exists agent_events_step_idx on agent_events (step_id, created_at);

create table if not exists agent_artifacts (
  id uuid primary key default gen_random_uuid(),
  job_id uuid not null references agent_jobs (id) on delete cascade,
  step_id uuid references agent_steps (id) on delete set null,
  artifact_type text not null,
  storage_bucket text,
  storage_path text,
  checksum text,
  created_at timestamptz not null default now(),
  metadata jsonb default '{}'::jsonb
);

comment on table agent_artifacts is 'Metadata for artifacts (XML payloads, PDFs, logs) stored in Supabase Storage or external buckets.';

create index if not exists agent_artifacts_job_idx on agent_artifacts (job_id, created_at);

create table if not exists agent_runtime_metrics (
  id bigserial primary key,
  job_id uuid not null references agent_jobs (id) on delete cascade,
  step_id uuid references agent_steps (id) on delete set null,
  metric_name text not null,
  metric_value numeric,
  unit text,
  recorded_at timestamptz not null default now(),
  metadata jsonb default '{}'::jsonb
);

comment on table agent_runtime_metrics is 'Captures performance metrics (latency, tokens, retries) for observability.';

create index if not exists agent_runtime_metrics_job_idx on agent_runtime_metrics (job_id, recorded_at desc);
