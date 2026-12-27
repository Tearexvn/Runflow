"use client";

import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Flame,
  PlusCircle,
  RefreshCw,
  ShieldAlert,
  Sliders,
  Trash2,
  Wind,
} from "lucide-react";
import {
  ReadinessCheckIn,
  RunFlowState,
  RunLog,
} from "@/lib/types";
import {
  applyReadinessAdjustment,
  MUSCLE_FRESHNESS_LABELS,
  SLEEP_ENERGY_LABELS,
} from "@/lib/readiness";
import {
  getCurrentPlanWeek,
  getLocalDateKey,
  getMondayBasedDayIndex,
  getTodayPlannedWorkout,
} from "@/lib/storage";
import { DISTANCE_INFO } from "@/lib/trainingPlan";
import { Logo } from "./Logo";
import { PreRunCheckInModal } from "./PreRunCheckInModal";
import { PostRunCheckInModal } from "./PostRunCheckInModal";
import { TrainingLoadChart } from "./TrainingLoadChart";
import { WeeklySchedule } from "./WeeklySchedule";

interface DashboardProps {
  state: RunFlowState;
  onSaveReadiness: (checkIn: ReadinessCheckIn) => void;
  onAddRunLog: (log: RunLog) => void;
  onDeleteRunLog: (id: string) => void;
  onLoadSampleData: () => void;
  onEditPlan: () => void;
  onResetAll: () => void;
}

export function Dashboard({
  state,
  onSaveReadiness,
  onAddRunLog,
  onDeleteRunLog,
  onLoadSampleData,
  onEditPlan,
  onResetAll,
}: DashboardProps) {
  const [isPreRunOpen, setIsPreRunOpen] = useState(false);
  const [isPostRunOpen, setIsPostRunOpen] = useState(false);

  const profile = state.profile!;
  const todayKey = getLocalDateKey();
  const currentWeek = getCurrentPlanWeek(profile.planStartDate);
  const todayDayIndex = getMondayBasedDayIndex();
  const plannedToday = getTodayPlannedWorkout(state.plan, profile.planStartDate);
  const todayReadiness = state.readinessByDate[todayKey] ?? null;
  const todayLogs = state.runLogs.filter((l) => l.date === todayKey);
  const todayCompleted = todayLogs.length > 0;

  if (!plannedToday) return null;

  const adjusted = applyReadinessAdjustment(plannedToday, todayReadiness);
  const effective = adjusted.effective;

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
  }[adjusted.zone];

  const recentLogs = [...state.runLogs]
    .sort((a, b) => b.date.localeCompare(a.date) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 6);

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] relative pb-28 sm:pb-12">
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
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-3">
          <Logo />
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onEditPlan}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#F4F4F5] bg-[#121215] hover:border-[#10B981]/60 border border-[#27272A] px-3 py-2 rounded-xl transition-colors cursor-pointer"
            >
              <span className="text-[#34D399]">
                {DISTANCE_INFO[profile.targetDistance].label}
              </span>
              <span className="text-[#52525B]">·</span>
              <span className="hidden sm:inline text-[#A1A1AA]">
                {profile.level}
              </span>
              <span className="hidden sm:inline text-[#52525B]">·</span>
              <span className="text-[#A1A1AA]">{profile.weeklyDays}d/wk</span>
            </button>
            <button
              type="button"
              onClick={onResetAll}
              title="Reset plan and data"
              aria-label="Reset plan and data"
              className="p-2 rounded-xl bg-[#121215] border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#3F3F46] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 pt-5 sm:pt-7 space-y-5">
        {/* Desktop 2-column / Mobile stacked */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
          {/* Left Column (Today's Workout + Chart) */}
          <div className="lg:col-span-7 space-y-5">
            {/* TODAY'S WORKOUT HERO CARD */}
            <section className="rounded-3xl bg-[#121215] border border-[#27272A] p-5 sm:p-6 wind-glow-subtle">
              <div className="flex items-center justify-between gap-2 mb-4">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#10B981]">
                    Today&apos;s Workout · Week {currentWeek} ({plannedToday.dayLabel})
                  </p>
                  <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F4F4F5] mt-1">
                    {effective.title}
                  </h1>
                </div>
                <span
                  className={`shrink-0 text-xs font-bold px-3 py-1.5 rounded-full border ${
                    effective.type === "Rest" || effective.type === "Light Walk"
                      ? "bg-[#18181C] text-[#A1A1AA] border-[#27272A]"
                      : "bg-[#10B981]/15 text-[#34D399] border-[#10B981]/40"
                  }`}
                >
                  {effective.type}
                </span>
              </div>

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
                        {adjusted.adjustmentHeadline}
                      </p>
                      <p className="text-xs text-[#A1A1AA] mt-0.5 leading-relaxed">
                        {adjusted.adjustmentReason}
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
                      Sleep/Energy:{" "}
                      <strong className="text-[#F4F4F5]">
                        {todayReadiness.sleepEnergy}/5 (
                        {SLEEP_ENERGY_LABELS[todayReadiness.sleepEnergy]})
                      </strong>
                    </span>
                    <span className="text-[#52525B]">·</span>
                    <span>
                      Legs:{" "}
                      <strong className="text-[#F4F4F5]">
                        {todayReadiness.muscleFreshness}/5 (
                        {MUSCLE_FRESHNESS_LABELS[todayReadiness.muscleFreshness]}
                        )
                      </strong>
                    </span>
                  </div>
                )}
              </div>

              {/* Workout Specs */}
              <div className="grid grid-cols-2 gap-3 mb-4">
                <div className="p-3.5 rounded-2xl bg-[#09090B] border border-[#27272A]">
                  <div className="flex items-center gap-1.5 text-xs text-[#A1A1AA]">
                    <Clock className="w-3.5 h-3.5 text-[#10B981]" />
                    Target Duration
                  </div>
                  <p className="text-xl font-extrabold text-[#F4F4F5] mt-1 tabular-nums">
                    {effective.durationMins > 0
                      ? `${effective.durationMins} min`
                      : "Rest Day"}
                  </p>
                </div>
                <div className="p-3.5 rounded-2xl bg-[#09090B] border border-[#27272A]">
                  <div className="flex items-center gap-1.5 text-xs text-[#A1A1AA]">
                    <Flame className="w-3.5 h-3.5 text-[#10B981]" />
                    Target Effort (RPE)
                  </div>
                  <p className="text-xl font-extrabold text-[#F4F4F5] mt-1">
                    {effective.targetRpe === "0"
                      ? "Recovery"
                      : `RPE ${effective.targetRpe}`}
                  </p>
                </div>
              </div>

              {/* Feel Cue & Description */}
              <div className="p-4 rounded-2xl bg-[#09090B] border border-[#27272A] mb-5 space-y-2">
                <p className="text-sm text-[#F4F4F5] leading-relaxed">
                  {effective.description}
                </p>
                <div className="flex items-center gap-2 text-xs font-medium text-[#34D399] pt-1">
                  <Wind className="w-4 h-4 shrink-0" />
                  <span>Feel Cue: {effective.feelCue}</span>
                </div>
              </div>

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
                    ? `Update Readiness (${todayReadiness.totalScore}/10)`
                    : "Pre-Run Check-in"}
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
                  {todayCompleted ? "Log Another Run" : "Post-Run Check-in"}
                </button>
              </div>
            </section>

            {/* 7-DAY TRAINING LOAD CHART */}
            <TrainingLoadChart
              runLogs={state.runLogs}
              onLoadSampleData={onLoadSampleData}
            />

            {/* RECENT RUNS LOG */}
            {recentLogs.length > 0 && (
              <section className="rounded-3xl bg-[#121215] border border-[#27272A] p-5">
                <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#10B981] mb-3">
                  Recent Logged Sessions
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
                            {log.workoutType}
                          </span>
                          <span className="text-xs text-[#71717A]">
                            {log.date === todayKey ? "Today" : log.date}
                          </span>
                        </div>
                        <p className="text-xs text-[#A1A1AA] mt-0.5 truncate">
                          {log.durationMins} min × RPE {log.rpe}
                          {log.notes ? ` · "${log.notes}"` : ""}
                        </p>
                      </div>
                      <div className="flex items-center gap-3 shrink-0">
                        <div className="text-right">
                          <span className="text-base font-extrabold text-[#34D399] tabular-nums">
                            {log.trainingLoad}
                          </span>
                          <span className="block text-[10px] text-[#71717A]">
                            Load
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => onDeleteRunLog(log.id)}
                          aria-label="Delete run log"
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
            />
          </div>
        </div>
      </main>

      {/* Mobile Sticky Bottom Quick-Action Bar */}
      <div className="fixed bottom-0 inset-x-0 z-30 sm:hidden bg-[#09090B]/90 backdrop-blur-md border-t border-[#27272A] px-4 py-3">
        <div className="grid grid-cols-2 gap-3 max-w-lg mx-auto">
          <button
            type="button"
            onClick={() => setIsPreRunOpen(true)}
            className="h-12 rounded-2xl bg-[#121215] border border-[#27272A] text-[#F4F4F5] font-bold text-xs flex items-center justify-center gap-1.5 active:scale-[0.98]"
          >
            <Activity className="w-4 h-4 text-[#10B981]" />
            Readiness{todayReadiness ? ` (${todayReadiness.totalScore})` : ""}
          </button>
          <button
            type="button"
            onClick={() => setIsPostRunOpen(true)}
            className="h-12 rounded-2xl bg-[#10B981] text-[#09090B] font-bold text-xs flex items-center justify-center gap-1.5 wind-glow active:scale-[0.98]"
          >
            <PlusCircle className="w-4 h-4 stroke-[2.5]" />
            Log Run
          </button>
        </div>
      </div>

      {/* Modals */}
      <PreRunCheckInModal
        key={`pre-${todayKey}-${todayReadiness?.updatedAt ?? "none"}`}
        isOpen={isPreRunOpen}
        dateKey={todayKey}
        plannedWorkout={plannedToday}
        initialCheckIn={todayReadiness}
        onClose={() => setIsPreRunOpen(false)}
        onSave={onSaveReadiness}
      />

      <PostRunCheckInModal
        key={`post-${effective.type}-${effective.durationMins}-${isPostRunOpen}`}
        isOpen={isPostRunOpen}
        dateKey={todayKey}
        defaultWorkoutType={effective.type}
        defaultDuration={effective.durationMins || 30}
        onClose={() => setIsPostRunOpen(false)}
        onSave={onAddRunLog}
      />
    </div>
  );
}
