# Lista de presentes (React + Vite + Tailwind + Supabase)

## O que o site faz
- Convidados veem a lista, **compram** pelo link da loja ou **pagam uma parte** por Pix (valor sugerido ou livre, com Pix Copia e Cola já preenchido) e depois tocam em "Já fiz o Pix" para registrar nome e valor.
- O casal entra em `/#admin` com **e-mail e senha (Supabase Auth)**, confirma ou recusa cada contribuição e acompanha a **barra de progresso de cada presente**. Os convidados nunca veem esse progresso.
- O Pix cai direto na conta de vocês. O site NÃO confirma pagamentos sozinho: vocês conferem no extrato e clicam em "Confirmar".

## Configurar (uma vez)
1. Crie um projeto grátis em https://supabase.com
2. SQL Editor: cole e rode `supabase/schema.sql` (antes, troque os e-mails na última linha pelos de vocês).
3. Authentication > Users > Add user: crie um usuário (e-mail + senha) para cada um do casal, com os mesmos e-mails.
4. Authentication > Sign In / Providers > Email: **desligue "Allow new users to sign up"**.
5. Project Settings > API: copie a URL e a chave `anon public`.
6. `cp .env.example .env` e preencha. Na hospedagem (Vercel/Netlify), cadastre as mesmas duas variáveis.

## Rodar
    npm install
    npm run dev
    npm run build      # gera dist/

## Segurança
- Quem pode editar é definido pelo banco (tabela `admins` + políticas RLS), não pelo código do site.
- A chave `anon` é pública por natureza; a proteção está nas políticas do `schema.sql`. Nunca use a chave `service_role` aqui.
- Convidados só conseguem INSERIR contribuição "pendente"; não leem nem alteram nada.
- Contribuições falsas podem ser registradas por qualquer pessoa, mas ficam pendentes e só contam depois da confirmação de vocês.
