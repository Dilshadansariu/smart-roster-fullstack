-- Run this once in the Supabase SQL editor.
create table if not exists pods(id int primary key, name text not null);
create table if not exists employees(id int primary key, name text not null, pod int, is_lead boolean default false, pref int);
create table if not exists brands(id int primary key, name text not null, pod int);
create table if not exists brand_processes(
  id int primary key, brand_id int references brands(id) on delete cascade, process text not null,
  cal text not null check (cal in ('ALL','NOHOL','NOSUN')), min int not null default 1, mw int, emp_ids int[] not null);
create table if not exists leaves(
  id bigint generated always as identity primary key, employee_id int references employees(id) on delete cascade,
  date text not null, type text not null check (type in ('L','CO')));
create table if not exists holidays(date text primary key, name text);
create table if not exists rosters(month text primary key, cells jsonb, cov jsonb, status text, updated_at timestamptz default now());
create index if not exists leaves_emp_date on leaves(employee_id, date);
create index if not exists bp_brand on brand_processes(brand_id);
-- The Express server uses the service_role key, which bypasses RLS. Lock the tables for everyone else:
alter table pods enable row level security; alter table employees enable row level security;
alter table brands enable row level security; alter table brand_processes enable row level security;
alter table leaves enable row level security; alter table holidays enable row level security;
alter table rosters enable row level security;
