create extension if not exists pgcrypto;

create type user_role as enum ('retail', 'business', 'advisor');

create table if not exists public.profiles (
    id uuid references auth.users(id) primary key,
    email text unique not null,
    full_name text,
    role user_role not null,
    created_at timestamp with time zone default timezone('utc', now())
);

create table if not exists public.retail_profiles (
    user_id uuid references public.profiles(id) primary key,
    annual_income numeric(15, 2),
    target_retirement_age int default 60
);

create table if not exists public.retail_transactions (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade,
    transaction_date date not null,
    description text not null,
    amount numeric(15, 2) not null,
    category varchar(50) not null,
    transaction_type varchar(10) check (transaction_type in ('CREDIT', 'DEBIT'))
);

create table if not exists public.retail_credit_risk (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade,
    risk_score numeric(5, 2),
    default_probability numeric(5, 4),
    last_assessed timestamp with time zone default timezone('utc', now())
);

create table if not exists public.document_vault (
    id uuid default gen_random_uuid() primary key,
    user_id uuid references public.profiles(id) on delete cascade,
    document_type varchar(50),
    storage_path text not null,
    file_hash varchar(256) not null,
    blockchain_tx_id text,
    uploaded_at timestamp with time zone default timezone('utc', now())
);

alter table public.profiles enable row level security;
alter table public.retail_profiles enable row level security;
alter table public.retail_transactions enable row level security;
alter table public.retail_credit_risk enable row level security;
alter table public.document_vault enable row level security;

create policy "profiles_select_own"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

create policy "profiles_insert_own"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

create policy "retail_profiles_select_own"
on public.retail_profiles
for select
to authenticated
using (auth.uid() = user_id);

create policy "retail_profiles_insert_own"
on public.retail_profiles
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "retail_profiles_update_own"
on public.retail_profiles
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "retail_transactions_select_own"
on public.retail_transactions
for select
to authenticated
using (auth.uid() = user_id);

create policy "retail_transactions_insert_own"
on public.retail_transactions
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "retail_transactions_update_own"
on public.retail_transactions
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "retail_transactions_delete_own"
on public.retail_transactions
for delete
to authenticated
using (auth.uid() = user_id);

create policy "retail_credit_risk_select_own"
on public.retail_credit_risk
for select
to authenticated
using (auth.uid() = user_id);

create policy "retail_credit_risk_insert_own"
on public.retail_credit_risk
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "retail_credit_risk_update_own"
on public.retail_credit_risk
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "retail_credit_risk_delete_own"
on public.retail_credit_risk
for delete
to authenticated
using (auth.uid() = user_id);

create policy "document_vault_select_own"
on public.document_vault
for select
to authenticated
using (auth.uid() = user_id);

create policy "document_vault_insert_own"
on public.document_vault
for insert
to authenticated
with check (auth.uid() = user_id);

create policy "document_vault_update_own"
on public.document_vault
for update
to authenticated
using (auth.uid() = user_id)
with check (auth.uid() = user_id);

create policy "document_vault_delete_own"
on public.document_vault
for delete
to authenticated
using (auth.uid() = user_id);
