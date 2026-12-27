"use client";

import React from "react";
import { useLanguage } from "@/lib/LanguageContext";

interface LogoProps {
  compact?: boolean;
}

export function Logo({ compact = false }: LogoProps) {
  const { t } = useLanguage();

  return (
    <div className="flex items-center gap-2.5 select-none">
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-[#121215] border border-[#27272A] wind-glow-subtle overflow-hidden">
        <svg
          width="22"
          height="22"
          viewBox="0 0 24 24"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          aria-hidden="true"
        >
          <path
            d="M3 8.5C6.5 8.5 8.5 5 12.5 5C15.5 5 17.5 6.8 20.5 6.8"
            stroke="#34D399"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M2 13.5C6 13.5 9 10.5 13.5 10.5C17 10.5 19 12 22 12"
            stroke="#10B981"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M5 18.5C8.5 18.5 10.5 16 14.5 16C17 16 18.5 17 20.5 17"
            stroke="#10B981"
            strokeOpacity="0.55"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      </div>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-lg font-bold tracking-tight text-[#F4F4F5]">
            Run<span className="text-[#10B981]">Flow</span>
          </span>
          <span className="text-[11px] font-medium text-[#A1A1AA] tracking-wide mt-0.5">
            {t.tagline}
          </span>
        </div>
      )}
    </div>
  );
}
