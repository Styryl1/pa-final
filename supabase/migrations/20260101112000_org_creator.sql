alter table api.organizations
  add column created_by uuid not null default auth.uid() references auth.users(id);

create or replace function api.set_created_by()
returns trigger
language plpgsql
as $$
begin
  if new.created_by is null then
    new.created_by = auth.uid();
  end if;
  return new;
end;
$$;

create trigger organizations_set_created_by
before insert on api.organizations
for each row execute function api.set_created_by();

drop policy if exists orgs_select on api.organizations;
drop policy if exists orgs_insert on api.organizations;

create policy orgs_select
on api.organizations
for select
using (
  created_by = auth.uid()
  or exists (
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
  created_by = auth.uid()
);

drop policy if exists org_members_insert on api.org_members;

create policy org_members_insert
on api.org_members
for insert
with check (
  (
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
  )
  or (
    org_members.user_id = auth.uid()
    and org_members.role = 'owner'
    and exists (
      select 1
      from api.organizations o
      where o.id = org_members.org_id
        and o.created_by = auth.uid()
    )
  )
);
