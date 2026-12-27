import { HealthProfile, PlannedWorkout, RunFlowState, RunLog } from "./types";

const STORAGE_KEY = "runflow_app_state_v1";
const HEALTH_PROFILE_KEY = "runflow_health_profile";

export const EMPTY_STATE: RunFlowState = {
  profile: null,
  plan: [],
  readinessByDate: {},
  runLogs: [],
};

/** Local YYYY-MM-DD date string (avoids UTC off-by-one shifts) */
export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

/** Returns 0 for Monday .. 6 for Sunday */
export function getMondayBasedDayIndex(date: Date = new Date()): number {
  const jsDay = date.getDay(); // 0 = Sun, 1 = Mon .. 6 = Sat
  return jsDay === 0 ? 6 : jsDay - 1;
}

/** Returns which plan week (1..4) we are currently in based on planStartDate */
export function getCurrentPlanWeek(planStartDate: string): number {
  const [y, m, d] = planStartDate.split("-").map(Number);
  if (!y || !m || !d) return 1;
  const start = new Date(y, m - 1, d);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const diffDays = Math.floor(
    (today.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (diffDays < 0) return 1;
  return Math.min(4, Math.floor(diffDays / 7) + 1);
}

export function getTodayPlannedWorkout(
  plan: PlannedWorkout[],
  planStartDate: string
): PlannedWorkout | null {
  if (!plan.length) return null;
  const week = getCurrentPlanWeek(planStartDate);
  const dayIndex = getMondayBasedDayIndex();
  return (
    plan.find((w) => w.week === week && w.dayIndex === dayIndex) || plan[0]
  );
}

/** Returns the last 7 calendar days ending today, oldest to newest */
export function getLast7DaysChartData(runLogs: RunLog[]) {
  const result: Array<{
    date: string;
    label: string;
    load: number;
    durationMins: number;
    rpe: number;
    workoutType: string;
    isToday: boolean;
  }> = [];

  const today = new Date();
  const shortDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  for (let offset = 6; offset >= 0; offset--) {
    const d = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - offset
    );
    const key = getLocalDateKey(d);
    const dayLogs = runLogs.filter((log) => log.date === key);
    const totalLoad = dayLogs.reduce((sum, l) => sum + l.trainingLoad, 0);
    const totalDuration = dayLogs.reduce((sum, l) => sum + l.durationMins, 0);
    const avgRpe =
      dayLogs.length > 0
        ? Math.round(
            (dayLogs.reduce((sum, l) => sum + l.rpe, 0) / dayLogs.length) * 10
          ) / 10
        : 0;
    const lastWorkoutType =
      dayLogs.length > 0 ? dayLogs[dayLogs.length - 1].workoutType : "Rest";

    result.push({
      date: key,
      label: offset === 0 ? "Today" : shortDays[d.getDay()],
      load: totalLoad,
      durationMins: totalDuration,
      rpe: avgRpe,
      workoutType: lastWorkoutType,
      isToday: offset === 0,
    });
  }

  return result;
}

/** Generates realistic sample logs for the past 6 days so users can preview the 7-day chart in one tap */
export function createSamplePastLogs(): RunLog[] {
  const today = new Date();
  const samples: Array<{
    daysAgo: number;
    type: RunLog["workoutType"];
    duration: number;
    rpe: number;
  }> = [
    { daysAgo: 6, type: "Easy Run", duration: 35, rpe: 4 },
    { daysAgo: 5, type: "Tempo", duration: 40, rpe: 7 },
    { daysAgo: 3, type: "Easy Run", duration: 30, rpe: 3 },
    { daysAgo: 2, type: "Intervals", duration: 35, rpe: 8 },
    { daysAgo: 1, type: "Long Run", duration: 60, rpe: 5 },
  ];

  return samples.map((s, idx) => {
    const d = new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate() - s.daysAgo
    );
    const dateKey = getLocalDateKey(d);
    return {
      id: `sample-${dateKey}-${idx}`,
      date: dateKey,
      workoutType: s.type,
      durationMins: s.duration,
      rpe: s.rpe,
      trainingLoad: s.duration * s.rpe,
      notes: "Sample run",
      createdAt: d.toISOString(),
    };
  });
}

export function loadRunFlowState(): RunFlowState {
  if (typeof window === "undefined") return EMPTY_STATE;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return EMPTY_STATE;
    const parsed = JSON.parse(raw) as Partial<RunFlowState>;
    return {
      profile: parsed.profile ?? null,
      plan: Array.isArray(parsed.plan) ? parsed.plan : [],
      readinessByDate: parsed.readinessByDate ?? {},
      runLogs: Array.isArray(parsed.runLogs) ? parsed.runLogs : [],
    };
  } catch {
    return EMPTY_STATE;
  }
}

export function saveRunFlowState(state: RunFlowState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors in private browsing
  }
}

export function loadHealthProfile(): HealthProfile | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(HEALTH_PROFILE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<HealthProfile>;
    if (
      typeof parsed.heightCm !== "number" ||
      typeof parsed.weightKg !== "number"
    ) {
      return null;
    }
    return {
      heightCm: parsed.heightCm,
      weightKg: parsed.weightKg,
      medicalConditions: Array.isArray(parsed.medicalConditions)
        ? parsed.medicalConditions
        : ["None"],
      medicalOtherText: parsed.medicalOtherText ?? "",
      injuries: Array.isArray(parsed.injuries) ? parsed.injuries : ["None"],
      injuryOtherText: parsed.injuryOtherText ?? "",
      hasSafetyFlag: Boolean(parsed.hasSafetyFlag),
      safetyNote: parsed.safetyNote ?? "",
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveHealthProfile(profile: HealthProfile): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(HEALTH_PROFILE_KEY, JSON.stringify(profile));
  } catch {
    // Ignore storage quota errors
  }
}

export function clearRunFlowState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(STORAGE_KEY);
    window.localStorage.removeItem(HEALTH_PROFILE_KEY);
  } catch {
    // Ignore
  }
}
