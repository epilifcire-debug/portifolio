-- Duas etapas (Google Authenticator) no painel. Ver docs/duas-etapas.md.
-- Rodar no SQL Editor do Supabase (pode rodar de novo; não apaga nada).
-- Quem já cadastrou o autenticador só tem acesso de admin com a sessão que passou pelo código (aal2).
-- Quem ainda não cadastrou continua entrando só com a senha, e o painel pede o cadastro logo depois.
CREATE OR REPLACE FUNCTION public.duas_etapas_ok()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = '' AS $$
  SELECT coalesce((SELECT auth.jwt()) ->> 'aal', 'aal1') = 'aal2'
      OR NOT EXISTS (SELECT 1 FROM auth.mfa_factors f
                     WHERE f.user_id = (SELECT auth.uid()) AND f.status = 'verified');
$$;
REVOKE ALL ON FUNCTION public.duas_etapas_ok() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.duas_etapas_ok() TO authenticated, service_role;

-- Mesma regra de antes; quando a pergunta é sobre quem está logado, passa a exigir o código.
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role public.app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT EXISTS (SELECT 1 FROM public.user_roles WHERE user_id = _user_id AND role = _role)
     AND (_user_id IS DISTINCT FROM auth.uid() OR public.duas_etapas_ok());
$$;

CREATE OR REPLACE FUNCTION public.is_admin_master()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public AS $$
  SELECT lower(coalesce((auth.jwt() ->> 'email'), '')) = 'epilif.cire@gmail.com'
     AND public.duas_etapas_ok();
$$;
