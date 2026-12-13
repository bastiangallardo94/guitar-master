const DOMAIN = import.meta.env.VITE_PLAUSIBLE_DOMAIN as string | undefined;

declare global {
  interface Window {
    plausible?: (event: string, options?: { props?: Record<string, string | number> }) => void;
  }
}

export function initAnalytics(): void {
  if (!DOMAIN || typeof document === "undefined") return;
  if (document.getElementById("plausible-script")) return;
  const script = document.createElement("script");
  script.id = "plausible-script";
  script.defer = true;
  script.dataset.domain = DOMAIN;
  script.src = "https://plausible.io/js/script.js";
  document.head.appendChild(script);
}

export function track(
  event: string,
  props?: Record<string, string | number>,
): void {
  try {
    window.plausible?.(event, props ? { props } : undefined);
  } catch {
    /* analytics is optional */
  }
}
