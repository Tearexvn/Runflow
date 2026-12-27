"use client";

import React from "react";
import {
  Clock,
  Flame,
  Gauge,
  Route,
  Wind,
  X,
} from "lucide-react";
import {
  PlannedWorkout,
  RunnerTier,
  TargetDistance,
} from "@/lib/types";
import {
  getPaceForZone,
  ReferencePaceZones,
} from "@/lib/paceCalculator";
import { resolveStructuredWorkout } from "@/lib/workoutLibrary";
import { useLanguage } from "@/lib/LanguageContext";
import {
  DAY_LABELS_I18N,
  getWorkoutTypeLabel,
} from "@/lib/translations";

interface WorkoutDetailModalProps {
  workout: PlannedWorkout | null;
  tier: RunnerTier;
  targetDistance: TargetDistance;
  paceZones: ReferencePaceZones | null;
  onClose: () => void;
}

export function WorkoutDetailModal({
  workout,
  tier,
  targetDistance,
  paceZones,
  onClose,
}: WorkoutDetailModalProps) {
  const { language, t } = useLanguage();

  if (!workout) return null;

  const resolved = resolveStructuredWorkout(workout, tier, targetDistance);
  const { blocks, summaryLine, estimatedKm } = resolved;
  const targetPace = getPaceForZone(paceZones, blocks.mainSet.paceZone);
  const dayLabels = DAY_LABELS_I18N[language];
  const typeLabel = getWorkoutTypeLabel(workout.type, language);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.workoutDetailTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-lg bg-[#121215] border-t sm:border border-[#27272A] rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-4">
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap mb-1.5">
              <span className="text-[11px] font-bold px-2.5 py-0.5 rounded-full bg-[#10B981]/15 text-[#34D399] border border-[#10B981]/35">
                {typeLabel}
              </span>
              <span className="text-xs font-medium text-[#A1A1AA]">
                {t.weekLabel} {workout.week} · {dayLabels[workout.dayIndex]}
              </span>
            </div>
            <h2 className="text-xl font-extrabold text-[#F4F4F5] leading-snug">
              {summaryLine[language]}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-2 rounded-xl bg-[#09090B] border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] shrink-0 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Summary Metrics Strip */}
        <div className="flex flex-wrap items-center gap-2 mb-5">
          {estimatedKm > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#09090B] border border-[#27272A] text-[#F4F4F5] tabular-nums">
              <Route className="w-3.5 h-3.5 text-[#10B981]" />
              {t.estKmPrefix} ~{estimatedKm} km
            </span>
          )}
          {workout.durationMins > 0 && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#09090B] border border-[#27272A] text-[#F4F4F5] tabular-nums">
              <Clock className="w-3.5 h-3.5 text-[#10B981]" />~
              {workout.durationMins} {t.minUnit}
            </span>
          )}
          {workout.targetRpe !== "0" && (
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold px-3 py-1.5 rounded-xl bg-[#09090B] border border-[#27272A] text-[#F4F4F5]">
              <Flame className="w-3.5 h-3.5 text-[#10B981]" />
              RPE {workout.targetRpe}
            </span>
          )}
        </div>

        {/* 3-Block Garmin-Style Breakdown */}
        <div className="space-y-3">
          {/* Block 1: Warm-up */}
          <div className="relative pl-4 border-l-2 border-[#27272A]">
            <div className="absolute -left-[7px] top-4 w-3 h-3 rounded-full bg-[#27272A] border-2 border-[#121215]" />
            <div className="p-4 rounded-2xl bg-[#09090B] border border-[#27272A]">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A1A1AA]">
                  1 · {t.blockWarmup}
                </span>
                {blocks.warmup.rpe !== "0" && (
                  <span className="text-[11px] font-semibold text-[#A1A1AA]">
                    RPE {blocks.warmup.rpe}
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-[#F4F4F5]">
                {blocks.warmup.summary[language]}
                {blocks.warmup.strides
                  ? ` + ${blocks.warmup.strides[language]}`
                  : ""}
              </p>
            </div>
          </div>

          {/* Block 2: Main Set (Highlighted in Wind Green) */}
          <div className="relative pl-4 border-l-2 border-[#10B981]">
            <div className="absolute -left-[7px] top-4 w-3 h-3 rounded-full bg-[#10B981] shadow-[0_0_10px_rgba(16,185,129,0.7)] border-2 border-[#121215]" />
            <div className="p-4 rounded-2xl bg-[#10B981]/[0.07] border border-[#10B981]/45 space-y-2.5">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#34D399]">
                  2 · {t.blockMainSet}
                </span>
                <div className="flex items-center gap-1.5 flex-wrap">
                  {blocks.mainSet.rpe !== "0" && (
                    <span className="text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#10B981]/20 text-[#34D399]">
                      RPE {blocks.mainSet.rpe}
                    </span>
                  )}
                  {targetPace && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-0.5 rounded-md bg-[#09090B] border border-[#10B981]/40 text-[#F4F4F5] tabular-nums">
                      <Gauge className="w-3 h-3 text-[#34D399]" />
                      {t.targetPaceLabel}: {targetPace}
                    </span>
                  )}
                </div>
              </div>

              <p className="text-base font-extrabold text-[#F4F4F5] leading-snug">
                {blocks.mainSet.headline[language]}
              </p>

              <div className="flex items-start gap-2 text-xs text-[#D4D4D8] pt-0.5">
                <Wind className="w-3.5 h-3.5 text-[#34D399] shrink-0 mt-0.5" />
                <span>
                  <strong className="text-[#F4F4F5]">{t.blockFeel}:</strong>{" "}
                  {blocks.mainSet.feelCue[language]}
                </span>
              </div>

              {blocks.mainSet.recovery && (
                <div className="pt-2 border-t border-[#10B981]/20 text-xs text-[#A1A1AA]">
                  <span className="font-semibold text-[#F4F4F5]">
                    {t.blockRecovery}:{" "}
                  </span>
                  {blocks.mainSet.recovery[language]}
                </div>
              )}
            </div>
          </div>

          {/* Block 3: Cool-down */}
          <div className="relative pl-4 border-l-2 border-[#27272A]">
            <div className="absolute -left-[7px] top-4 w-3 h-3 rounded-full bg-[#27272A] border-2 border-[#121215]" />
            <div className="p-4 rounded-2xl bg-[#09090B] border border-[#27272A]">
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <span className="text-[11px] font-bold uppercase tracking-[0.14em] text-[#A1A1AA]">
                  3 · {t.blockCooldown}
                </span>
                {blocks.cooldown.rpe !== "0" && (
                  <span className="text-[11px] font-semibold text-[#A1A1AA]">
                    RPE {blocks.cooldown.rpe}
                  </span>
                )}
              </div>
              <p className="text-sm font-semibold text-[#F4F4F5]">
                {blocks.cooldown.summary[language]}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
