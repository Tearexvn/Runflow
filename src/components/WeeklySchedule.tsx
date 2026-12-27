"use client";

import React, { useState } from "react";
import { Calendar, CheckCircle2, Clock, Flame, Wind } from "lucide-react";
import { PlannedWorkout, WorkoutType } from "@/lib/types";

interface WeeklyScheduleProps {
  plan: PlannedWorkout[];
  currentWeek: number;
  todayDayIndex: number;
  todayCompleted: boolean;
  todayEffectiveWorkout: PlannedWorkout | null;
}

const WEEK_LABELS: Record<number, string> = {
  1: "Foundation",
  2: "Build",
  3: "Peak Starter",
  4: "Deload",
};

function getWorkoutPillClass(type: WorkoutType): string {
  switch (type) {
    case "Tempo":
      return "bg-amber-500/15 text-amber-300 border-amber-500/30";
    case "Intervals":
      return "bg-rose-500/15 text-rose-300 border-rose-500/30";
    case "Long Run":
      return "bg-cyan-500/15 text-cyan-300 border-cyan-500/30";
    case "Easy Run":
      return "bg-[#10B981]/15 text-[#34D399] border-[#10B981]/30";
    case "Light Walk":
      return "bg-emerald-500/10 text-emerald-300 border-emerald-500/25";
    case "Rest":
    default:
      return "bg-[#18181C] text-[#A1A1AA] border-[#27272A]";
  }
}

export function WeeklySchedule({
  plan,
  currentWeek,
  todayDayIndex,
  todayCompleted,
  todayEffectiveWorkout,
}: WeeklyScheduleProps) {
  const [selectedWeek, setSelectedWeek] = useState<number>(currentWeek);
  const [expandedDayId, setExpandedDayId] = useState<string | null>(null);

  const weekWorkouts = plan.filter((w) => w.week === selectedWeek);
  const weeklyMinutes = weekWorkouts.reduce((sum, w) => sum + w.durationMins, 0);
  const runDaysCount = weekWorkouts.filter((w) => w.type !== "Rest").length;

  return (
    <section className="rounded-3xl bg-[#121215] border border-[#27272A] p-5">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div>
          <div className="flex items-center gap-2">
            <Calendar className="w-4 h-4 text-[#10B981]" />
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#10B981]">
              4-Week Training Schedule
            </p>
          </div>
          <p className="text-xs text-[#A1A1AA] mt-1">
            Week {selectedWeek} ({WEEK_LABELS[selectedWeek]}) · {runDaysCount}{" "}
            runs · ~{weeklyMinutes} min total
          </p>
        </div>

        {/* Week Selector Tabs */}
        <div className="flex items-center gap-1 rounded-xl bg-[#09090B] border border-[#27272A] p-1">
          {[1, 2, 3, 4].map((wk) => (
            <button
              key={wk}
              type="button"
              onClick={() => setSelectedWeek(wk)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                selectedWeek === wk
                  ? "bg-[#10B981] text-[#09090B]"
                  : "text-[#A1A1AA] hover:text-[#F4F4F5]"
              }`}
            >
              W{wk}
            </button>
          ))}
        </div>
      </div>

      {/* Days List */}
      <div className="space-y-2.5">
        {weekWorkouts.map((workout) => {
          const isToday =
            selectedWeek === currentWeek && workout.dayIndex === todayDayIndex;
          const displayWorkout =
            isToday && todayEffectiveWorkout ? todayEffectiveWorkout : workout;
          const isExpanded = expandedDayId === workout.id;

          return (
            <div
              key={workout.id}
              className={`rounded-2xl border transition-all ${
                isToday
                  ? "bg-[#10B981]/[0.07] border-[#10B981]/60"
                  : "bg-[#09090B] border-[#27272A] hover:border-[#3F3F46]"
              }`}
            >
              <button
                type="button"
                onClick={() =>
                  setExpandedDayId(isExpanded ? null : workout.id)
                }
                className="w-full p-3.5 flex items-center justify-between gap-3 text-left cursor-pointer"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div
                    className={`w-11 h-11 rounded-xl flex flex-col items-center justify-center shrink-0 border ${
                      isToday
                        ? "bg-[#10B981] text-[#09090B] border-[#34D399]"
                        : "bg-[#121215] text-[#F4F4F5] border-[#27272A]"
                    }`}
                  >
                    <span className="text-[11px] font-extrabold uppercase leading-none">
                      {workout.dayLabel}
                    </span>
                    {isToday && (
                      <span className="text-[9px] font-bold uppercase tracking-tighter mt-0.5">
                        Now
                      </span>
                    )}
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span
                        className={`text-[11px] font-bold px-2 py-0.5 rounded-md border ${getWorkoutPillClass(
                          displayWorkout.type
                        )}`}
                      >
                        {displayWorkout.type}
                      </span>
                      {isToday && todayCompleted && (
                        <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#34D399]">
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Logged
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-semibold text-[#F4F4F5] truncate mt-1">
                      {displayWorkout.title}
                    </p>
                  </div>
                </div>

                <div className="text-right shrink-0">
                  {displayWorkout.durationMins > 0 ? (
                    <>
                      <p className="text-sm font-bold text-[#F4F4F5] tabular-nums">
                        {displayWorkout.durationMins}m
                      </p>
                      <p className="text-[11px] text-[#A1A1AA]">
                        RPE {displayWorkout.targetRpe}
                      </p>
                    </>
                  ) : (
                    <span className="text-xs font-medium text-[#71717A]">
                      Recover
                    </span>
                  )}
                </div>
              </button>

              {isExpanded && (
                <div className="px-3.5 pb-3.5 pt-0 border-t border-[#27272A]/70 mt-1 space-y-2">
                  <p className="text-xs text-[#A1A1AA] pt-2.5 leading-relaxed">
                    {displayWorkout.description}
                  </p>
                  <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#34D399]">
                    <span className="inline-flex items-center gap-1">
                      <Wind className="w-3.5 h-3.5" />
                      {displayWorkout.feelCue}
                    </span>
                    {displayWorkout.durationMins > 0 && (
                      <span className="inline-flex items-center gap-1 text-[#A1A1AA]">
                        <Clock className="w-3 h-3" />
                        {displayWorkout.durationMins} min
                      </span>
                    )}
                    {displayWorkout.targetRpe !== "0" && (
                      <span className="inline-flex items-center gap-1 text-[#A1A1AA]">
                        <Flame className="w-3 h-3" />
                        Target RPE {displayWorkout.targetRpe}
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
