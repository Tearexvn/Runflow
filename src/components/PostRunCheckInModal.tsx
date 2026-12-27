"use client";

import React, { useState } from "react";
import { Check, Clock, Flame, Minus, Plus, X, Zap } from "lucide-react";
import { RunLog, WorkoutType } from "@/lib/types";
import { useLanguage } from "@/lib/LanguageContext";
import { RPE_DESCRIPTIONS } from "@/lib/translations";

interface PostRunCheckInModalProps {
  isOpen: boolean;
  dateKey: string;
  defaultWorkoutType: WorkoutType;
  defaultDuration: number;
  onClose: () => void;
  onSave: (log: RunLog) => void;
}

const DURATION_PRESETS = [20, 30, 40, 45, 60];
const RPE_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];

export function PostRunCheckInModal({
  isOpen,
  dateKey,
  defaultWorkoutType,
  defaultDuration,
  onClose,
  onSave,
}: PostRunCheckInModalProps) {
  const { language, t } = useLanguage();
  const [durationMins, setDurationMins] = useState<number>(
    defaultDuration > 0 ? defaultDuration : 30
  );
  const [rpe, setRpe] = useState<number>(
    defaultWorkoutType === "Tempo"
      ? 7
      : defaultWorkoutType === "Intervals"
      ? 8
      : defaultWorkoutType === "Light Walk"
      ? 2
      : 4
  );
  const [notes, setNotes] = useState<string>("");

  if (!isOpen) return null;

  const trainingLoad = durationMins * rpe;
  const selectedRpeInfo = RPE_DESCRIPTIONS[language][rpe];

  const loadCategory =
    trainingLoad < 150
      ? { label: t.loadLight, color: "text-[#34D399]" }
      : trainingLoad < 320
      ? { label: t.loadSolid, color: "text-[#10B981]" }
      : trainingLoad < 500
      ? { label: t.loadHigh, color: "text-amber-400" }
      : { label: t.loadPeak, color: "text-red-400" };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const clampedDuration = Math.max(5, Math.min(300, durationMins));
    const newLog: RunLog = {
      id: `run-${Date.now()}`,
      date: dateKey,
      workoutType:
        defaultWorkoutType === "Rest" ? "Easy Run" : defaultWorkoutType,
      durationMins: clampedDuration,
      rpe,
      trainingLoad: clampedDuration * rpe,
      notes: notes.trim() || undefined,
      createdAt: new Date().toISOString(),
    };
    onSave(newLog);
    setNotes("");
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.postRunTitle}
    >
      <form
        onSubmit={handleSubmit}
        className="w-full max-w-lg bg-[#121215] border-t sm:border border-[#27272A] rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 max-h-[92vh] overflow-y-auto shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#10B981]">
              {t.postRunEyebrow}
            </p>
            <h2 className="text-xl font-bold text-[#F4F4F5] mt-0.5">
              {t.postRunTitle}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-2 rounded-xl bg-[#09090B] border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Duration Section */}
        <div className="p-4 rounded-2xl bg-[#09090B] border border-[#27272A] mb-5">
          <div className="flex items-center justify-between mb-3">
            <label
              htmlFor="run-duration-input"
              className="flex items-center gap-2 text-sm font-semibold text-[#F4F4F5]"
            >
              <Clock className="w-4 h-4 text-[#10B981]" />
              {t.actualDurationLabel}
            </label>
          </div>

          <div className="flex items-center gap-3 mb-3">
            <button
              type="button"
              onClick={() => setDurationMins((d) => Math.max(5, d - 5))}
              aria-label="-5"
              className="h-12 w-12 rounded-xl bg-[#121215] border border-[#27272A] flex items-center justify-center text-[#F4F4F5] hover:border-[#10B981] cursor-pointer active:scale-95"
            >
              <Minus className="w-5 h-5" />
            </button>
            <input
              id="run-duration-input"
              type="number"
              min={5}
              max={300}
              value={durationMins}
              onChange={(e) =>
                setDurationMins(Math.max(1, Number(e.target.value) || 0))
              }
              className="flex-1 h-12 rounded-xl bg-[#121215] border border-[#27272A] text-center text-2xl font-extrabold text-[#F4F4F5] tabular-nums focus:outline-none focus:border-[#10B981]"
            />
            <button
              type="button"
              onClick={() => setDurationMins((d) => Math.min(300, d + 5))}
              aria-label="+5"
              className="h-12 w-12 rounded-xl bg-[#121215] border border-[#27272A] flex items-center justify-center text-[#F4F4F5] hover:border-[#10B981] cursor-pointer active:scale-95"
            >
              <Plus className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-5 gap-1.5">
            {DURATION_PRESETS.map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={() => setDurationMins(preset)}
                className={`h-9 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  durationMins === preset
                    ? "bg-[#10B981]/20 border border-[#10B981] text-[#34D399]"
                    : "bg-[#121215] border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5]"
                }`}
              >
                {preset}m
              </button>
            ))}
          </div>
        </div>

        {/* RPE Section */}
        <div className="p-4 rounded-2xl bg-[#09090B] border border-[#27272A] mb-5">
          <div className="flex items-center justify-between gap-2 mb-3">
            <span className="flex items-center gap-2 text-sm font-semibold text-[#F4F4F5]">
              <Flame className="w-4 h-4 text-[#10B981] shrink-0" />
              {t.rpeLabel}
            </span>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-[#10B981]/15 text-[#34D399] shrink-0">
              RPE {rpe} · {selectedRpeInfo.label}
            </span>
          </div>

          <div className="grid grid-cols-5 gap-2 mb-3">
            {RPE_VALUES.map((val) => {
              const active = rpe === val;
              return (
                <button
                  key={val}
                  type="button"
                  onClick={() => setRpe(val)}
                  className={`h-11 rounded-xl font-bold text-sm transition-all cursor-pointer active:scale-95 ${
                    active
                      ? "bg-[#10B981] text-[#09090B] shadow-[0_0_16px_rgba(16,185,129,0.45)]"
                      : "bg-[#121215] border border-[#27272A] text-[#F4F4F5] hover:border-[#3F3F46]"
                  }`}
                >
                  {val}
                </button>
              );
            })}
          </div>

          <div className="p-3 rounded-xl bg-[#121215] border border-[#27272A]">
            <p className="text-xs text-[#A1A1AA]">
              <span className="font-semibold text-[#F4F4F5]">
                {t.talkTestPrefix} (RPE {rpe}):{" "}
              </span>
              &ldquo;{selectedRpeInfo.description}&rdquo;
            </p>
          </div>
        </div>

        {/* Live Training Load Formula Card */}
        <div className="p-4 rounded-2xl bg-[#10B981]/10 border border-[#10B981]/40 mb-5 flex items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#34D399]">
              <Zap className="w-3.5 h-3.5" />
              {t.autoLoadLabel}
            </div>
            <p className="text-xs text-[#A1A1AA] mt-1">
              {durationMins} {t.minUnit} × RPE {rpe} ·{" "}
              <span className={loadCategory.color}>{loadCategory.label}</span>
            </p>
          </div>
          <div className="text-right">
            <span className="text-3xl font-extrabold text-[#34D399] tabular-nums">
              {trainingLoad}
            </span>
            <span className="block text-[10px] font-semibold uppercase tracking-wider text-[#A1A1AA]">
              {t.loadUnitsLabel}
            </span>
          </div>
        </div>

        {/* Optional Note */}
        <div className="mb-6">
          <label
            htmlFor="run-notes-input"
            className="block text-xs font-medium text-[#A1A1AA] mb-1.5"
          >
            {t.quickNoteLabel}
          </label>
          <input
            id="run-notes-input"
            type="text"
            placeholder={t.quickNotePlaceholder}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            maxLength={120}
            className="w-full h-11 px-3.5 rounded-xl bg-[#09090B] border border-[#27272A] text-sm text-[#F4F4F5] placeholder:text-[#52525B] focus:outline-none focus:border-[#10B981]"
          />
        </div>

        {/* Submit */}
        <button
          type="submit"
          className="w-full h-14 rounded-2xl bg-[#10B981] hover:bg-[#34D399] text-[#09090B] font-bold text-base flex items-center justify-center gap-2 transition-all wind-glow cursor-pointer active:scale-[0.99]"
        >
          <Check className="w-5 h-5 stroke-[2.5]" />
          {t.saveRunBtn}
        </button>
      </form>
    </div>
  );
}
