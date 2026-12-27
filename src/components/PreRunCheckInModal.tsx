"use client";

import React, { useState } from "react";
import {
  Activity,
  AlertTriangle,
  BatteryCharging,
  CheckCircle2,
  ShieldAlert,
  X,
} from "lucide-react";
import { PlannedWorkout, ReadinessCheckIn } from "@/lib/types";
import {
  applyReadinessAdjustment,
  getReadinessZone,
  MUSCLE_FRESHNESS_LABELS,
  SLEEP_ENERGY_LABELS,
} from "@/lib/readiness";

interface PreRunCheckInModalProps {
  isOpen: boolean;
  dateKey: string;
  plannedWorkout: PlannedWorkout;
  initialCheckIn: ReadinessCheckIn | null;
  onClose: () => void;
  onSave: (checkIn: ReadinessCheckIn) => void;
}

export function PreRunCheckInModal({
  isOpen,
  dateKey,
  plannedWorkout,
  initialCheckIn,
  onClose,
  onSave,
}: PreRunCheckInModalProps) {
  const [sleepEnergy, setSleepEnergy] = useState<number>(
    initialCheckIn?.sleepEnergy ?? 4
  );
  const [muscleFreshness, setMuscleFreshness] = useState<number>(
    initialCheckIn?.muscleFreshness ?? 4
  );

  if (!isOpen) return null;

  const totalScore = sleepEnergy + muscleFreshness;
  const zone = getReadinessZone(totalScore);

  const previewCheckIn: ReadinessCheckIn = {
    date: dateKey,
    sleepEnergy,
    muscleFreshness,
    totalScore,
    zone,
    updatedAt: new Date().toISOString(),
  };

  const previewAdjustment = applyReadinessAdjustment(
    plannedWorkout,
    previewCheckIn
  );

  const zoneStyles = {
    green: {
      badge: "bg-[#10B981]/15 text-[#34D399] border-[#10B981]/40",
      scoreText: "text-[#34D399]",
      ring: "border-[#10B981]/50 bg-[#10B981]/10",
      icon: <CheckCircle2 className="w-5 h-5 text-[#34D399]" />,
      label: "Peak Flow (Green)",
    },
    amber: {
      badge: "bg-amber-500/15 text-amber-400 border-amber-500/40",
      scoreText: "text-amber-400",
      ring: "border-amber-500/50 bg-amber-500/10",
      icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
      label: "Moderate (Amber)",
    },
    red: {
      badge: "bg-red-500/15 text-red-400 border-red-500/40",
      scoreText: "text-red-400",
      ring: "border-red-500/50 bg-red-500/10",
      icon: <ShieldAlert className="w-5 h-5 text-red-400" />,
      label: "Low Readiness (Red)",
    },
  }[zone];

  const handleSave = () => {
    onSave(previewCheckIn);
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Pre-Run Readiness Check-in"
    >
      <div className="w-full max-w-lg bg-[#121215] border-t sm:border border-[#27272A] rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl">
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#10B981]">
              Pre-Run Check-in
            </p>
            <h2 className="text-xl font-bold text-[#F4F4F5] mt-0.5">
              How does your body feel?
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close check-in"
            className="p-2 rounded-xl bg-[#09090B] border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Live Readiness Score Banner */}
        <div
          className={`rounded-2xl border p-4 mb-6 flex items-center justify-between gap-4 transition-colors ${zoneStyles.ring}`}
        >
          <div className="flex items-center gap-3">
            {zoneStyles.icon}
            <div>
              <p className="text-xs font-medium text-[#A1A1AA]">
                Readiness Score
              </p>
              <p className={`text-sm font-bold ${zoneStyles.scoreText}`}>
                {zoneStyles.label}
              </p>
            </div>
          </div>
          <div className="text-right">
            <span
              className={`text-3xl font-extrabold tabular-nums ${zoneStyles.scoreText}`}
            >
              {totalScore}
            </span>
            <span className="text-sm font-medium text-[#A1A1AA]"> / 10</span>
          </div>
        </div>

        {/* Sliders */}
        <div className="space-y-6 mb-6">
          {/* Slider 1: Sleep Quality & Energy */}
          <div className="p-4 rounded-2xl bg-[#09090B] border border-[#27272A]">
            <div className="flex items-center justify-between mb-3">
              <label
                htmlFor="sleep-energy-slider"
                className="flex items-center gap-2 text-sm font-semibold text-[#F4F4F5]"
              >
                <BatteryCharging className="w-4 h-4 text-[#10B981]" />
                Sleep Quality &amp; Energy
              </label>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#10B981]/15 text-[#34D399]">
                {sleepEnergy}/5 · {SLEEP_ENERGY_LABELS[sleepEnergy]}
              </span>
            </div>

            <input
              id="sleep-energy-slider"
              type="range"
              min={1}
              max={5}
              step={1}
              value={sleepEnergy}
              onChange={(e) => setSleepEnergy(Number(e.target.value))}
              className="runflow-slider"
            />

            <div className="grid grid-cols-5 gap-1.5 mt-3">
              {[1, 2, 3, 4, 5].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setSleepEnergy(val)}
                  className={`h-9 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    sleepEnergy === val
                      ? "bg-[#10B981] text-[#09090B]"
                      : "bg-[#121215] border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5]"
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-[11px] text-[#A1A1AA] mt-2">
              <span>1 = Drained</span>
              <span>5 = Fully Charged</span>
            </div>
          </div>

          {/* Slider 2: Muscle Freshness / Soreness */}
          <div className="p-4 rounded-2xl bg-[#09090B] border border-[#27272A]">
            <div className="flex items-center justify-between mb-3">
              <label
                htmlFor="muscle-freshness-slider"
                className="flex items-center gap-2 text-sm font-semibold text-[#F4F4F5]"
              >
                <Activity className="w-4 h-4 text-[#10B981]" />
                Muscle Freshness / Soreness
              </label>
              <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#10B981]/15 text-[#34D399]">
                {muscleFreshness}/5 · {MUSCLE_FRESHNESS_LABELS[muscleFreshness]}
              </span>
            </div>

            <input
              id="muscle-freshness-slider"
              type="range"
              min={1}
              max={5}
              step={1}
              value={muscleFreshness}
              onChange={(e) => setMuscleFreshness(Number(e.target.value))}
              className="runflow-slider"
            />

            <div className="grid grid-cols-5 gap-1.5 mt-3">
              {[1, 2, 3, 4, 5].map((val) => (
                <button
                  key={val}
                  type="button"
                  onClick={() => setMuscleFreshness(val)}
                  className={`h-9 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                    muscleFreshness === val
                      ? "bg-[#10B981] text-[#09090B]"
                      : "bg-[#121215] border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5]"
                  }`}
                >
                  {val}
                </button>
              ))}
            </div>
            <div className="flex justify-between text-[11px] text-[#A1A1AA] mt-2">
              <span>1 = Heavy / Sore</span>
              <span>5 = Fresh Legs</span>
            </div>
          </div>
        </div>

        {/* Live Auto-Adjustment Preview */}
        <div className="p-4 rounded-2xl bg-[#09090B] border border-[#27272A] mb-6">
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
              Auto-Adjustment Preview
            </span>
            <span
              className={`text-[11px] font-semibold px-2 py-0.5 rounded-full border ${zoneStyles.badge}`}
            >
              {previewAdjustment.wasAdjusted ? "Modified" : "Unchanged"}
            </span>
          </div>
          <p className="text-sm font-bold text-[#F4F4F5]">
            {previewAdjustment.adjustmentHeadline}
          </p>
          <p className="text-xs text-[#A1A1AA] mt-1 leading-relaxed">
            {previewAdjustment.adjustmentReason}
          </p>
        </div>

        {/* Save Button */}
        <button
          type="button"
          onClick={handleSave}
          className="w-full h-14 rounded-2xl bg-[#10B981] hover:bg-[#34D399] text-[#09090B] font-bold text-base transition-all wind-glow cursor-pointer active:scale-[0.99]"
        >
          Apply Readiness ({totalScore}/10)
        </button>
      </div>
    </div>
  );
}
