// Troque a versão a cada publicação: o site mostra o aviso "Tem versão nova" e limpa o cache antigo.
const VERSAO = "efc-v1.3.2";
const OFFLINE = "/offline.html";
const PRECACHE = [OFFLINE, "/manifest.webmanifest", "/icons/icon-192.png", "/brand/logo-efc.png"];

self.addEventListener("install", (event) => {
  event.waitUntil(caches.open(VERSAO).then((c) => c.addAll(PRECACHE)));
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSAO).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

// o site pede para trocar de versão quando a pessoa toca em "Atualizar"
self.addEventListener("message", (event) => {
  if (event.data === "atualizar") self.skipWaiting();
});

self.addEventListener("fetch", (event) => {
  const { request } = event;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  // só o próprio site; Supabase, login, painel e funções do servidor vão sempre direto para a rede
  if (url.origin !== self.location.origin) return;
  if (/^\/(admin|auth|api|_serverFn|_server)/.test(url.pathname) || url.pathname === "/sw.js") return;

  // páginas: rede primeiro; sem internet, a página offline
  if (request.mode === "navigate") {
    event.respondWith(fetch(request).catch(() => caches.match(OFFLINE)));
    return;
  }

  // arquivos do build têm nome único: cache primeiro
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(
      caches.match(request).then(
        (cached) =>
          cached ||
          fetch(request).then((res) => {
            if (res.ok) {
              const copy = res.clone();
              caches.open(VERSAO).then((c) => c.put(request, copy)).catch(() => {});
            }
            return res;
          }),
      ),
    );
    return;
  }

  // o resto (imagens, ícones): rede primeiro, cache se cair
  event.respondWith(
    fetch(request)
      .then((res) => {
        if (res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(VERSAO).then((c) => c.put(request, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() => caches.match(request).then((r) => r || Response.error())),
  );
});
