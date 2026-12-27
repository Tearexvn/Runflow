"use client";

import React, { useEffect, useState } from "react";
import {
  ClassificationBreakdown,
  HealthProfile,
  PlanSetupInputs,
  ReadinessCheckIn,
  RunFlowState,
  RunLog,
  RunnerTier,
} from "@/lib/types";
import { generateFourWeekPlan } from "@/lib/trainingPlan";
import {
  clearRunFlowState,
  createSamplePastLogs,
  EMPTY_STATE,
  getLocalDateKey,
  loadHealthProfile,
  loadRunFlowState,
  saveHealthProfile,
  saveRunFlowState,
} from "@/lib/storage";
import { HealthProfileForm } from "@/components/HealthProfileForm";
import { Dashboard } from "@/components/Dashboard";
import { useLanguage } from "@/lib/LanguageContext";

export default function HomePage() {
  const { t } = useLanguage();
  const [hydrated, setHydrated] = useState(false);
  const [healthProfile, setHealthProfile] = useState<HealthProfile | null>(
    null
  );
  const [state, setState] = useState<RunFlowState>(EMPTY_STATE);

  useEffect(() => {
    const savedHealth = loadHealthProfile();
    const savedState = loadRunFlowState();
    setHealthProfile(savedHealth);
    setState(savedState);
    setHydrated(true);
  }, []);

  const persistState = (updater: (prev: RunFlowState) => RunFlowState) => {
    setState((prev) => {
      const next = updater(prev);
      saveRunFlowState(next);
      return next;
    });
  };

  const handleSaveHealthProfile = (profile: HealthProfile) => {
    saveHealthProfile(profile);
    setHealthProfile(profile);
  };

  const handleCompletePlanSetup = (result: {
    inputs: PlanSetupInputs;
    classification: ClassificationBreakdown;
  }) => {
    const { inputs, classification } = result;
    const plan = generateFourWeekPlan({
      targetDistance: inputs.targetDistance,
      goalType: inputs.goalType,
      tier: classification.tier,
      selectedDays: inputs.selectedDays,
      longRunDay: inputs.longRunDay,
    });

    persistState((prev) => ({
      ...prev,
      profile: {
        targetDistance: inputs.targetDistance,
        goalType: inputs.goalType,
        tier: classification.tier,
        totalPoints: classification.totalPoints,
        classification,
        selectedDays: inputs.selectedDays,
        longRunDay: inputs.longRunDay,
        weeklyDays: inputs.selectedDays.length,
        planStartDate: getLocalDateKey(),
        setupInputs: inputs,
      },
      plan,
    }));
  };

  /** 1-click Adaptive Re-evaluation: adjusts tier up/down and regenerates 4-week plan on same schedule */
  const handleAdjustTier = (newTier: RunnerTier) => {
    persistState((prev) => {
      if (!prev.profile) return prev;
      const selectedDays =
        prev.profile.selectedDays?.length >= 3
          ? prev.profile.selectedDays
          : [1, 3, 5, 6];
      const longRunDay = prev.profile.longRunDay ?? selectedDays[selectedDays.length - 1];
      const goalType = prev.profile.goalType ?? "finish_comfortably";

      const newPlan = generateFourWeekPlan({
        targetDistance: prev.profile.targetDistance,
        goalType,
        tier: newTier,
        selectedDays,
        longRunDay,
      });

      return {
        ...prev,
        profile: {
          ...prev.profile,
          tier: newTier,
          classification: prev.profile.classification
            ? { ...prev.profile.classification, tier: newTier }
            : prev.profile.classification,
        },
        plan: newPlan,
      };
    });
  };

  const handleSaveReadiness = (checkIn: ReadinessCheckIn) => {
    persistState((prev) => ({
      ...prev,
      readinessByDate: {
        ...prev.readinessByDate,
        [checkIn.date]: checkIn,
      },
    }));
  };

  const handleAddRunLog = (log: RunLog) => {
    persistState((prev) => ({
      ...prev,
      runLogs: [...prev.runLogs, log],
    }));
  };

  const handleDeleteRunLog = (id: string) => {
    persistState((prev) => ({
      ...prev,
      runLogs: prev.runLogs.filter((l) => l.id !== id),
    }));
  };

  const handleLoadSampleData = () => {
    const samples = createSamplePastLogs();
    persistState((prev) => ({
      ...prev,
      runLogs: [...samples, ...prev.runLogs],
    }));
  };

  const handleResetAll = () => {
    clearRunFlowState();
    setHealthProfile(null);
    setState(EMPTY_STATE);
  };

  if (!hydrated) {
    return (
      <div className="min-h-screen bg-[#09090B] flex items-center justify-center">
        <div className="flex items-center gap-3 text-[#A1A1AA] text-sm">
          <span className="h-3 w-3 rounded-full bg-[#10B981] animate-pulse" />
          {t.loading}
        </div>
      </div>
    );
  }

  // Layer 1: Initial Entry — Health & Body Profile ONLY
  if (!healthProfile) {
    return (
      <HealthProfileForm mode="initial" onSave={handleSaveHealthProfile} />
    );
  }

  // Main App Shell (Dashboard + Layer 2 5-Step Plan Setup + Profile Settings)
  return (
    <Dashboard
      state={state}
      healthProfile={healthProfile}
      onSaveHealthProfile={handleSaveHealthProfile}
      onCompletePlanSetup={handleCompletePlanSetup}
      onAdjustTier={handleAdjustTier}
      onSaveReadiness={handleSaveReadiness}
      onAddRunLog={handleAddRunLog}
      onDeleteRunLog={handleDeleteRunLog}
      onLoadSampleData={handleLoadSampleData}
      onResetAll={handleResetAll}
    />
  );
}
