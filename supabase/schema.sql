-- NEXORA CRM - PostgreSQL Schema & Row Level Security
-- Run this in your Supabase SQL Editor

create extension if not exists "pgcrypto";

-- 1. Profiles (extends auth.users)
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null,
  email text not null unique,
  role text not null default 'sales_executive' check (role in ('admin', 'sales_executive')),
  avatar_url text,
  phone text,
  department text default 'Sales',
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- 2. Companies
create table if not exists public.companies (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  industry text,
  website text,
  phone text,
  email text,
  city text,
  state text,
  country text default 'India',
  annual_revenue numeric(14,2) default 0,
  employee_count integer default 0,
  owner_id uuid references public.profiles(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 3. Contacts (Persons)
create table if not exists public.contacts (
  id uuid primary key default gen_random_uuid(),
  first_name text not null,
  last_name text not null,
  email text,
  phone text,
  job_title text,
  company_id uuid references public.companies(id) on delete set null,
  owner_id uuid references public.profiles(id) on delete set null,
  notes text,
  last_contacted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 4. Leads
create table if not exists public.leads (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  contact_name text not null,
  company_name text,
  email text,
  phone text,
  source text not null default 'Website',
  product_category text not null default 'Enterprise Suite',
  status text not null default 'New' check (status in ('New', 'Contacted', 'Qualified', 'Proposal', 'Unqualified', 'Converted')),
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High', 'Urgent')),
  estimated_value numeric(12,2) default 0,
  assigned_to uuid references public.profiles(id) on delete set null,
  company_id uuid references public.companies(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 5. Opportunities
create table if not exists public.opportunities (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  company_id uuid references public.companies(id) on delete set null,
  contact_id uuid references public.contacts(id) on delete set null,
  lead_id uuid references public.leads(id) on delete set null,
  stage text not null default 'Discovery' check (stage in ('Discovery', 'Qualification', 'Proposal', 'Negotiation', 'Closed Won', 'Closed Lost')),
  status text not null default 'Pending' check (status in ('Pending', 'Won', 'Lost')),
  deal_value numeric(14,2) not null default 0,
  probability integer not null default 25 check (probability >= 0 and probability <= 100),
  expected_close_date date,
  owner_id uuid references public.profiles(id) on delete set null,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 6. Activities
create table if not exists public.activities (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('Call', 'Meeting', 'Visit', 'Email', 'Task')),
  subject text not null,
  description text,
  status text not null default 'Scheduled' check (status in ('Scheduled', 'In Progress', 'Completed', 'Cancelled')),
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High')),
  due_at timestamptz not null default now(),
  completed_at timestamptz,
  company_id uuid references public.companies(id) on delete set null,
  contact_id uuid references public.contacts(id) on delete set null,
  lead_id uuid references public.leads(id) on delete set null,
  opportunity_id uuid references public.opportunities(id) on delete set null,
  assigned_to uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 7. Helpdesk Tickets
create table if not exists public.tickets (
  id uuid primary key default gen_random_uuid(),
  ticket_number text not null unique,
  subject text not null,
  description text,
  status text not null default 'Open' check (status in ('Open', 'In Progress', 'Resolved', 'Closed')),
  priority text not null default 'Medium' check (priority in ('Low', 'Medium', 'High', 'Critical')),
  category text default 'Technical',
  company_id uuid references public.companies(id) on delete set null,
  contact_id uuid references public.contacts(id) on delete set null,
  assigned_to uuid references public.profiles(id) on delete set null,
  resolved_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 8. Marketing Campaigns
create table if not exists public.campaigns (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  channel text not null default 'Email' check (channel in ('Email', 'LinkedIn', 'Webinar', 'Paid Search', 'Event', 'Outbound')),
  segment text not null default 'All Enterprise',
  status text not null default 'Active' check (status in ('Draft', 'Active', 'Paused', 'Completed')),
  budget numeric(12,2) default 0,
  spent numeric(12,2) default 0,
  audience_count integer default 0,
  leads_generated integer default 0,
  conversions integer default 0,
  start_date date,
  end_date date,
  owner_id uuid references public.profiles(id) on delete set null,
  created_at timestamptz not null default now()
);

-- 9. App Settings
create table if not exists public.app_settings (
  id integer primary key default 1,
  company_name text not null default 'NEXORA Enterprise',
  currency text not null default 'INR',
  fiscal_year_start text not null default 'April',
  default_lead_status text not null default 'New',
  auto_assign_leads boolean not null default false,
  updated_at timestamptz not null default now()
);

insert into public.app_settings (id) values (1) on conflict (id) do nothing;

-- Auto-create profile on auth.users signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, email, role)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1)),
    new.email,
    coalesce(new.raw_user_meta_data->>'role', 'sales_executive')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- Helper function for RLS
create or replace function public.is_admin()
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- Enable RLS
alter table public.profiles enable row level security;
alter table public.companies enable row level security;
alter table public.contacts enable row level security;
alter table public.leads enable row level security;
alter table public.opportunities enable row level security;
alter table public.activities enable row level security;
alter table public.tickets enable row level security;
alter table public.campaigns enable row level security;
alter table public.app_settings enable row level security;

-- Profiles policies
create policy "Profiles readable by authenticated users" on public.profiles
  for select to authenticated using (true);
create policy "Users can update own profile or admin can update any" on public.profiles
  for update to authenticated using (auth.uid() = id or public.is_admin());

-- Shared CRM policies (authenticated team read/insert; owner or admin update/delete)
create policy "Companies select" on public.companies for select to authenticated using (true);
create policy "Companies insert" on public.companies for insert to authenticated with check (true);
create policy "Companies update" on public.companies for update to authenticated using (owner_id = auth.uid() or owner_id is null or public.is_admin());
create policy "Companies delete" on public.companies for delete to authenticated using (owner_id = auth.uid() or owner_id is null or public.is_admin());

create policy "Contacts select" on public.contacts for select to authenticated using (true);
create policy "Contacts insert" on public.contacts for insert to authenticated with check (true);
create policy "Contacts update" on public.contacts for update to authenticated using (owner_id = auth.uid() or owner_id is null or public.is_admin());
create policy "Contacts delete" on public.contacts for delete to authenticated using (owner_id = auth.uid() or owner_id is null or public.is_admin());

create policy "Leads select" on public.leads for select to authenticated using (true);
create policy "Leads insert" on public.leads for insert to authenticated with check (true);
create policy "Leads update" on public.leads for update to authenticated using (assigned_to = auth.uid() or assigned_to is null or public.is_admin());
create policy "Leads delete" on public.leads for delete to authenticated using (assigned_to = auth.uid() or assigned_to is null or public.is_admin());

create policy "Opportunities select" on public.opportunities for select to authenticated using (true);
create policy "Opportunities insert" on public.opportunities for insert to authenticated with check (true);
create policy "Opportunities update" on public.opportunities for update to authenticated using (owner_id = auth.uid() or owner_id is null or public.is_admin());
create policy "Opportunities delete" on public.opportunities for delete to authenticated using (owner_id = auth.uid() or owner_id is null or public.is_admin());

create policy "Activities select" on public.activities for select to authenticated using (true);
create policy "Activities insert" on public.activities for insert to authenticated with check (true);
create policy "Activities update" on public.activities for update to authenticated using (assigned_to = auth.uid() or assigned_to is null or public.is_admin());
create policy "Activities delete" on public.activities for delete to authenticated using (assigned_to = auth.uid() or assigned_to is null or public.is_admin());

create policy "Tickets select" on public.tickets for select to authenticated using (true);
create policy "Tickets insert" on public.tickets for insert to authenticated with check (true);
create policy "Tickets update" on public.tickets for update to authenticated using (assigned_to = auth.uid() or assigned_to is null or public.is_admin());
create policy "Tickets delete" on public.tickets for delete to authenticated using (assigned_to = auth.uid() or assigned_to is null or public.is_admin());

create policy "Campaigns select" on public.campaigns for select to authenticated using (true);
create policy "Campaigns insert" on public.campaigns for insert to authenticated with check (true);
create policy "Campaigns update" on public.campaigns for update to authenticated using (owner_id = auth.uid() or owner_id is null or public.is_admin());
create policy "Campaigns delete" on public.campaigns for delete to authenticated using (owner_id = auth.uid() or owner_id is null or public.is_admin());

create policy "Settings select" on public.app_settings for select to authenticated using (true);
create policy "Settings update admin" on public.app_settings for update to authenticated using (public.is_admin());
