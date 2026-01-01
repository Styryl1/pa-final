create or replace function api.user_has_role(org_id uuid, roles api.org_role[])
returns boolean
language sql
security definer
set search_path = api, public, auth
as $$
  select exists (
    select 1
    from api.org_members m
    where m.org_id = $1
      and m.user_id = auth.uid()
      and m.role = any($2)
  );
$$;

alter function api.user_has_role(uuid, api.org_role[])
  set row_security = off;

-- Replace org_members policies to avoid recursion

drop policy if exists org_members_select on api.org_members;
drop policy if exists org_members_insert on api.org_members;
drop policy if exists org_members_update on api.org_members;
drop policy if exists org_members_delete on api.org_members;

create policy org_members_select
on api.org_members
for select
using (
  user_id = auth.uid()
  or api.user_has_role(org_members.org_id, array['owner','admin']::api.org_role[])
);

create policy org_members_insert
on api.org_members
for insert
with check (
  (
    org_members.user_id = auth.uid()
    and org_members.role = 'owner'
    and exists (
      select 1
      from api.organizations o
      where o.id = org_members.org_id
        and o.created_by = auth.uid()
    )
  )
  or api.user_has_role(org_members.org_id, array['owner']::api.org_role[])
  or (
    api.user_has_role(org_members.org_id, array['admin']::api.org_role[])
    and org_members.role <> 'owner'
  )
);

create policy org_members_update
on api.org_members
for update
using (
  api.user_has_role(org_members.org_id, array['owner']::api.org_role[])
  or (
    api.user_has_role(org_members.org_id, array['admin']::api.org_role[])
    and org_members.role <> 'owner'
  )
);

create policy org_members_delete
on api.org_members
for delete
using (
  api.user_has_role(org_members.org_id, array['owner']::api.org_role[])
  or api.user_has_role(org_members.org_id, array['admin']::api.org_role[])
);
