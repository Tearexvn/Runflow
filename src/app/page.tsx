"use client";

import React, { useEffect, useState } from "react";
import {
  ExperienceLevel,
  ReadinessCheckIn,
  RunFlowState,
  RunLog,
  TargetDistance,
  WeeklyDays,
} from "@/lib/types";
import { generateFourWeekPlan } from "@/lib/trainingPlan";
import {
  clearRunFlowState,
  createSamplePastLogs,
  EMPTY_STATE,
  getLocalDateKey,
  loadRunFlowState,
  saveRunFlowState,
} from "@/lib/storage";
import { OnboardingFlow } from "@/components/OnboardingFlow";
import { Dashboard } from "@/components/Dashboard";

export default function HomePage() {
  const [hydrated, setHydrated] = useState(false);
  const [state, setState] = useState<RunFlowState>(EMPTY_STATE);
  const [isEditingPlan, setIsEditingPlan] = useState(false);

  useEffect(() => {
    const saved = loadRunFlowState();
    setState(saved);
    setHydrated(true);
  }, []);

  const persist = (updater: (prev: RunFlowState) => RunFlowState) => {
    setState((prev) => {
      const next = updater(prev);
      saveRunFlowState(next);
      return next;
    });
  };

  const handleCompleteOnboarding = (config: {
    targetDistance: TargetDistance;
    level: ExperienceLevel;
    weeklyDays: WeeklyDays;
  }) => {
    const plan = generateFourWeekPlan(
      config.targetDistance,
      config.level,
      config.weeklyDays
    );
    persist((prev) => ({
      ...prev,
      profile: {
        ...config,
        planStartDate: getLocalDateKey(),
      },
      plan,
    }));
    setIsEditingPlan(false);
  };

  const handleSaveReadiness = (checkIn: ReadinessCheckIn) => {
    persist((prev) => ({
      ...prev,
      readinessByDate: {
        ...prev.readinessByDate,
        [checkIn.date]: checkIn,
      },
    }));
  };

  const handleAddRunLog = (log: RunLog) => {
    persist((prev) => ({
      ...prev,
      runLogs: [...prev.runLogs, log],
    }));
  };

  const handleDeleteRunLog = (id: string) => {
    persist((prev) => ({
      ...prev,
      runLogs: prev.runLogs.filter((l) => l.id !== id),
    }));
  };

  const handleLoadSampleData = () => {
    const samples = createSamplePastLogs();
    persist((prev) => ({
      ...prev,
      runLogs: [...samples, ...prev.runLogs],
    }));
  };

  const handleResetAll = () => {
    clearRunFlowState();
    setState(EMPTY_STATE);
    setIsEditingPlan(false);
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[#09090B] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[#A1A1AA] text-sm">
          <span className="h-3 w-3 rounded-full bg-[#10B981] animate-pulse" />
          Loading RunFlow...
        </div>
      </div>
    );
  }

  if (!state.profile || isEditingPlan) {
    return (
      <OnboardingFlow
        onComplete={handleCompleteOnboarding}
        onCancel={state.profile ? () => setIsEditingPlan(false) : undefined}
      />
    );
  }

  return (
    <Dashboard
      state={state}
      onSaveReadiness={handleSaveReadiness}
      onAddRunLog={handleAddRunLog}
      onDeleteRunLog={handleDeleteRunLog}
      onLoadSampleData={handleLoadSampleData}
      onEditPlan={() => setIsEditingPlan(true)}
      onResetAll={handleResetAll}
    />
  );
}
