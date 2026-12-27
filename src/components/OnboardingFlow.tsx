"use client";

import React, { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CalendarDays,
  Check,
  Flame,
  Gauge,
  Sparkles,
  Wind,
} from "lucide-react";
import {
  ExperienceLevel,
  TargetDistance,
  WeeklyDays,
} from "@/lib/types";
import { DISTANCE_INFO, LEVEL_INFO } from "@/lib/trainingPlan";
import { Logo } from "./Logo";

interface OnboardingFlowProps {
  onComplete: (config: {
    targetDistance: TargetDistance;
    level: ExperienceLevel;
    weeklyDays: WeeklyDays;
  }) => void;
  onCancel?: () => void;
}

const DISTANCES: TargetDistance[] = ["5K", "10K", "21K", "42K"];
const LEVELS: ExperienceLevel[] = ["Beginner", "Intermediate", "Experienced"];
const DAYS_OPTIONS: WeeklyDays[] = [3, 4, 5, 6];

export function OnboardingFlow({ onComplete, onCancel }: OnboardingFlowProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [targetDistance, setTargetDistance] = useState<TargetDistance>("10K");
  const [level, setLevel] = useState<ExperienceLevel>("Intermediate");
  const [weeklyDays, setWeeklyDays] = useState<WeeklyDays>(4);

  const handleFinish = () => {
    onComplete({ targetDistance, level, weeklyDays });
  };

  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] relative overflow-hidden flex flex-col">
      {/* Ambient Wind Green Glow */}
      <div
        className="pointer-events-none fixed inset-x-0 -top-40 h-96 opacity-25 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at center, #10B981 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-lg mx-auto px-5 pt-6 pb-10 flex-1 flex flex-col">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-8">
          <Logo />
          {onCancel ? (
            <button
              type="button"
              onClick={onCancel}
              className="text-sm font-medium text-[#A1A1AA] hover:text-[#F4F4F5] px-3 py-1.5 rounded-lg border border-[#27272A] bg-[#121215] transition-colors cursor-pointer"
            >
              Cancel
            </button>
          ) : (
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#34D399] bg-[#10B981]/10 border border-[#10B981]/25 px-3 py-1.5 rounded-full">
              <Wind className="w-3.5 h-3.5" />
              No watch needed
            </span>
          )}
        </div>

        {/* Hero Tagline */}
        <div className="mb-7">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#10B981] mb-2">
            Step {step} of 3
          </p>
          <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#F4F4F5]">
            {step === 1 && "What are you training for?"}
            {step === 2 && "What's your current running level?"}
            {step === 3 && "How many days a week can you run?"}
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-2 leading-relaxed">
            {step === 1 &&
              "Find your flow. Run by feel. Pick a target distance and we'll build a 4-week RPE-based starter plan."}
            {step === 2 &&
              "This calibrates your starting session durations and recovery rhythm — no heart-rate straps required."}
            {step === 3 &&
              "We'll balance Easy Runs, Tempo, Intervals, Long Runs, and Rest days to match your schedule."}
          </p>
        </div>

        {/* Progress Bar */}
        <div className="grid grid-cols-3 gap-2 mb-7">
          {[1, 2, 3].map((idx) => (
            <div
              key={idx}
              className={`h-1.5 rounded-full transition-all duration-300 ${
                idx <= step
                  ? "bg-[#10B981] shadow-[0_0_12px_rgba(16,185,129,0.5)]"
                  : "bg-[#27272A]"
              }`}
            />
          ))}
        </div>

        {/* Step Content */}
        <div className="flex-1">
          {step === 1 && (
            <div className="grid grid-cols-1 gap-3">
              {DISTANCES.map((dist) => {
                const info = DISTANCE_INFO[dist];
                const selected = targetDistance === dist;
                return (
                  <button
                    key={dist}
                    type="button"
                    onClick={() => setTargetDistance(dist)}
                    className={`w-full text-left p-4 rounded-2xl border transition-all duration-200 flex items-center justify-between cursor-pointer active:scale-[0.99] ${
                      selected
                        ? "bg-[#10B981]/10 border-[#10B981] wind-glow-subtle"
                        : "bg-[#121215] border-[#27272A] hover:border-[#3F3F46]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2.5">
                        <span className="text-lg font-bold text-[#F4F4F5]">
                          {info.label}
                        </span>
                        <span
                          className={`text-xs font-semibold px-2 py-0.5 rounded-md ${
                            selected
                              ? "bg-[#10B981]/20 text-[#34D399]"
                              : "bg-[#18181C] text-[#A1A1AA]"
                          }`}
                        >
                          {info.badge}
                        </span>
                      </div>
                      <p className="text-sm text-[#A1A1AA] mt-1">
                        {info.subtitle}
                      </p>
                    </div>
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center border transition-colors ${
                        selected
                          ? "bg-[#10B981] border-[#10B981] text-[#09090B]"
                          : "border-[#3F3F46]"
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {step === 2 && (
            <div className="grid grid-cols-1 gap-3">
              {LEVELS.map((lvl) => {
                const info = LEVEL_INFO[lvl];
                const selected = level === lvl;
                return (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setLevel(lvl)}
                    className={`w-full text-left p-5 rounded-2xl border transition-all duration-200 flex items-center justify-between gap-4 cursor-pointer active:scale-[0.99] ${
                      selected
                        ? "bg-[#10B981]/10 border-[#10B981] wind-glow-subtle"
                        : "bg-[#121215] border-[#27272A] hover:border-[#3F3F46]"
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <Gauge
                          className={`w-4 h-4 ${
                            selected ? "text-[#34D399]" : "text-[#A1A1AA]"
                          }`}
                        />
                        <span className="text-lg font-bold text-[#F4F4F5]">
                          {info.label}
                        </span>
                      </div>
                      <p className="text-sm text-[#A1A1AA] mt-1.5 leading-relaxed">
                        {info.description}
                      </p>
                    </div>
                    <div
                      className={`w-6 h-6 shrink-0 rounded-full flex items-center justify-center border transition-colors ${
                        selected
                          ? "bg-[#10B981] border-[#10B981] text-[#09090B]"
                          : "border-[#3F3F46]"
                      }`}
                    >
                      {selected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                    </div>
                  </button>
                );
              })}
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <div className="grid grid-cols-2 gap-3">
                {DAYS_OPTIONS.map((days) => {
                  const selected = weeklyDays === days;
                  return (
                    <button
                      key={days}
                      type="button"
                      onClick={() => setWeeklyDays(days)}
                      className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col items-center justify-center text-center cursor-pointer active:scale-[0.98] ${
                        selected
                          ? "bg-[#10B981]/12 border-[#10B981] wind-glow-subtle"
                          : "bg-[#121215] border-[#27272A] hover:border-[#3F3F46]"
                      }`}
                    >
                      <span
                        className={`text-3xl font-extrabold tracking-tight ${
                          selected ? "text-[#34D399]" : "text-[#F4F4F5]"
                        }`}
                      >
                        {days}
                      </span>
                      <span className="text-xs font-medium text-[#A1A1AA] mt-1">
                        days / week
                      </span>
                    </button>
                  );
                })}
              </div>

              {/* Plan Preview Summary Card */}
              <div className="p-4 rounded-2xl bg-[#121215] border border-[#27272A] space-y-3">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#34D399]">
                  <Sparkles className="w-3.5 h-3.5" />
                  Your 4-Week Starter Blueprint
                </div>
                <div className="grid grid-cols-3 gap-2 text-center">
                  <div className="p-2.5 rounded-xl bg-[#09090B] border border-[#27272A]">
                    <p className="text-[11px] text-[#A1A1AA]">Goal</p>
                    <p className="text-sm font-bold text-[#F4F4F5] mt-0.5">
                      {DISTANCE_INFO[targetDistance].label}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#09090B] border border-[#27272A]">
                    <p className="text-[11px] text-[#A1A1AA]">Level</p>
                    <p className="text-sm font-bold text-[#F4F4F5] mt-0.5">
                      {level}
                    </p>
                  </div>
                  <div className="p-2.5 rounded-xl bg-[#09090B] border border-[#27272A]">
                    <p className="text-[11px] text-[#A1A1AA]">Frequency</p>
                    <p className="text-sm font-bold text-[#F4F4F5] mt-0.5">
                      {weeklyDays}d / wk
                    </p>
                  </div>
                </div>
                <div className="flex items-start gap-2.5 text-xs text-[#A1A1AA] pt-1">
                  <CalendarDays className="w-4 h-4 text-[#10B981] shrink-0 mt-0.5" />
                  <span>
                    Includes Easy Runs, Tempo, Intervals, Long Runs &amp; Rest
                    days — auto-adapted every morning by your Readiness Score.
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Navigation Footer */}
        <div className="mt-8 flex items-center gap-3">
          {step > 1 && (
            <button
              type="button"
              onClick={() => setStep((s) => (s - 1) as 1 | 2 | 3)}
              className="h-14 px-5 rounded-2xl bg-[#121215] border border-[#27272A] text-[#F4F4F5] font-semibold flex items-center justify-center gap-2 hover:border-[#3F3F46] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
              Back
            </button>
          )}

          {step < 3 ? (
            <button
              type="button"
              onClick={() => setStep((s) => (s + 1) as 1 | 2 | 3)}
              className="flex-1 h-14 rounded-2xl bg-[#10B981] hover:bg-[#34D399] text-[#09090B] font-bold text-base flex items-center justify-center gap-2 transition-all wind-glow cursor-pointer active:scale-[0.99]"
            >
              Continue
              <ArrowRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleFinish}
              className="flex-1 h-14 rounded-2xl bg-[#10B981] hover:bg-[#34D399] text-[#09090B] font-bold text-base flex items-center justify-center gap-2 transition-all wind-glow cursor-pointer active:scale-[0.99]"
            >
              <Flame className="w-5 h-5 stroke-[2.5]" />
              Generate My 4-Week Plan
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
