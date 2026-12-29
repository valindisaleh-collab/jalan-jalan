-- Jalankan sekali di Supabase → SQL Editor → New query → Run.
create table if not exists public.pendaftar (
  id bigint generated always as identity primary key,
  dibuat timestamptz not null default now(),
  nama text not null,
  email text not null,
  instagram text,
  sumber text,
  destinasi_impian text,
  tips text,
  tips_negara text,
  tips_topik text,
  setuju_dihubungi boolean not null default false,
  tampilkan_di_web boolean not null default false
);
-- Kunci tabel: tidak ada yang bisa baca/tulis dari luar. Website menyimpan lewat server dengan service key.
alter table public.pendaftar enable row level security;
