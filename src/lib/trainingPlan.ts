import {
  GoalType,
  PlannedWorkout,
  RunnerTier,
  TargetDistance,
  WorkoutType,
} from "./types";
import { buildStructuredWorkout } from "./workoutLibrary";

export const DAY_LABELS = [
  "Mon",
  "Tue",
  "Wed",
  "Thu",
  "Fri",
  "Sat",
  "Sun",
] as const;

function circularDayDistance(a: number, b: number): number {
  const diff = Math.abs(a - b);
  return Math.min(diff, 7 - diff);
}

/**
 * Picks varied, tier-appropriate workout types from the 13-category library
 * for each week while keeping the weekly scheduling logic clean and predictable.
 */
function buildCustomWeeklyTemplate(
  selectedDays: number[],
  longRunDay: number,
  tier: RunnerTier,
  goalType: GoalType,
  week: number
): WorkoutType[] {
  const template: WorkoutType[] = [
    "Rest",
    "Rest",
    "Rest",
    "Rest",
    "Rest",
    "Rest",
    "Rest",
  ];

  const uniqueDays = Array.from(
    new Set(selectedDays.filter((d) => d >= 0 && d <= 6))
  ).sort((a, b) => a - b);

  if (uniqueDays.length === 0) return template;

  const validLongDay = uniqueDays.includes(longRunDay)
    ? longRunDay
    : uniqueDays[uniqueDays.length - 1];

  // Base aerobic days
  for (const d of uniqueDays) {
    template[d] = tier === "Beginner" && week <= 2 ? "Run / Walk" : "Easy Run";
  }

  // Long Run (Competitive Amateur+ gets Fast-Finish Long Run in Week 3 Peak)
  const useFastFinish =
    week === 3 &&
    (tier === "Competitive Amateur" ||
      tier === "Sub-Elite" ||
      tier === "Elite");
  template[validLongDay] = useFastFinish ? "Fast-Finish Long Run" : "Long Run";

  // Sort remaining running days by distance from Long Run day (farthest first for quality work)
  const otherRunDays = uniqueDays
    .filter((d) => d !== validLongDay)
    .sort(
      (a, b) =>
        circularDayDistance(b, validLongDay) -
        circularDayDistance(a, validLongDay)
    );

  // If 5+ run days, turn the day right after Long Run into Recovery Run
  const dayAfterLong = (validLongDay + 1) % 7;
  if (uniqueDays.length >= 5 && template[dayAfterLong] === "Easy Run") {
    template[dayAfterLong] = "Recovery Run";
  }

  const wantsTwoHard =
    uniqueDays.length >= 4 &&
    (goalType === "improve_pace" ||
      tier === "Competitive Amateur" ||
      tier === "Sub-Elite" ||
      tier === "Elite");

  const wantsOneHard =
    tier !== "Beginner" || goalType === "improve_pace" || uniqueDays.length >= 4;

  // Week-by-week quality rotation from the 13-category library
  const speedRotation: WorkoutType[] =
    tier === "Beginner"
      ? ["Fartlek", "Hill Repeats", "Fartlek", "Easy Run"]
      : tier === "Recreational"
      ? ["Intervals", "Hill Repeats", "Fartlek", "Intervals"]
      : ["Intervals", "Pyramid Intervals", "Hill Repeats", "Intervals"];

  const thresholdRotation: WorkoutType[] =
    tier === "Beginner"
      ? ["Progression Run", "Tempo", "Progression Run", "Easy Run"]
      : ["Tempo", "Cruise Intervals", "Progression Run", "Tempo"];

  const primaryQuality = speedRotation[(week - 1) % 4];
  const secondaryQuality = thresholdRotation[(week - 1) % 4];

  if (wantsTwoHard && otherRunDays.length >= 2) {
    const firstHard = otherRunDays[0];
    template[firstHard] = primaryQuality;

    const secondCandidate =
      otherRunDays.find(
        (d) =>
          d !== firstHard &&
          d !== dayAfterLong &&
          circularDayDistance(d, firstHard) >= 2
      ) ?? otherRunDays[1];
    template[secondCandidate] = secondaryQuality;
  } else if (wantsOneHard && otherRunDays.length >= 1) {
    template[otherRunDays[0]] =
      week % 2 === 1 ? secondaryQuality : primaryQuality;
  }

  return template;
}

export function generateFourWeekPlan(params: {
  targetDistance: TargetDistance;
  goalType: GoalType;
  tier: RunnerTier;
  selectedDays: number[];
  longRunDay: number;
}): PlannedWorkout[] {
  const { targetDistance, goalType, tier, selectedDays, longRunDay } = params;
  const workouts: PlannedWorkout[] = [];

  for (let week = 1; week <= 4; week++) {
    const template = buildCustomWeeklyTemplate(
      selectedDays,
      longRunDay,
      tier,
      goalType,
      week
    );

    for (let dayIndex = 0; dayIndex < 7; dayIndex++) {
      const type = template[dayIndex];
      const structured = buildStructuredWorkout({
        type,
        tier,
        week,
        targetDistance,
      });

      workouts.push({
        id: `w${week}-d${dayIndex}`,
        week,
        dayIndex,
        dayLabel: DAY_LABELS[dayIndex],
        type: structured.type,
        intensity: structured.intensity,
        title: structured.title.en,
        durationMins: structured.durationMins,
        estimatedKm: structured.estimatedKm,
        targetRpe: structured.targetRpe,
        description: structured.blocks.mainSet.headline.en,
        feelCue: structured.blocks.mainSet.feelCue.en,
        summaryLine: structured.summaryLine,
        blocks: structured.blocks,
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
    badge: "5.0K",
  },
  "10K": {
    label: "10K",
    subtitle: "Balanced endurance & threshold",
    badge: "10.0K",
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
