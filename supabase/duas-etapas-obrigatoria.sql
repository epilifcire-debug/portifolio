-- Rodar só depois que o Eric cadastrou o Google Authenticator no painel.
-- A partir daqui, a senha sozinha não dá acesso de admin a ninguém, nem a quem ainda não cadastrou.
-- Para voltar ao modo anterior, rode de novo supabase/migrations/20261229000100_duas_etapas.sql.
CREATE OR REPLACE FUNCTION public.duas_etapas_ok()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce((SELECT auth.jwt()) ->> 'aal', 'aal1') = 'aal2';
$$;
