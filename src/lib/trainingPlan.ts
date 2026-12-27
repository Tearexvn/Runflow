import {
  ExperienceLevel,
  PlannedWorkout,
  TargetDistance,
  WeeklyDays,
  WorkoutIntensity,
  WorkoutType,
} from "./types";

const DAY_LABELS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

/**
 * Day slots for each weekly frequency (0 = Mon, 6 = Sun).
 * Structured so hard sessions are separated by easy/rest days,
 * and the Long Run always lands on Sunday (6).
 */
const WEEKLY_TEMPLATES: Record<WeeklyDays, WorkoutType[]> = {
  3: ["Rest", "Tempo", "Rest", "Easy Run", "Rest", "Rest", "Long Run"],
  4: ["Rest", "Intervals", "Rest", "Tempo", "Rest", "Easy Run", "Long Run"],
  5: ["Rest", "Easy Run", "Intervals", "Easy Run", "Rest", "Tempo", "Long Run"],
  6: [
    "Easy Run",
    "Intervals",
    "Easy Run",
    "Tempo",
    "Easy Run",
    "Rest",
    "Long Run",
  ],
};

/** Base durations in minutes (Week 1) by target distance & experience level */
const BASE_DURATIONS: Record<
  TargetDistance,
  Record<
    ExperienceLevel,
    { easy: number; tempo: number; intervals: number; long: number }
  >
> = {
  "5K": {
    Beginner: { easy: 25, tempo: 25, intervals: 25, long: 35 },
    Intermediate: { easy: 35, tempo: 35, intervals: 35, long: 50 },
    Experienced: { easy: 45, tempo: 45, intervals: 45, long: 65 },
  },
  "10K": {
    Beginner: { easy: 30, tempo: 30, intervals: 30, long: 45 },
    Intermediate: { easy: 40, tempo: 40, intervals: 40, long: 65 },
    Experienced: { easy: 50, tempo: 50, intervals: 50, long: 80 },
  },
  "21K": {
    Beginner: { easy: 35, tempo: 35, intervals: 35, long: 60 },
    Intermediate: { easy: 45, tempo: 45, intervals: 45, long: 85 },
    Experienced: { easy: 55, tempo: 55, intervals: 55, long: 105 },
  },
  "42K": {
    Beginner: { easy: 40, tempo: 40, intervals: 40, long: 80 },
    Intermediate: { easy: 50, tempo: 50, intervals: 50, long: 110 },
    Experienced: { easy: 60, tempo: 60, intervals: 60, long: 135 },
  },
};

/**
 * 4-week progressive microcycle multipliers:
 * Week 1: Foundation (1.0x)
 * Week 2: Build (1.1x)
 * Week 3: Peak Starter Load (1.2x)
 * Week 4: Absorption / Deload (0.85x)
 */
const WEEK_MULTIPLIERS = [1.0, 1.1, 1.2, 0.85];

function roundToFive(mins: number): number {
  return Math.max(20, Math.round(mins / 5) * 5);
}

function getIntensity(type: WorkoutType): WorkoutIntensity {
  if (type === "Tempo" || type === "Intervals") return "hard";
  if (type === "Rest" || type === "Light Walk") return "rest";
  return "easy";
}

function buildWorkoutCopy(
  type: WorkoutType,
  week: number,
  durationMins: number,
  distance: TargetDistance
): { title: string; targetRpe: string; description: string; feelCue: string } {
  switch (type) {
    case "Easy Run":
      return {
        title: week === 4 ? "Recovery Flow Run" : "Aerobic Easy Run",
        targetRpe: "3–4",
        description: `Run ${durationMins} min at a relaxed, rhythmic effort to build aerobic capillary density without fatigue.`,
        feelCue: "Conversational — you can speak in full sentences easily.",
      };
    case "Tempo": {
      const tempoBlock = Math.max(10, roundToFive(durationMins * 0.5));
      return {
        title: week === 4 ? "Cruise Tempo Touch" : "Threshold Tempo Run",
        targetRpe: "6–7",
        description: `10 min easy warm-up, ${tempoBlock} min steady 'comfortably hard' flow, then easy cool-down to finish ${durationMins} min.`,
        feelCue: "Controlled focus — short phrases only, strong rhythmic breathing.",
      };
    }
    case "Intervals": {
      const reps = week === 1 ? 5 : week === 2 ? 6 : week === 3 ? 7 : 4;
      const repLength = distance === "5K" ? "2 min" : "3 min";
      return {
        title: `Feel-Based Speed Intervals`,
        targetRpe: "7–8",
        description: `10 min easy warm-up, ${reps} × ${repLength} brisk surges with 2 min easy jog recovery, then easy cool-down (~${durationMins} min total).`,
        feelCue: "Fast & athletic — gasping, only 1–2 words during hard reps.",
      };
    }
    case "Long Run":
      return {
        title: week === 4 ? "Cutback Long Run" : `${distance} Endurance Long Run`,
        targetRpe: "3–5",
        description: `${durationMins} min continuous time-on-feet. Start genuinely easy and settle into a smooth, sustainable cruise.`,
        feelCue: "Patient rhythm — finish feeling like you could run 10 more minutes.",
      };
    case "Light Walk":
      return {
        title: "20-Min Light Recovery Walk",
        targetRpe: "1–2",
        description:
          "Gentle 20-minute outdoor walk and mobility work to boost blood flow without stressing your nervous system.",
        feelCue: "Effortless — zero strain, purely restorative.",
      };
    case "Rest":
    default:
      return {
        title: "Full Rest & Adaptation",
        targetRpe: "0",
        description:
          "Fitness happens during recovery. Hydrate, stretch lightly, and let your muscles rebuild stronger.",
        feelCue: "Complete recharge — no structured running today.",
      };
  }
}

export function generateFourWeekPlan(
  targetDistance: TargetDistance,
  level: ExperienceLevel,
  weeklyDays: WeeklyDays
): PlannedWorkout[] {
  const template = WEEKLY_TEMPLATES[weeklyDays];
  const base = BASE_DURATIONS[targetDistance][level];
  const workouts: PlannedWorkout[] = [];

  for (let week = 1; week <= 4; week++) {
    const mult = WEEK_MULTIPLIERS[week - 1];

    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
      let type = template[dayIndex];

      // For Beginner 3-day plan on Week 1 & 4, keep intensity extra gentle by swapping Intervals if any
      if (level === "Beginner" && week === 4 && type === "Intervals") {
        type = "Easy Run";
      }

      let durationMins = 0;
      if (type === "Easy Run") durationMins = roundToFive(base.easy * mult);
      else if (type === "Tempo") durationMins = roundToFive(base.tempo * mult);
      else if (type === "Intervals")
        durationMins = roundToFive(base.intervals * mult);
      else if (type === "Long Run")
        durationMins = roundToFive(base.long * mult);

      const copy = buildWorkoutCopy(type, week, durationMins, targetDistance);

      workouts.push({
        id: `w${week}-d${dayIndex}`,
        week,
        dayIndex,
        dayLabel: DAY_LABELS[dayIndex],
        type,
        intensity: getIntensity(type),
        title: copy.title,
        durationMins,
        targetRpe: copy.targetRpe,
        description: copy.description,
        feelCue: copy.feelCue,
      });
    }
  }

  return workouts;
}

export const DISTANCE_INFO: Record<
  TargetDistance,
  { label: string; subtitle: string; badge: string }
> = {
  "5K": {
    label: "5K",
    subtitle: "Speed & brisk aerobic flow",
    badge: "3.1 mi",
  },
  "10K": {
    label: "10K",
    subtitle: "Balanced endurance & threshold",
    badge: "6.2 mi",
  },
  "21K": {
    label: "Half Marathon",
    subtitle: "Sustained rhythm & stamina",
    badge: "21.1K",
  },
  "42K": {
    label: "Full Marathon",
    subtitle: "Deep aerobic resilience",
    badge: "42.2K",
  },
};

export const LEVEL_INFO: Record<
  ExperienceLevel,
  { label: string; description: string }
> = {
  Beginner: {
    label: "Beginner",
    description: "New to structured running or returning after a break",
  },
  Intermediate: {
    label: "Intermediate",
    description: "Running consistently for 3+ months, ready to build",
  },
  Experienced: {
    label: "Experienced",
    description: "Comfortable with higher volume and quality sessions",
  },
};
