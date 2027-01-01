begin;
create table bq.groups (
 id uuid primary key default gen_random_uuid(),
 owner_id uuid not null references bq.members(id) on delete cascade,
 title text not null check(length(trim(title)) between 1 and 48),
 code text unique not null default left(replace(gen_random_uuid()::text,'-',''),12),
 unique(owner_id,title),unique(id,owner_id)
);
alter table bq.groups enable row level security;
alter table bq.members add column class_id uuid,
 add constraint own_group foreign key(class_id,teacher) references bq.groups(id,owner_id);
insert into bq.groups(owner_id,title,code) select id,'01',code from bq.members where teacher is null;
update bq.members m set class_id=g.id from bq.groups g where g.owner_id=m.teacher;
create index class_members on bq.members(class_id);

create or replace function bq.create_member() returns trigger language plpgsql security definer set search_path='' as $$
declare invitation text; owner uuid; gid uuid; newcode text;
begin
 select raw_app_meta_data->>'bq_invite' into invitation from auth.users where id=new.id;
 if invitation is null or new.email is null or new.email !~ '^[a-z0-9_-]{3,18}@bitquest[.]invalid$' then raise exception 'Invitation required'; end if;
 delete from bq.invites where code=invitation;
 if found then
  newcode:=left(replace(gen_random_uuid()::text,'-',''),12);
 else
  select id,owner_id into gid,owner from bq.groups where code=invitation for share;
  if not found then raise exception 'Invalid invitation'; end if;
 end if;
 insert into bq.members(id, alias, teacher, code,class_id)
 values(new.id,split_part(new.email,'@',1),owner,newcode,gid);
 if owner is null then insert into bq.groups(owner_id,title,code) values(new.id,'01',newcode);end if;
 update auth.users set raw_app_meta_data=raw_app_meta_data-'bq_invite' where id=new.id;
 return new;
end $$;

create or replace function public.bq_rotate() returns text language plpgsql security definer set search_path='' as $$
declare oldcode text; fresh text;
begin
 select code into oldcode from bq.members where id=auth.uid() and teacher is null for update;
 if not found then return null;end if;
 update bq.groups set code=default where owner_id=auth.uid() and code=oldcode returning code into fresh;
 update bq.members set code=fresh where id=auth.uid();
 return fresh;
end $$;

create table bq.tasks(
 id uuid primary key default gen_random_uuid(),
 class_id uuid references bq.groups(id) on delete cascade not null,
 topic text not null check(topic ~ '^[a-z-]{2,24}$'),
 due date not null, created timestamptz not null default now(), archived boolean not null default false
);
create index class_tasks on bq.tasks(class_id);
create table bq.results(
 task uuid references bq.tasks(id) on delete cascade,
 student uuid references bq.members(id) on delete cascade,
 hits integer not null check(hits between 1 and 3),finished timestamptz,
 primary key(task,student)
);
create table bq.recovery(
 student uuid primary key references bq.members(id) on delete cascade,
 token uuid unique not null default gen_random_uuid(),expires timestamptz not null default now()+interval '15 minutes'
);
alter table bq.tasks enable row level security;
alter table bq.results enable row level security;
alter table bq.recovery enable row level security;

create function bq.credit() returns trigger language plpgsql security definer set search_path='' as $$
declare t record;
begin
 for t in select id,topic from bq.tasks where class_id=new.class_id and not archived loop
 if coalesce((new.profile->'journal'->t.topic->>'correct')::integer,0)>coalesce((old.profile->'journal'->t.topic->>'correct')::integer,0) then
 insert into bq.results as r(task,student,hits,finished)
 select t.id,new.id,n,case when n=3 then now() end from
 (select least(3,(new.profile->'journal'->t.topic->>'correct')::integer-coalesce((old.profile->'journal'->t.topic->>'correct')::integer,0)) n) delta
 on conflict(task,student) do update set hits=least(3,r.hits+excluded.hits),
 finished=case when r.hits+excluded.hits>=3 then coalesce(r.finished,now()) end where r.hits<3;
 end if;
 end loop;
 return new;
end $$;
create trigger bq_credit after update of profile on bq.members for each row execute function bq.credit();

create function public.bq_workspace() returns jsonb language sql stable security definer set search_path='' as $$
 select coalesce(jsonb_agg(jsonb_build_object('id',g.id,'title',g.title,'code',case when me.id=g.owner_id then g.code end,
 'students',coalesce((select jsonb_agg(s.alias order by s.alias) from bq.members s where s.class_id=g.id and g.owner_id=me.id),'[]'::jsonb),
 'tasks',coalesce((select jsonb_agg(jsonb_build_object('id',t.id,'topic',t.topic,'due',t.due,
 'results',coalesce((select jsonb_object_agg(s.alias,jsonb_build_object('hits',r.hits,'finished',r.finished))
 from bq.results r join bq.members s on s.id=r.student where r.task=t.id and s.class_id=g.id and (me.id=g.owner_id or me.id=s.id)),'{}'::jsonb)) order by t.due)
 from bq.tasks t where t.class_id=g.id and not t.archived),'[]'::jsonb)) order by g.title),'[]'::jsonb)
 from bq.members me join bq.groups g on g.owner_id=me.id or g.id=me.class_id where me.id=auth.uid()
$$;
create function public.bq_manage(action text, gid uuid, val text, extra text default '') returns text language plpgsql security definer set search_path='' as $$
declare uid uuid:=auth.uid(); result text; member uuid; oldcode text;
begin
 if not exists(select 1 from bq.members where id=uid and teacher is null) then raise exception 'Teacher required';end if;
 if action='create' then
 insert into bq.groups(owner_id,title) values(uid,trim(val)) returning id into result;return result;
 end if;
 select code into oldcode from bq.groups where id=gid and owner_id=uid for update;
 if not found then raise exception 'Invalid group';end if;
 case action
 when 'rename' then update bq.groups set title=trim(val) where id=gid;
 when 'rotate' then
 update bq.groups set code=default where id=gid returning code into result;
 update bq.members set code=result where id=uid and code=oldcode;
 when 'assign' then
 if extra::date < current_date-1 then raise exception 'Date';end if;
 insert into bq.tasks(class_id,topic,due) values(gid,val,extra::date);
 when 'archive' then update bq.tasks set archived=true where id=val::uuid and class_id=gid;
 when 'move' then
 update bq.members set class_id=gid where teacher=uid and alias=val;
 if not found then raise exception 'Unknown student';end if;
 when 'recover' then
 select id into member from bq.members where class_id=gid and teacher=uid and alias=val;
 if not found then raise exception 'Unknown student';end if;
 insert into bq.recovery(student) values(member) on conflict(student) do update set token=default,expires=default returning token into result;
 else raise exception 'Invalid operation';
 end case;
 return result;
end $$;
create function public.bq_redeem(handle text, ticket uuid) returns uuid language sql security definer set search_path='' as $$
 delete from bq.recovery r using bq.members m where m.id=r.student and m.teacher is not null and m.alias=handle and r.token=ticket and r.expires>now() returning r.student
$$;
revoke all on function bq.credit(),public.bq_workspace(),public.bq_manage(text,uuid,text,text),public.bq_redeem(text,uuid) from public,anon,authenticated;
grant execute on function public.bq_workspace(),public.bq_manage(text,uuid,text,text) to authenticated;
grant execute on function public.bq_redeem(text,uuid) to service_role;
commit;
