export type TargetDistance = "5K" | "10K" | "21K" | "42K";

export type GoalType = "finish_comfortably" | "improve_pace";

export type RunningExperience =
  | "never"
  | "lt_3m"
  | "3_12m"
  | "1_3y"
  | "3y_plus";

export type DailyActivityLevel =
  | "sedentary"
  | "lightly_active"
  | "other_sports";

export type WeeklyVolumeBand =
  | "under_10"
  | "10_25"
  | "25_50"
  | "50_plus"
  | "untracked";

export type CalibrationMode = "skipped" | "race_time" | "feel";

export type LongestRunFeel = "easy" | "moderate" | "tough";

export type RecoverySpeed = "next_day" | "two_days" | "three_plus";

export interface RaceTimeEntry {
  hours: number;
  minutes: number;
  seconds: number;
}

export type RunnerTier =
  | "Beginner"
  | "Recreational"
  | "Competitive Amateur"
  | "Sub-Elite"
  | "Elite";

export interface ClassificationBreakdown {
  experiencePoints: number;
  volumeOrActivityPoints: number;
  calibrationPoints: number;
  healthAdjustmentPoints: number; // 0 or negative
  totalPoints: number; // 0..100
  tier: RunnerTier;
  calibrationLabel: string;
}

export interface PlanSetupInputs {
  targetDistance: TargetDistance;
  goalType: GoalType;
  experience: RunningExperience;
  dailyActivity?: DailyActivityLevel;
  weeklyVolume?: WeeklyVolumeBand;
  calibrationMode: CalibrationMode;
  raceTimes?: Partial<Record<TargetDistance, RaceTimeEntry>>;
  longestRunFeel?: LongestRunFeel;
  recoverySpeed?: RecoverySpeed;
  selectedDays: number[]; // 0..6 (Mon..Sun), min 3
  longRunDay: number; // 0..6, must be in selectedDays
}

export type ExperienceLevel = "Beginner" | "Intermediate" | "Experienced";

export type WeeklyDays = 3 | 4 | 5 | 6 | 7;

export type MedicalCondition =
  | "None"
  | "Asthma"
  | "High Blood Pressure"
  | "Heart Condition"
  | "Diabetes"
  | "Other";

export type RunningInjury =
  | "None"
  | "Runner's Knee"
  | "Shin Splints"
  | "Plantar Fasciitis"
  | "Achilles / Calf"
  | "Ankle Sprain"
  | "Lower Back"
  | "Other";

export interface HealthProfile {
  heightCm: number; // 140..210
  weightKg: number; // 35..130
  medicalConditions: MedicalCondition[];
  medicalOtherText?: string;
  injuries: RunningInjury[];
  injuryOtherText?: string;
  hasSafetyFlag: boolean;
  safetyNote: string;
  updatedAt: string;
}

export type WorkoutType =
  | "Easy Run"
  | "Recovery Run"
  | "Run / Walk"
  | "Fartlek"
  | "Tempo"
  | "Cruise Intervals"
  | "Intervals"
  | "Pyramid Intervals"
  | "Hill Repeats"
  | "Progression Run"
  | "Long Run"
  | "Fast-Finish Long Run"
  | "Rest"
  | "Light Walk";

export type WorkoutIntensity = "easy" | "hard" | "rest";

export type PaceZone =
  | "recovery"
  | "easy"
  | "long"
  | "tempo"
  | "interval"
  | "repetition"
  | "none";

export interface LocalizedText {
  vi: string;
  en: string;
}

export interface StructuredWorkoutBlocks {
  warmup: {
    summary: LocalizedText;
    rpe: string;
    strides?: LocalizedText;
  };
  mainSet: {
    headline: LocalizedText;
    rpe: string;
    recovery?: LocalizedText;
    feelCue: LocalizedText;
    paceZone: PaceZone;
  };
  cooldown: {
    summary: LocalizedText;
    rpe: string;
  };
}

export interface UserProfile {
  targetDistance: TargetDistance;
  goalType: GoalType;
  tier: RunnerTier;
  totalPoints: number;
  classification: ClassificationBreakdown;
  selectedDays: number[]; // 0..6 (Mon..Sun)
  longRunDay: number; // 0..6
  weeklyDays: number;
  planStartDate: string; // YYYY-MM-DD (local date when plan was created)
  setupInputs?: PlanSetupInputs;
}

export interface PlannedWorkout {
  id: string; // e.g., "w1-d0"
  week: number; // 1..4
  dayIndex: number; // 0..6 (Mon..Sun)
  dayLabel: string; // "Mon".."Sun"
  type: WorkoutType;
  intensity: WorkoutIntensity;
  title: string;
  durationMins: number;
  estimatedKm?: number;
  targetRpe: string; // e.g., "3–4"
  description: string;
  feelCue: string;
  summaryLine?: LocalizedText;
  blocks?: StructuredWorkoutBlocks;
}

export interface ReadinessCheckIn {
  date: string; // YYYY-MM-DD
  sleepEnergy: number; // 1..5
  muscleFreshness: number; // 1..5
  totalScore: number; // 2..10
  zone: "green" | "amber" | "red";
  updatedAt: string;
}

export interface AdjustedWorkoutResult {
  original: PlannedWorkout;
  effective: PlannedWorkout;
  wasAdjusted: boolean;
  zone: "green" | "amber" | "red" | "none";
  adjustmentHeadline: string;
  adjustmentReason: string;
}

export interface RunLog {
  id: string;
  date: string; // YYYY-MM-DD
  workoutType: WorkoutType;
  durationMins: number;
  rpe: number; // 1..10
  trainingLoad: number; // durationMins * rpe
  notes?: string;
  createdAt: string;
}

export interface RunFlowState {
  profile: UserProfile | null;
  plan: PlannedWorkout[];
  readinessByDate: Record<string, ReadinessCheckIn>;
  runLogs: RunLog[];
}
