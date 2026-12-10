// efeitos-site — EFCsys. Sem dependências. Chame efeitosSite() depois que o HTML estiver na página
// (em React: dentro de um useEffect da página; ele devolve uma função de limpeza).
export function efeitosSite(root = document) {
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const mouse = matchMedia("(hover: hover) and (pointer: fine)").matches;
  const off = [];
  const on = (el, ev, fn, opt) => { el.addEventListener(ev, fn, opt); off.push(() => el.removeEventListener(ev, fn, opt)); };
  const $$ = (s) => [...root.querySelectorAll(s)];

  // 5. Sticky nav: marca quando grudou no topo (para a sombra)
  for (const nav of $$(".sticky-nav")) {
    const stuck = () => nav.classList.toggle("is-stuck", scrollY > 4);
    stuck(); on(window, "scroll", stuck, { passive: true });
  }

  // 4. Scroll reveal: aparece uma vez ao entrar na tela; data-reveal="80" = atraso em ms
  const io = new IntersectionObserver((es) => es.forEach((e) => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  for (const el of $$("[data-reveal]")) { el.style.setProperty("--reveal-delay", `${+el.dataset.reveal || 0}ms`); io.observe(el); }
  off.push(() => io.disconnect());

  // 9. Contador animado: data-count="12480" (data-decimals="1"), conta ao aparecer
  const fmt = (v, d) => v.toLocaleString("pt-BR", { minimumFractionDigits: d, maximumFractionDigits: d });
  const co = new IntersectionObserver((es) => es.forEach((e) => {
    if (!e.isIntersecting) return;
    co.unobserve(e.target);
    const el = e.target, to = +el.dataset.count, d = +(el.dataset.decimals || 0), t0 = performance.now(), ms = 1400;
    if (reduce) { el.textContent = fmt(to, d); return; }
    const step = (n) => { const p = Math.min(1, (n - t0) / ms); el.textContent = fmt(to * (1 - (1 - p) ** 3), d); if (p < 1) requestAnimationFrame(step); };
    requestAnimationFrame(step);
  }), { threshold: 0.4 });
  for (const el of $$("[data-count]")) { el.textContent = fmt(0, +(el.dataset.decimals || 0)); co.observe(el); }
  off.push(() => co.disconnect());

  // 8. Typewriter: data-typewriter="Frase 1|Frase 2" — digita, espera, apaga, troca
  for (const el of $$("[data-typewriter]")) {
    const frases = el.dataset.typewriter.split("|");
    // leitor de tela lê o texto inteiro uma vez, não letra por letra
    const sr = document.createElement("span");
    sr.className = "sr-only"; sr.textContent = frases.join(", ");
    el.before(sr); el.setAttribute("aria-hidden", "true");
    if (reduce) { el.textContent = frases[0]; continue; }
    let i = 0, n = 0, apagando = false, timer;
    const tick = () => {
      const f = frases[i];
      n += apagando ? -1 : 1;
      el.textContent = f.slice(0, n);
      let espera = apagando ? 35 : 70;
      if (!apagando && n === f.length) { apagando = frases.length > 1; espera = 1800; if (!apagando) return; }
      if (apagando && n === 0) { apagando = false; i = (i + 1) % frases.length; espera = 400; }
      timer = setTimeout(tick, espera);
    };
    tick(); off.push(() => clearTimeout(timer));
  }

  // 7. Marquee: duplica o conteúdo para o loop não ter emenda; data-marquee="40" = segundos por volta
  for (const el of $$("[data-marquee]")) {
    if (el.querySelector(".marquee-track")) continue;
    const track = document.createElement("div");
    track.className = "marquee-track";
    track.append(...el.childNodes);
    const copia = track.cloneNode(true);
    copia.setAttribute("aria-hidden", "true");
    track.append(...copia.childNodes);
    el.append(track);
    if (el.dataset.marquee) el.style.setProperty("--marquee-speed", `${el.dataset.marquee}s`);
  }

  if (reduce) return () => off.forEach((f) => f());

  // 6. Parallax leve: data-parallax="0.2" = fração da rolagem (use pouco, ver ui-ux)
  const px = $$("[data-parallax]");
  if (px.length) {
    let raf = 0;
    const move = () => { raf = 0; for (const el of px) el.style.transform = `translate3d(0, ${scrollY * (+el.dataset.parallax || 0.2) * -1}px, 0)`; };
    on(window, "scroll", () => { raf ||= requestAnimationFrame(move); }, { passive: true });
    move();
  }

  if (!mouse) return () => off.forEach((f) => f()); // os efeitos abaixo só fazem sentido com mouse

  // 1. Botão magnético: puxa o botão na direção do mouse; data-magnetic="0.3" = força
  for (const el of $$("[data-magnetic]")) {
    const k = +el.dataset.magnetic || 0.3;
    on(el, "pointermove", (e) => { const r = el.getBoundingClientRect();
      el.style.setProperty("--mx", `${(e.clientX - r.left - r.width / 2) * k}px`);
      el.style.setProperty("--my", `${(e.clientY - r.top - r.height / 2) * k}px`); });
    on(el, "pointerleave", () => { el.style.setProperty("--mx", "0px"); el.style.setProperty("--my", "0px"); });
  }

  // 3. Tilt card: inclina até data-tilt graus (padrão 8)
  for (const el of $$("[data-tilt]")) {
    const max = +el.dataset.tilt || 8;
    on(el, "pointermove", (e) => { const r = el.getBoundingClientRect();
      el.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 2 * max}deg`);
      el.style.setProperty("--rx", `${((e.clientY - r.top) / r.height - 0.5) * -2 * max}deg`); });
    on(el, "pointerleave", () => { el.style.setProperty("--rx", "0deg"); el.style.setProperty("--ry", "0deg"); });
  }

  // 2. Spotlight
  for (const el of $$("[data-spotlight]")) {
    on(el, "pointermove", (e) => { const r = el.getBoundingClientRect();
      el.style.setProperty("--sx", `${e.clientX - r.left}px`); el.style.setProperty("--sy", `${e.clientY - r.top}px`); });
  }

  // 10. Cursor personalizado: só se o projeto pedir (<body data-cursor>), decisão do cliente
  if (document.body.hasAttribute("data-cursor")) {
    const c = document.createElement("div");
    c.className = "efc-cursor"; c.setAttribute("aria-hidden", "true");
    document.body.append(c); document.body.classList.add("has-efc-cursor");
    on(window, "pointermove", (e) => {
      c.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
      c.classList.toggle("is-hover", !!e.target.closest?.("a, button, [role=button], [data-magnetic]"));
    }, { passive: true });
    off.push(() => { c.remove(); document.body.classList.remove("has-efc-cursor"); });
  }

  return () => off.forEach((f) => f());
}
