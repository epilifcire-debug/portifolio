import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

// Duas etapas com o Google Authenticator (MFA TOTP do próprio Supabase). Ver docs/duas-etapas.md.
// O banco só libera o painel com a sessão que passou pelo código ("aal2"): supabase/migrations/20261229000100_duas_etapas.sql.

export type Etapa = "ok" | "codigo" | "cadastrar";

/** "ok" (sessão já passou pelo código), "codigo" (tem autenticador, falta o código) ou "cadastrar" (ainda não tem). */
export async function etapaPendente(): Promise<Etapa> {
  const { data, error } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  if (error) throw error;
  if (data.currentLevel === "aal2") return "ok";
  if (data.nextLevel === "aal2") return "codigo";
  // sem autenticador: só o admin precisa cadastrar (conta comum não tem nada de admin para proteger)
  const { data: u } = await supabase.auth.getUser();
  const [{ data: master }, { data: admin }] = await Promise.all([
    supabase.rpc("is_admin_master"),
    u.user ? supabase.rpc("has_role", { _user_id: u.user.id, _role: "admin" }) : Promise.resolve({ data: false }),
  ]);
  return master || admin ? "cadastrar" : "ok";
}

// Cadastro que ficou pela metade (QR gerado, código nunca confirmado) impede outro com o mesmo nome.
async function limparPendentes() {
  const { data } = await supabase.auth.mfa.listFactors();
  for (const f of data?.all ?? []) {
    if (f.factor_type === "totp" && f.status !== "verified") await supabase.auth.mfa.unenroll({ factorId: f.id });
  }
}

function mensagem(e: unknown) {
  const t = String((e as { message?: string })?.message ?? e ?? "");
  if (t === "sem-fator") return "Não encontrei o autenticador desta conta. Saia e entre de novo.";
  if (/rate|too many|429/i.test(t)) return "Muitas tentativas. Espere alguns minutos e tente de novo.";
  if (/invalid|code|totp|challenge/i.test(t)) return "Código incorreto. Confira se o horário do celular está automático e tente de novo.";
  return "Não deu para conferir agora. Verifique a internet e tente de novo.";
}

type Fator = { id: string; qr?: string; uri?: string; segredo?: string };

/** Passo depois da senha, dentro do card do login. */
export function SegundaEtapa({ modo, onPronto, onSair }: { modo: Exclude<Etapa, "ok">; onPronto: () => void; onSair: () => void }) {
  const [fator, setFator] = useState<Fator | null>(null);
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [ocupado, setOcupado] = useState(false);
  const [copiado, setCopiado] = useState(false);

  useEffect(() => {
    let vivo = true;
    (async () => {
      try {
        if (modo === "codigo") {
          const { data, error } = await supabase.auth.mfa.listFactors();
          if (error) throw error;
          const f = data.totp.find((x) => x.status === "verified");
          if (!f) throw new Error("sem-fator");
          if (vivo) setFator({ id: f.id });
          return;
        }
        await limparPendentes();
        const { data, error } = await supabase.auth.mfa.enroll({ factorType: "totp", friendlyName: `Google Authenticator ${Date.now()}`, issuer: "EFC Tecnologia" });
        if (error) throw error;
        if (vivo) setFator({ id: data.id, qr: data.totp.qr_code, uri: data.totp.uri, segredo: data.totp.secret });
      } catch (e) {
        if (vivo) setErro(mensagem(e));
      }
    })();
    return () => {
      vivo = false;
    };
  }, [modo]);

  async function conferir(valor: string) {
    if (ocupado || !fator || valor.length !== 6) return;
    setOcupado(true);
    setErro("");
    const { error } = await supabase.auth.mfa.challengeAndVerify({ factorId: fator.id, code: valor });
    setOcupado(false);
    if (error) {
      setErro(mensagem(error));
      setCodigo("");
      return;
    }
    onPronto();
  }

  function digitar(v: string) {
    const d = v.replace(/\D/g, "").slice(0, 6);
    setCodigo(d);
    if (d.length === 6) void conferir(d);
  }

  const cadastro = modo === "cadastrar";
  return (
    <div className="mt-6 space-y-4">
      <p className="text-sm text-muted-foreground">
        {cadastro
          ? "O painel agora pede a senha e um código do Google Authenticator. Leia o QR com o app e digite o código de 6 números."
          : 'Abra o Google Authenticator e digite o código de 6 números de "EFC Tecnologia".'}
      </p>

      {cadastro && fator?.qr && (
        <div className="flex flex-col items-center gap-3 rounded-md border border-input bg-background/40 p-4">
          <img src={fator.qr} alt="QR para o Google Authenticator" width={184} height={184} className="rounded-md bg-white p-2" />
          <a href={fator.uri} className="text-sm font-semibold text-primary hover:underline">Abrir no autenticador</a>
          <button
            type="button"
            className="text-xs text-muted-foreground hover:text-primary"
            onClick={() => navigator.clipboard.writeText(fator.segredo ?? "").then(() => setCopiado(true), () => setCopiado(false))}
          >
            {copiado ? "Chave copiada" : "Copiar chave"}
          </button>
          <p className="break-all text-center text-[11px] text-muted-foreground">{fator.segredo}</p>
        </div>
      )}
      {cadastro && !fator && !erro && <p className="text-sm text-muted-foreground" aria-live="polite">Gerando o QR…</p>}

      <label className="block text-xs text-muted-foreground">
        Código de 6 números
        <input
          inputMode="numeric"
          autoComplete="one-time-code"
          pattern="[0-9]*"
          maxLength={6}
          value={codigo}
          disabled={!fator || ocupado}
          aria-invalid={Boolean(erro)}
          onChange={(e) => digitar(e.target.value)}
          className="mt-1.5 w-full rounded-md border border-input bg-background/60 px-3 py-2.5 text-center text-xl tracking-[0.4em] text-foreground outline-none focus:border-primary/60"
        />
      </label>
      {erro && <p role="alert" className="text-sm font-medium text-destructive">{erro}</p>}
      <button
        type="button"
        disabled={!fator || ocupado || codigo.length !== 6}
        onClick={() => void conferir(codigo)}
        className="bg-gold-metal inline-flex w-full items-center justify-center rounded-md px-5 py-3 text-sm font-semibold text-primary-foreground disabled:opacity-60"
      >
        {ocupado ? "Conferindo…" : "Confirmar"}
      </button>
      <button type="button" onClick={onSair} className="w-full text-xs text-muted-foreground hover:text-primary">
        Sair
      </button>
    </div>
  );
}
