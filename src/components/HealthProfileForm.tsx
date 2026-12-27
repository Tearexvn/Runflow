"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Check,
  HeartPulse,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Stethoscope,
  Wind,
} from "lucide-react";
import {
  HealthProfile,
  MedicalCondition,
  RunningInjury,
} from "@/lib/types";
import {
  buildHealthProfile,
  HEIGHT_MAX,
  HEIGHT_MIN,
  MEDICAL_CONDITIONS,
  RUNNING_INJURIES,
  WEIGHT_MAX,
  WEIGHT_MIN,
} from "@/lib/healthProfile";
import { useLanguage } from "@/lib/LanguageContext";
import {
  getSafetyNoteLocalized,
  INJURY_LABELS,
  MEDICAL_CONDITION_LABELS,
} from "@/lib/translations";
import { WheelPicker } from "./WheelPicker";
import { Logo } from "./Logo";
import { SettingsModal } from "./SettingsModal";

interface HealthProfileFormProps {
  mode: "initial" | "edit";
  initialProfile?: HealthProfile | null;
  onSave: (profile: HealthProfile) => void;
  onResetAll?: () => void;
}

export function HealthProfileForm({
  mode,
  initialProfile,
  onSave,
  onResetAll,
}: HealthProfileFormProps) {
  const { language, t } = useLanguage();
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);

  const [heightCm, setHeightCm] = useState<number>(
    initialProfile?.heightCm ?? 170
  );
  const [weightKg, setWeightKg] = useState<number>(
    initialProfile?.weightKg ?? 65
  );
  const [medicalConditions, setMedicalConditions] = useState<
    MedicalCondition[]
  >(initialProfile?.medicalConditions ?? ["None"]);
  const [medicalOtherText, setMedicalOtherText] = useState<string>(
    initialProfile?.medicalOtherText ?? ""
  );
  const [injuries, setInjuries] = useState<RunningInjury[]>(
    initialProfile?.injuries ?? ["None"]
  );
  const [injuryOtherText, setInjuryOtherText] = useState<string>(
    initialProfile?.injuryOtherText ?? ""
  );
  const [savedFeedback, setSavedFeedback] = useState(false);

  const toggleMedical = (item: MedicalCondition) => {
    setSavedFeedback(false);
    if (item === "None") {
      setMedicalConditions(["None"]);
      return;
    }
    setMedicalConditions((prev) => {
      const withoutNone = prev.filter((c) => c !== "None");
      if (withoutNone.includes(item)) {
        const next = withoutNone.filter((c) => c !== item);
        return next.length === 0 ? ["None"] : next;
      }
      return [...withoutNone, item];
    });
  };

  const toggleInjury = (item: RunningInjury) => {
    setSavedFeedback(false);
    if (item === "None") {
      setInjuries(["None"]);
      return;
    }
    setInjuries((prev) => {
      const withoutNone = prev.filter((i) => i !== "None");
      if (withoutNone.includes(item)) {
        const next = withoutNone.filter((i) => i !== item);
        return next.length === 0 ? ["None"] : next;
      }
      return [...withoutNone, item];
    });
  };

  const liveProfilePreview = buildHealthProfile({
    heightCm,
    weightKg,
    medicalConditions,
    medicalOtherText,
    injuries,
    injuryOtherText,
  });
  const liveSafetyNote = getSafetyNoteLocalized(liveProfilePreview, language);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(liveProfilePreview);
    if (mode === "edit") {
      setSavedFeedback(true);
      setTimeout(() => setSavedFeedback(false), 2500);
    }
  };

  const formBody = (
    <form onSubmit={handleSubmit} className="space-y-5">
      {/* Height & Weight Scroll-Snap Wheel Pickers */}
      <section className="rounded-3xl bg-[#121215] border border-[#27272A] p-4 sm:p-5">
        <div className="flex items-center justify-between mb-3.5">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#10B981]">
              {t.bodyMetricsEyebrow}
            </p>
            <h2 className="text-base font-bold text-[#F4F4F5] mt-0.5">
              {t.heightWeightTitle}
            </h2>
          </div>
          <span className="text-[11px] font-medium text-[#A1A1AA]">
            {t.scrollOrTap}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <WheelPicker
            label={t.heightLabel}
            unit="cm"
            min={HEIGHT_MIN}
            max={HEIGHT_MAX}
            value={heightCm}
            onChange={(v) => {
              setSavedFeedback(false);
              setHeightCm(v);
            }}
          />
          <WheelPicker
            label={t.weightLabel}
            unit="kg"
            min={WEIGHT_MIN}
            max={WEIGHT_MAX}
            value={weightKg}
            onChange={(v) => {
              setSavedFeedback(false);
              setWeightKg(v);
            }}
          />
        </div>
      </section>

      {/* Medical Conditions */}
      <section className="rounded-3xl bg-[#121215] border border-[#27272A] p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-1">
          <Stethoscope className="w-4 h-4 text-[#10B981]" />
          <h2 className="text-base font-bold text-[#F4F4F5]">
            {t.medicalTitle}
          </h2>
        </div>
        <p className="text-xs text-[#A1A1AA] mb-3.5">{t.medicalSubtitle}</p>

        <div className="flex flex-wrap gap-2">
          {MEDICAL_CONDITIONS.map((condition) => {
            const active = medicalConditions.includes(condition);
            return (
              <button
                key={condition}
                type="button"
                onClick={() => toggleMedical(condition)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer active:scale-[0.97] ${
                  active
                    ? "bg-[#10B981]/15 border-[#10B981] text-[#34D399] shadow-[0_0_16px_-6px_rgba(16,185,129,0.5)]"
                    : "bg-[#09090B] border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#3F3F46]"
                }`}
              >
                {MEDICAL_CONDITION_LABELS[language][condition]}
              </button>
            );
          })}
        </div>

        {medicalConditions.includes("Other") && (
          <div className="mt-3">
            <input
              type="text"
              value={medicalOtherText}
              onChange={(e) => {
                setSavedFeedback(false);
                setMedicalOtherText(e.target.value);
              }}
              placeholder={t.medicalOtherPlaceholder}
              maxLength={80}
              className="w-full h-11 px-3.5 rounded-xl bg-[#09090B] border border-[#27272A] text-sm text-[#F4F4F5] placeholder:text-[#52525B] focus:outline-none focus:border-[#10B981]"
            />
          </div>
        )}
      </section>

      {/* Current or Past Injuries */}
      <section className="rounded-3xl bg-[#121215] border border-[#27272A] p-4 sm:p-5">
        <div className="flex items-center gap-2 mb-1">
          <HeartPulse className="w-4 h-4 text-[#10B981]" />
          <h2 className="text-base font-bold text-[#F4F4F5]">
            {t.injuriesTitle}
          </h2>
        </div>
        <p className="text-xs text-[#A1A1AA] mb-3.5">{t.injuriesSubtitle}</p>

        <div className="flex flex-wrap gap-2">
          {RUNNING_INJURIES.map((injury) => {
            const active = injuries.includes(injury);
            return (
              <button
                key={injury}
                type="button"
                onClick={() => toggleInjury(injury)}
                className={`min-h-[42px] px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-all cursor-pointer active:scale-[0.97] ${
                  active
                    ? "bg-[#10B981]/15 border-[#10B981] text-[#34D399] shadow-[0_0_16px_-6px_rgba(16,185,129,0.5)]"
                    : "bg-[#09090B] border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] hover:border-[#3F3F46]"
                }`}
              >
                {INJURY_LABELS[language][injury]}
              </button>
            );
          })}
        </div>

        {injuries.includes("Other") && (
          <div className="mt-3">
            <input
              type="text"
              value={injuryOtherText}
              onChange={(e) => {
                setSavedFeedback(false);
                setInjuryOtherText(e.target.value);
              }}
              placeholder={t.injuryOtherPlaceholder}
              maxLength={80}
              className="w-full h-11 px-3.5 rounded-xl bg-[#09090B] border border-[#27272A] text-sm text-[#F4F4F5] placeholder:text-[#52525B] focus:outline-none focus:border-[#10B981]"
            />
          </div>
        )}
      </section>

      {/* Live Safety Awareness Banner */}
      <div
        className={`rounded-2xl border p-4 flex items-start gap-3 transition-colors ${
          liveProfilePreview.hasSafetyFlag
            ? "bg-amber-500/[0.08] border-amber-500/35"
            : "bg-[#10B981]/[0.06] border-[#10B981]/30"
        }`}
      >
        {liveProfilePreview.hasSafetyFlag ? (
          <ShieldAlert className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
        ) : (
          <ShieldCheck className="w-5 h-5 text-[#34D399] shrink-0 mt-0.5" />
        )}
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-[#F4F4F5]">
            {liveProfilePreview.hasSafetyFlag
              ? t.safetyEnabled
              : t.safetyClear}
          </p>
          <p className="text-xs text-[#A1A1AA] mt-0.5 leading-relaxed">
            {liveProfilePreview.hasSafetyFlag
              ? `${t.safetyPreviewPrefix} "${liveSafetyNote}"`
              : t.safetyClearDesc}
          </p>
        </div>
      </div>

      {/* Submit CTA */}
      <button
        type="submit"
        className="w-full h-14 rounded-2xl bg-[#10B981] hover:bg-[#34D399] text-[#09090B] font-bold text-base flex items-center justify-center gap-2 transition-all wind-glow cursor-pointer active:scale-[0.99]"
      >
        {mode === "initial" ? (
          <>
            {t.enterDashboardCta}
            <ArrowRight className="w-5 h-5 stroke-[2.5]" />
          </>
        ) : savedFeedback ? (
          <>
            <Check className="w-5 h-5 stroke-[2.5]" />
            {t.healthProfileSaved}
          </>
        ) : (
          <>
            <Check className="w-5 h-5 stroke-[2.5]" />
            {t.saveHealthProfile}
          </>
        )}
      </button>

      {mode === "edit" && onResetAll && (
        <div className="pt-2">
          <button
            type="button"
            onClick={onResetAll}
            className="w-full h-12 rounded-2xl bg-[#09090B] border border-[#27272A] hover:border-red-500/50 text-xs font-semibold text-[#A1A1AA] hover:text-red-400 transition-colors cursor-pointer"
          >
            {t.resetAllData}
          </button>
        </div>
      )}
    </form>
  );

  if (mode === "edit") {
    return (
      <div className="max-w-2xl mx-auto space-y-5">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.16em] text-[#10B981]">
            {t.healthEditEyebrow}
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight text-[#F4F4F5] mt-1">
            {t.healthEyebrow}
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-1">{t.healthEditSubtitle}</p>
        </div>
        {formBody}
      </div>
    );
  }

  // Initial Entry Layer 1 Shell
  return (
    <div className="min-h-screen bg-[#09090B] text-[#F4F4F5] relative overflow-hidden">
      {/* Ambient Wind Green Glow */}
      <div
        className="pointer-events-none fixed inset-x-0 -top-40 h-96 opacity-25 blur-3xl"
        style={{
          background:
            "radial-gradient(ellipse at center, #10B981 0%, transparent 70%)",
        }}
      />

      <div className="relative z-10 w-full max-w-lg mx-auto px-4 sm:px-5 pt-6 pb-12">
        {/* Top Bar */}
        <div className="flex items-center justify-between mb-6">
          <Logo />
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[#34D399] bg-[#10B981]/10 border border-[#10B981]/25 px-3 py-1.5 rounded-full">
              <Wind className="w-3.5 h-3.5" />
              {t.quickCheckBadge}
            </span>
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

        {/* Intro */}
        <div className="mb-6">
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-[#10B981] mb-1.5">
            {t.healthEyebrow}
          </p>
          <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#F4F4F5]">
            {t.healthInitialTitle}
          </h1>
          <p className="text-sm text-[#A1A1AA] mt-2 leading-relaxed">
            {t.healthInitialSubtitle}
          </p>
        </div>

        {formBody}
      </div>

      <SettingsModal
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}
