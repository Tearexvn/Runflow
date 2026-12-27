import {
  ClassificationBreakdown,
  DailyActivityLevel,
  HealthProfile,
  LongestRunFeel,
  PlanSetupInputs,
  RaceTimeEntry,
  RecoverySpeed,
  RunLog,
  RunnerTier,
  RunningExperience,
  TargetDistance,
  WeeklyVolumeBand,
} from "./types";

export const RUNNER_TIERS_ORDERED: RunnerTier[] = [
  "Beginner",
  "Recreational",
  "Competitive Amateur",
  "Sub-Elite",
  "Elite",
];

export const TIER_DESCRIPTIONS: Record<
  RunnerTier,
  { range: string; summary: string; expectedRpeMin: number; expectedRpeMax: number }
> = {
  Beginner: {
    range: "0–20 pts",
    summary: "Building comfortable aerobic consistency and tendon resilience.",
    expectedRpeMin: 3.8,
    expectedRpeMax: 6.0,
  },
  Recreational: {
    range: "21–45 pts",
    summary: "Steady weekly rhythm with balanced easy runs and gentle tempo flow.",
    expectedRpeMin: 4.0,
    expectedRpeMax: 6.3,
  },
  "Competitive Amateur": {
    range: "46–70 pts",
    summary: "Structured quality sessions and progressive long runs to build speed.",
    expectedRpeMin: 4.5,
    expectedRpeMax: 6.8,
  },
  "Sub-Elite": {
    range: "71–88 pts",
    summary: "High-volume aerobic base paired with sharp threshold and interval work.",
    expectedRpeMin: 4.8,
    expectedRpeMax: 7.2,
  },
  Elite: {
    range: "89–100 pts",
    summary: "Peak-capacity training load with precision recovery and high-end flow.",
    expectedRpeMin: 5.0,
    expectedRpeMax: 7.5,
  },
};

const EXPERIENCE_POINTS: Record<RunningExperience, number> = {
  never: 0,
  lt_3m: 6,
  "3_12m": 13,
  "1_3y": 20,
  "3y_plus": 25,
};

const DAILY_ACTIVITY_POINTS: Record<DailyActivityLevel, number> = {
  sedentary: 2,
  lightly_active: 8,
  other_sports: 15,
};

const WEEKLY_VOLUME_POINTS: Record<WeeklyVolumeBand, number> = {
  under_10: 6,
  untracked: 8,
  "10_25": 14,
  "25_50": 22,
  "50_plus": 30,
};

const LONGEST_FEEL_POINTS: Record<LongestRunFeel, number> = {
  tough: 4,
  moderate: 9,
  easy: 14,
};

const RECOVERY_SPEED_POINTS: Record<RecoverySpeed, number> = {
  three_plus: 3,
  two_days: 8,
  next_day: 14,
};

/**
 * Benchmarks in total seconds for each distance (faster time => more points, up to 45 pts).
 */
const RACE_TIME_BENCHMARKS_SEC: Record<
  TargetDistance,
  Array<{ maxSec: number; pts: number }>
> = {
  "5K": [
    { maxSec: 16 * 60 + 30, pts: 45 },
    { maxSec: 18 * 60 + 30, pts: 38 },
    { maxSec: 21 * 60 + 30, pts: 30 },
    { maxSec: 26 * 60, pts: 20 },
    { maxSec: 32 * 60, pts: 12 },
    { maxSec: Infinity, pts: 6 },
  ],
  "10K": [
    { maxSec: 34 * 60, pts: 45 },
    { maxSec: 38 * 60 + 30, pts: 38 },
    { maxSec: 45 * 60, pts: 30 },
    { maxSec: 54 * 60, pts: 20 },
    { maxSec: 66 * 60, pts: 12 },
    { maxSec: Infinity, pts: 6 },
  ],
  "21K": [
    { maxSec: 75 * 60, pts: 45 },
    { maxSec: 85 * 60, pts: 38 },
    { maxSec: 100 * 60, pts: 30 },
    { maxSec: 120 * 60, pts: 20 },
    { maxSec: 145 * 60, pts: 12 },
    { maxSec: Infinity, pts: 6 },
  ],
  "42K": [
    { maxSec: 158 * 60, pts: 45 },
    { maxSec: 178 * 60, pts: 38 },
    { maxSec: 210 * 60, pts: 30 },
    { maxSec: 255 * 60, pts: 20 },
    { maxSec: 300 * 60, pts: 12 },
    { maxSec: Infinity, pts: 6 },
  ],
};

export const DEFAULT_RACE_TIMES: Record<TargetDistance, RaceTimeEntry> = {
  "5K": { hours: 0, minutes: 26, seconds: 0 },
  "10K": { hours: 0, minutes: 54, seconds: 0 },
  "21K": { hours: 2, minutes: 0, seconds: 0 },
  "42K": { hours: 4, minutes: 15, seconds: 0 },
};

function scoreSingleRaceTime(
  distance: TargetDistance,
  entry: RaceTimeEntry
): number {
  const totalSec = entry.hours * 3600 + entry.minutes * 60 + entry.seconds;
  if (totalSec <= 0) return 0;
  const bands = RACE_TIME_BENCHMARKS_SEC[distance];
  for (const band of bands) {
    if (totalSec <= band.maxSec) return band.pts;
  }
  return 6;
}

export function getTierFromPoints(points: number): RunnerTier {
  if (points <= 20) return "Beginner";
  if (points <= 45) return "Recreational";
  if (points <= 70) return "Competitive Amateur";
  if (points <= 88) return "Sub-Elite";
  return "Elite";
}

/**
 * Computes transparent 0–100 point classification with exact itemized point contributions.
 */
export function calculateRunnerClassification(
  inputs: PlanSetupInputs,
  healthProfile: HealthProfile | null
): ClassificationBreakdown {
  const experiencePoints = EXPERIENCE_POINTS[inputs.experience];

  const volumeOrActivityPoints =
    inputs.experience === "never"
      ? DAILY_ACTIVITY_POINTS[inputs.dailyActivity ?? "lightly_active"]
      : WEEKLY_VOLUME_POINTS[inputs.weeklyVolume ?? "under_10"];

  let calibrationPoints = 0;
  let calibrationLabel = "Skipped (New Runner)";

  if (inputs.experience !== "never") {
    if (inputs.calibrationMode === "race_time" && inputs.raceTimes) {
      const entries = Object.entries(inputs.raceTimes) as Array<
        [TargetDistance, RaceTimeEntry | undefined]
      >;
      let bestPts = 0;
      let count = 0;
      for (const [dist, time] of entries) {
        if (time) {
          count++;
          bestPts = Math.max(bestPts, scoreSingleRaceTime(dist, time));
        }
      }
      calibrationPoints = bestPts;
      calibrationLabel =
        count > 0 ? "PR Time Calibration" : "PR Time Calibration (None entered)";
    } else if (inputs.calibrationMode === "feel") {
      const feelPts = LONGEST_FEEL_POINTS[inputs.longestRunFeel ?? "moderate"];
      const recPts = RECOVERY_SPEED_POINTS[inputs.recoverySpeed ?? "two_days"];
      calibrationPoints = feelPts + recPts;
      calibrationLabel = "Feel & Recovery Calibration";
    }
  }

  // Health & Injury Safety Adjustment (automatic from Layer 1 runflow_health_profile)
  let healthAdjustmentPoints = 0;
  if (healthProfile) {
    const hasMedical = healthProfile.medicalConditions.some((c) => c !== "None");
    const hasInjury = healthProfile.injuries.some((i) => i !== "None");
    if (hasMedical) healthAdjustmentPoints -= 5;
    if (hasInjury) healthAdjustmentPoints -= 5;
  }

  const rawTotal =
    experiencePoints +
    volumeOrActivityPoints +
    calibrationPoints +
    healthAdjustmentPoints;
  const totalPoints = Math.max(0, Math.min(100, rawTotal));
  const tier = getTierFromPoints(totalPoints);

  return {
    experiencePoints,
    volumeOrActivityPoints,
    calibrationPoints,
    healthAdjustmentPoints,
    totalPoints,
    tier,
    calibrationLabel,
  };
}

export interface AdaptiveReevaluationSuggestion {
  direction: "up" | "down";
  avgRpe: number;
  currentTier: RunnerTier;
  suggestedTier: RunnerTier;
  headline: string;
  detail: string;
}

/**
 * Lightweight Adaptive Re-evaluation:
 * Checks the last 4 logged workouts. If average RPE is significantly lower or higher
 * than expected for the current tier, suggests a 1-click difficulty adjustment.
 */
export function evaluateAdaptiveTierSuggestion(
  currentTier: RunnerTier,
  runLogs: RunLog[]
): AdaptiveReevaluationSuggestion | null {
  if (runLogs.length < 4) return null;

  const latestFour = [...runLogs]
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
    )
    .slice(0, 4);

  const avgRpe =
    Math.round(
      (latestFour.reduce((sum, l) => sum + l.rpe, 0) / latestFour.length) * 10
    ) / 10;

  const tierInfo = TIER_DESCRIPTIONS[currentTier];
  const currentIdx = RUNNER_TIERS_ORDERED.indexOf(currentTier);

  // Significantly easier than expected => offer step up
  if (
    avgRpe <= tierInfo.expectedRpeMin - 0.8 &&
    currentIdx < RUNNER_TIERS_ORDERED.length - 1
  ) {
    const nextTier = RUNNER_TIERS_ORDERED[currentIdx + 1];
    return {
      direction: "up",
      avgRpe,
      currentTier,
      suggestedTier: nextTier,
      headline: `Your last 4 runs averaged RPE ${avgRpe} — feeling strong!`,
      detail: `Workouts are feeling lighter than expected for ${currentTier}. Step up to ${nextTier} or re-evaluate your plan anytime.`,
    };
  }

  // Significantly harder than expected => offer ease down
  if (avgRpe >= tierInfo.expectedRpeMax + 0.8 && currentIdx > 0) {
    const prevTier = RUNNER_TIERS_ORDERED[currentIdx - 1];
    return {
      direction: "down",
      avgRpe,
      currentTier,
      suggestedTier: prevTier,
      headline: `Your last 4 runs averaged RPE ${avgRpe} — effort is running high`,
      detail: `Recent sessions felt tougher than expected for ${currentTier}. Ease to ${prevTier} to protect recovery and stay in flow.`,
    };
  }

  return null;
}
