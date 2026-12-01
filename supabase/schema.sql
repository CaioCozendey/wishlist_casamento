-- Rode este arquivo inteiro no Supabase: SQL Editor > New query > Run

create table if not exists presentes (
  id bigint generated always as identity primary key,
  nome text not null check (char_length(nome) between 1 and 120),
  cat text not null check (char_length(cat) between 1 and 40),
  preco numeric(10,2) not null check (preco > 0),
  link text,
  foto text,
  emoji text default '🎁',
  criado_em timestamptz not null default now()
);

create table if not exists config (
  id int primary key default 1 check (id = 1),
  dados jsonb not null
);

create table if not exists contribuicoes (
  id bigint generated always as identity primary key,
  presente_id bigint not null references presentes(id) on delete cascade,
  nome text not null check (char_length(nome) between 2 and 80),
  valor numeric(10,2) not null check (valor > 0 and valor <= 100000),
  status text not null default 'pendente' check (status in ('pendente','confirmado','recusado')),
  criado_em timestamptz not null default now()
);

-- Quem pode administrar: só os e-mails desta tabela
create table if not exists admins (email text primary key);

create or replace function is_admin() returns boolean
language sql security definer set search_path = public stable as $$
  select exists (select 1 from admins where lower(email) = lower(auth.jwt() ->> 'email'))
$$;

alter table presentes enable row level security;
alter table config enable row level security;
alter table contribuicoes enable row level security;
alter table admins enable row level security;   -- sem políticas: ninguém lê pela API

-- Convidados (anônimos): leem a lista e só podem REGISTRAR contribuição pendente
create policy "ler presentes" on presentes for select using (true);
create policy "ler config" on config for select using (true);
create policy "convidado registra" on contribuicoes for insert to anon, authenticated
  with check (status = 'pendente');

-- Casal (login + e-mail na tabela admins): acesso total
create policy "admin presentes" on presentes for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin config" on config for all to authenticated using (is_admin()) with check (is_admin());
create policy "admin contribuicoes" on contribuicoes for all to authenticated using (is_admin()) with check (is_admin());

-- Dados iniciais do site (edite depois pela Área do casal)
insert into config (id, dados) values (1, '{
  "nomes": ["Ana", "Bruno"],
  "mensagem": "Sua presença é o nosso maior presente. Se quiser nos presentear, montamos esta lista com carinho para a nossa nova casa. Você pode comprar o item ou contribuir com uma parte do valor por Pix.",
  "data": "Sábado, 20 de março de 2027",
  "pix": { "tipo": "Chave Pix (e-mail)", "chave": "anaebruno@email.com", "titular": "Ana Souza", "cidade": "Sua Cidade" }
}') on conflict (id) do nothing;

-- TROQUE pelos e-mails do casal (os mesmos que vão ser criados em Authentication > Users)
insert into admins (email) values ('ana@email.com'), ('bruno@email.com') on conflict do nothing;
