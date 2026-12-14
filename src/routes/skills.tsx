import { useEffect, useRef, useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { ArrowUpRight } from "lucide-react";
import CircuitBackground from "@/components/CircuitBackground";
import { skills } from "@/data/skills";
import { efeitosSite } from "@/lib/efeitos/efeitos.js";
import { useStretchIndicator } from "@/hooks/use-stretch-indicator";
import "@/lib/efeitos/efeitos.css";
import "@/lib/efeitos/scroll.css";
import "@/lib/efeitos/lab.css";

export const Route = createFileRoute("/skills")({
  head: () => ({
    meta: [
      { title: "Skills | EFC Tecnologia" },
      {
        name: "description",
        content:
          "O kit de skills que padroniza os projetos da EFC Tecnologia: efeitos de site, animações de scroll, PWA, Supabase, segurança e deploy, com demonstrações ao vivo.",
      },
      { property: "og:title", content: "Skills | EFC Tecnologia" },
    ],
  }),
  component: Skills,
});

const TABS = ["Início", "Agenda", "Planos", "Perfil"];

function StretchDemo() {
  const ref = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);
  useStretchIndicator(ref, active);
  return (
    <div ref={ref} className="lab-tabs" role="tablist" aria-label="Exemplo de menu">
      <span className="stretch-ind" aria-hidden="true" />
      {TABS.map((t, i) => (
        <button key={t} type="button" onClick={() => setActive(i)} aria-current={i === active ? "page" : undefined}>
          {t}
        </button>
      ))}
    </div>
  );
}

const MARQUEE = ["React", "Supabase", "PWA", "Node.js", "WhatsApp", "Docker", "Shard Cloud", "TanStack"];

function Effect({ n, name, attr, children }: { n: number; name: string; attr: string; children: React.ReactNode }) {
  return (
    <article className="panel flex min-w-0 flex-col gap-3 p-4">
      <div className="lab-demo">{children}</div>
      <div>
        <h3 className="text-sm font-semibold text-foreground">
          {n}. {name}
        </h3>
        <code className="text-xs text-muted-foreground">{attr}</code>
      </div>
    </article>
  );
}

function Skills() {
  useEffect(() => {
    // Nesta página o cursor personalizado fica ligado, para mostrar o efeito 10.
    document.body.setAttribute("data-cursor", "");
    const stop = efeitosSite();
    return () => {
      stop();
      document.body.removeAttribute("data-cursor");
    };
  }, []);

  return (
    <div>
      <section className="relative overflow-hidden border-b border-border/60">
        <CircuitBackground />
        <div className="relative mx-auto w-full max-w-6xl px-4 py-14 sm:px-6">
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
            <span data-count={skills.length} /> skills, um padrão
          </h1>
          <p className="mt-3 max-w-xl text-sm text-muted-foreground">
            O kit que uso em cada projeto: regras de design, segurança, PWA, banco e deploy, mais os efeitos e
            animações prontos. Os visuais estão funcionando abaixo; passe o mouse, toque e role.
          </p>
        </div>
      </section>

      <section className="mx-auto w-full max-w-6xl space-y-16 px-4 py-12 sm:px-6">
        <div>
          <h2 className="text-xl font-bold text-foreground">Efeitos de site</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Skill <code>efeitos-site</code>: 10 efeitos ligados por um atributo no HTML. Os de mouse (1, 2, 3 e 10) só
            aparecem no computador.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <Effect n={1} name="Botão magnético" attr="data-magnetic">
              <a href="#catalogo" data-magnetic="0.35" className="bg-gold-metal rounded-md px-5 py-3 text-sm font-semibold text-primary-foreground">
                Ver catálogo
              </a>
            </Effect>
            <Effect n={2} name="Spotlight" attr="data-spotlight">
              <div data-spotlight className="panel w-full rounded-xl p-6 text-center text-sm text-muted-foreground" style={{ ["--spot-color" as string]: "rgb(214 169 40 / .22)" }}>
                Luz que segue o mouse
              </div>
            </Effect>
            <Effect n={3} name="Tilt card" attr="data-tilt">
              <div data-tilt="10" className="panel w-full rounded-xl p-6 text-center text-sm text-foreground">
                Card que inclina
              </div>
            </Effect>
            <Effect n={4} name="Scroll reveal" attr="data-reveal">
              <div className="grid w-full gap-2">
                {[0, 120, 240].map((d) => (
                  <div key={d} data-reveal={d} className="panel rounded-lg px-4 py-2 text-sm text-muted-foreground">
                    Aparece com atraso de {d} ms
                  </div>
                ))}
              </div>
            </Effect>
            <Effect n={5} name="Sticky nav" attr="class=&quot;sticky-nav&quot;">
              <p className="text-center text-sm text-muted-foreground">É o menu deste site: gruda no topo e ganha sombra ao rolar.</p>
            </Effect>
            <Effect n={6} name="Parallax" attr="data-parallax">
              <div className="lab-plx">
                <i data-parallax="0.15" />
              </div>
            </Effect>
            <Effect n={7} name="Marquee" attr="data-marquee">
              <div data-marquee="25" className="w-full">
                <div className="marquee-track">
                  {[...MARQUEE, ...MARQUEE].map((t, i) => (
                    <span key={i} className="lab-chip" aria-hidden={i >= MARQUEE.length ? "true" : undefined}>
                      {t}
                    </span>
                  ))}
                </div>
              </div>
            </Effect>
            <Effect n={8} name="Typewriter" attr="data-typewriter">
              <p className="text-lg font-semibold text-primary">
                <span data-typewriter="Apps sob medida|Automações que trabalham sozinhas|PWAs instaláveis" />
              </p>
            </Effect>
            <Effect n={9} name="Contador animado" attr="data-count">
              <div className="flex gap-8 text-center">
                <div>
                  <b className="text-3xl text-foreground" data-count="98" />
                  <b className="text-3xl text-foreground">%</b>
                  <p className="text-xs text-muted-foreground">uptime</p>
                </div>
                <div>
                  <b className="text-3xl text-foreground" data-count="4.9" data-decimals="1" />
                  <p className="text-xs text-muted-foreground">avaliação</p>
                </div>
              </div>
            </Effect>
            <Effect n={10} name="Cursor personalizado" attr="<body data-cursor>">
              <p className="text-center text-sm text-muted-foreground">Ligado nesta página: o círculo cresce sobre links e botões.</p>
            </Effect>
            <Effect n={11} name="Indicador que estica" attr="useStretchIndicator()">
              <StretchDemo />
            </Effect>
          </div>
        </div>

        <div className="grid items-start gap-8 lg:grid-cols-[1fr_380px]">
          <div>
            <h2 className="text-xl font-bold text-foreground">Animações de scroll</h2>
            <p className="mt-1 max-w-md text-sm text-muted-foreground">
              Skill <code>animacoes-scroll</code>: 8 animações ligadas à rolagem, feitas só com CSS. Role dentro do
              celular para ver cada uma.
            </p>
            <ol className="mt-5 grid gap-2 text-sm text-muted-foreground sm:grid-cols-2">
              {["Zoom out", "Blur in", "Snap", "Stacking", "Shrink header", "Tilt in", "Count up", "Mask reveal"].map((t, i) => (
                <li key={t} className="panel rounded-lg px-4 py-2.5">
                  <span className="font-semibold text-primary">{i + 1}</span> · {t}
                </li>
              ))}
            </ol>
            <p className="mt-4 text-xs text-muted-foreground">
              Em navegadores sem suporte, ou com "reduzir movimento" ligado, o conteúdo aparece parado.
            </p>
          </div>

          <div className="lab-phone" tabIndex={0} aria-label="Demonstração das animações de scroll; role dentro do quadro">
            <header data-scroll="shrink-header">
              <p data-shrink className="text-2xl font-bold text-foreground">Scroll Styles</p>
              <p className="text-xs text-muted-foreground">5 · Shrink header: o título encolhe</p>
            </header>
            <div className="p-body">
              <div className="p-hero" data-scroll="zoom-out">
                <span className="text-sm">1 · Zoom out</span>
                <b className="text-3xl">Explore</b>
              </div>

              <h4>2 · Blur in</h4>
              {["Entra desfocado", "e ganha foco", "ao aparecer"].map((t) => (
                <div key={t} className="p-card" data-scroll="blur-in">{t}</div>
              ))}

              <h4>3 · Snap</h4>
              <div className="p-snap" data-scroll-snap>
                {["Plan", "Build", "Ship"].map((t, i) => (
                  <div key={t}>
                    <b className="text-5xl text-foreground">{i + 1}</b>
                    <span className="text-sm text-muted-foreground">{t}</span>
                  </div>
                ))}
              </div>

              <h4>4 · Stacking</h4>
              <div className="p-stack" data-scroll-stack style={{ ["--stack-top" as string]: "64px", ["--stack-space" as string]: "120px" }}>
                {["Rápido", "Simples", "Seguro"].map((t, i) => (
                  <div key={t} className="p-card">
                    <b className="text-3xl text-foreground">{i + 1}</b>
                    <p>{t}</p>
                  </div>
                ))}
              </div>

              <h4>6 · Tilt in</h4>
              {["Galeria · 1", "Galeria · 2", "Galeria · 3"].map((t) => (
                <div key={t} className="p-card" data-scroll="tilt-in">{t}</div>
              ))}

              <h4>7 · Count up</h4>
              <div className="p-card flex justify-between">
                <span>Usuários ativos</span>
                <b className="text-foreground"><span data-count="12.4" data-decimals="1" />K</b>
              </div>
              <div className="p-card flex justify-between">
                <span>Projetos entregues</span>
                <b className="text-foreground" data-count="35" />
              </div>

              <h4>8 · Mask reveal</h4>
              <div className="p-foto" data-scroll="mask-reveal">Wine Barbell Club</div>
              <div className="p-foto" data-scroll="mask-reveal">Técnica Gestão</div>
            </div>
          </div>
        </div>

        <div id="catalogo">
          <h2 className="text-xl font-bold text-foreground">Todas as skills</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Cada projeto carrega a regra-base e só as skills de que precisa.
          </p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {skills.map((s, i) => (
              <article key={s.name} data-reveal={(i % 3) * 80} className="panel panel-hover flex flex-col gap-2 p-5">
                <span className="self-start rounded-full bg-primary/15 px-2.5 py-0.5 text-xs font-semibold text-primary">
                  {s.area}
                </span>
                <h3 className="font-mono text-sm font-semibold text-foreground">{s.name}</h3>
                <p className="text-sm leading-relaxed text-muted-foreground">{s.description}</p>
                {s.name === "efeitos-site" && (
                  <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-1">
                    <a
                      href="/login-onda.html"
                      target="_blank"
                      className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                    >
                      Ver o login com onda <ArrowUpRight className="size-4" />
                    </a>
                    <a
                      href="/transicoes-login.html"
                      target="_blank"
                      className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                    >
                      Ver as transições de login <ArrowUpRight className="size-4" />
                    </a>
                  </div>
                )}
                {s.name === "originkit" && (
                  <div className="mt-auto flex flex-wrap gap-x-4 gap-y-1 pt-1">
                  <a
                    href="/componentes.html"
                    target="_blank"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                  >
                    Ver os modelos <ArrowUpRight className="size-4" />
                  </a>
                  <a
                    href="https://originkit.dev"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sm font-semibold text-primary hover:underline"
                  >
                    originkit.dev <ArrowUpRight className="size-4" />
                  </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
