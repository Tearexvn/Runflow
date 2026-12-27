"use client";

import React, { useState } from "react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { BarChart3, Sparkles, TrendingUp } from "lucide-react";
import { RunLog, WorkoutType } from "@/lib/types";
import { getLast7DaysChartData } from "@/lib/storage";
import { useLanguage } from "@/lib/LanguageContext";
import { getWorkoutTypeLabel } from "@/lib/translations";

interface TrainingLoadChartProps {
  runLogs: RunLog[];
  onLoadSampleData: () => void;
}

interface CustomTooltipProps {
  active?: boolean;
  payload?: Array<{
    payload: {
      date: string;
      label: string;
      load: number;
      durationMins: number;
      rpe: number;
      workoutType: string;
      isToday: boolean;
    };
  }>;
}

const VI_DAY_MAP: Record<string, string> = {
  Mon: "T2",
  Tue: "T3",
  Wed: "T4",
  Thu: "T5",
  Fri: "T6",
  Sat: "T7",
  Sun: "CN",
  Today: "Hôm nay",
};

function CustomLoadTooltip({ active, payload }: CustomTooltipProps) {
  const { language, t } = useLanguage();
  if (!active || !payload || !payload.length) return null;
  const item = payload[0].payload;

  return (
    <div className="rounded-xl bg-[#09090B] border border-[#27272A] px-3.5 py-2.5 shadow-2xl">
      <p className="text-xs font-semibold text-[#A1A1AA]">
        {item.label} · {item.date}
      </p>
      {item.load > 0 ? (
        <div className="mt-1 space-y-0.5">
          <p className="text-base font-extrabold text-[#34D399] tabular-nums">
            Training Load: {item.load}
          </p>
          <p className="text-xs text-[#F4F4F5]">
            {getWorkoutTypeLabel(item.workoutType as WorkoutType, language)} ·{" "}
            {item.durationMins} {t.minUnit} × RPE {item.rpe}
          </p>
        </div>
      ) : (
        <p className="text-xs text-[#71717A] mt-1">{t.chartRestDay}</p>
      )}
    </div>
  );
}

export function TrainingLoadChart({
  runLogs,
  onLoadSampleData,
}: TrainingLoadChartProps) {
  const { language, t } = useLanguage();
  const [chartType, setChartType] = useState<"bar" | "line">("bar");
  const rawData = getLast7DaysChartData(runLogs);
  const data = rawData.map((d) => ({
    ...d,
    label: language === "vi" ? VI_DAY_MAP[d.label] ?? d.label : d.label,
  }));

  const total7DayLoad = data.reduce((sum, d) => sum + d.load, 0);
  const total7DayMins = data.reduce((sum, d) => sum + d.durationMins, 0);
  const loggedDays = data.filter((d) => d.load > 0);
  const avgRpe =
    loggedDays.length > 0
      ? (
          loggedDays.reduce((sum, d) => sum + d.rpe, 0) / loggedDays.length
        ).toFixed(1)
      : "—";

  return (
    <section className="rounded-3xl bg-[#121215] border border-[#27272A] p-5">
      {/* Header */}
      <div className="flex items-start justify-between gap-3 mb-4">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#10B981]">
            {t.chartEyebrow}
          </p>
          <div className="flex flex-wrap items-baseline gap-2 mt-1">
            <h2 className="text-2xl font-extrabold text-[#F4F4F5] tabular-nums">
              {total7DayLoad}
            </h2>
            <span className="text-xs font-medium text-[#A1A1AA]">
              Training Load · {total7DayMins} {t.minUnit} · {t.chartAvgRpe}{" "}
              {avgRpe}
            </span>
          </div>
        </div>

        {/* Bar / Line Toggle */}
        <div className="flex items-center rounded-xl bg-[#09090B] border border-[#27272A] p-1 shrink-0">
          <button
            type="button"
            onClick={() => setChartType("bar")}
            aria-label="Bar chart view"
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              chartType === "bar"
                ? "bg-[#10B981] text-[#09090B]"
                : "text-[#A1A1AA] hover:text-[#F4F4F5]"
            }`}
          >
            <BarChart3 className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => setChartType("line")}
            aria-label="Line chart view"
            className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
              chartType === "line"
                ? "bg-[#10B981] text-[#09090B]"
                : "text-[#A1A1AA] hover:text-[#F4F4F5]"
            }`}
          >
            <TrendingUp className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Chart Area */}
      <div className="h-52 w-full">
        <ResponsiveContainer width="100%" height="100%">
          {chartType === "bar" ? (
            <BarChart
              data={data}
              margin={{ top: 10, right: 6, left: -24, bottom: 0 }}
            >
              <defs>
                <linearGradient id="windBarGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34D399" stopOpacity={1} />
                  <stop offset="100%" stopColor="#10B981" stopOpacity={0.55} />
                </linearGradient>
                <linearGradient
                  id="windBarMutedGrad"
                  x1="0"
                  y1="0"
                  x2="0"
                  y2="1"
                >
                  <stop offset="0%" stopColor="#10B981" stopOpacity={0.85} />
                  <stop offset="100%" stopColor="#10B981" stopOpacity={0.25} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#27272A"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#A1A1AA", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#71717A", fontSize: 11 }}
              />
              <Tooltip
                content={<CustomLoadTooltip />}
                cursor={{ fill: "rgba(16, 185, 129, 0.08)", radius: 8 }}
              />
              <Bar dataKey="load" radius={[8, 8, 2, 2]} maxBarSize={36}>
                {data.map((entry) => (
                  <Cell
                    key={entry.date}
                    fill={
                      entry.isToday
                        ? "url(#windBarGrad)"
                        : "url(#windBarMutedGrad)"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          ) : (
            <AreaChart
              data={data}
              margin={{ top: 10, right: 8, left: -24, bottom: 0 }}
            >
              <defs>
                <linearGradient id="windAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#34D399" stopOpacity={0.45} />
                  <stop offset="100%" stopColor="#10B981" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="#27272A"
                vertical={false}
              />
              <XAxis
                dataKey="label"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#A1A1AA", fontSize: 12 }}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#71717A", fontSize: 11 }}
              />
              <Tooltip content={<CustomLoadTooltip />} />
              <Area
                type="monotone"
                dataKey="load"
                stroke="#10B981"
                strokeWidth={2.75}
                fill="url(#windAreaGrad)"
                dot={{
                  r: 4,
                  fill: "#09090B",
                  stroke: "#34D399",
                  strokeWidth: 2,
                }}
                activeDot={{
                  r: 6,
                  fill: "#34D399",
                  stroke: "#09090B",
                  strokeWidth: 2,
                }}
              />
            </AreaChart>
          )}
        </ResponsiveContainer>
      </div>

      {/* Empty State Quick-Test Action */}
      {total7DayLoad === 0 && (
        <div className="mt-4 pt-3 border-t border-[#27272A] flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <p className="text-xs text-[#A1A1AA]">{t.chartEmptyHint}</p>
          <button
            type="button"
            onClick={onLoadSampleData}
            className="inline-flex items-center justify-center gap-1.5 text-xs font-semibold text-[#34D399] bg-[#10B981]/10 hover:bg-[#10B981]/20 border border-[#10B981]/30 px-3 py-1.5 rounded-xl transition-colors cursor-pointer shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" />
            {t.loadSampleWeekBtn}
          </button>
        </div>
      )}
    </section>
  );
}
