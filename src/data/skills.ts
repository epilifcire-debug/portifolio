// Catálogo das skills do repositório efcsys-skills (o kit que padroniza cada projeto da EFC).
// Ao criar uma skill nova lá, acrescente aqui também.
export type SkillItem = { name: string; area: "Base" | "Visual" | "Backend" | "Entrega"; description: string };

export const skills: SkillItem[] = [
  { name: "efcsys-standard", area: "Base", description: "Regra-base de todo projeto: como criar, alterar, validar e entregar com segurança e sem retrabalho." },
  { name: "design-direction", area: "Visual", description: "Identidade de cada cliente antes de desenhar, para nenhuma interface sair com cara de template." },
  { name: "ui-ux", area: "Visual", description: "Telas responsivas e acessíveis, telas de erro e de atualização com a identidade do app." },
  { name: "efeitos-site", area: "Visual", description: "10 efeitos de site, o indicador que estica no menu e as transições de login, em CSS e JS sem dependência." },
  { name: "animacoes-scroll", area: "Visual", description: "8 animações ligadas à rolagem, só com CSS, leves no celular." },
  { name: "originkit", area: "Visual", description: "Acervo curado de componentes animadas da Originkit (originkit.dev), filtrado para os projetos EFC." },
  { name: "pwa", area: "Entrega", description: "Apps instaláveis no celular: manifest, ícones, cache, modo offline e aviso de nova versão." },
  { name: "supabase", area: "Backend", description: "Banco, login, RLS, funções e storage no Supabase, com mudanças mínimas e sem quebrar dados." },
  { name: "security", area: "Backend", description: "Segurança por padrão: autenticação, permissões, dados sensíveis e segredos fora do código." },
  { name: "whatsapp-bots", area: "Backend", description: "Bots de WhatsApp estáveis: conexão, filas, notificações e baixo consumo de recursos." },
  { name: "testing", area: "Entrega", description: "Validação focada no que mudou, para achar regressões reais sem repetir testes à toa." },
  { name: "shardcloud-deploy", area: "Entrega", description: "Publicação de apps e bots na Shard Cloud a partir do GitHub, com Docker e variáveis fora do código." },
  { name: "oracle-deploy", area: "Entrega", description: "Serviços em VMs Oracle/Linux com Docker: portas, logs, memória e diagnóstico simples." },
  { name: "lovable", area: "Base", description: "Projetos no Lovable gastando o mínimo de créditos, sem duplicar trabalho nem causar regressão." },
];
