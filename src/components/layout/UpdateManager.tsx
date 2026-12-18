import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useRegisterSW } from "virtual:pwa-register/react";
import { RefreshCw, X } from "lucide-react";

export type UpdateCheckState =
  | "idle"
  | "checking"
  | "latest"
  | "available"
  | "offline"
  | "unsupported"
  | "error";

interface UpdateContextValue {
  needRefresh: boolean;
  applying: boolean;
  checkState: UpdateCheckState;
  checkForUpdate: () => void;
  applyUpdate: () => void;
  dismiss: () => void;
}

const UpdateContext = createContext<UpdateContextValue | null>(null);

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => window.setTimeout(resolve, ms));
}

async function waitForWaiting(registration: ServiceWorkerRegistration): Promise<boolean> {
  const started = performance.now();
  while (performance.now() - started < 3500) {
    if (registration.waiting) return true;
    if (!registration.installing) break;
    await delay(150);
  }
  return Boolean(registration.waiting);
}

export function UpdateProvider({ children }: { children: ReactNode }) {
  const registrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const resetTimerRef = useRef<number | null>(null);
  const dismissedRef = useRef(false);
  const [checkState, setCheckState] = useState<UpdateCheckState>("idle");
  const [applying, setApplying] = useState(false);

  const {
    needRefresh: [needRefresh, setNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    immediate: true,
    onRegisteredSW(_swUrl, registered) {
      if (!registered) return;
      registrationRef.current = registered;
    },
    onNeedRefresh() {
      dismissedRef.current = false;
      setCheckState("available");
    },
    onRegisterError() {
      setCheckState("error");
    },
  });

  const scheduleIdleReset = useCallback(() => {
    if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    resetTimerRef.current = window.setTimeout(() => {
      setCheckState((current) => (current === "latest" || current === "offline" || current === "error" ? "idle" : current));
    }, 4500);
  }, []);

  const runCheck = useCallback(
    async (silent: boolean) => {
      if (!("serviceWorker" in navigator)) {
        if (!silent) setCheckState("unsupported");
        return;
      }
      if (!navigator.onLine) {
        if (!silent) {
          setCheckState("offline");
          scheduleIdleReset();
        }
        return;
      }

      let current = registrationRef.current;
      if (!current) {
        current = (await navigator.serviceWorker.getRegistration().catch(() => undefined)) ?? null;
      }
      if (!current) {
        if (!silent) setCheckState("unsupported");
        return;
      }

      if (!silent) {
        dismissedRef.current = false;
        setCheckState("checking");
      }
      try {
        await current.update();
        const waiting = await waitForWaiting(current);
        if (waiting) {
          // Si el usuario pulsó «Recordar más tarde», las comprobaciones
          // automáticas no vuelven a interrumpirle; el botón manual sí.
          if (!silent || !dismissedRef.current) {
            setNeedRefresh(true);
            setCheckState("available");
          }
        } else if (!silent) {
          setCheckState("latest");
          scheduleIdleReset();
        }
      } catch {
        if (!silent) {
          setCheckState("error");
          scheduleIdleReset();
        }
      }
    },
    [scheduleIdleReset, setNeedRefresh],
  );

  const checkForUpdate = useCallback(() => {
    void runCheck(false);
  }, [runCheck]);

  const applyUpdate = useCallback(() => {
    if (applying) return;
    setApplying(true);
    try {
      void Promise.resolve(updateServiceWorker(true));
      // Si el navegador no dispara el reload al activar el SW, forzamos uno.
      window.setTimeout(() => {
        window.location.reload();
      }, 1200);
    } catch {
      window.location.reload();
    }
  }, [applying, updateServiceWorker]);

  const dismiss = useCallback(() => {
    dismissedRef.current = true;
    setNeedRefresh(false);
    setCheckState("idle");
  }, [setNeedRefresh]);

  // Comprobaciones silenciosas: al volver a la pestaña, recuperar foco/red y
  // cada 15 minutos mientras la app siga abierta.
  useEffect(() => {
    const silentCheck = () => {
      if (document.visibilityState === "visible" && navigator.onLine) {
        void runCheck(true);
      }
    };

    const interval = window.setInterval(silentCheck, 15 * 60 * 1000);
    window.addEventListener("focus", silentCheck);
    window.addEventListener("online", silentCheck);
    document.addEventListener("visibilitychange", silentCheck);

    return () => {
      window.clearInterval(interval);
      window.removeEventListener("focus", silentCheck);
      window.removeEventListener("online", silentCheck);
      document.removeEventListener("visibilitychange", silentCheck);
      if (resetTimerRef.current !== null) window.clearTimeout(resetTimerRef.current);
    };
  }, [runCheck]);

  const value = useMemo<UpdateContextValue>(
    () => ({
      needRefresh,
      applying,
      checkState,
      checkForUpdate,
      applyUpdate,
      dismiss,
    }),
    [needRefresh, applying, checkState, checkForUpdate, applyUpdate, dismiss],
  );

  return <UpdateContext.Provider value={value}>{children}</UpdateContext.Provider>;
}

export function useAppUpdate(): UpdateContextValue {
  const context = useContext(UpdateContext);
  if (!context) throw new Error("useAppUpdate debe usarse dentro de UpdateProvider");
  return context;
}

export function UpdateBanner() {
  const { needRefresh, applying, applyUpdate, dismiss } = useAppUpdate();
  if (!needRefresh) return null;

  return (
    <div className="update-banner" role="status" aria-live="polite">
      <span className="update-banner-icon" aria-hidden="true">
        <RefreshCw className={`h-4 w-4 ${applying ? "animate-spin" : ""}`} />
      </span>
      <div className="update-banner-text">
        <strong>Nueva versión disponible</strong>
        <span>Actualiza para cargar los últimos cambios de la guía.</span>
      </div>
      <div className="update-banner-actions">
        <button
          type="button"
          className="update-banner-primary"
          onClick={applyUpdate}
          disabled={applying}
        >
          {applying ? "Actualizando…" : "Actualizar ahora"}
        </button>
        <button
          type="button"
          className="update-banner-dismiss"
          onClick={dismiss}
          disabled={applying}
          aria-label="Recordar más tarde"
          title="Recordar más tarde"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
