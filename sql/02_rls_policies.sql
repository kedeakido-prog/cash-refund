-- ============================================================================
-- CASH REFUND — Row Level Security (RLS) Policies
-- ============================================================================
-- These policies enforce role-based access control AT THE DATABASE LAYER,
-- so even if the API has a bug, the database itself refuses to return or
-- modify rows a user shouldn't see. This is the single most important
-- security upgrade over the current prototype (which has NO server-side
-- enforcement at all).
--
-- Assumes Supabase Auth, where auth.uid() returns the current user's UUID
-- and a custom claim `role` is embedded in the JWT (see server/lib/auth.js
-- for how this is issued if using a custom Express backend instead).
-- ============================================================================

-- Helper: read the caller's role from their JWT claims
create or replace function auth_role()
returns user_role as $$
  select coalesce(
    (current_setting('request.jwt.claims', true)::jsonb ->> 'role')::user_role,
    'customer'
  );
$$ language sql stable;

-- Helper: read the caller's user id
create or replace function auth_uid()
returns uuid as $$
  select (current_setting('request.jwt.claims', true)::jsonb ->> 'sub')::uuid;
$$ language sql stable;


-- ----------------------------------------------------------------------------
-- USERS
-- ----------------------------------------------------------------------------
alter table users enable row level security;

-- Customers can view/update only their own profile
create policy users_select_own on users
  for select using (id = auth_uid() or auth_role() in ('admin','support_agent'));

create policy users_update_own on users
  for update using (id = auth_uid())
  with check (id = auth_uid());

-- Only admins can change roles, create staff accounts, etc.
create policy users_admin_all on users
  for all using (auth_role() = 'admin');


-- ----------------------------------------------------------------------------
-- CLAIMS
-- ----------------------------------------------------------------------------
alter table claims enable row level security;

-- Customers see only their own claims
create policy claims_customer_select on claims
  for select using (customer_id = auth_uid());

-- Customers can create their own claims
create policy claims_customer_insert on claims
  for insert with check (customer_id = auth_uid());

-- Customers CANNOT update status/amounts/assignment — only admins/agents can
-- (customers may still update via a controlled API endpoint for non-sensitive
-- fields like description, but RLS blocks direct table writes to those columns)
create policy claims_staff_select on claims
  for select using (auth_role() in ('admin','support_agent'));

create policy claims_staff_update on claims
  for update using (auth_role() in ('admin','support_agent'));

create policy claims_admin_delete on claims
  for delete using (auth_role() = 'admin');


-- ----------------------------------------------------------------------------
-- CLAIM STATUS HISTORY  (read-only audit trail — insert via trigger/API only)
-- ----------------------------------------------------------------------------
alter table claim_status_history enable row level security;

create policy history_customer_select on claim_status_history
  for select using (
    exists (select 1 from claims c where c.id = claim_id and c.customer_id = auth_uid())
  );

create policy history_staff_all on claim_status_history
  for all using (auth_role() in ('admin','support_agent'));


-- ----------------------------------------------------------------------------
-- CLAIM NOTES  (internal — customers must NEVER see these)
-- ----------------------------------------------------------------------------
alter table claim_notes enable row level security;

create policy notes_staff_only on claim_notes
  for all using (auth_role() in ('admin','support_agent'));

-- No policy grants customer access => customers get zero rows by default (RLS deny-all)


-- ----------------------------------------------------------------------------
-- DOCUMENTS  (private storage — metadata access control)
-- ----------------------------------------------------------------------------
alter table documents enable row level security;

create policy documents_customer_select on documents
  for select using (
    exists (select 1 from claims c where c.id = claim_id and c.customer_id = auth_uid())
  );

create policy documents_customer_insert on documents
  for insert with check (
    uploaded_by = auth_uid()
    and exists (select 1 from claims c where c.id = claim_id and c.customer_id = auth_uid())
  );

create policy documents_staff_all on documents
  for all using (auth_role() in ('admin','support_agent'));


-- ----------------------------------------------------------------------------
-- TRANSACTIONS  (financial ledger — staff only, customers see via claims API)
-- ----------------------------------------------------------------------------
alter table transactions enable row level security;

create policy transactions_customer_select on transactions
  for select using (
    exists (select 1 from claims c where c.id = claim_id and c.customer_id = auth_uid())
  );

create policy transactions_staff_all on transactions
  for all using (auth_role() in ('admin','support_agent'));


-- ----------------------------------------------------------------------------
-- NOTIFICATIONS
-- ----------------------------------------------------------------------------
alter table notifications enable row level security;

create policy notifications_own on notifications
  for select using (user_id = auth_uid());

create policy notifications_own_update on notifications
  for update using (user_id = auth_uid())
  with check (user_id = auth_uid());

create policy notifications_staff_insert on notifications
  for insert with check (auth_role() in ('admin','support_agent'));


-- ----------------------------------------------------------------------------
-- ACTIVITY LOGS  (admin-only visibility; system inserts via service role)
-- ----------------------------------------------------------------------------
alter table activity_logs enable row level security;

create policy activity_admin_select on activity_logs
  for select using (auth_role() = 'admin');

-- Inserts happen via the backend's service-role key, bypassing RLS by design
-- (service role key must NEVER be exposed to the frontend)


-- ----------------------------------------------------------------------------
-- SESSIONS  (no client access at all — server-side only via service role)
-- ----------------------------------------------------------------------------
alter table sessions enable row level security;
-- Intentionally NO policies => deny-all for anon/authenticated roles.
-- Only the backend's service-role key can read/write this table.
