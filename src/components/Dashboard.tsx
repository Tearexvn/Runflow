"use client";

import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  ArrowRight,
  Award,
  CalendarRange,
  CheckCircle2,
  ChevronRight,
  Compass,
  Flame,
  Gauge,
  LayoutDashboard,
  PlusCircle,
  Route,
  Settings,
  ShieldAlert,
  Sliders,
  Sparkles,
  Trash2,
  User,
} from "lucide-react";
import {
  ClassificationBreakdown,
  HealthProfile,
  PlannedWorkout,
  PlanSetupInputs,
  ReadinessCheckIn,
  RunFlowState,
  RunLog,
  RunnerTier,
} from "@/lib/types";
import { applyReadinessAdjustment } from "@/lib/readiness";
import { evaluateAdaptiveTierSuggestion } from "@/lib/classification";
import {
  calculatePaceZonesFromPRs,
  getPaceForZone,
} from "@/lib/paceCalculator";
import { resolveStructuredWorkout } from "@/lib/workoutLibrary";
import {
  getCurrentPlanWeek,
  getLocalDateKey,
  getMondayBasedDayIndex,
  getTodayPlannedWorkout,
} from "@/lib/storage";
import { useLanguage } from "@/lib/LanguageContext";
import {
  DAY_LABELS_I18N,
  DISTANCE_LABELS,
  getAdjustedCopy,
  getSafetyNoteLocalized,
  getWorkoutDisplay,
  getWorkoutTypeLabel,
  INJURY_LABELS,
  MEDICAL_CONDITION_LABELS,
  MUSCLE_LABELS,
  SLEEP_LABELS,
  TIER_LABELS,
} from "@/lib/translations";
import { Logo } from "./Logo";
import { PreRunCheckInModal } from "./PreRunCheckInModal";
import { PostRunCheckInModal } from "./PostRunCheckInModal";
import { TrainingLoadChart } from "./TrainingLoadChart";
import { WeeklySchedule } from "./WeeklySchedule";
import { PlanSetupFlow } from "./PlanSetupFlow";
import { HealthProfileForm } from "./HealthProfileForm";
import { SettingsModal } from "./SettingsModal";
import { WorkoutDetailModal } from "./WorkoutDetailModal";

type ActiveTab = "dashboard" | "plan" | "profile";

interface DashboardProps {
  state: RunFlowState;
  healthProfile: HealthProfile;
  onSaveHealthProfile: (profile: HealthProfile) => void;
  onCompletePlanSetup: (result: {
    inputs: PlanSetupInputs;
    classification: ClassificationBreakdown;
  }) => void;
  onAdjustTier: (newTier: RunnerTier) => void;
  onSaveReadiness: (checkIn: ReadinessCheckIn) => void;
  onAddRunLog: (log: RunLog) => void;
  onDeleteRunLog: (id: string) => void;
  onLoadSampleData: () => void;
  onResetAll: () => void;
}

export function Dashboard({
  state,
  healthProfile,
  onSaveHealthProfile,
  onCompletePlanSetup,
  onAdjustTier,
  onSaveReadiness,
  onAddRunLog,
  onDeleteRunLog,
  onLoadSampleData,
  onResetAll,
}: DashboardProps) {
  const { language, t } = useLanguage();
  const [activeTab, setActiveTab] = useState<ActiveTab>("dashboard");
  const [isPreRunOpen, setIsPreRunOpen] = useState(false);
  const [isPostRunOpen, setIsPostRunOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedDetailWorkout, setSelectedDetailWorkout] =
    useState<PlannedWorkout | null>(null);
  const [dismissedAdaptiveBanner, setDismissedAdaptiveBanner] = useState(false);

  const profile = state.profile;
  const hasActivePlan = Boolean(profile && state.plan.length > 0);
  const currentTier: RunnerTier = profile?.tier ?? "Recreational";
  const paceZones = calculatePaceZonesFromPRs(profile?.setupInputs?.raceTimes);
  const adaptiveSuggestion =
    hasActivePlan && !dismissedAdaptiveBanner
      ? evaluateAdaptiveTierSuggestion(currentTier, state.runLogs)
      : null;

  const todayKey = getLocalDateKey();
  const currentWeek = profile ? getCurrentPlanWeek(profile.planStartDate) : 1;
  const todayDayIndex = getMondayBasedDayIndex();
  const plannedToday =
    profile && state.plan.length > 0
      ? getTodayPlannedWorkout(state.plan, profile.planStartDate)
      : null;
  const todayReadiness = state.readinessByDate[todayKey] ?? null;
  const todayLogs = state.runLogs.filter((l) => l.date === todayKey);
  const todayCompleted = todayLogs.length > 0;

  const adjusted = plannedToday
    ? applyReadinessAdjustment(plannedToday, todayReadiness, currentTier)
    : null;
  const effective = adjusted?.effective ?? null;
  const effectiveDisplay = effective
    ? getWorkoutDisplay(effective, language)
    : null;
  const effectiveStructured =
    effective && profile
      ? resolveStructuredWorkout(effective, currentTier, profile.targetDistance)
      : null;
  const effectiveTargetPace = effectiveStructured
    ? getPaceForZone(paceZones, effectiveStructured.blocks.mainSet.paceZone)
    : null;
  const adjustedCopy = adjusted
    ? getAdjustedCopy(adjusted, todayReadiness?.totalScore ?? null, language)
    : null;

  const localizedSafetyNote = getSafetyNoteLocalized(healthProfile, language);
  const dayLabels = DAY_LABELS_I18N[language];

  const readinessBannerStyles = {
    none: {
      border: "border-[#27272A]",
      bg: "bg-[#09090B]",
      pill: "bg-[#18181C] text-[#A1A1AA] border-[#27272A]",
      icon: <Sliders className="w-4 h-4 text-[#10B981]" />,
    },
    green: {
      border: "border-[#10B981]/45",
      bg: "bg-[#10B981]/[0.07]",
      pill: "bg-[#10B981]/20 text-[#34D399] border-[#10B981]/40",
      icon: <CheckCircle2 className="w-4 h-4 text-[#34D399]" />,
    },
    amber: {
      border: "border-amber-500/45",
      bg: "bg-amber-500/[0.07]",
      pill: "bg-amber-500/20 text-amber-300 border-amber-500/40",
      icon: <AlertTriangle className="w-4 h-4 text-amber-400" />,
    },
    red: {
      border: "border-red-500/45",
      bg: "bg-red-500/[0.07]",
      pill: "bg-red-500/20 text-red-300 border-red-500/40",
      icon: <ShieldAlert className="w-4 h-4 text-red-400" />,
    },
  }[adjusted?.zone ?? "none"];

  const recentLogs = [...state.runLogs]
    .sort(
      (a, b) =>
        b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt)
    )
    .slice(0, 6);

  const handlePlanComplete = (result: {
    inputs: PlanSetupInputs;
    classification: ClassificationBreakdown;
  }) => {
    onCompletePlanSetup(result);
    setDismissedAdaptiveBanner(false);
    setActiveTab("dashboard");
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] relative pb-24 sm:pb-12">
      {/* Subtle Ambient Wind Glow */}
      <div
        className="pointer-events-none fixed inset-x-0 -top-48 h-96 opacity-20 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at top, #10B981 0%, transparent 70%)",
        }}
      />

      {/* Sticky Top Header */}
      <header className="sticky top-0 z-30 bg-[#09090B]/85 backdrop-blur-md border-b border-[#27272A]/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className="cursor-pointer text-left shrink-0"
          >
            <Logo />
          </button>

          {/* Desktop Navigation Pills */}
          <nav
            aria-label="Primary navigation"
            className="hidden sm:flex items-center gap-1 rounded-2xl bg-[#121215] border border-[#27272A] p-1"
          >
            <button
              type="button"
              onClick={() => setActiveTab("dashboard")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "dashboard"
                  ? "bg-[#10B981] text-[#09090B]"
                  : "text-[#A1A1AA] hover:text-[#F4F4F5]"
              }`}
            >
              <LayoutDashboard className="w-3.5 h-3.5" />
              {t.navDashboard}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("plan")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "plan"
                  ? "bg-[#10B981] text-[#09090B]"
                  : "text-[#A1A1AA] hover:text-[#F4F4F5]"
              }`}
            >
              <CalendarRange className="w-3.5 h-3.5" />
              {hasActivePlan ? t.navPlan : t.navSetupPlan}
            </button>
            <button
              type="button"
              onClick={() => setActiveTab("profile")}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                activeTab === "profile"
                  ? "bg-[#10B981] text-[#09090B]"
                  : "text-[#A1A1AA] hover:text-[#F4F4F5]"
              }`}
            >
              <User className="w-3.5 h-3.5" />
              {t.navProfile}
            </button>
          </nav>

          {/* Right Status Badge + Minimalist Settings Gear Icon */}
          <div className="flex items-center gap-2 shrink-0">
            {hasActivePlan && profile ? (
              <button
                type="button"
                onClick={() => setActiveTab("plan")}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F4F5] bg-[#121215] hover:border-[#10B981]/60 border border-[#27272A] px-2.5 sm:px-3 py-2 rounded-xl transition-colors cursor-pointer"
              >
                <Award className="w-3.5 h-3.5 text-[#34D399] hidden sm:inline" />
                <span className="text-[#34D399]">
                  {DISTANCE_LABELS[language][profile.targetDistance].label}
                </span>
                <span className="text-[#52525B] hidden md:inline">·</span>
                <span className="text-[#A1A1AA] hidden md:inline">
                  {TIER_LABELS[language][currentTier]}
                </span>
                <span className="text-[#52525B]">·</span>
                <span className="text-[#A1A1AA]">
                  {profile.weeklyDays} {t.daysPerWeekShort}
                </span>
              </button>
            ) : (
              <button
                type="button"
                onClick={() => setActiveTab("plan")}
                className="inline-flex items-center gap-1.5 text-xs font-bold text-[#09090B] bg-[#10B981] hover:bg-[#34D399] px-3 py-2 rounded-xl transition-colors cursor-pointer"
              >
                {t.navSetupPlan}
              </button>
            )}

            <button
              type="button"
              onClick={() => setIsSettingsOpen(true)}
              aria-label={t.settingsTitle}
              title={t.settingsTitle}
              className="p-2 rounded-xl bg-[#121215] border border-[#27272A] text-[#A1A1AA] hover:text-[#34D399] hover:border-[#10B981]/60 transition-colors cursor-pointer"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7">
        {/* TAB 2: DEDICATED 5-STEP PLAN SETUP (LAYER 2) */}
        {activeTab === "plan" && (
          <PlanSetupFlow
            existingProfile={profile}
            healthProfile={healthProfile}
            onComplete={handlePlanComplete}
            onCancel={() => setActiveTab("dashboard")}
          />
        )}

        {/* TAB 3: PROFILE / SETTINGS (EDIT HEALTH PROFILE) */}
        {activeTab === "profile" && (
          <HealthProfileForm
            mode="edit"
            initialProfile={healthProfile}
            onSave={onSaveHealthProfile}
            onResetAll={onResetAll}
          />
        )}

        {/* TAB 1: DASHBOARD */}
        {activeTab === "dashboard" && (
          <div className="space-y-5">
            {!hasActivePlan ? (
              /* NO ACTIVE PLAN YET — LAYER 2 HERO CTA */
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                <div className="lg:col-span-7 space-y-5">
                  <section className="rounded-3xl bg-[#121215] border border-[#27272A] p-6 sm:p-7 wind-glow-subtle relative overflow-hidden">
                    <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#34D399] bg-[#10B981]/12 border border-[#10B981]/30 px-3 py-1 rounded-full mb-4">
                      <Compass className="w-3.5 h-3.5" />
                      {t.readyForPlanBadge}
                    </div>

                    <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F4F4F5]">
                      {t.noPlanTitle}
                    </h1>
                    <p className="text-sm text-[#A1A1AA] mt-2.5 leading-relaxed max-w-lg">
                      {t.noPlanDescPrefix} ({healthProfile.heightCm} cm ·{" "}
                      {healthProfile.weightKg} kg) {t.noPlanDescSuffix}
                    </p>

                    {healthProfile.hasSafetyFlag && (
                      <div className="mt-4 inline-flex items-center gap-2 rounded-xl bg-amber-500/10 border border-amber-500/30 px-3 py-2 text-xs font-medium text-amber-300">
                        <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400" />
                        <span>{localizedSafetyNote}</span>
                      </div>
                    )}

                    <div className="mt-6 flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={() => setActiveTab("plan")}
                        className="flex-1 h-14 px-6 rounded-2xl bg-[#10B981] hover:bg-[#34D399] text-[#09090B] font-bold text-base flex items-center justify-center gap-2 transition-all wind-glow cursor-pointer active:scale-[0.99]"
                      >
                        {t.setupFlowPlanBtn}
                        <ArrowRight className="w-5 h-5 stroke-[2.5]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setIsPostRunOpen(true)}
                        className="h-14 px-5 rounded-2xl bg-[#09090B] hover:border-[#10B981] border border-[#27272A] text-[#F4F4F5] font-semibold text-sm flex items-center justify-center gap-2 transition-colors cursor-pointer"
                      >
                        <PlusCircle className="w-4 h-4 text-[#10B981]" />
                        {t.logFreeRunBtn}
                      </button>
                    </div>
                  </section>

                  <TrainingLoadChart
                    runLogs={state.runLogs}
                    onLoadSampleData={onLoadSampleData}
                  />
                </div>

                {/* Right Summary Card: Saved Body Profile */}
                <div className="lg:col-span-5 space-y-5">
                  <section className="rounded-3xl bg-[#121215] border border-[#27272A] p-5">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#10B981]">
                          {t.savedBodyProfileEyebrow}
                        </p>
                        <h2 className="text-base font-bold text-[#F4F4F5] mt-0.5">
                          {t.healthSnapshotTitle}
                        </h2>
                      </div>
                      <button
                        type="button"
                        onClick={() => setActiveTab("profile")}
                        className="text-xs font-semibold text-[#34D399] hover:underline cursor-pointer"
                      >
                        {t.edit}
                      </button>
                    </div>

                    <div className="grid grid-cols-2 gap-3 mb-4">
                      <div className="p-3.5 rounded-2xl bg-[#09090B] border border-[#27272A]">
                        <p className="text-xs text-[#A1A1AA]">{t.heightLabel}</p>
                        <p className="text-xl font-extrabold text-[#F4F4F5] mt-0.5 tabular-nums">
                          {healthProfile.heightCm}{" "}
                          <span className="text-xs font-medium text-[#A1A1AA]">
                            cm
                          </span>
                        </p>
                      </div>
                      <div className="p-3.5 rounded-2xl bg-[#09090B] border border-[#27272A]">
                        <p className="text-xs text-[#A1A1AA]">{t.weightLabel}</p>
                        <p className="text-xl font-extrabold text-[#F4F4F5] mt-0.5 tabular-nums">
                          {healthProfile.weightKg}{" "}
                          <span className="text-xs font-medium text-[#A1A1AA]">
                            kg
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="space-y-2.5 text-xs">
                      <div className="p-3 rounded-xl bg-[#09090B] border border-[#27272A]">
                        <span className="text-[#A1A1AA]">{t.medicalShort} </span>
                        <span className="font-semibold text-[#F4F4F5]">
                          {healthProfile.medicalConditions
                            .map((c) => MEDICAL_CONDITION_LABELS[language][c])
                            .join(", ")}
                        </span>
                      </div>
                      <div className="p-3 rounded-xl bg-[#09090B] border border-[#27272A]">
                        <span className="text-[#A1A1AA]">{t.injuriesShort} </span>
                        <span className="font-semibold text-[#F4F4F5]">
                          {healthProfile.injuries
                            .map((i) => INJURY_LABELS[language][i])
                            .join(", ")}
                        </span>
                      </div>
                    </div>
                  </section>
                </div>
              </div>
            ) : (
              /* ACTIVE PLAN DASHBOARD */
              <div className="space-y-5">
                {/* Lightweight Adaptive Re-evaluation Banner */}
                {adaptiveSuggestion && (
                  <div
                    className={`rounded-2xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      adaptiveSuggestion.direction === "up"
                        ? "bg-[#10B981]/[0.08] border-[#10B981]/40"
                        : "bg-amber-500/[0.08] border-amber-500/40"
                    }`}
                  >
                    <div className="flex items-start gap-2.5">
                      <Sparkles
                        className={`w-4 h-4 shrink-0 mt-0.5 ${
                          adaptiveSuggestion.direction === "up"
                            ? "text-[#34D399]"
                            : "text-amber-400"
                        }`}
                      />
                      <div>
                        <p className="text-sm font-bold text-[#F4F4F5]">
                          {adaptiveSuggestion.direction === "up"
                            ? t.adaptiveUpHeadline(adaptiveSuggestion.avgRpe)
                            : t.adaptiveDownHeadline(adaptiveSuggestion.avgRpe)}
                        </p>
                        <p className="text-xs text-[#A1A1AA] mt-0.5">
                          {adaptiveSuggestion.direction === "up"
                            ? t.adaptiveUpDetail(
                                TIER_LABELS[language][
                                  adaptiveSuggestion.currentTier
                                ],
                                TIER_LABELS[language][
                                  adaptiveSuggestion.suggestedTier
                                ]
                              )
                            : t.adaptiveDownDetail(
                                TIER_LABELS[language][
                                  adaptiveSuggestion.currentTier
                                ],
                                TIER_LABELS[language][
                                  adaptiveSuggestion.suggestedTier
                                ]
                              )}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => {
                          onAdjustTier(adaptiveSuggestion.suggestedTier);
                          setDismissedAdaptiveBanner(true);
                        }}
                        className="px-3.5 py-2 rounded-xl bg-[#10B981] hover:bg-[#34D399] text-[#09090B] text-xs font-bold transition-colors cursor-pointer"
                      >
                        {t.adaptiveAdjustBtn}{" "}
                        {TIER_LABELS[language][adaptiveSuggestion.suggestedTier]}
                      </button>
                      <button
                        type="button"
                        onClick={() => setActiveTab("plan")}
                        className="px-3 py-2 rounded-xl bg-[#09090B] border border-[#27272A] text-xs font-semibold text-[#F4F4F5] hover:border-[#3F3F46] transition-colors cursor-pointer"
                      >
                        {t.adaptiveReevaluateBtn}
                      </button>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                  {/* Left Column (Today's Workout + Chart + Recent Logs) */}
                  <div className="lg:col-span-7 space-y-5">
                    {plannedToday &&
                      effective &&
                      effectiveDisplay &&
                      adjusted &&
                      adjustedCopy && (
                        <section className="rounded-3xl bg-[#121215] border border-[#27272A] p-5 sm:p-6 wind-glow-subtle">
                          <div className="flex items-center justify-between gap-2 mb-4">
                            <div>
                              <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#10B981]">
                                {t.todaysWorkoutPrefix} · {t.weekLabel}{" "}
                                {currentWeek} ({dayLabels[plannedToday.dayIndex]})
                              </p>
                              <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F4F4F5] mt-1">
                                {effectiveDisplay.title}
                              </h1>
                            </div>
                            <span
                              className={`shrink-0 text-xs font-bold px-3 py-1.5 rounded-full border ${
                                effective.type === "Rest" ||
                                effective.type === "Light Walk"
                                  ? "bg-[#18181C] text-[#A1A1AA] border-[#27272A]"
                                  : "bg-[#10B981]/15 text-[#34D399] border-[#10B981]/40"
                              }`}
                            >
                              {effectiveDisplay.typeLabel}
                            </span>
                          </div>

                          {/* Subtle Health & Injury Safety Reminder Badge */}
                          {healthProfile.hasSafetyFlag && (
                            <div className="mb-4 flex items-center gap-2 rounded-2xl bg-amber-500/[0.08] border border-amber-500/30 px-3.5 py-2.5 text-xs font-medium text-amber-300">
                              <ShieldAlert className="w-4 h-4 shrink-0 text-amber-400" />
                              <span>{localizedSafetyNote}</span>
                            </div>
                          )}

                          {/* Readiness Dynamic Status Strip */}
                          <div
                            className={`rounded-2xl border p-3.5 mb-5 ${readinessBannerStyles.border} ${readinessBannerStyles.bg}`}
                          >
                            <div className="flex items-start justify-between gap-3">
                              <div className="flex items-start gap-2.5">
                                <div className="mt-0.5 shrink-0">
                                  {readinessBannerStyles.icon}
                                </div>
                                <div>
                                  <p className="text-sm font-bold text-[#F4F4F5]">
                                    {adjustedCopy.headline}
                                  </p>
                                  <p className="text-xs text-[#A1A1AA] mt-0.5 leading-relaxed">
                                    {adjustedCopy.reason}
                                  </p>
                                </div>
                              </div>
                              {todayReadiness && (
                                <span
                                  className={`shrink-0 text-xs font-extrabold px-2.5 py-1 rounded-full border tabular-nums ${readinessBannerStyles.pill}`}
                                >
                                  {todayReadiness.totalScore}/10
                                </span>
                              )}
                            </div>

                            {todayReadiness && (
                              <div className="flex flex-wrap items-center gap-2 mt-2.5 pt-2.5 border-t border-white/5 text-[11px] text-[#A1A1AA]">
                                <span>
                                  {t.sleepEnergyShort}{" "}
                                  <strong className="text-[#F4F4F5]">
                                    {todayReadiness.sleepEnergy}/5 (
                                    {SLEEP_LABELS[language][todayReadiness.sleepEnergy]}
                                    )
                                  </strong>
                                </span>
                                <span className="text-[#52525B]">·</span>
                                <span>
                                  {t.legsShort}{" "}
                                  <strong className="text-[#F4F4F5]">
                                    {todayReadiness.muscleFreshness}/5 (
                                    {
                                      MUSCLE_LABELS[language][
                                        todayReadiness.muscleFreshness
                                      ]
                                    }
                                    )
                                  </strong>
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Scannable Summary-to-Detail Clickable Block */}
                          {effectiveStructured && (
                            <button
                              type="button"
                              onClick={() => setSelectedDetailWorkout(effective)}
                              className="w-full text-left p-4 rounded-2xl bg-[#09090B] border border-[#27272A] hover:border-[#10B981]/60 transition-all mb-5 cursor-pointer group active:scale-[0.99]"
                            >
                              <div className="flex flex-wrap items-center gap-2 mb-2.5">
                                {effective.targetRpe !== "0" && (
                                  <span className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-lg bg-[#10B981]/15 text-[#34D399]">
                                    <Flame className="w-3.5 h-3.5" />
                                    RPE {effective.targetRpe}
                                  </span>
                                )}
                                {effectiveStructured.estimatedKm > 0 && (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#121215] border border-[#27272A] text-[#F4F4F5] tabular-nums">
                                    <Route className="w-3.5 h-3.5 text-[#10B981]" />
                                    {t.estKmPrefix} ~
                                    {effectiveStructured.estimatedKm} km
                                  </span>
                                )}
                                {effectiveTargetPace && (
                                  <span className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-[#121215] border border-[#10B981]/35 text-[#34D399] tabular-nums">
                                    <Gauge className="w-3.5 h-3.5" />
                                    {t.targetPaceLabel}: {effectiveTargetPace}
                                  </span>
                                )}
                              </div>

                              <p className="text-sm text-[#D4D4D8] leading-relaxed">
                                {effectiveStructured.blocks.mainSet.feelCue[language]}
                              </p>

                              <div className="mt-3 pt-2.5 border-t border-[#27272A]/80 flex items-center justify-between text-xs font-semibold text-[#34D399]">
                                <span>{t.viewWorkoutDetails}</span>
                                <ChevronRight className="w-4 h-4 transition-transform group-hover:translate-x-0.5" />
                              </div>
                            </button>
                          )}

                          {/* Primary Thumb-Friendly Action Buttons */}
                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                            <button
                              type="button"
                              onClick={() => setIsPreRunOpen(true)}
                              className={`h-14 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] ${
                                !todayReadiness
                                  ? "bg-[#10B981] hover:bg-[#34D399] text-[#09090B] wind-glow"
                                  : "bg-[#09090B] hover:border-[#10B981] text-[#F4F4F5] border border-[#27272A]"
                              }`}
                            >
                              <Activity className="w-4 h-4 stroke-[2.5]" />
                              {todayReadiness
                                ? `${t.updateReadinessBtn} (${todayReadiness.totalScore}/10)`
                                : t.preRunCheckInBtn}
                            </button>

                            <button
                              type="button"
                              onClick={() => setIsPostRunOpen(true)}
                              className={`h-14 rounded-2xl font-bold text-sm flex items-center justify-center gap-2 transition-all cursor-pointer active:scale-[0.99] ${
                                todayReadiness
                                  ? "bg-[#10B981] hover:bg-[#34D399] text-[#09090B] wind-glow"
                                  : "bg-[#18181C] hover:border-[#10B981] text-[#F4F4F5] border border-[#27272A]"
                              }`}
                            >
                              <PlusCircle className="w-4 h-4 stroke-[2.5]" />
                              {todayCompleted
                                ? t.logAnotherRunBtn
                                : t.postRunCheckInBtn}
                            </button>
                          </div>
                        </section>
                      )}

                    {/* 7-DAY TRAINING LOAD CHART */}
                    <TrainingLoadChart
                      runLogs={state.runLogs}
                      onLoadSampleData={onLoadSampleData}
                    />

                    {/* RECENT RUNS LOG */}
                    {recentLogs.length > 0 && (
                      <section className="rounded-3xl bg-[#121215] border border-[#27272A] p-5">
                        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#10B981] mb-3">
                          {t.recentSessionsEyebrow}
                        </p>
                        <div className="space-y-2">
                          {recentLogs.map((log) => (
                            <div
                              key={log.id}
                              className="p-3.5 rounded-2xl bg-[#09090B] border border-[#27272A] flex items-center justify-between gap-3"
                            >
                              <div className="min-w-0">
                                <div className="flex items-center gap-2">
                                  <span className="text-sm font-bold text-[#F4F4F5]">
                                    {getWorkoutTypeLabel(
                                      log.workoutType,
                                      language
                                    )}
                                  </span>
                                  <span className="text-xs text-[#71717A]">
                                    {log.date === todayKey
                                      ? t.todayLabel
                                      : log.date}
                                  </span>
                                </div>
                                <p className="text-xs text-[#A1A1AA] mt-0.5 truncate">
                                  {log.durationMins} {t.minUnit} × RPE {log.rpe}
                                  {log.notes ? ` · "${log.notes}"` : ""}
                                </p>
                              </div>
                              <div className="flex items-center gap-3 shrink-0">
                                <div className="text-right">
                                  <span className="text-base font-extrabold text-[#34D399] tabular-nums">
                                    {log.trainingLoad}
                                  </span>
                                  <span className="block text-[10px] text-[#71717A]">
                                    {t.loadUnitShort}
                                  </span>
                                </div>
                                <button
                                  type="button"
                                  onClick={() => onDeleteRunLog(log.id)}
                                  aria-label="Delete"
                                  className="p-1.5 rounded-lg text-[#71717A] hover:text-red-400 hover:bg-red-500/10 transition-colors cursor-pointer"
                                >
                                  <Trash2 className="w-4 h-4" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      </section>
                    )}
                  </div>

                  {/* Right Column (4-Week Schedule) */}
                  <div className="lg:col-span-5">
                    <WeeklySchedule
                      plan={state.plan}
                      currentWeek={currentWeek}
                      todayDayIndex={todayDayIndex}
                      todayCompleted={todayCompleted}
                      todayEffectiveWorkout={effective}
                      tier={currentTier}
                      targetDistance={profile?.targetDistance ?? "10K"}
                      onSelectWorkout={(w) => setSelectedDetailWorkout(w)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Mobile Bottom Navigation Bar */}
      <nav
        aria-label="Mobile navigation"
        className="fixed bottom-0 inset-x-0 z-30 sm:hidden bg-[#09090B]/92 backdrop-blur-md border-t border-[#27272A] px-3 py-2"
      >
        <div className="grid grid-cols-3 gap-2 max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => setActiveTab("dashboard")}
            className={`h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
              activeTab === "dashboard"
                ? "bg-[#10B981]/15 text-[#34D399]"
                : "text-[#A1A1AA]"
            }`}
          >
            <LayoutDashboard className="w-4 h-4" />
            {t.navDashboard}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("plan")}
            className={`h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
              activeTab === "plan"
                ? "bg-[#10B981]/15 text-[#34D399]"
                : "text-[#A1A1AA]"
            }`}
          >
            <CalendarRange className="w-4 h-4" />
            {hasActivePlan ? t.navPlan : t.navSetupPlan}
          </button>
          <button
            type="button"
            onClick={() => setActiveTab("profile")}
            className={`h-12 rounded-2xl flex flex-col items-center justify-center gap-0.5 text-[11px] font-bold transition-colors ${
              activeTab === "profile"
                ? "bg-[#10B981]/15 text-[#34D399]"
                : "text-[#A1A1AA]"
            }`}
          >
            <User className="w-4 h-4" />
            {t.navProfile}
          </button>
        </div>
      </nav>

      {/* Modals */}
      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />

      <WorkoutDetailModal
        workout={selectedDetailWorkout}
        tier={currentTier}
        targetDistance={profile?.targetDistance ?? "10K"}
        paceZones={paceZones}
        onClose={() => setSelectedDetailWorkout(null)}
      />

      {plannedToday && (
        <PreRunCheckInModal
          key={`pre-${todayKey}-${todayReadiness?.updatedAt ?? "none"}`}
          isOpen={isPreRunOpen}
          dateKey={todayKey}
          plannedWorkout={plannedToday}
          initialCheckIn={todayReadiness}
          tier={currentTier}
          onClose={() => setIsPreRunOpen(false)}
          onSave={onSaveReadiness}
        />
      )}

      <PostRunCheckInModal
        key={`post-${effective?.type ?? "Easy Run"}-${effective?.durationMins ?? 30}-${isPostRunOpen}`}
        isOpen={isPostRunOpen}
        dateKey={todayKey}
        defaultWorkoutType={effective?.type ?? "Easy Run"}
        defaultDuration={effective?.durationMins || 30}
        onClose={() => setIsPostRunOpen(false)}
        onSave={onAddRunLog}
      />
    </div>
  );
}
