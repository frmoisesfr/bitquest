begin;
create table bq.assessments(
 id uuid primary key default gen_random_uuid(),class_id uuid not null references bq.groups(id) on delete cascade,
 title text not null check(length(trim(title)) between 1 and 60), due date not null, exam boolean not null,
 difficulty int not null check(difficulty between 1 and 3), spec jsonb not null, archived boolean not null default false
);
create index class_assessments on bq.assessments(class_id);
create table bq.papers(
 assessment uuid references bq.assessments(id) on delete cascade,student uuid references bq.members(id) on delete cascade,
 questions jsonb not null,solutions jsonb not null,answers jsonb,marks jsonb,grade numeric(4,2),submitted timestamptz,
 primary key(assessment,student)
);
alter table bq.assessments enable row level security;
alter table bq.papers enable row level security;
create function public.bq_assess(action text,gid uuid,args jsonb default '{}') returns jsonb
language plpgsql security definer set search_path='' as $$
<<operation>>
declare
 who uuid:=auth.uid(); owner_ok boolean; member boolean; sheet bq.assessments; paper bq.papers;
 item jsonb; spec jsonb; keys jsonb:='[]'; qs jsonb:='[]'; marks jsonb:='[]';
 a int; b int; c int; i int:=0; weight int; total int:=0; points int:=0; correct boolean; answer int; kind text;
begin
 select owner_id=who into owner_ok from bq.groups where id=gid;
 select exists(select 1 from bq.members where id=who and class_id=gid) into member;
 if not (coalesce(owner_ok,false) or member) then raise exception 'Group';end if;
 if action='list' then
 return (select coalesce(jsonb_agg(jsonb_build_object('id',s.id,'title',s.title,'due',s.due,'exam',s.exam,'level',s.difficulty,'spec',s.spec,
 'results',coalesce((select jsonb_object_agg(m.alias,jsonb_build_object('grade',p.grade,'date',p.submitted,'marks',p.marks,'questions',p.questions,'answers',p.answers))
 from bq.papers p join bq.members m on m.id=p.student where p.assessment=s.id and m.class_id=gid and (owner_ok or m.id=who) and p.submitted is not null),'{}'::jsonb)) order by s.due,s.title),'[]'::jsonb)
 from bq.assessments s where s.class_id=gid and not s.archived);
 end if;
 if owner_ok and action='remove' then
 update bq.members set class_id=null where bq.members.teacher=operation.who and class_id=gid and alias=args->>'alias';
 if not found then raise exception 'Student';end if;
 return 'true';
 end if;
 if owner_ok and action='create' then
 spec:=args->'spec';
 if jsonb_typeof(spec) is distinct from 'array' or jsonb_array_length(spec) not between 1 and 20 or (args->>'due')::date<current_date-1 then raise exception 'Spec';end if;
 for item in select value from jsonb_array_elements(spec) loop
 if coalesce(item->>'topic','') not in ('length','ones','bin-dec','bytes','alu','math','sequence','input','trace','assign','operator','swap','branch','times','counter','sum','while')
 or coalesce((item->>'weight')::int,0) not between 1 and 10 then raise exception 'Question';end if;
 end loop;
 insert into bq.assessments(class_id,title,due,exam,difficulty,spec)
 values(gid,trim(args->>'title'),(args->>'due')::date,(args->>'exam')::boolean,(args->>'level')::int,spec) returning * into sheet;
 return to_jsonb(sheet.id);
 end if;
 select * into sheet from bq.assessments where id=(args->>'id')::uuid and class_id=gid and not archived for share;
 if not found then raise exception 'Assessment';end if;
 if action='archive' and owner_ok then
 update bq.assessments set archived=true where id=sheet.id;
 return 'true';
 end if;
 if not member then raise exception 'Enrollment';end if;
 if action='start' then
 for item in select value from jsonb_array_elements(sheet.spec) loop
 a:=1+floor(random()*(case sheet.difficulty when 1 then 5 when 2 then 12 else 30 end));
 b:=1+floor(random()*(case sheet.difficulty when 1 then 4 when 2 then 10 else 16 end));
 c:=1+floor(random()*sheet.difficulty*3);
 kind:=item->>'topic';
 if kind in ('length','ones','bin-dec') then
 b:=3+sheet.difficulty+floor(random()*sheet.difficulty);
 a:=floor(random()*power(2,b));
 end if;
 answer:=case kind
 when 'length' then b when 'ones' then length(replace((a::bit(16))::text,'0','')) when 'bin-dec' then a
 when 'bytes' then a*8 when 'alu' then a+b when 'math' then (256+a+b-c)%256
 when 'sequence' then (a+b)*c when 'input' then a+b when 'trace' then b when 'assign' then a+b
 when 'operator' then a+b*c when 'swap' then a when 'branch' then case when a>=b then b+1 else b+2 end
 when 'times' then c*b when 'counter' then a+c*b when 'sum' then c*(c+1)/2 when 'while' then a+c end;
 qs:=qs||jsonb_build_array(case when kind in ('length','ones','bin-dec') then jsonb_build_array(right(a::bit(16)::text,b))
 when kind='trace' then jsonb_build_array(a,a+b) else jsonb_build_array(a,b,c) end);
 keys:=keys||jsonb_build_array(answer);
 end loop;
 insert into bq.papers(assessment,student,questions,solutions) values(sheet.id,who,qs,keys) on conflict do nothing;
 end if;
 select * into paper from bq.papers where assessment=sheet.id and student=who for update;
 if not found or paper.submitted is not null then raise exception 'Unavailable';end if;
 if action='start' then return paper.questions;end if;
 if action<>'submit' or action is null or jsonb_typeof(args->'answers') is distinct from 'array' or jsonb_array_length(args->'answers')<>jsonb_array_length(sheet.spec) then raise exception 'Answers';end if;
 for item in select value from jsonb_array_elements(sheet.spec) loop
 if coalesce(args->'answers'->>i,'') !~ '^[0-9]{1,6}$' then raise exception 'Integer';end if;
 correct:=(args->'answers'->>i)::int=(paper.solutions->>i)::int;
 weight:=(item->>'weight')::int;total:=total+weight;
 if correct then points:=points+weight;end if;
 marks:=marks||jsonb_build_array(correct);i:=i+1;
 end loop;
 update bq.papers set answers=args->'answers',marks=operation.marks,grade=round(10.0*points/total,2),submitted=now()
 where assessment=sheet.id and student=who returning * into paper;
 return to_jsonb(paper.grade);
end $$;
revoke all on function public.bq_assess(text,uuid,jsonb) from public,anon;
grant execute on function public.bq_assess(text,uuid,jsonb) to authenticated;
commit;
