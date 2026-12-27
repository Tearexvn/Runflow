export type TargetDistance = "5K" | "10K" | "21K" | "42K";

export type ExperienceLevel = "Beginner" | "Intermediate" | "Experienced";

export type WeeklyDays = 3 | 4 | 5 | 6;

export type WorkoutType =
  | "Easy Run"
  | "Tempo"
  | "Intervals"
  | "Long Run"
  | "Rest"
  | "Light Walk";

export type WorkoutIntensity = "easy" | "hard" | "rest";

export interface UserProfile {
  targetDistance: TargetDistance;
  level: ExperienceLevel;
  weeklyDays: WeeklyDays;
  planStartDate: string; // YYYY-MM-DD (local date when plan was created)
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
  targetRpe: string; // e.g., "3–4"
  description: string;
  feelCue: string;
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
