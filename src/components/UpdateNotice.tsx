import { useEffect, useState } from "react";

// Registra o service worker e mostra o aviso quando sai versão nova do site.
export function UpdateNotice() {
  const [waiting, setWaiting] = useState<ServiceWorker | null>(null);

  useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    let reloaded = false;
    const onChange = () => {
      if (reloaded) return;
      reloaded = true;
      window.location.reload();
    };
    navigator.serviceWorker.addEventListener("controllerchange", onChange);
    navigator.serviceWorker
      .register("/sw.js")
      .then((reg) => {
        if (reg.waiting && navigator.serviceWorker.controller) setWaiting(reg.waiting);
        reg.addEventListener("updatefound", () => {
          const w = reg.installing;
          w?.addEventListener("statechange", () => {
            if (w.state === "installed" && navigator.serviceWorker.controller) setWaiting(w);
          });
        });
      })
      .catch(() => {});
    return () => navigator.serviceWorker.removeEventListener("controllerchange", onChange);
  }, []);

  if (!waiting) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-[90] mx-auto flex max-w-md items-center justify-between gap-3 rounded-lg border border-primary/50 bg-card px-4 py-3 text-sm text-foreground shadow-lg sm:inset-x-auto sm:right-6"
    >
      <span>Tem versão nova do site.</span>
      <button
        type="button"
        onClick={() => waiting.postMessage("atualizar")}
        className="rounded-md bg-primary px-3 py-1.5 text-sm font-semibold text-primary-foreground transition-colors hover:bg-primary/90"
      >
        Atualizar
      </button>
    </div>
  );
}

export default UpdateNotice;
