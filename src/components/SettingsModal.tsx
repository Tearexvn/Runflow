"use client";

import React from "react";
import { Check, Globe, X } from "lucide-react";
import { useLanguage } from "@/lib/LanguageContext";
import { Language } from "@/lib/translations";

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

const LANGUAGE_OPTIONS: Array<{
  code: Language;
  label: string;
  nativeHint: string;
}> = [
  { code: "vi", label: "Tiếng Việt", nativeHint: "Mặc định · Thuật ngữ chạy chuẩn" },
  { code: "en", label: "English", nativeHint: "Full English interface" },
];

export function SettingsModal({ isOpen, onClose }: SettingsModalProps) {
  const { language, setLanguage, t } = useLanguage();

  if (!isOpen) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/75 backdrop-blur-sm p-0 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={t.settingsTitle}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="w-full max-w-md bg-[#121215] border-t sm:border border-[#27272A] rounded-t-3xl sm:rounded-3xl p-5 sm:p-6 shadow-2xl">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 mb-5">
          <h2 className="text-xl font-extrabold tracking-tight text-[#F4F4F5]">
            {t.settingsTitle}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label={t.close}
            className="p-2 rounded-xl bg-[#09090B] border border-[#27272A] text-[#A1A1AA] hover:text-[#F4F4F5] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modular Settings Sections (Language Only for Current Scope) */}
        <div className="space-y-4">
          <section className="rounded-2xl bg-[#09090B] border border-[#27272A] p-4">
            <div className="flex items-center gap-2 mb-1">
              <Globe className="w-4 h-4 text-[#10B981]" />
              <h3 className="text-sm font-bold text-[#F4F4F5]">
                {t.settingsLanguageSection}
              </h3>
            </div>
            <p className="text-xs text-[#A1A1AA] mb-3.5">
              {t.settingsLanguageDesc}
            </p>

            <div className="grid grid-cols-2 gap-2.5">
              {LANGUAGE_OPTIONS.map((opt) => {
                const active = language === opt.code;
                return (
                  <button
                    key={opt.code}
                    type="button"
                    onClick={() => setLanguage(opt.code)}
                    aria-pressed={active}
                    className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer active:scale-[0.98] ${
                      active
                        ? "bg-[#10B981]/15 border-[#10B981] wind-glow-subtle"
                        : "bg-[#121215] border-[#27272A] hover:border-[#3F3F46]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className={`text-sm font-bold ${
                          active ? "text-[#34D399]" : "text-[#F4F4F5]"
                        }`}
                      >
                        {opt.label}
                      </span>
                      <span
                        className={`w-5 h-5 rounded-full flex items-center justify-center border ${
                          active
                            ? "bg-[#10B981] border-[#10B981] text-[#09090B]"
                            : "border-[#3F3F46]"
                        }`}
                      >
                        {active && <Check className="w-3 h-3 stroke-[3]" />}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#A1A1AA] mt-1 leading-snug">
                      {opt.nativeHint}
                    </p>
                  </button>
                );
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
