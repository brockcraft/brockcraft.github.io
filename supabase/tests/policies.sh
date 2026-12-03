#!/bin/bash
# Policy tests for 001_showcase.sql. Run against a throwaway local Postgres
# after loading mock_supabase.sql and the migration. Uses fake users only.
P="psql ${PGARGS:--h /var/tmp/pgt -p 5499 -U postgres} -q -At"
A=11111111-1111-1111-1111-111111111111; B=22222222-2222-2222-2222-222222222222
pass=0; fail=0
t() { # name expect(ok|err) role sub email sql
  local name=$1 exp=$2 role=$3 sub=$4 email=$5 sql=$6
  out=$($P -v ON_ERROR_STOP=1 2>&1 <<SQL
begin;
set local role $role;
select set_config('request.jwt.claims', '{"sub":"$sub","email":"$email","role":"$role"}', true);
$sql;
commit;
SQL
)
  rc=$?; got=ok; [ $rc -ne 0 ] && got=err
  if [ $got = $exp ]; then pass=$((pass+1)); echo "PASS $name"; else fail=$((fail+1)); echo "FAIL $name (got $got): $out"; fi
}
q() { $P -c "$1"; }
q "truncate public.showcase_entries, public.roster, storage.objects; delete from auth.users;
insert into auth.users values ('$A','a@uw.edu'),('$B','b@uw.edu');
insert into public.roster values ('hcde536','au26','a@uw.edu');"
I="insert into public.showcase_entries(course,term,collection,user_id,title,summary,display_name,notes,consent_publish,consent_photo,consent_show_name,image_path,image_alt)"
t "anon cannot read table" err anon "" "" "select * from public.showcase_entries"
t "anon cannot read roster" err anon "" "" "select * from public.roster"
t "student cannot read roster" err authenticated $A a@uw.edu "select * from public.roster"
t "anon cannot insert" err anon "" "" "$I values ('hcde536','au26','final-project',null,'x','y',null,null,true,true,true,null,null)"
t "enrolled student inserts own" ok authenticated $A a@uw.edu "$I values ('hcde536','au26','final-project','$A','My project','A short line','Ann A','private note',true,true,true,'hcde536/au26/final-project/$A/p.webp','alt text')"
t "second entry refused" err authenticated $A a@uw.edu "$I values ('hcde536','au26','final-project','$A','Two','y',null,null,true,true,true,null,null)"
t "insert for someone else refused" err authenticated $A a@uw.edu "$I values ('hcde536','au26','final-project','$B','x','y',null,null,true,true,true,null,null)"
t "UW but not enrolled refused" err authenticated $B b@uw.edu "$I values ('hcde536','au26','final-project','$B','x','y',null,null,true,true,true,null,null)"
t "gmail refused even if sub matches" err authenticated $B b@gmail.com "$I values ('hcde536','au26','final-project','$B','x','y',null,null,true,true,true,null,null)"
t "wrong course refused" err authenticated $A a@uw.edu "$I values ('hcde530','sp26','mp2','$A','x','y',null,null,true,true,true,null,null)"
t "student cannot set hidden" err authenticated $A a@uw.edu "update public.showcase_entries set hidden=true"
t "student cannot change course" err authenticated $A a@uw.edu "update public.showcase_entries set course='hcde530'"
t "student cannot change user_id" err authenticated $A a@uw.edu "update public.showcase_entries set user_id='$B'"
t "student edits title" ok authenticated $A a@uw.edu "update public.showcase_entries set title='Renamed' where user_id='$A'"
t "21-word summary refused" err authenticated $A a@uw.edu "update public.showcase_entries set summary='one two three four five six seven eight nine ten eleven twelve thirteen fourteen fifteen sixteen seventeen eighteen nineteen twenty twentyone'"
t "image without alt refused" err authenticated $A a@uw.edu "update public.showcase_entries set image_alt=' '"
t "http link refused" err authenticated $A a@uw.edu "update public.showcase_entries set project_url='http://x.com'"
q "$I values ('hcde536','au26','final-project','$B','B project','s','Bee','secret',true,true,false,null,null)"
t "student sees only own row" ok authenticated $A a@uw.edu "do \$\$ begin if (select count(*) from public.showcase_entries) <> 1 then raise exception 'saw %', (select count(*) from public.showcase_entries); end if; end \$\$"
t "B cannot edit A's row (0 rows)" ok authenticated $B b@uw.edu "do \$\$ declare n int; begin update public.showcase_entries set title='hack' where user_id='$A'; get diagnostics n = row_count; if n<>0 then raise exception 'updated %', n; end if; end \$\$"
t "anon reads view" ok anon "" "" "select * from public.showcase_public"
echo "view as anon:"; $P -c "set role anon; select title, coalesce(display_name,'<anon>'), to_jsonb(v) ? 'notes' as has_notes from public.showcase_public v order by title"
q "update public.showcase_entries set hidden=true where user_id='$B'"
echo "after hiding B:"; $P -c "set role anon; select title from public.showcase_public"
q "update public.showcase_entries set hidden=false, consent_publish=false where user_id='$B'"
echo "after B withdraws consent:"; $P -c "set role anon; select title from public.showcase_public"
t "anon cannot call is_enrolled" err anon "" "" "select public.is_enrolled('hcde536','au26')"
t "is_enrolled true for A" ok authenticated $A a@uw.edu "do \$\$ begin if not public.is_enrolled('hcde536','au26') then raise exception 'no'; end if; end \$\$"
t "is_enrolled false for B" ok authenticated $B b@uw.edu "do \$\$ begin if public.is_enrolled('hcde536','au26') then raise exception 'yes'; end if; end \$\$"
t "anon gets closes_at" ok anon "" "" "select public.showcase_closes_at('hcde536','au26','final-project')"
t "upload to own folder" ok authenticated $A a@uw.edu "insert into storage.objects(bucket_id,name) values ('showcase','hcde536/au26/final-project/$A/x.webp')"
t "upload to other folder refused" err authenticated $A a@uw.edu "insert into storage.objects(bucket_id,name) values ('showcase','hcde536/au26/final-project/$B/x.webp')"
t "unenrolled upload refused" err authenticated $B b@uw.edu "insert into storage.objects(bucket_id,name) values ('showcase','hcde536/au26/final-project/$B/x.webp')"
t "anon upload refused" err anon "" "" "insert into storage.objects(bucket_id,name) values ('showcase','hcde536/au26/final-project/x/x.webp')"
q "update public.showcase_windows set closes_at = now() - interval '1 minute'"
t "edit after deadline refused" err authenticated $A a@uw.edu "update public.showcase_entries set title='Late' where user_id='$A'"
t "upload after deadline refused" err authenticated $A a@uw.edu "insert into storage.objects(bucket_id,name) values ('showcase','hcde536/au26/final-project/$A/y.webp')"
q "update public.showcase_windows set closes_at = '2026-12-11 12:00:00-08'"
echo "hook:"; $P -c "select public.require_uw_email('{\"user\":{\"email\":\"X@UW.EDU\"}}'), public.require_uw_email('{\"user\":{\"email\":\"x@gmail.com\"}}'), public.require_uw_email('{\"user\":{\"email\":\"x@uw.edu.evil.com\"}}')"
t "student cannot call hook" err authenticated $A a@uw.edu "select public.require_uw_email('{}')"
echo "== $pass passed, $fail failed"
