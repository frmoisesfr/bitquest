begin;
create table bq.projects(
 id uuid primary key default gen_random_uuid(),class_id uuid not null references bq.groups(id) on delete cascade,
 title text not null check(length(trim(title)) between 1 and 60),brief text not null check(length(trim(brief)) between 1 and 1500),
 due date not null,level int not null check(level between 1 and 3),tries int not null check(tries between 1 and 10),
 rubric text not null check(length(rubric)<=500),samples jsonb not null,hidden jsonb not null,archived boolean not null default false
);
create index bq_project_group on bq.projects(class_id);
create table bq.work(
 project uuid references bq.projects(id) on delete cascade,student uuid references bq.members(id) on delete cascade,
 source text not null check(length(trim(source)) between 1 and 6000),attempt int not null,stamp timestamptz not null default now(),
 grade numeric(4,2) check(grade between 0 and 10),feedback text check(length(feedback)<=1200),
 primary key(project,student,attempt)
);
create table bq.awards(
 token uuid primary key default gen_random_uuid(),owner_id uuid not null references bq.members(id) on delete cascade,
 student uuid not null references bq.members(id) on delete cascade,track int not null check(track between 0 and 6),
 issued date not null default current_date,score int not null check(score between 0 and 100),unique(student,track)
);
create table bq.ranking(
 class_id uuid references bq.groups(id) on delete cascade,student uuid references bq.members(id) on delete cascade,
 primary key(class_id,student)
);
alter table bq.projects enable row level security;
alter table bq.work enable row level security;
alter table bq.awards enable row level security;
alter table bq.ranking enable row level security;
create function public.bq_verify(ticket uuid) returns jsonb language sql stable security definer set search_path='' as $$
 select jsonb_build_object('alias',m.alias,'track',a.track,'issued',a.issued,'score',a.score)
 from bq.awards a join bq.members m on a.student=m.id where a.token=ticket
$$;
revoke all on function public.bq_verify(uuid) from public;
grant execute on function public.bq_verify(uuid) to anon,authenticated;
create function public.bq_studio(action text,gid uuid,args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
declare
 uid uuid:=auth.uid(); boss boolean; learner boolean; target uuid; task bq.projects; n int; checks jsonb; item jsonb; award uuid;
begin
 select exists(select 1 from bq.groups where owner_id=uid and id=gid) into boss;
 select exists(select 1 from bq.members where id=uid and class_id=gid) into learner;
 if not (boss or learner) then raise exception 'Group';end if;
 if action='list' then
 return jsonb_build_object(
 'awards',(select coalesce(jsonb_agg((to_jsonb(a)-'student')||jsonb_build_object('alias',m.alias)),'[]') from
 (select token,track,issued,score,student from bq.awards) a join bq.members m on a.student=m.id where m.class_id=gid and (boss or m.id=uid)),
 'ranking',(select coalesce(jsonb_agg(jsonb_build_object('alias',m.alias,'xp',coalesce(m.summary->'xp','0'))),'[]') from bq.ranking r join bq.members m on r.student=m.id and r.class_id=m.class_id where r.class_id=gid and (boss or exists(select 1 from bq.ranking where student=uid and class_id=gid))),
 'projects',(select coalesce(jsonb_agg((to_jsonb(p)-'hidden'-'class_id')||jsonb_build_object('hidden',case when boss then p.hidden else '[]'::jsonb end,
 'work',(select coalesce(jsonb_agg((to_jsonb(w)-'student'-'project')||jsonb_build_object('alias',m.alias) order by w.stamp desc),'[]')
 from bq.work w join bq.members m on m.id=w.student where w.project=p.id and m.class_id=gid and (boss or w.student=uid))) order by p.due,p.title),'[]')
 from bq.projects p where p.class_id=gid and not p.archived));
 end if;
 if action='rank' and learner then
 if (args->>'join')::boolean then insert into bq.ranking values(gid,uid) on conflict do nothing;
 else delete from bq.ranking where class_id=gid and student=uid; end if;
 return 'true';
 end if;
 if boss and action='create' then
 foreach checks in array array[args->'samples',args->'hidden'] loop
 if jsonb_typeof(checks) is distinct from 'array' or jsonb_array_length(checks)>5 then raise exception 'Tests';end if;
 for item in select value from jsonb_array_elements(checks) loop
 if jsonb_typeof(item->'input') is distinct from 'string' or jsonb_typeof(item->'out') is distinct from 'string' or length(item::text)>1050 then raise exception 'Case';end if;
 end loop;
 end loop;
 if jsonb_array_length(args->'samples')<1 then raise exception 'Empty';end if;
 insert into bq.projects(class_id,title,brief,due,level,tries,rubric,samples,hidden)
 values(gid,args->>'title',args->>'brief',(args->>'due')::date,(args->>'level')::int,(args->>'tries')::int,args->>'rubric',args->'samples',args->'hidden') returning * into task;
 return to_jsonb(task.id);
 end if;
 if boss and action in ('award','grade','revoke') then
 select id into target from bq.members where class_id=gid and teacher=uid and alias=args->>'alias';
 if not found then raise exception 'Student';end if;
 if action='award' then
 insert into bq.awards(owner_id,student,track,score) values(uid,target,(args->>'track')::int,(args->>'score')::int)
 returning token into award;return to_jsonb(award);
 elsif action='revoke' then
 delete from bq.awards where owner_id=uid and student=target and token=(args->>'token')::uuid;return 'true';
 end if;
 end if;
 select * into task from bq.projects where id=(args->>'id')::uuid and class_id=gid and not archived for update;
 if not found then raise exception 'Project';end if;
 if action='archive' and boss then update bq.projects set archived=true where id=task.id;return 'true';end if;
 if action='submit' and learner then
 select count(*) into n from bq.work where student=uid and project=task.id;
 if n>=task.tries then raise exception 'Attempts';end if;
 insert into bq.work(project,student,attempt,source) values(task.id,uid,n+1,args->>'source');
 return to_jsonb(n+1);
 end if;
 if boss and action='grade' and args->>'grade' is not null then
 update bq.work set grade=(args->>'grade')::numeric,feedback=args->>'feedback'
 where project=task.id and student=target and attempt=(args->>'attempt')::int;
 if not found then raise exception 'Submission';end if;
 return 'true';
 end if;
 raise exception 'Invalid request';
end $$;
revoke all on function public.bq_studio(text,uuid,jsonb) from public,anon;
grant execute on function public.bq_studio(text,uuid,jsonb) to authenticated;
commit;
