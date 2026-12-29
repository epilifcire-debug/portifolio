set -u
# Testes do SQL de duas etapas num Postgres 16 local (nunca no Supabase de produção): bash tests/db/duas-etapas.sh
AQUI="$(cd "$(dirname "$0")" && pwd)"
M="${1:-$AQUI/../../supabase/migrations/20261229000100_duas_etapas.sql}"; O="${2:-$AQUI/../../supabase/duas-etapas-obrigatoria.sql}"
PGBIN=/usr/lib/postgresql/16/bin; D=/tmp/pg-port; PORTA=5547
como() { if [ "$(id -u)" = 0 ]; then runuser -u postgres -- "$@"; else "$@"; fi; }
como $PGBIN/pg_ctl -D $D stop -m fast >/dev/null 2>&1; rm -rf $D; mkdir -p $D; chown postgres $D
como $PGBIN/initdb -D $D -U postgres -A trust >/dev/null; como $PGBIN/pg_ctl -D $D -o "-k /tmp -p $PORTA" -l $D.log start >/dev/null; sleep 1
trap 'como $PGBIN/pg_ctl -D $D stop -m fast >/dev/null' EXIT
P="psql -h /tmp -p $PORTA -U postgres -X -q -v ON_ERROR_STOP=1 -d postgres"
$P <<'S'
create role anon nologin; create role authenticated nologin; create role service_role nologin;
create schema auth;
create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.jwt.claim.sub', true), '')::uuid $$;
create function auth.jwt() returns jsonb language sql stable as $$ select coalesce(nullif(current_setting('request.jwt.claims', true), ''), '{}')::jsonb $$;
create table auth.mfa_factors (id uuid primary key default gen_random_uuid(), user_id uuid not null, status text not null);
grant usage on schema auth to anon, authenticated; grant execute on all functions in schema auth to anon, authenticated;
create type public.app_role as enum ('admin');
create table public.user_roles (user_id uuid, role public.app_role);
create table public.projects (id int, nome text);
alter table public.projects enable row level security;
grant all on public.projects to authenticated;
S
$P -f "$M" >/dev/null
$P <<'S'
create policy adm on public.projects for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));
insert into public.user_roles values ('00000000-0000-0000-0000-00000000000e','admin');
insert into public.projects values (1,'x');
S
ok=0; falha=0
t() { r=$($P -tA -c "set role authenticated; set request.jwt.claim.sub='00000000-0000-0000-0000-00000000000e'; $2" 2>&1 | tail -1); if [ "$r" = t ]; then ok=$((ok+1)); echo "ok    $1"; else falha=$((falha+1)); echo "FALHA $1 -> $r"; fi; }
A1="set request.jwt.claims='{\"aal\":\"aal1\",\"email\":\"epilif.cire@gmail.com\"}';"; A2="set request.jwt.claims='{\"aal\":\"aal2\",\"email\":\"epilif.cire@gmail.com\"}';"
t "sem autenticador: senha basta" "$A1 select count(*)=1 from public.projects"
t "sem autenticador: master pela senha" "$A1 select public.is_admin_master()"
$P -c "insert into auth.mfa_factors (user_id,status) values ('00000000-0000-0000-0000-00000000000e','verified')"
t "com autenticador e só senha: não lê projetos" "$A1 select count(*)=0 from public.projects"
t "com autenticador e só senha: não é master" "$A1 select not public.is_admin_master()"
t "com código (aal2): lê projetos" "$A2 select count(*)=1 from public.projects"
t "com código: é master" "$A2 select public.is_admin_master()"
$P -c "delete from auth.mfa_factors"
$P -f "$O" >/dev/null
t "obrigatória: sem autenticador também precisa do código" "$A1 select count(*)=0 from public.projects"
t "obrigatória: com código entra" "$A2 select count(*)=1 from public.projects"
$P -f "$M" >/dev/null
t "rodar a migração de novo volta ao modo inicial" "$A1 select count(*)=1 from public.projects"
echo "$ok passaram, $falha falharam"
