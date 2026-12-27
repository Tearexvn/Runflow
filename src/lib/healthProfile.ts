import {
  HealthProfile,
  MedicalCondition,
  RunningInjury,
} from "./types";

export const MEDICAL_CONDITIONS: MedicalCondition[] = [
  "None",
  "Asthma",
  "High Blood Pressure",
  "Heart Condition",
  "Diabetes",
  "Other",
];

export const RUNNING_INJURIES: RunningInjury[] = [
  "None",
  "Runner's Knee",
  "Shin Splints",
  "Plantar Fasciitis",
  "Achilles / Calf",
  "Ankle Sprain",
  "Lower Back",
  "Other",
];

export const HEIGHT_MIN = 140;
export const HEIGHT_MAX = 210;
export const WEIGHT_MIN = 35;
export const WEIGHT_MAX = 130;

/**
 * Generates a subtle, sports-science-informed safety flag and reminder
 * based on selected medical conditions and/or injuries.
 */
export function computeHealthSafety(
  medicalConditions: MedicalCondition[],
  injuries: RunningInjury[],
  medicalOtherText?: string,
  injuryOtherText?: string
): { hasSafetyFlag: boolean; safetyNote: string } {
  const activeMedical = medicalConditions.filter((c) => c !== "None");
  const activeInjuries = injuries.filter((i) => i !== "None");

  if (activeMedical.length === 0 && activeInjuries.length === 0) {
    return { hasSafetyFlag: false, safetyNote: "" };
  }

  // Prioritize specific, actionable sports-science cues
  if (activeInjuries.includes("Runner's Knee")) {
    return {
      hasSafetyFlag: true,
      safetyNote: "Take it easy on your knees — extra warm-up recommended",
    };
  }
  if (activeInjuries.includes("Shin Splints")) {
    return {
      hasSafetyFlag: true,
      safetyNote: "Protect your shins — soft surfaces & light cadence recommended",
    };
  }
  if (activeInjuries.includes("Plantar Fasciitis")) {
    return {
      hasSafetyFlag: true,
      safetyNote: "Ease into your stride — gentle foot & calf warm-up recommended",
    };
  }
  if (activeInjuries.includes("Achilles / Calf")) {
    return {
      hasSafetyFlag: true,
      safetyNote: "Go easy on calves & Achilles — gradual warm-up recommended",
    };
  }
  if (activeInjuries.includes("Ankle Sprain")) {
    return {
      hasSafetyFlag: true,
      safetyNote: "Mind uneven terrain — extra ankle mobility warm-up recommended",
    };
  }
  if (activeInjuries.includes("Lower Back")) {
    return {
      hasSafetyFlag: true,
      safetyNote: "Keep posture relaxed — core activation warm-up recommended",
    };
  }
  if (activeMedical.includes("Heart Condition") || activeMedical.includes("High Blood Pressure")) {
    return {
      hasSafetyFlag: true,
      safetyNote: "Stay conversational & listen to your body — extra warm-up & cool-down",
    };
  }
  if (activeMedical.includes("Asthma")) {
    return {
      hasSafetyFlag: true,
      safetyNote: "Ease into your breathing — gradual 10-min warm-up recommended",
    };
  }
  if (activeMedical.includes("Diabetes")) {
    return {
      hasSafetyFlag: true,
      safetyNote: "Fuel & hydrate mindfully — keep effort steady and controlled",
    };
  }

  const customLabel =
    injuryOtherText?.trim() || medicalOtherText?.trim() || "your body";
  return {
    hasSafetyFlag: true,
    safetyNote: `Listen closely to ${customLabel} — extra warm-up & controlled pacing recommended`,
  };
}

export function buildHealthProfile(params: {
  heightCm: number;
  weightKg: number;
  medicalConditions: MedicalCondition[];
  medicalOtherText?: string;
  injuries: RunningInjury[];
  injuryOtherText?: string;
}): HealthProfile {
  const cleanedMedical: MedicalCondition[] =
    params.medicalConditions.length > 0 ? params.medicalConditions : ["None"];
  const cleanedInjuries: RunningInjury[] =
    params.injuries.length > 0 ? params.injuries : ["None"];

  const safety = computeHealthSafety(
    cleanedMedical,
    cleanedInjuries,
    params.medicalOtherText,
    params.injuryOtherText
  );

  return {
    heightCm: params.heightCm,
    weightKg: params.weightKg,
    medicalConditions: cleanedMedical,
    medicalOtherText: cleanedMedical.includes("Other")
      ? params.medicalOtherText?.trim() || ""
      : "",
    injuries: cleanedInjuries,
    injuryOtherText: cleanedInjuries.includes("Other")
      ? params.injuryOtherText?.trim() || ""
      : "",
    hasSafetyFlag: safety.hasSafetyFlag,
    safetyNote: safety.safetyNote,
    updatedAt: new Date().toISOString(),
  };
}
