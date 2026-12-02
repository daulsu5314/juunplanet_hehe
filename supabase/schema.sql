-- =====================================================================
--  VOID 침입 사건 · PLANET #1203  —  Supabase 설정
--  Supabase 대시보드 → SQL Editor → 이 파일 전체를 붙여 넣고 Run
--  맨 아래 'CHANGE-ME-ADMIN-KEY' 를 나만 아는 관리자 비밀번호로 바꾼 뒤 실행하세요.
-- =====================================================================
create extension if not exists pgcrypto;

create table if not exists public.clears (
  owner text primary key,
  name  text not null,
  ms    int  not null,
  at    timestamptz not null default now()
);
create table if not exists public.messages (
  id    bigserial primary key,
  owner text not null,
  name  text not null,
  msg   text not null,
  first_seen text not null default '',   -- 처음 본 순간
  why   text not null default '',        -- 좋은 이유
  best  text not null default '',        -- 제일 좋은 모습
  at    timestamptz not null default now()
);
alter table public.messages add column if not exists first_seen text not null default '';
alter table public.messages add column if not exists why  text not null default '';
alter table public.messages add column if not exists best text not null default '';
create table if not exists public.admin_keys ( key text primary key );

-- 읽기만 공개, 쓰기는 아래 함수로만
alter table public.clears     enable row level security;
alter table public.messages   enable row level security;
alter table public.admin_keys enable row level security;
drop policy if exists cl_read on public.clears;     create policy cl_read on public.clears     for select using (true);
revoke all on public.clears, public.messages, public.admin_keys from anon, authenticated;
grant select (name, ms) on public.clears to anon, authenticated;

create or replace function public._h(p text) returns text language sql immutable as $$ select encode(digest(p, 'sha256'), 'hex') $$;

create or replace function public.submit_clear(p_device text, p_name text, p_ms int)
returns void language plpgsql security definer set search_path = public as $$
begin
  if p_ms < 25000 or p_ms > 3600000 then return; end if;   -- 너무 빠른 기록은 무시
  insert into clears(owner, name, ms) values (_h(p_device), left(p_name, 12), p_ms)
  on conflict (owner) do update set ms = least(clears.ms, excluded.ms), name = excluded.name,
    at = case when excluded.ms < clears.ms then now() else clears.at end;
end $$;

drop function if exists public.save_message(text, text, text);
create or replace function public.save_message(p_device text, p_name text, p_msg text, p_first text default '', p_why text default '', p_best text default '')
returns void language plpgsql security definer set search_path = public as $$
begin
  if (select count(*) from messages where owner = _h(p_device)) >= 5 then return; end if;
  -- VOID에게 남긴 '주은이에게 전할 말'과 인터뷰 대답
  insert into messages(owner, name, msg, first_seen, why, best)
  values (_h(p_device), left(p_name, 12), left(p_msg, 60), left(coalesce(p_first, ''), 60), left(coalesce(p_why, ''), 60), left(coalesce(p_best, ''), 60));
end $$;

-- ---------- 관리자 ----------
create or replace function public._is_admin(p_key text) returns boolean language sql security definer set search_path = public as $$
  select exists(select 1 from admin_keys where key = p_key) $$;

drop function if exists public.admin_messages(text);
create or replace function public.admin_messages(p_key text)
returns table(id bigint, name text, msg text, first_seen text, why text, best text, at timestamptz) language plpgsql security definer set search_path = public as $$
begin if not _is_admin(p_key) then raise exception 'NO'; end if;
  return query select m.id, m.name, m.msg, m.first_seen, m.why, m.best, m.at from messages m order by m.at desc; end $$;
create or replace function public.admin_delete_message(p_key text, p_id bigint) returns void language plpgsql security definer set search_path = public as $$
begin if not _is_admin(p_key) then raise exception 'NO'; end if; delete from messages where id = p_id; end $$;
create or replace function public.admin_clears(p_key text)
returns table(owner text, name text, ms int, at timestamptz) language plpgsql security definer set search_path = public as $$
begin if not _is_admin(p_key) then raise exception 'NO'; end if; return query select c.owner, c.name, c.ms, c.at from clears c order by c.ms; end $$;
create or replace function public.admin_delete_clear(p_key text, p_owner text) returns void language plpgsql security definer set search_path = public as $$
begin if not _is_admin(p_key) then raise exception 'NO'; end if; delete from clears where owner = p_owner; end $$;
create or replace function public.admin_check(p_key text) returns boolean language sql security definer set search_path = public as $$ select _is_admin(p_key) $$;

revoke execute on function public._is_admin(text) from anon, authenticated, public;

-- ---------- 생일 사이트에서 보여 주기 ----------
-- 공개 시각(기본 12/3 12:03) 전에는 아무것도 안 나오고, 그 뒤에는 누구나 읽을 수 있어요.
-- 생카 사이트에서 supabase.rpc('get_public_messages') 로 불러오면 돼요.
create table if not exists public.settings ( key text primary key, value text not null );
alter table public.settings enable row level security;
revoke all on public.settings from anon, authenticated;
insert into public.settings(key, value) values ('reveal_at', '2026-12-03 12:03:00+09') on conflict do nothing;

create or replace function public.get_public_messages()
returns table(name text, msg text, first_seen text, why text, best text, at timestamptz)
language sql security definer set search_path = public as $$
  select m.name, m.msg, m.first_seen, m.why, m.best, m.at
  from messages m
  where now() >= (select value::timestamptz from settings where key = 'reveal_at')
  order by m.at asc
$$;

-- ★ 관리자 비밀번호 (꼭 바꾸세요)
insert into public.admin_keys(key) values ('CHANGE-ME-ADMIN-KEY') on conflict do nothing;
