create extension if not exists "pgcrypto";

create schema if not exists api;

create type api.org_role as enum ('owner', 'admin', 'tech', 'viewer');
create type api.job_status as enum ('open', 'scheduled', 'assigned', 'in_progress', 'completed', 'canceled');
create type api.job_urgency as enum ('low', 'normal', 'high', 'urgent');
create type api.invoice_status as enum ('draft', 'sent', 'paid', 'overdue', 'void');
create type api.payment_status as enum ('pending', 'succeeded', 'failed', 'refunded');

create table api.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table api.org_members (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references api.organizations(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  role api.org_role not null default 'tech',
  created_at timestamptz not null default now(),
  unique (org_id, user_id)
);

create table api.customers (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references api.organizations(id) on delete cascade,
  name text not null,
  email text,
  phone text,
  address_line1 text,
  city text,
  postal_code text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table api.jobs (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references api.organizations(id) on delete cascade,
  customer_id uuid references api.customers(id) on delete set null,
  title text not null,
  description text,
  status api.job_status not null default 'open',
  urgency api.job_urgency not null default 'normal',
  scheduled_start timestamptz,
  scheduled_end timestamptz,
  location_line1 text,
  location_city text,
  location_postal_code text,
  assigned_user_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table api.job_events (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references api.organizations(id) on delete cascade,
  job_id uuid not null references api.jobs(id) on delete cascade,
  event_type text not null,
  payload jsonb,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table api.job_notes (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references api.organizations(id) on delete cascade,
  job_id uuid not null references api.jobs(id) on delete cascade,
  body text not null,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table api.invoices (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references api.organizations(id) on delete cascade,
  job_id uuid references api.jobs(id) on delete set null,
  customer_id uuid references api.customers(id) on delete set null,
  number text,
  status api.invoice_status not null default 'draft',
  total_cents integer not null default 0,
  currency text not null default 'EUR',
  issued_at date,
  due_at date,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table api.invoice_lines (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references api.organizations(id) on delete cascade,
  invoice_id uuid not null references api.invoices(id) on delete cascade,
  description text not null,
  quantity numeric(10,2) not null default 1,
  unit_price_cents integer not null,
  total_cents integer not null,
  created_at timestamptz not null default now()
);

create table api.payments (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references api.organizations(id) on delete cascade,
  invoice_id uuid not null references api.invoices(id) on delete cascade,
  amount_cents integer not null,
  status api.payment_status not null default 'pending',
  provider text,
  provider_reference text,
  paid_at timestamptz,
  created_at timestamptz not null default now()
);

create or replace function api.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create trigger organizations_set_updated_at
before update on api.organizations
for each row execute function api.set_updated_at();

create trigger customers_set_updated_at
before update on api.customers
for each row execute function api.set_updated_at();

create trigger jobs_set_updated_at
before update on api.jobs
for each row execute function api.set_updated_at();

create trigger invoices_set_updated_at
before update on api.invoices
for each row execute function api.set_updated_at();

create index org_members_user_id_idx on api.org_members (user_id);
create index customers_org_id_idx on api.customers (org_id);
create index jobs_org_id_idx on api.jobs (org_id);
create index jobs_status_idx on api.jobs (status);
create index invoices_org_id_idx on api.invoices (org_id);
create index invoice_lines_invoice_id_idx on api.invoice_lines (invoice_id);
create index payments_invoice_id_idx on api.payments (invoice_id);

alter table api.organizations enable row level security;
alter table api.org_members enable row level security;
alter table api.customers enable row level security;
alter table api.jobs enable row level security;
alter table api.job_events enable row level security;
alter table api.job_notes enable row level security;
alter table api.invoices enable row level security;
alter table api.invoice_lines enable row level security;
alter table api.payments enable row level security;

create policy orgs_select
on api.organizations
for select
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = organizations.id
      and m.user_id = auth.uid()
  )
);

create policy orgs_insert
on api.organizations
for insert
with check (
  exists (
    select 1
    from api.org_members m
    where m.org_id = organizations.id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy orgs_update
on api.organizations
for update
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = organizations.id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy orgs_delete
on api.organizations
for delete
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = organizations.id
      and m.user_id = auth.uid()
      and m.role = 'owner'
  )
);

create policy org_members_select
on api.org_members
for select
using (
  user_id = auth.uid()
  or exists (
    select 1
    from api.org_members m
    where m.org_id = org_members.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy org_members_insert
on api.org_members
for insert
with check (
  exists (
    select 1
    from api.org_members m
    where m.org_id = org_members.org_id
      and m.user_id = auth.uid()
      and (
        m.role = 'owner'
        or (m.role = 'admin' and org_members.role <> 'owner')
      )
  )
);

create policy org_members_update
on api.org_members
for update
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = org_members.org_id
      and m.user_id = auth.uid()
      and (
        m.role = 'owner'
        or (m.role = 'admin' and org_members.role <> 'owner')
      )
  )
);

create policy org_members_delete
on api.org_members
for delete
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = org_members.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy customers_select
on api.customers
for select
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = customers.org_id
      and m.user_id = auth.uid()
  )
);

create policy customers_insert
on api.customers
for insert
with check (
  exists (
    select 1
    from api.org_members m
    where m.org_id = customers.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin', 'tech')
  )
);

create policy customers_update
on api.customers
for update
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = customers.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin', 'tech')
  )
);

create policy customers_delete
on api.customers
for delete
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = customers.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy jobs_select
on api.jobs
for select
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = jobs.org_id
      and m.user_id = auth.uid()
  )
);

create policy jobs_insert
on api.jobs
for insert
with check (
  exists (
    select 1
    from api.org_members m
    where m.org_id = jobs.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin', 'tech')
  )
);

create policy jobs_update
on api.jobs
for update
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = jobs.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin', 'tech')
  )
);

create policy jobs_delete
on api.jobs
for delete
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = jobs.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy job_events_select
on api.job_events
for select
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = job_events.org_id
      and m.user_id = auth.uid()
  )
);

create policy job_events_insert
on api.job_events
for insert
with check (
  exists (
    select 1
    from api.org_members m
    where m.org_id = job_events.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin', 'tech')
  )
);

create policy job_events_update
on api.job_events
for update
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = job_events.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy job_events_delete
on api.job_events
for delete
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = job_events.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy job_notes_select
on api.job_notes
for select
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = job_notes.org_id
      and m.user_id = auth.uid()
  )
);

create policy job_notes_insert
on api.job_notes
for insert
with check (
  exists (
    select 1
    from api.org_members m
    where m.org_id = job_notes.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin', 'tech')
  )
);

create policy job_notes_update
on api.job_notes
for update
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = job_notes.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy job_notes_delete
on api.job_notes
for delete
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = job_notes.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy invoices_select
on api.invoices
for select
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = invoices.org_id
      and m.user_id = auth.uid()
  )
);

create policy invoices_insert
on api.invoices
for insert
with check (
  exists (
    select 1
    from api.org_members m
    where m.org_id = invoices.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy invoices_update
on api.invoices
for update
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = invoices.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy invoices_delete
on api.invoices
for delete
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = invoices.org_id
      and m.user_id = auth.uid()
      and m.role = 'owner'
  )
);

create policy invoice_lines_select
on api.invoice_lines
for select
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = invoice_lines.org_id
      and m.user_id = auth.uid()
  )
);

create policy invoice_lines_insert
on api.invoice_lines
for insert
with check (
  exists (
    select 1
    from api.org_members m
    where m.org_id = invoice_lines.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy invoice_lines_update
on api.invoice_lines
for update
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = invoice_lines.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy invoice_lines_delete
on api.invoice_lines
for delete
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = invoice_lines.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy payments_select
on api.payments
for select
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = payments.org_id
      and m.user_id = auth.uid()
  )
);

create policy payments_insert
on api.payments
for insert
with check (
  exists (
    select 1
    from api.org_members m
    where m.org_id = payments.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy payments_update
on api.payments
for update
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = payments.org_id
      and m.user_id = auth.uid()
      and m.role in ('owner', 'admin')
  )
);

create policy payments_delete
on api.payments
for delete
using (
  exists (
    select 1
    from api.org_members m
    where m.org_id = payments.org_id
      and m.user_id = auth.uid()
      and m.role = 'owner'
  )
);

grant usage on schema api to authenticated;
grant select, insert, update, delete on all tables in schema api to authenticated;
grant usage, select on all sequences in schema api to authenticated;

alter default privileges in schema api
  grant select, insert, update, delete on tables to authenticated;

alter default privileges in schema api
  grant usage, select on sequences to authenticated;
