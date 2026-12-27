import {
  AdjustedWorkoutResult,
  PlannedWorkout,
  ReadinessCheckIn,
  RunnerTier,
} from "./types";
import { buildStructuredWorkout } from "./workoutLibrary";

export const SLEEP_ENERGY_LABELS: Record<number, string> = {
  1: "Drained",
  2: "Fatigued",
  3: "Okay",
  4: "Rested",
  5: "Fully Charged",
};

export const MUSCLE_FRESHNESS_LABELS: Record<number, string> = {
  1: "Heavy / Sore",
  2: "Tight",
  3: "Normal",
  4: "Loose",
  5: "Fresh Legs",
};

export const RPE_SCALE: Array<{
  value: number;
  label: string;
  description: string;
  zone: "easy" | "moderate" | "hard" | "max";
}> = [
  {
    value: 1,
    label: "Very Light",
    description: "Gentle walk, barely noticeable effort",
    zone: "easy",
  },
  {
    value: 2,
    label: "Light",
    description: "Easy warm-up jog, effortless breathing",
    zone: "easy",
  },
  {
    value: 3,
    label: "Easy",
    description: "Can speak in full sentences comfortably",
    zone: "easy",
  },
  {
    value: 4,
    label: "Easy+",
    description: "Can speak in full sentences, slight warmth",
    zone: "easy",
  },
  {
    value: 5,
    label: "Moderate",
    description: "Steady cruise, speaking in short sentences",
    zone: "moderate",
  },
  {
    value: 6,
    label: "Steady Hard",
    description: "Focused breathing, only a few words at a time",
    zone: "moderate",
  },
  {
    value: 7,
    label: "Hard (Threshold)",
    description: "Gasping slightly, only 1–2 words comfortably",
    zone: "hard",
  },
  {
    value: 8,
    label: "Very Hard",
    description: "Gasping, only 1–2 words, pushing pace",
    zone: "hard",
  },
  {
    value: 9,
    label: "Near Max",
    description: "All-out surge, unable to speak",
    zone: "max",
  },
  {
    value: 10,
    label: "Max Effort",
    description: "Absolute sprint finish, completely spent",
    zone: "max",
  },
];

export function getReadinessZone(totalScore: number): "green" | "amber" | "red" {
  if (totalScore >= 8) return "green";
  if (totalScore >= 5) return "amber";
  return "red";
}

function isHardSession(planned: PlannedWorkout): boolean {
  return (
    planned.intensity === "hard" ||
    planned.type === "Tempo" ||
    planned.type === "Intervals" ||
    planned.type === "Cruise Intervals" ||
    planned.type === "Pyramid Intervals" ||
    planned.type === "Hill Repeats" ||
    planned.type === "Fartlek" ||
    planned.type === "Progression Run" ||
    planned.type === "Fast-Finish Long Run"
  );
}

/**
 * Core RunFlow Auto-Adjustment Engine:
 * - 8–10 (Green): Keep the scheduled workout as planned.
 * - 5–7 (Amber): If today is a hard session, automatically downgrade it to a structured Easy Run.
 * - 2–4 (Red/Low): Recommend a Rest Day or 20-minute Recovery Walk with matching 3-block detail.
 */
export function applyReadinessAdjustment(
  planned: PlannedWorkout,
  readiness: ReadinessCheckIn | null,
  tier: RunnerTier = "Recreational"
): AdjustedWorkoutResult {
  if (!readiness) {
    return {
      original: planned,
      effective: planned,
      wasAdjusted: false,
      zone: "none",
      adjustmentHeadline: "Check in before you lace up",
      adjustmentReason:
        "Complete your 10-second Readiness Check-in to tailor today's workout to how your body feels.",
    };
  }

  const { totalScore, zone } = readiness;

  if (zone === "green") {
    return {
      original: planned,
      effective: planned,
      wasAdjusted: false,
      zone: "green",
      adjustmentHeadline: `Readiness ${totalScore}/10 — Go as Planned`,
      adjustmentReason:
        planned.type === "Rest"
          ? "You're feeling sharp! Enjoy your scheduled rest so you hit tomorrow's session at peak flow."
          : "Your sleep and legs are primed. Run today's scheduled workout as planned.",
    };
  }

  if (zone === "amber") {
    if (isHardSession(planned)) {
      const easyReplacement = buildStructuredWorkout({
        type: "Easy Run",
        tier,
        week: 4, // Gentle deload Easy Run without strides
      });

      const downgraded: PlannedWorkout = {
        ...planned,
        type: "Easy Run",
        intensity: "easy",
        title: "Auto-Adjusted Easy Run",
        durationMins: easyReplacement.durationMins,
        estimatedKm: easyReplacement.estimatedKm,
        targetRpe: easyReplacement.targetRpe,
        description: `Downgraded from ${planned.type} to ${easyReplacement.estimatedKm} km Easy Run to protect recovery.`,
        feelCue: easyReplacement.blocks.mainSet.feelCue.en,
        summaryLine: easyReplacement.summaryLine,
        blocks: easyReplacement.blocks,
      };

      return {
        original: planned,
        effective: downgraded,
        wasAdjusted: true,
        zone: "amber",
        adjustmentHeadline: `Downgraded: ${planned.type} → Easy Run`,
        adjustmentReason: `Readiness is ${totalScore}/10 (Moderate). Swapping high-intensity work for an Easy Run protects recovery while keeping your streak alive.`,
      };
    }

    return {
      original: planned,
      effective: planned,
      wasAdjusted: false,
      zone: "amber",
      adjustmentHeadline: `Readiness ${totalScore}/10 — Keep It Controlled`,
      adjustmentReason:
        planned.type === "Rest"
          ? "Perfect timing for a scheduled rest day. Focus on hydration and sleep."
          : `Today's ${planned.type} is already aerobic. Keep effort strictly conversational (RPE 3–4) and don't force the pace.`,
    };
  }

  // 2–4: Red — Override any run with Rest Day or 20-minute Recovery Walk
  if (planned.type === "Rest") {
    return {
      original: planned,
      effective: planned,
      wasAdjusted: false,
      zone: "red",
      adjustmentHeadline: `Readiness ${totalScore}/10 — Full Rest Recommended`,
      adjustmentReason:
        "Your body is asking for recovery today. Stick with full rest or an optional gentle stretch.",
    };
  }

  const walkReplacement = buildStructuredWorkout({
    type: "Light Walk",
    tier,
    week: planned.week,
  });

  const recoveryOverride: PlannedWorkout = {
    ...planned,
    type: "Light Walk",
    intensity: "rest",
    title: walkReplacement.title.en,
    durationMins: 20,
    estimatedKm: walkReplacement.estimatedKm,
    targetRpe: "1–2",
    description: walkReplacement.blocks.mainSet.headline.en,
    feelCue: walkReplacement.blocks.mainSet.feelCue.en,
    summaryLine: walkReplacement.summaryLine,
    blocks: walkReplacement.blocks,
  };

  return {
    original: planned,
    effective: recoveryOverride,
    wasAdjusted: true,
    zone: "red",
    adjustmentHeadline: `Recovery Override: ${planned.type} → Rest / 20m Walk`,
    adjustmentReason: `Readiness is ${totalScore}/10 (Low). Pushing through heavy fatigue increases injury risk — rest today to come back stronger.`,
  };
}
