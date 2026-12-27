import {
  AdjustedWorkoutResult,
  PlannedWorkout,
  ReadinessCheckIn,
} from "./types";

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

/**
 * Core RunFlow Auto-Adjustment Engine:
 * - 8–10 (Green): Keep the scheduled workout as planned.
 * - 5–7 (Amber): If today is a hard session (Tempo/Intervals), automatically downgrade it to an Easy Run.
 * - 2–4 (Red/Low): Recommend a Rest Day or a 20-minute light walk.
 */
export function applyReadinessAdjustment(
  planned: PlannedWorkout,
  readiness: ReadinessCheckIn | null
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

  // 8–10: Green — Green light, execute as planned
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

  // 5–7: Amber — Downgrade hard sessions (Tempo / Intervals) to Easy Run
  if (zone === "amber") {
    if (planned.type === "Tempo" || planned.type === "Intervals") {
      const adjustedDuration = Math.max(20, Math.round((planned.durationMins * 0.85) / 5) * 5);
      const downgraded: PlannedWorkout = {
        ...planned,
        type: "Easy Run",
        intensity: "easy",
        title: "Auto-Adjusted Easy Run",
        durationMins: adjustedDuration,
        targetRpe: "3–4",
        description: `Downgraded from ${planned.type} to ${adjustedDuration} min of relaxed aerobic running so you build consistency without digging a fatigue hole.`,
        feelCue: "Conversational — keep it strictly easy, full sentences only.",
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

  // 2–4: Red — Override any run with Rest Day or 20-minute Light Walk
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

  const recoveryOverride: PlannedWorkout = {
    ...planned,
    type: "Light Walk",
    intensity: "rest",
    title: "Rest Day or 20-Min Light Walk",
    durationMins: 20,
    targetRpe: "1–2",
    description: `Your scheduled ${planned.type} has been paused. Take a full Rest Day or a gentle 20-minute outdoor walk to accelerate recovery.`,
    feelCue: "Zero strain — prioritize sleep, hydration, and fresh legs tomorrow.",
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
