"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CalendarDays,
  Check,
  Clock,
  Flame,
  ShieldAlert,
  Sparkles,
  Target,
  Timer,
  Wind,
} from "lucide-react";
import {
  ClassificationBreakdown,
  DailyActivityLevel,
  GoalType,
  HealthProfile,
  LongestRunFeel,
  PlanSetupInputs,
  RaceTimeEntry,
  RecoverySpeed,
  RunningExperience,
  TargetDistance,
  UserProfile,
  WeeklyVolumeBand,
} from "@/lib/types";
import {
  calculateRunnerClassification,
  DEFAULT_RACE_TIMES,
  RUNNER_TIERS_ORDERED,
} from "@/lib/classification";
import { generateFourWeekPlan } from "@/lib/trainingPlan";
import { useLanguage } from "@/lib/LanguageContext";
import {
  DAY_LABELS_I18N,
  DISTANCE_LABELS,
  getWorkoutDisplay,
  TIER_LABELS,
  TIER_SHORT_LABELS,
  TIER_SUMMARIES,
} from "@/lib/translations";
import { WheelPicker } from "./WheelPicker";

interface PlanSetupFlowProps {
  existingProfile: UserProfile | null;
  healthProfile: HealthProfile;
  onComplete: (result: {
    inputs: PlanSetupInputs;
    classification: ClassificationBreakdown;
  }) => void;
  onCancel?: () => void;
}

const DISTANCES: TargetDistance[] = ["5K", "10K", "21K", "42K"];
const EXPERIENCE_KEYS: RunningExperience[] = [
  "never",
  "lt_3m",
  "3_12m",
  "1_3y",
  "3y_plus",
];
const ACTIVITY_KEYS: DailyActivityLevel[] = [
  "sedentary",
  "lightly_active",
  "other_sports",
];
const VOLUME_KEYS: WeeklyVolumeBand[] = [
  "under_10",
  "10_25",
  "25_50",
  "50_plus",
  "untracked",
];

function formatTime(entry: RaceTimeEntry): string {
  const hh = String(entry.hours).padStart(2, "0");
  const mm = String(entry.minutes).padStart(2, "0");
  const ss = String(entry.seconds).padStart(2, "0");
  return `${hh}:${mm}:${ss}`;
}

export function PlanSetupFlow({
  existingProfile,
  healthProfile,
  onComplete,
  onCancel,
}: PlanSetupFlowProps) {
  const { language, t } = useLanguage();
  const prev = existingProfile?.setupInputs;
  const dayLabels = DAY_LABELS_I18N[language];

  const [step, setStep] = useState<1 | 2 | 3 | 4 | 5>(1);

  // Step 1
  const [targetDistance, setTargetDistance] = useState<TargetDistance>(
    prev?.targetDistance ?? existingProfile?.targetDistance ?? "10K"
  );
  const [goalType, setGoalType] = useState<GoalType>(
    prev?.goalType ?? existingProfile?.goalType ?? "finish_comfortably"
  );

  // Step 2
  const [experience, setExperience] = useState<RunningExperience>(
    prev?.experience ?? "3_12m"
  );
  const [dailyActivity, setDailyActivity] = useState<DailyActivityLevel>(
    prev?.dailyActivity ?? "lightly_active"
  );
  const [weeklyVolume, setWeeklyVolume] = useState<WeeklyVolumeBand>(
    prev?.weeklyVolume ?? "10_25"
  );

  // Step 3
  const [calibrationTab, setCalibrationTab] = useState<"race_time" | "feel">(
    prev?.calibrationMode === "race_time" ? "race_time" : "feel"
  );
  const [checkedDistances, setCheckedDistances] = useState<TargetDistance[]>(
    () => {
      if (prev?.raceTimes) {
        const keys = Object.keys(prev.raceTimes) as TargetDistance[];
        if (keys.length > 0) return keys;
      }
      return ["5K"];
    }
  );
  const [raceTimes, setRaceTimes] = useState<
    Record<TargetDistance, RaceTimeEntry>
  >(() => ({
    ...DEFAULT_RACE_TIMES,
    ...(prev?.raceTimes ?? {}),
  }));
  const [longestRunFeel, setLongestRunFeel] = useState<LongestRunFeel>(
    prev?.longestRunFeel ?? "moderate"
  );
  const [recoverySpeed, setRecoverySpeed] = useState<RecoverySpeed>(
    prev?.recoverySpeed ?? "two_days"
  );

  // Step 4
  const [selectedDays, setSelectedDays] = useState<number[]>(
    prev?.selectedDays ?? existingProfile?.selectedDays ?? [1, 3, 5, 6]
  );
  const [longRunDay, setLongRunDay] = useState<number>(
    prev?.longRunDay ?? existingProfile?.longRunDay ?? 6
  );

  const toggleDay = (dayIdx: number) => {
    setSelectedDays((curr) => {
      if (curr.includes(dayIdx)) {
        const next = curr.filter((d) => d !== dayIdx);
        if (longRunDay === dayIdx && next.length > 0) {
          setLongRunDay(next[next.length - 1]);
        }
        return next;
      }
      const next = [...curr, dayIdx].sort((a, b) => a - b);
      if (!next.includes(longRunDay)) {
        setLongRunDay(next[next.length - 1]);
      }
      return next;
    });
  };

  const toggleCheckedDistance = (dist: TargetDistance) => {
    setCheckedDistances((curr) =>
      curr.includes(dist) ? curr.filter((d) => d !== dist) : [...curr, dist]
    );
  };

  const updateRaceTime = (
    dist: TargetDistance,
    field: keyof RaceTimeEntry,
    val: number
  ) => {
    setRaceTimes((curr) => ({
      ...curr,
      [dist]: {
        ...curr[dist],
        [field]: val,
      },
    }));
  };

  const assembledInputs: PlanSetupInputs = useMemo(() => {
    const activeRaceTimes: Partial<Record<TargetDistance, RaceTimeEntry>> = {};
    if (experience !== "never" && calibrationTab === "race_time") {
      for (const d of checkedDistances) {
        activeRaceTimes[d] = raceTimes[d];
      }
    }

    const validLongDay = selectedDays.includes(longRunDay)
      ? longRunDay
      : selectedDays[selectedDays.length - 1] ?? 6;

    return {
      targetDistance,
      goalType,
      experience,
      dailyActivity: experience === "never" ? dailyActivity : undefined,
      weeklyVolume: experience !== "never" ? weeklyVolume : undefined,
      calibrationMode: experience === "never" ? "skipped" : calibrationTab,
      raceTimes:
        experience !== "never" && calibrationTab === "race_time"
          ? activeRaceTimes
          : undefined,
      longestRunFeel:
        experience !== "never" && calibrationTab === "feel"
          ? longestRunFeel
          : undefined,
      recoverySpeed:
        experience !== "never" && calibrationTab === "feel"
          ? recoverySpeed
          : undefined,
      selectedDays,
      longRunDay: validLongDay,
    };
  }, [
    targetDistance,
    goalType,
    experience,
    dailyActivity,
    weeklyVolume,
    calibrationTab,
    checkedDistances,
    raceTimes,
    longestRunFeel,
    recoverySpeed,
    selectedDays,
    longRunDay,
  ]);

  const classification = useMemo(
    () => calculateRunnerClassification(assembledInputs, healthProfile),
    [assembledInputs, healthProfile]
  );

  const previewWeek1 = useMemo(() => {
    if (step !== 5) return [];
    return generateFourWeekPlan({
      targetDistance: assembledInputs.targetDistance,
      goalType: assembledInputs.goalType,
      tier: classification.tier,
      selectedDays: assembledInputs.selectedDays,
      longRunDay: assembledInputs.longRunDay,
    }).filter((w) => w.week === 1);
  }, [step, assembledInputs, classification.tier]);

  const handleNext = () => {
    if (step === 2 && experience === "never") {
      setStep(4);
      return;
    }
    if (step < 5) {
      setStep((s) => (s + 1) as 1 | 2 | 3 | 4 | 5);
    }
  };

  const handleBack = () => {
    if (step === 4 && experience === "never") {
      setStep(2);
      return;
    }
    if (step > 1) {
      setStep((s) => (s - 1) as 1 | 2 | 3 | 4 | 5);
    }
  };

  const canProceed =
    step === 4
      ? selectedDays.length >= 3
      : step === 3 && calibrationTab === "race_time"
      ? checkedDistances.length >= 1
      : true;

  const headerInfo = t.stepHeaders[step];
  const calModeDisplay =
    assembledInputs.calibrationMode === "skipped"
      ? t.calSkipped
      : assembledInputs.calibrationMode === "race_time"
      ? t.calRaceTime
      : t.calFeel;

  return (
    <div className="max-w-xl mx-auto">
      {/* Top Progress Header */}
      <div className="flex items-start justify-between gap-3 mb-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#10B981]">
            {t.stepOf5(step)}
            {step === 4 && experience === "never" && (
              <span className="text-[#71717A] ml-2">
                · {t.calibrationAutoSkipped}
              </span>
            )}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F4F4F5] mt-1">
            {headerInfo.title}
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1.5 leading-relaxed">
            {headerInfo.subtitle}
          </p>
        </div>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="shrink-0 text-xs font-semibold text-[#A1A1AA] hover:text-[#F4F4F5] px-3 py-2 rounded-xl border border-[#27272A] bg-[#121215] transition-colors cursor-pointer"
          >
            {t.close}
          </button>
        )}
      </div>

      {/* 5-Segment Wind Green Progress Bar */}
      <div className="grid grid-cols-5 gap-2 mb-6">
        {[1, 2, 3, 4, 5].map((idx) => {
          const isSkipped = idx === 3 && experience === "never" && step >= 4;
          const isActive = idx <= step;
          return (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                isSkipped
                  ? "bg-[#10B981]/35"
                  : isActive
                  ? "bg-[#10B981] shadow-[0_0_12px_rgba(16,185,129,0.5)]"
                  : "bg-[#27272A]"
              }`}
            />
          );
        })}
      </div>

      {/* STEP 1 — GOAL SELECTION */}
      {step === 1 && (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-2.5">
              {t.targetDistanceLabel}
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {DISTANCES.map((dist) => {
                const info = DISTANCE_LABELS[language][dist];
                const selected = targetDistance === dist;
                return (
                  <button
                    key={dist}
                    type="button"
                    onClick={() => setTargetDistance(dist)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-2 cursor-pointer active:scale-[0.99] ${
                      selected
                        ? "bg-[#10B981]/10 border-[#10B981] wind-glow-subtle"
                        : "bg-[#121215] border-[#27272A] hover:border-[#3F3F46]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-base font-bold text-[#F4F4F5]">
                          {info.label}
                        </span>
                        <span
                          className={`text-[11px] font-semibold px-2 py-0.5 rounded-md ${
                            selected
                              ? "bg-[#10B981]/20 text-[#34D399]"
                              : "bg-[#18181C] text-[#A1A1AA]"
                          }`}
                        >
                          {info.badge}
                        </span>
                      </div>
                      <p className="text-xs text-[#A1A1AA] mt-1">
                        {info.subtitle}
                      </p>
                    </div>
                    <div
                      className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center border transition-colors ${
                        selected
                          ? "bg-[#10B981] border-[#10B981] text-[#09090B]"
                          : "border-[#3F3F46]"
                      }`}
                    >
                      {selected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-2.5">
              {t.goalTypeLabel}
            </p>
            <div className="grid grid-cols-1 gap-3">
              <button
                type="button"
                onClick={() => setGoalType("finish_comfortably")}
                className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                  goalType === "finish_comfortably"
                    ? "bg-[#10B981]/10 border-[#10B981] wind-glow-subtle"
                    : "bg-[#121215] border-[#27272A] hover:border-[#3F3F46]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <Wind className="w-5 h-5 text-[#34D399] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-[#F4F4F5]">
                      {t.goalFinishTitle}
                    </p>
                    <p className="text-xs text-[#A1A1AA] mt-0.5">
                      {t.goalFinishDesc}
                    </p>
                  </div>
                </div>
                <div
                  className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center border ${
                    goalType === "finish_comfortably"
                      ? "bg-[#10B981] border-[#10B981] text-[#09090B]"
                      : "border-[#3F3F46]"
                  }`}
                >
                  {goalType === "finish_comfortably" && (
                    <Check className="w-3 h-3 stroke-[3]" />
                  )}
                </div>
              </button>

              <button
                type="button"
                onClick={() => setGoalType("improve_pace")}
                className={`w-full text-left p-4 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                  goalType === "improve_pace"
                    ? "bg-[#10B981]/10 border-[#10B981] wind-glow-subtle"
                    : "bg-[#121215] border-[#27272A] hover:border-[#3F3F46]"
                }`}
              >
                <div className="flex items-start gap-3">
                  <Target className="w-5 h-5 text-[#34D399] shrink-0 mt-0.5" />
                  <div>
                    <p className="text-sm font-bold text-[#F4F4F5]">
                      {t.goalPaceTitle}
                    </p>
                    <p className="text-xs text-[#A1A1AA] mt-0.5">
                      {t.goalPaceDesc}
                    </p>
                  </div>
                </div>
                <div
                  className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center border ${
                    goalType === "improve_pace"
                      ? "bg-[#10B981] border-[#10B981] text-[#09090B]"
                      : "border-[#3F3F46]"
                  }`}
                >
                  {goalType === "improve_pace" && (
                    <Check className="w-3 h-3 stroke-[3]" />
                  )}
                </div>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* STEP 2 — CURRENT BACKGROUND */}
      {step === 2 && (
        <div className="space-y-6">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-2.5">
              {t.experienceLabel}
            </p>
            <div className="space-y-2.5">
              {EXPERIENCE_KEYS.map((key) => {
                const opt = t.expOptions[key];
                const selected = experience === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setExperience(key)}
                    className={`w-full text-left p-3.5 rounded-2xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                      selected
                        ? "bg-[#10B981]/10 border-[#10B981] wind-glow-subtle"
                        : "bg-[#121215] border-[#27272A] hover:border-[#3F3F46]"
                    }`}
                  >
                    <div>
                      <p className="text-sm font-bold text-[#F4F4F5]">
                        {opt.label}
                      </p>
                      <p className="text-xs text-[#A1A1AA] mt-0.5">{opt.hint}</p>
                    </div>
                    <div
                      className={`w-5 h-5 shrink-0 rounded-full flex items-center justify-center border ${
                        selected
                          ? "bg-[#10B981] border-[#10B981] text-[#09090B]"
                          : "border-[#3F3F46]"
                      }`}
                    >
                      {selected && <Check className="w-3 h-3 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {experience === "never" ? (
            <div className="p-4 rounded-2xl bg-[#121215] border border-[#27272A]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981] mb-2.5">
                {t.dailyActivityLabel}
              </p>
              <div className="space-y-2">
                {ACTIVITY_KEYS.map((key) => {
                  const opt = t.activityOptions[key];
                  const selected = dailyActivity === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setDailyActivity(key)}
                      className={`w-full text-left p-3.5 rounded-xl border transition-all flex items-center justify-between gap-3 cursor-pointer ${
                        selected
                          ? "bg-[#10B981]/12 border-[#10B981] text-[#F4F4F5]"
                          : "bg-[#09090B] border-[#27272A] text-[#A1A1AA] hover:border-[#3F3F46]"
                      }`}
                    >
                      <div>
                        <p className="text-sm font-semibold text-[#F4F4F5]">
                          {opt.label}
                        </p>
                        <p className="text-xs text-[#A1A1AA] mt-0.5">
                          {opt.hint}
                        </p>
                      </div>
                      {selected && (
                        <Check className="w-4 h-4 text-[#34D399] shrink-0" />
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <div className="p-4 rounded-2xl bg-[#121215] border border-[#27272A]">
              <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981] mb-2.5">
                {t.weeklyVolumeLabel}
              </p>
              <div className="flex flex-wrap gap-2">
                {VOLUME_KEYS.map((key) => {
                  const selected = weeklyVolume === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => setWeeklyVolume(key)}
                      className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer ${
                        selected
                          ? "bg-[#10B981]/15 border-[#10B981] text-[#34D399]"
                          : "bg-[#09090B] border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5]"
                      }`}
                    >
                      {t.volumeOptions[key]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 3 — OPTIONAL CALIBRATION */}
      {step === 3 && (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-2 p-1.5 rounded-2xl bg-[#121215] border border-[#27272A]">
            <button
              type="button"
              onClick={() => setCalibrationTab("race_time")}
              className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                calibrationTab === "race_time"
                  ? "bg-[#10B981] text-[#09090B]"
                  : "text-[#A1A1AA] hover:text-[#F4F4F5]"
              }`}
            >
              <Timer className="w-4 h-4 shrink-0" />
              {t.modeRaceTime}
            </button>
            <button
              type="button"
              onClick={() => setCalibrationTab("feel")}
              className={`py-3 px-3 rounded-xl text-xs sm:text-sm font-bold flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                calibrationTab === "feel"
                  ? "bg-[#10B981] text-[#09090B]"
                  : "text-[#A1A1AA] hover:text-[#F4F4F5]"
              }`}
            >
              <Wind className="w-4 h-4 shrink-0" />
              {t.modeByFeel}
            </button>
          </div>

          {calibrationTab === "race_time" ? (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#121215] border border-[#27272A]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#A1A1AA] mb-2.5">
                  {t.checkDistancesLabel}
                </p>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {DISTANCES.map((dist) => {
                    const checked = checkedDistances.includes(dist);
                    return (
                      <button
                        key={dist}
                        type="button"
                        onClick={() => toggleCheckedDistance(dist)}
                        className={`h-11 rounded-xl text-xs font-bold border flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          checked
                            ? "bg-[#10B981]/15 border-[#10B981] text-[#34D399]"
                            : "bg-[#09090B] border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5]"
                        }`}
                      >
                        {checked && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                        {DISTANCE_LABELS[language][dist].badge}
                      </button>
                    );
                  })}
                </div>
              </div>

              {checkedDistances.length === 0 && (
                <p className="text-xs text-amber-400 px-1">
                  {t.selectAtLeastOneDist}
                </p>
              )}

              {checkedDistances.map((dist) => {
                const entry = raceTimes[dist];
                return (
                  <div
                    key={dist}
                    className="p-4 rounded-2xl bg-[#121215] border border-[#27272A] space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-bold text-[#F4F4F5]">
                        {t.recentTimePrefix} ({DISTANCE_LABELS[language][dist].label})
                      </span>
                      <span className="text-sm font-extrabold text-[#34D399] tabular-nums">
                        {formatTime(entry)}
                      </span>
                    </div>
                    <div className="grid grid-cols-3 gap-2">
                      <WheelPicker
                        label={t.hoursLabel}
                        unit="h"
                        min={0}
                        max={7}
                        value={entry.hours}
                        onChange={(v) => updateRaceTime(dist, "hours", v)}
                        compact
                        padZero
                      />
                      <WheelPicker
                        label={t.minShortLabel}
                        unit="m"
                        min={0}
                        max={59}
                        value={entry.minutes}
                        onChange={(v) => updateRaceTime(dist, "minutes", v)}
                        compact
                        padZero
                      />
                      <WheelPicker
                        label={t.secShortLabel}
                        unit="s"
                        min={0}
                        max={59}
                        value={entry.seconds}
                        onChange={(v) => updateRaceTime(dist, "seconds", v)}
                        compact
                        padZero
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="space-y-4">
              <div className="p-4 rounded-2xl bg-[#121215] border border-[#27272A]">
                <p className="text-sm font-bold text-[#F4F4F5] mb-1">
                  {t.feelQ1}
                </p>
                <p className="text-xs text-[#A1A1AA] mb-3">{t.feelQ1Hint}</p>
                <div className="grid grid-cols-3 gap-2">
                  {(["easy", "moderate", "tough"] as const).map((key) => {
                    const opt = t.feelOptions[key];
                    const active = longestRunFeel === key;
                    return (
                      <button
                        key={key}
                        type="button"
                        onClick={() => setLongestRunFeel(key)}
                        className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                          active
                            ? "bg-[#10B981]/15 border-[#10B981] text-[#34D399]"
                            : "bg-[#09090B] border-[#27272A] text-[#F4F4F5] hover:border-[#3F3F46]"
                        }`}
                      >
                        <p className="text-xs sm:text-sm font-bold">
                          {opt.label}
                        </p>
                        <p className="text-[11px] text-[#A1A1AA] mt-0.5">
                          {opt.sub}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-[#121215] border border-[#27272A]">
                <p className="text-sm font-bold text-[#F4F4F5] mb-1">
                  {t.feelQ2}
                </p>
                <p className="text-xs text-[#A1A1AA] mb-3">{t.feelQ2Hint}</p>
                <div className="grid grid-cols-3 gap-2">
                  {(["next_day", "two_days", "three_plus"] as const).map(
                    (key) => {
                      const opt = t.recoveryOptions[key];
                      const active = recoverySpeed === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => setRecoverySpeed(key)}
                          className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${
                            active
                              ? "bg-[#10B981]/15 border-[#10B981] text-[#34D399]"
                              : "bg-[#09090B] border-[#27272A] text-[#F4F4F5] hover:border-[#3F3F46]"
                          }`}
                        >
                          <p className="text-xs sm:text-sm font-bold">
                            {opt.label}
                          </p>
                          <p className="text-[11px] text-[#A1A1AA] mt-0.5">
                            {opt.sub}
                          </p>
                        </button>
                      );
                    }
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* STEP 4 — WEEKLY SCHEDULE */}
      {step === 4 && (
        <div className="space-y-5">
          <div className="p-5 rounded-3xl bg-[#121215] border border-[#27272A]">
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className="text-sm font-bold text-[#F4F4F5]">
                  {t.selectRunningDaysTitle}
                </p>
                <p className="text-xs text-[#A1A1AA] mt-0.5">
                  {t.selectRunningDaysHint}
                </p>
              </div>
              <span
                className={`text-xs font-extrabold px-2.5 py-1 rounded-full shrink-0 ${
                  selectedDays.length >= 3
                    ? "bg-[#10B981]/15 text-[#34D399]"
                    : "bg-amber-500/15 text-amber-300"
                }`}
              >
                {selectedDays.length} {t.daysCountSuffix}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
              {dayLabels.map((day, idx) => {
                const active = selectedDays.includes(idx);
                return (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => toggleDay(idx)}
                    className={`h-14 rounded-2xl flex flex-col items-center justify-center border font-bold text-xs transition-all cursor-pointer active:scale-95 ${
                      active
                        ? "bg-[#10B981] border-[#34D399] text-[#09090B] shadow-[0_0_16px_-4px_rgba(16,185,129,0.55)]"
                        : "bg-[#09090B] border-[#27272A] text-[#A1A1AA] hover:border-[#3F3F46]"
                    }`}
                  >
                    <span>{day}</span>
                    {active && <Check className="w-3.5 h-3.5 mt-0.5 stroke-[3]" />}
                  </button>
                );
              })}
            </div>

            {selectedDays.length < 3 && (
              <p className="text-xs text-amber-400 mt-3">{t.min3DaysWarning}</p>
            )}
          </div>

          <div className="p-5 rounded-3xl bg-[#121215] border border-[#27272A]">
            <div className="flex items-center gap-2 mb-1">
              <CalendarDays className="w-4 h-4 text-[#10B981]" />
              <p className="text-sm font-bold text-[#F4F4F5]">
                {t.longRunDayTitle}
              </p>
            </div>
            <p className="text-xs text-[#A1A1AA] mb-3.5">{t.longRunDayHint}</p>

            {selectedDays.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {selectedDays.map((dayIdx) => {
                  const isLong = longRunDay === dayIdx;
                  return (
                    <button
                      key={dayIdx}
                      type="button"
                      onClick={() => setLongRunDay(dayIdx)}
                      className={`h-11 px-4 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                        isLong
                          ? "bg-[#10B981]/20 border-[#10B981] text-[#34D399]"
                          : "bg-[#09090B] border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5]"
                      }`}
                    >
                      {dayLabels[dayIdx]}
                      {isLong && ` · ${t.longRunPillSuffix}`}
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-xs text-[#71717A]">{t.selectDaysFirst}</p>
            )}
          </div>
        </div>
      )}

      {/* STEP 5 — CLASSIFICATION RESULT & PLAN PREVIEW */}
      {step === 5 && (
        <div className="space-y-5">
          <div className="p-5 rounded-3xl bg-[#121215] border border-[#10B981]/50 wind-glow-subtle">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#34D399] mb-1.5">
                  <Award className="w-4 h-4" />
                  {t.runnerClassificationLabel}
                </div>
                <h2 className="text-2xl sm:text-3xl font-extrabold text-[#F4F4F5]">
                  {TIER_LABELS[language][classification.tier]}
                </h2>
                <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">
                  {TIER_SUMMARIES[language][classification.tier]}
                </p>
              </div>
              <div className="text-right shrink-0 p-3 rounded-2xl bg-[#09090B] border border-[#27272A]">
                <span className="text-2xl font-extrabold text-[#34D399] tabular-nums">
                  {classification.totalPoints}
                </span>
                <span className="text-xs font-semibold text-[#A1A1AA]">
                  {" "}
                  / 100 {t.pointsUnit}
                </span>
              </div>
            </div>

            {/* 5-Tier Scale Strip */}
            <div className="grid grid-cols-5 gap-1 mt-4">
              {RUNNER_TIERS_ORDERED.map((tierKey) => {
                const isCurrent = tierKey === classification.tier;
                return (
                  <div
                    key={tierKey}
                    className={`rounded-lg py-1.5 px-1 text-center border transition-all ${
                      isCurrent
                        ? "bg-[#10B981]/20 border-[#10B981] text-[#34D399]"
                        : "bg-[#09090B] border-[#27272A] text-[#71717A]"
                    }`}
                  >
                    <span className="block text-[9px] sm:text-[10px] font-bold truncate">
                      {TIER_SHORT_LABELS[language][tierKey]}
                    </span>
                  </div>
                );
              })}
            </div>

            {/* Itemized Point Breakdown */}
            <div className="mt-4 pt-4 border-t border-[#27272A] space-y-2 text-xs">
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA] mb-2">
                {t.itemizedBreakdownLabel}
              </p>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#A1A1AA]">{t.bdExperience}</span>
                <span className="font-bold text-[#F4F4F5] tabular-nums shrink-0">
                  +{classification.experiencePoints} {t.pointsUnit}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#A1A1AA]">{t.bdVolume}</span>
                <span className="font-bold text-[#F4F4F5] tabular-nums shrink-0">
                  +{classification.volumeOrActivityPoints} {t.pointsUnit}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#A1A1AA]">
                  {t.bdCalibration}{" "}
                  <span className="text-[#71717A]">({calModeDisplay})</span>
                </span>
                <span className="font-bold text-[#F4F4F5] tabular-nums shrink-0">
                  +{classification.calibrationPoints} {t.pointsUnit}
                </span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[#A1A1AA] inline-flex items-center gap-1">
                  {t.bdHealth}
                  {classification.healthAdjustmentPoints < 0 && (
                    <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />
                  )}
                </span>
                <span
                  className={`font-bold tabular-nums shrink-0 ${
                    classification.healthAdjustmentPoints < 0
                      ? "text-amber-400"
                      : "text-[#34D399]"
                  }`}
                >
                  {classification.healthAdjustmentPoints === 0
                    ? `0 ${t.pointsUnit}`
                    : `${classification.healthAdjustmentPoints} ${t.pointsUnit}`}
                </span>
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-[#27272A]">
                <span className="font-bold text-[#F4F4F5]">{t.bdTotal}</span>
                <span className="font-extrabold text-[#34D399] tabular-nums">
                  {classification.totalPoints} {t.pointsUnit}
                </span>
              </div>
            </div>
          </div>

          {/* Plan Preview Card */}
          <div className="p-5 rounded-3xl bg-[#121215] border border-[#27272A] space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#34D399]">
                <Sparkles className="w-4 h-4" />
                {t.planPreviewWeek1}
              </div>
              <span className="text-xs font-semibold text-[#A1A1AA]">
                {DISTANCE_LABELS[language][assembledInputs.targetDistance].label}{" "}
                · {assembledInputs.selectedDays.length} {t.daysPerWeekShort}
              </span>
            </div>

            <div className="grid grid-cols-7 gap-1.5">
              {dayLabels.map((day, idx) => {
                const isRun = assembledInputs.selectedDays.includes(idx);
                const isLong = assembledInputs.longRunDay === idx;
                return (
                  <div
                    key={idx}
                    className={`rounded-xl py-2 text-center border ${
                      isLong
                        ? "bg-[#10B981]/20 border-[#10B981] text-[#34D399]"
                        : isRun
                        ? "bg-[#18181C] border-[#3F3F46] text-[#F4F4F5]"
                        : "bg-[#09090B] border-[#27272A] text-[#52525B]"
                    }`}
                  >
                    <span className="block text-[10px] font-bold">{day}</span>
                    <span className="block text-[9px] mt-0.5">
                      {isLong
                        ? t.longShort
                        : isRun
                        ? t.runShort
                        : t.restShort}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="space-y-2">
              {previewWeek1
                .filter((w) => w.type !== "Rest")
                .map((w) => {
                  const display = getWorkoutDisplay(w, language);
                  const rawSummary = w.summaryLine?.[language] ?? display.title;
                  const dashIdx = rawSummary.indexOf(" — ");
                  const hasTypePrefix =
                    dashIdx !== -1 &&
                    rawSummary.slice(0, dashIdx).toLowerCase().trim() ===
                      display.typeLabel.toLowerCase().trim();
                  const mainSetText = hasTypePrefix
                    ? rawSummary.slice(dashIdx + 3)
                    : rawSummary;

                  return (
                    <div
                      key={w.id}
                      className="p-3 rounded-xl bg-[#09090B] border border-[#27272A] flex items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-9 text-xs font-extrabold text-[#34D399] uppercase shrink-0">
                          {dayLabels[w.dayIndex]}
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs truncate">
                            <span className="font-bold text-[#F4F4F5]">
                              {display.typeLabel}
                            </span>
                            {mainSetText && (
                              <span className="font-normal text-[#D4D4D8]">
                                {" "}
                                — {mainSetText}
                              </span>
                            )}
                          </p>
                          <p className="text-[11px] text-[#A1A1AA] mt-0.5">
                            RPE {w.targetRpe}
                          </p>
                        </div>
                      </div>
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-[#F4F4F5] shrink-0 tabular-nums">
                        <Clock className="w-3 h-3 text-[#10B981]" />
                        {w.durationMins} {t.minUnit}
                      </span>
                    </div>
                  );
                })}
            </div>
          </div>
        </div>
      )}

      {/* Navigation Footer */}
      <div className="mt-7 flex items-center gap-3">
        {step > 1 && (
          <button
            type="button"
            onClick={handleBack}
            className="h-14 px-5 rounded-2xl bg-[#121215] border border-[#27272A] text-[#F4F4F5] font-semibold flex items-center justify-center gap-2 hover:border-[#3F3F46] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" />
            {t.back}
          </button>
        )}

        {step < 5 ? (
          <button
            type="button"
            onClick={handleNext}
            disabled={!canProceed}
            className="flex-1 h-14 rounded-2xl bg-[#10B981] hover:bg-[#34D399] disabled:opacity-40 disabled:cursor-not-allowed text-[#09090B] font-bold text-base flex items-center justify-center gap-2 transition-all wind-glow cursor-pointer active:scale-[0.99]"
          >
            {t.next}
            <ArrowRight className="w-4 h-4 stroke-[2.5]" />
          </button>
        ) : (
          <button
            type="button"
            onClick={() =>
              onComplete({
                inputs: assembledInputs,
                classification,
              })
            }
            className="flex-1 h-14 rounded-2xl bg-[#10B981] hover:bg-[#34D399] text-[#09090B] font-bold text-base flex items-center justify-center gap-2 transition-all wind-glow cursor-pointer active:scale-[0.99]"
          >
            <Flame className="w-5 h-5 stroke-[2.5]" />
            {t.startFlowPlanBtn}
          </button>
        )}
      </div>
    </div>
  );
}
