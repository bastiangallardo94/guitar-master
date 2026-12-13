import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import type { ReviewGrade, ReviewState } from "./srs";
import { dueToday, scheduleReview } from "./srs";

const PRACTICE_KEY = "guitar-master:practice:v1";

export type SessionKind = "guided" | "ear" | "review" | "free";

export interface PracticeSession {
  id: string;
  date: string;
  at: number;
  minutes: number;
  kind: SessionKind;
  label?: string;
}

export interface SavedVoicing {
  id: string;
  createdAt: number;
  root: number;
  chordKey: string;
  stringSet: string;
  notes: { string: number; fret: number; degreeIndex: number; pitch: number }[];
}

export interface PracticeGoals {
  weeklyMinutes: number;
  weeklySessions: number;
}

export interface DailyState {
  date: string;
  completed: string[];
  finished: boolean;
  loggedMinutes: number;
}

interface PracticeData {
  sessions: PracticeSession[];
  reviews: Record<string, ReviewState>;
  goals: PracticeGoals;
  savedVoicings: SavedVoicing[];
  earStats: { correct: number; total: number };
  daily: DailyState;
}

interface PracticeContextValue extends PracticeData {
  logSession: (minutes: number, kind: SessionKind, label?: string) => void;
  addEarAnswer: (correct: boolean) => void;
  reviewCard: (id: string, grade: ReviewGrade) => void;
  saveVoicing: (voicing: Omit<SavedVoicing, "id" | "createdAt">) => void;
  removeVoicing: (id: string) => void;
  setGoals: (goals: PracticeGoals) => void;
  toggleDailyBlock: (blockId: string) => void;
  finishDailyWorkout: (minutes: number) => void;
  resetDaily: () => void;
  resetPractice: () => void;
  daily: DailyState;
  totalMinutes: number;
  totalSessions: number;
  todayMinutes: number;
  currentStreak: number;
  weeklyMinutes: number;
  weeklyChart: { date: string; label: string; minutes: number }[];
  dueReviewCount: number;
  earAccuracy: number;
}

const DEFAULT_DATA: PracticeData = {
  sessions: [],
  reviews: {},
  goals: { weeklyMinutes: 90, weeklySessions: 5 },
  savedVoicings: [],
  earStats: { correct: 0, total: 0 },
  daily: { date: "", completed: [], finished: false, loggedMinutes: 0 },
};

const PracticeContext = createContext<PracticeContextValue | null>(null);

export function localDateKey(date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function shiftDate(date: Date, days: number): Date {
  const next = new Date(date);
  next.setDate(next.getDate() + days);
  return next;
}

function readPractice(): PracticeData {
  try {
    const raw = localStorage.getItem(PRACTICE_KEY);
    if (!raw) return DEFAULT_DATA;
    const parsed = JSON.parse(raw) as Partial<PracticeData>;
    return {
      sessions: Array.isArray(parsed.sessions) ? parsed.sessions : [],
      reviews:
        parsed.reviews && typeof parsed.reviews === "object" ? parsed.reviews : {},
      goals: {
        weeklyMinutes: parsed.goals?.weeklyMinutes ?? DEFAULT_DATA.goals.weeklyMinutes,
        weeklySessions: parsed.goals?.weeklySessions ?? DEFAULT_DATA.goals.weeklySessions,
      },
      savedVoicings: Array.isArray(parsed.savedVoicings) ? parsed.savedVoicings : [],
      earStats: {
        correct: parsed.earStats?.correct ?? 0,
        total: parsed.earStats?.total ?? 0,
      },
      daily:
        parsed.daily && typeof parsed.daily === "object"
          ? {
              date: parsed.daily.date ?? "",
              completed: Array.isArray(parsed.daily.completed) ? parsed.daily.completed : [],
              finished: Boolean(parsed.daily.finished),
              loggedMinutes: parsed.daily.loggedMinutes ?? 0,
            }
          : DEFAULT_DATA.daily,
    };
  } catch {
    return DEFAULT_DATA;
  }
}

export function PracticeProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<PracticeData>(() => readPractice());

  useEffect(() => {
    try {
      localStorage.setItem(PRACTICE_KEY, JSON.stringify(data));
    } catch {
      /* ignore */
    }
  }, [data]);

  const logSession = useCallback(
    (minutes: number, kind: SessionKind, label?: string) => {
      if (!Number.isFinite(minutes) || minutes <= 0) return;
      const session: PracticeSession = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        date: localDateKey(),
        at: Date.now(),
        minutes: Math.round(minutes * 10) / 10,
        kind,
        label,
      };
      setData((current) => ({
        ...current,
        sessions: [session, ...current.sessions].slice(0, 500),
      }));
    },
    [],
  );

  const addEarAnswer = useCallback((correct: boolean) => {
    setData((current) => ({
      ...current,
      earStats: {
        correct: current.earStats.correct + (correct ? 1 : 0),
        total: current.earStats.total + 1,
      },
    }));
  }, []);

  const reviewCard = useCallback((id: string, grade: ReviewGrade) => {
    setData((current) => ({
      ...current,
      reviews: {
        ...current.reviews,
        [id]: scheduleReview(current.reviews[id], grade),
      },
    }));
  }, []);

  const saveVoicing = useCallback(
    (voicing: Omit<SavedVoicing, "id" | "createdAt">) => {
      setData((current) => ({
        ...current,
        savedVoicings: [
          {
            ...voicing,
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            createdAt: Date.now(),
          },
          ...current.savedVoicings,
        ].slice(0, 100),
      }));
    },
    [],
  );

  const removeVoicing = useCallback((id: string) => {
    setData((current) => ({
      ...current,
      savedVoicings: current.savedVoicings.filter((voicing) => voicing.id !== id),
    }));
  }, []);

  const setGoals = useCallback((goals: PracticeGoals) => {
    setData((current) => ({ ...current, goals }));
  }, []);

  const toggleDailyBlock = useCallback((blockId: string) => {
    setData((current) => {
      const today = localDateKey();
      const base: DailyState =
        current.daily.date === today
          ? current.daily
          : { date: today, completed: [], finished: false, loggedMinutes: 0 };
      const completed = base.completed.includes(blockId)
        ? base.completed.filter((id) => id !== blockId)
        : [...base.completed, blockId];
      return { ...current, daily: { ...base, completed } };
    });
  }, []);

  const finishDailyWorkout = useCallback(
    (minutes: number) => {
      const today = localDateKey();
      if (data.daily.date === today && data.daily.finished) return;
      logSession(minutes, "guided", "Entrenamiento diario");
      setData((current) => {
        const base: DailyState =
          current.daily.date === today
            ? current.daily
            : { date: today, completed: [], finished: false, loggedMinutes: 0 };
        return {
          ...current,
          daily: { ...base, finished: true, loggedMinutes: minutes },
        };
      });
    },
    [data.daily, logSession],
  );

  const resetDaily = useCallback(() => {
    setData((current) => ({
      ...current,
      daily: { date: localDateKey(), completed: [], finished: false, loggedMinutes: 0 },
    }));
  }, []);

  const resetPractice = useCallback(() => {
    setData(DEFAULT_DATA);
  }, []);

  const value = useMemo<PracticeContextValue>(() => {
    const today = localDateKey();
    const daily: DailyState =
      data.daily.date === today
        ? data.daily
        : { date: today, completed: [], finished: false, loggedMinutes: 0 };
    const todayMinutes = data.sessions
      .filter((session) => session.date === today)
      .reduce((total, session) => total + session.minutes, 0);
    const totalMinutes = data.sessions.reduce(
      (total, session) => total + session.minutes,
      0,
    );

    const dates = new Set(data.sessions.map((session) => session.date));
    let cursor = new Date();
    if (!dates.has(today)) cursor = shiftDate(cursor, -1);
    let currentStreak = 0;
    while (dates.has(localDateKey(cursor))) {
      currentStreak += 1;
      cursor = shiftDate(cursor, -1);
    }

    const weeklyChart = Array.from({ length: 7 }, (_, index) => {
      const date = shiftDate(new Date(), index - 6);
      const key = localDateKey(date);
      return {
        date: key,
        label: date.toLocaleDateString("es", { weekday: "short" }).replace(".", ""),
        minutes: data.sessions
          .filter((session) => session.date === key)
          .reduce((total, session) => total + session.minutes, 0),
      };
    });
    const weeklyMinutes = weeklyChart.reduce(
      (total, day) => total + day.minutes,
      0,
    );

    const reviewIds = Array.from({ length: 12 }, (_, index) => `interval-${index + 1}`);
    const dueReviewCount = reviewIds.filter((id) =>
      dueToday(data.reviews[id]),
    ).length;

    return {
      ...data,
      logSession,
      addEarAnswer,
      reviewCard,
      saveVoicing,
      removeVoicing,
      setGoals,
      toggleDailyBlock,
      finishDailyWorkout,
      resetDaily,
      resetPractice,
      daily,
      totalMinutes,
      totalSessions: data.sessions.length,
      todayMinutes,
      currentStreak,
      weeklyMinutes,
      weeklyChart,
      dueReviewCount,
      earAccuracy:
        data.earStats.total > 0
          ? Math.round((data.earStats.correct / data.earStats.total) * 100)
          : 0,
    };
  }, [
    data,
    logSession,
    addEarAnswer,
    reviewCard,
    saveVoicing,
    removeVoicing,
    setGoals,
    toggleDailyBlock,
    finishDailyWorkout,
    resetDaily,
    resetPractice,
  ]);

  return (
    <PracticeContext.Provider value={value}>{children}</PracticeContext.Provider>
  );
}

export function usePractice(): PracticeContextValue {
  const context = useContext(PracticeContext);
  if (!context) throw new Error("usePractice debe usarse dentro de PracticeProvider");
  return context;
}
