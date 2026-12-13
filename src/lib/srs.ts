export type ReviewGrade = "again" | "hard" | "good" | "easy";

export interface ReviewState {
  ease: number;
  interval: number;
  due: string;
  reps: number;
  lapses: number;
}

function todayISO(now = new Date()): string {
  return now.toISOString().slice(0, 10);
}

function addDays(days: number, now = new Date()): string {
  const date = new Date(now);
  date.setDate(date.getDate() + days);
  return todayISO(date);
}

export function dueToday(state: ReviewState | undefined): boolean {
  if (!state) return true;
  return state.due <= todayISO();
}

export function scheduleReview(
  previous: ReviewState | undefined,
  grade: ReviewGrade,
  now = new Date(),
): ReviewState {
  const state: ReviewState = previous ?? {
    ease: 2.5,
    interval: 0,
    due: todayISO(now),
    reps: 0,
    lapses: 0,
  };

  let ease = state.ease;
  let interval = state.interval;
  let reps = state.reps;
  let lapses = state.lapses;

  switch (grade) {
    case "again":
      ease = Math.max(1.3, ease - 0.2);
      interval = 0;
      reps = 0;
      lapses += 1;
      break;
    case "hard":
      ease = Math.max(1.3, ease - 0.15);
      interval = Math.max(1, Math.round(Math.max(1, interval) * 1.2));
      break;
    case "good":
      interval = interval === 0 ? 1 : Math.max(1, Math.round(interval * ease));
      reps += 1;
      break;
    case "easy":
      ease = Math.min(3.2, ease + 0.15);
      interval = Math.max(3, Math.round(Math.max(1, interval) * ease * 1.3));
      reps += 1;
      break;
  }

  return {
    ease,
    interval,
    reps,
    lapses,
    due: addDays(Math.max(0, interval), now),
  };
}
