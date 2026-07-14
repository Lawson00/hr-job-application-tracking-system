-- ====================================================================
-- SECOLO / RECRUITTRACK DATABASE MIGRATION SCRIPT
-- Project: HR Job Application Tracking System (Semester Project)
-- Database Engine: PostgreSQL / Supabase
-- Target Release: Semester Features V1.0
-- ====================================================================

-- Enable UUID extension if not already loaded (highly recommended)
create extension if not exists "uuid-ossp";

-- 1. BASE TABLE UPDATES: JOBS (Add status and application deadlines)
-- In case column status or expires_at does not exist, append them safely
alter table public.jobs 
add column if not exists status text not null default 'ACTIVE',
add column if not exists expires_at timestamp with time zone;

comment on column public.jobs.status is 'BPMN Vacancy Lifecycle State (ACTIVE or CLOSED)';
comment on column public.jobs.expires_at is 'ISO Date-Timestamp. Job automatically expires past this gate.';

-- 2. BASE TABLE UPDATES: APPLICATIONS (Add cv_path for PDF/DOC uploads)
alter table public.applications 
add column if not exists cv_path text;

comment on column public.applications.cv_path is 'Supabase Storage Document Path or Public download URL for applicant resumes';

-- 3. NEW TABLE: APPLICATION_HISTORY (Auditing and BPMN Workflow tracking)
create table if not exists public.application_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  status text not null,
  changed_by text not null default 'SYSTEM',
  changed_at timestamp with time zone not null default timezone('utc'::text, now()),
  comment text
);

-- Turn on Row Level Security (RLS) on auditing table
alter table public.application_history enable row level security;

-- Setup public access policies for historical audit timelines
create policy "Allow public read access to history log"
on public.application_history for select
using (true);

create policy "Allow insert on history log for all users"
on public.application_history for insert
with check (true);

comment on table public.application_history is 'BPMN State Transition Logs tracking applicant status gateways';

-- 4. NEW TABLE: MESSAGES (HR/Candidate bidirectional sandbox tracking)
create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  sender text not null, -- 'HR' or 'CANDIDATE'
  body text not null,
  created_at timestamp with time zone not null default timezone('utc'::text, now())
);

-- Turn on Row Level Security (RLS) on messaging table
alter table public.messages enable row level security;

-- Setup public access policies for bidirectional messaging logs
create policy "Allow public read access to messages"
on public.messages for select
using (true);

create policy "Allow public insert to messages"
on public.messages for insert
with check (true);

comment on table public.messages is 'HR Dashboard to Candidate communication thread messages';

-- 5. PERFORMANCE OPTIMIZATION INDICES (Essential for prompt index queries)
create index if not exists idx_jobs_status on public.jobs(status);
create index if not exists idx_applications_email on public.applications(email);
create index if not exists idx_application_history_app_id on public.application_history(application_id);
create index if not exists idx_messages_app_id on public.messages(application_id);

-- ====================================================================
-- SUPABASE STORAGE BUCKET CONFIGURATION (INSTRUCTIONS ONLY)
-- ====================================================================
-- Note: Under Supabase UI -> Storage -> Buckets:
-- Please create a public bucket named "cvs" to enable resume storage.
-- Ensure the storage bucket has a public read policy configured.
-- Policy definition: (bucket_id = 'cvs') allows public read and write.
