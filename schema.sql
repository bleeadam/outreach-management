-- Run this in your Supabase project: Dashboard → SQL Editor → New Query

create table sequences (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  description text,
  is_active boolean default true,
  created_at timestamptz default now()
);

create table sequence_steps (
  id uuid primary key default gen_random_uuid(),
  sequence_id uuid references sequences(id) on delete cascade,
  step_number int not null,
  type text not null check (type in ('email', 'call', 'linkedin', 'wait')),
  delay_days int default 0,
  subject text,
  body text,
  created_at timestamptz default now()
);

create table contacts (
  id uuid primary key default gen_random_uuid(),
  hubspot_id text unique,
  email text not null unique,
  first_name text,
  last_name text,
  company text,
  title text,
  phone text,
  last_synced_at timestamptz,
  created_at timestamptz default now()
);

create table enrollments (
  id uuid primary key default gen_random_uuid(),
  contact_id uuid references contacts(id),
  sequence_id uuid references sequences(id),
  current_step int default 1,
  status text default 'active' check (status in ('active', 'paused', 'completed', 'replied', 'bounced')),
  enrolled_at timestamptz default now(),
  completed_at timestamptz,
  unique(contact_id, sequence_id)
);

create table tasks (
  id uuid primary key default gen_random_uuid(),
  enrollment_id uuid references enrollments(id) on delete cascade,
  step_id uuid references sequence_steps(id),
  contact_id uuid references contacts(id),
  type text not null,
  status text default 'pending' check (status in ('pending', 'sent', 'completed', 'skipped', 'failed')),
  scheduled_at timestamptz not null,
  executed_at timestamptz,
  created_at timestamptz default now()
);

create table companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  domain text,
  industry text,
  location text,
  created_at timestamptz default now()
);

create table email_events (
  id uuid primary key default gen_random_uuid(),
  task_id uuid references tasks(id),
  event_type text check (event_type in ('sent', 'opened', 'clicked', 'replied', 'bounced', 'unsubscribed')),
  occurred_at timestamptz default now(),
  metadata jsonb
);
