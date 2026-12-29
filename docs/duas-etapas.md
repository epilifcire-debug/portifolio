# Duas etapas no painel (v1.4.0)
Status: na branch `duas-etapas`, esperando o sim do Eric para publicar.

## Objetivo
Pedido do Eric (29/12/2026): Admin e Admin Master entram com senha **e** código do Google Authenticator. Aqui só o Eric entra no painel (`/admin`); o site público não muda.

## Como funciona
Usa o MFA TOTP do próprio Supabase (já vem ligado em todo projeto; nada a instalar).
- **Login:** senha certa → se a pessoa já cadastrou, o mesmo card pede o código de 6 números; se ainda não, mostra o QR para cadastrar (com "Abrir no autenticador" e "Copiar chave", porque no celular não dá para ler o próprio QR). Só depois do código o painel abre.
- **Abrir já logado:** a rota `/_authenticated` confere a sessão; sessão só com a senha volta para `/auth`, que pede o código.
- **Banco:** `supabase/migrations/20261229000100_duas_etapas.sql` faz `public.has_role()` (quando a pergunta é sobre quem está logado) e `public.is_admin_master()` exigirem a sessão que passou pelo código (`aal2`) de quem já cadastrou. As policies de admin passam por essas duas funções, então a senha sozinha não lê nem grava nada de admin pela API.
- **Obrigatória:** depois que o Eric cadastrar, `supabase/duas-etapas-obrigatoria.sql` passa a exigir o código sempre. Rodar a migração de novo volta ao modo anterior.

## Fora do escopo
Códigos de reserva (o Supabase não tem); "lembrar aparelho"; trocar de celular pela tela (ver saída abaixo).

## Riscos e saída
- **Perdeu o celular:** o Eric, no SQL Editor do Supabase, apaga o autenticador da pessoa:
  `delete from auth.mfa_factors where user_id = (select id from auth.users where email = 'EMAIL_DA_PESSOA');`
  Na próxima entrada o painel pede o cadastro de novo.
- **Senha vazada antes do cadastro:** quem tiver a senha pode cadastrar o próprio celular primeiro. o Eric cadastra logo depois de publicar e então roda o SQL obrigatório.
- **Voltar atrás:** restaurar o deploy anterior na Shard. Para tirar do banco, recriar as duas funções como nas migrações de 04/08 e 28/08.

- **Limite de tentativas:** é o do próprio Supabase para conferir códigos (Authentication → Rate Limits). Conferir o valor antes de ligar o modo obrigatório.
- **Antes do modo obrigatório:** testar a saída do celular perdido (o `delete` acima) com uma conta de teste no projeto de verdade, e guardar fora do celular os códigos de recuperação da conta do Supabase, porque o painel do Supabase também pede o autenticador.
- **Recarregar no meio do cadastro** gera outro QR: ler o QR novo.

## Testes
`bash tests/db/duas-etapas.sh` (Postgres 16 local com as funções do Supabase imitadas): 9 casos (sem cadastro, com cadastro sem e com código, master, modo obrigatório e volta). Falta: Supabase de verdade e celular real.
