import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { sections } from "./content";
import { track } from "./analytics";

const PROGRESS_KEY = "guitar-master:progress:v1";
const THEME_KEY = "guitar-master:theme:v1";

type Theme = "light" | "dark";

interface ProgressContextValue {
  completed: string[];
  lastVisited: string | null;
  isComplete: (id: string) => boolean;
  toggleComplete: (id: string) => void;
  markVisited: (id: string) => void;
  reset: () => void;
  completedCount: number;
  percent: number;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);
const ThemeContext = createContext<{ theme: Theme; toggleTheme: () => void } | null>(null);

function readProgress(): { completed: string[]; lastVisited: string | null } {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return { completed: [], lastVisited: null };
    const parsed = JSON.parse(raw) as { completed?: string[]; lastVisited?: string };
    return {
      completed: Array.isArray(parsed.completed)
        ? parsed.completed.filter((id) => sections.some((section) => section.id === id))
        : [],
      lastVisited: typeof parsed.lastVisited === "string" ? parsed.lastVisited : null,
    };
  } catch {
    return { completed: [], lastVisited: null };
  }
}

function readTheme(): Theme {
  try {
    const stored = localStorage.getItem(THEME_KEY);
    if (stored === "light" || stored === "dark") return stored;
  } catch {
    /* ignore */
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
}

export function AppProviders({ children }: { children: ReactNode }) {
  const [completed, setCompleted] = useState<string[]>(() => readProgress().completed);
  const [lastVisited, setLastVisited] = useState<string | null>(
    () => readProgress().lastVisited,
  );
  const [theme, setTheme] = useState<Theme>(readTheme);

  useEffect(() => {
    try {
      localStorage.setItem(PROGRESS_KEY, JSON.stringify({ completed, lastVisited }));
    } catch {
      /* ignore */
    }
  }, [completed, lastVisited]);

  useEffect(() => {
    const root = document.documentElement;
    root.classList.toggle("dark", theme === "dark");
    root.style.colorScheme = theme;
    try {
      localStorage.setItem(THEME_KEY, theme);
    } catch {
      /* ignore */
    }
  }, [theme]);

  const toggleComplete = useCallback((id: string) => {
    setCompleted((current) => {
      const next = current.includes(id)
        ? current.filter((item) => item !== id)
        : [...current, id];
      track("module_toggle", { module: id, completed: next.includes(id) ? 1 : 0 });
      return next;
    });
  }, []);

  const isComplete = useCallback(
    (id: string) => completed.includes(id),
    [completed],
  );

  const markVisited = useCallback((id: string) => {
    setLastVisited(id);
  }, []);

  const reset = useCallback(() => {
    setCompleted([]);
    setLastVisited(null);
  }, []);

  const progressValue = useMemo<ProgressContextValue>(() => {
    const completedCount = completed.length;
    return {
      completed,
      lastVisited,
      isComplete,
      toggleComplete,
      markVisited,
      reset,
      completedCount,
      percent: Math.round((completedCount / sections.length) * 100),
    };
  }, [completed, lastVisited, isComplete, toggleComplete, markVisited, reset]);

  return (
    <ProgressContext.Provider value={progressValue}>
      <ThemeContext.Provider
        value={{ theme, toggleTheme: () => setTheme((value) => (value === "dark" ? "light" : "dark")) }}
      >
        {children}
      </ThemeContext.Provider>
    </ProgressContext.Provider>
  );
}

export function useProgress(): ProgressContextValue {
  const context = useContext(ProgressContext);
  if (!context) throw new Error("useProgress debe usarse dentro de AppProviders");
  return context;
}

export function useTheme() {
  const context = useContext(ThemeContext);
  if (!context) throw new Error("useTheme debe usarse dentro de AppProviders");
  return context;
}
