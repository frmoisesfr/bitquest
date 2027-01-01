-- Dedicated BitQuest project. Only invited users created via the register function may join.
create schema bq;
revoke all on schema bq from public, anon, authenticated;
create table bq.invites (code text primary key default replace(gen_random_uuid()::text,'-',''));
create table bq.members (
 id uuid primary key references auth.users(id) on delete cascade,
 alias text not null unique check (alias ~ '^[a-z0-9_-]{3,18}$'),
 teacher uuid references bq.members(id) on delete cascade,
 code text unique, revision integer not null default 0,
 profile jsonb, summary jsonb,
 check ((teacher is null) = (code is not null))
);
create index by_teacher on bq.members(teacher);
alter table bq.members enable row level security;
alter table bq.invites enable row level security;

-- A user cannot set app_metadata via signUp. Consume the invitation atomically.
-- GoTrue writes app_metadata after inserting auth.users, before committing.
create function bq.create_member() returns trigger language plpgsql security definer set search_path='' as $$
declare invitation text; owner_id uuid;
begin
 select raw_app_meta_data->>'bq_invite' into invitation from auth.users where id=new.id;
 if invitation is null or new.email is null or new.email !~ '^[a-z0-9_-]{3,18}@bitquest[.]invalid$' then raise exception 'Invitation required'; end if;
 delete from bq.invites where code=invitation;
 if not found then
   select id into owner_id from bq.members where code=invitation and teacher is null for share;
   if not found then raise exception 'Invalid invitation'; end if;
 end if;
 insert into bq.members(id, alias, teacher, code)
 values(new.id,split_part(new.email,'@',1),owner_id,case when owner_id is null then left(replace(gen_random_uuid()::text,'-',''),12) end);
 update auth.users set raw_app_meta_data = raw_app_meta_data - 'bq_invite' where id=new.id;
 return new;
end $$;
create constraint trigger bq_member after insert on auth.users deferrable initially deferred for each row execute function bq.create_member();

create function public.bq_me() returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('alias',alias,'code',code,'revision',revision,'profile',profile)
 from bq.members where id=auth.uid()
$$;
create function public.bq_save(expected integer, snapshot jsonb, stats jsonb) returns integer
language plpgsql security definer set search_path='' as $$
declare v integer;
begin
 if snapshot is null or stats is null or jsonb_typeof(snapshot)<>'object' or jsonb_typeof(stats)<>'object'
 or octet_length(snapshot::text)>524288 or octet_length(stats::text)>32768
 or not (stats ?& array['completed','attempts','correct','xp','last','history','skills'])
 or snapshot->'completed' is distinct from stats->'completed' or snapshot->'xp' is distinct from stats->'xp'
 or snapshot->'correct' is distinct from stats->'correct' or snapshot->'attempts' is distinct from stats->'attempts'
 or snapshot->'history' is distinct from stats->'history'
 then raise exception 'Invalid profile'; end if;
 update bq.members set profile=snapshot,summary=stats-'alias',revision=revision+1
 where id=auth.uid() and teacher is not null and revision=expected returning revision into v;
 if not found then raise exception 'Conflict' using errcode='40001'; end if;
 return v;
end $$;
create function public.bq_class() returns table(alias text, summary jsonb)
language sql stable security definer set search_path='' as $$
 select m.alias,m.summary from bq.members m where m.teacher=auth.uid() order by m.alias
$$;
create function public.bq_rotate() returns text language sql security definer set search_path='' as $$
 update bq.members set code=left(replace(gen_random_uuid()::text,'-',''),12)
 where id=auth.uid() and teacher is null returning code
$$;
revoke all on all functions in schema bq from public,anon,authenticated;
revoke all on function public.bq_me(),public.bq_save(integer,jsonb,jsonb),public.bq_class(),public.bq_rotate() from public,anon,authenticated;
grant execute on function public.bq_me(),public.bq_save(integer,jsonb,jsonb),public.bq_class(),public.bq_rotate() to authenticated;
