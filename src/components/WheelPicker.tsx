"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Minus, Plus } from "lucide-react";

interface WheelPickerProps {
  label: string;
  unit: string;
  min: number;
  max: number;
  value: number;
  onChange: (value: number) => void;
  compact?: boolean;
  padZero?: boolean;
}

const DEFAULT_ITEM_HEIGHT = 44;
const COMPACT_ITEM_HEIGHT = 36;
const VISIBLE_ITEMS = 5;
const COMPACT_VISIBLE_ITEMS = 3;
const WHEEL_THROTTLE_MS = 60;
const SCROLL_SETTLE_MS = 100;

export function WheelPicker({
  label,
  unit,
  min,
  max,
  value,
  onChange,
  compact = false,
  padZero = false,
}: WheelPickerProps) {
  const itemHeight = compact ? COMPACT_ITEM_HEIGHT : DEFAULT_ITEM_HEIGHT;
  const visibleItems = compact ? COMPACT_VISIBLE_ITEMS : VISIBLE_ITEMS;
  const spacerHeight = ((visibleItems - 1) / 2) * itemHeight;
  const formatVal = (n: number) =>
    padZero ? String(n).padStart(2, "0") : String(n);
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const frameRef = useRef<HTMLDivElement | null>(null);

  // Refs to prevent feedback loops & stale closures
  const hasMountedRef = useRef(false);
  const latestValueRef = useRef(value);
  const onChangeRef = useRef(onChange);
  const programmaticScrollUntilRef = useRef(0);
  const lastWheelTimeRef = useRef(0);
  const settleTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Mouse drag state
  const [isDragging, setIsDragging] = useState(false);
  const isDraggingRef = useRef(false);
  const dragStartYRef = useRef(0);
  const dragStartScrollTopRef = useRef(0);
  const didDragRef = useRef(false);

  latestValueRef.current = value;
  onChangeRef.current = onChange;

  const values = useMemo(() => {
    const arr: number[] = [];
    for (let v = min; v <= max; v++) arr.push(v);
    return arr;
  }, [min, max]);

  const clampValue = useCallback(
    (v: number) => Math.max(min, Math.min(max, v)),
    [min, max]
  );

  // Programmatically scroll to a specific value (used ONLY by click, wheel, keys, +/- buttons, drag end)
  const commitAndScrollTo = useCallback(
    (targetVal: number, behavior: ScrollBehavior = "smooth") => {
      const clamped = clampValue(targetVal);
      if (settleTimerRef.current) {
        clearTimeout(settleTimerRef.current);
        settleTimerRef.current = null;
      }

      if (clamped !== latestValueRef.current) {
        latestValueRef.current = clamped;
        onChangeRef.current(clamped);
      }

      const el = scrollRef.current;
      if (el) {
        const targetTop = (clamped - min) * itemHeight;
        programmaticScrollUntilRef.current =
          Date.now() + (behavior === "smooth" ? 360 : 80);
        el.scrollTo({ top: targetTop, behavior });
      }
    },
    [clampValue, itemHeight, min]
  );

  // Sync scrollTop ONLY ONCE on initial mount (never on subsequent value updates)
  useEffect(() => {
    if (hasMountedRef.current) return;
    hasMountedRef.current = true;
    const el = scrollRef.current;
    if (el) {
      const clamped = clampValue(value);
      programmaticScrollUntilRef.current = Date.now() + 80;
      el.scrollTop = (clamped - min) * itemHeight;
    }
  }, [clampValue, itemHeight, min, value]);

  // Cleanup timers on unmount
  useEffect(() => {
    return () => {
      if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    };
  }, []);

  // Non-passive desktop mouse wheel handler: clean +/- 1 step per tick with ~60ms throttle
  useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;

    const handleWheel = (e: WheelEvent) => {
      e.preventDefault();
      if (Math.abs(e.deltaY) < 1) return;

      const now = Date.now();
      if (now - lastWheelTimeRef.current < WHEEL_THROTTLE_MS) return;
      lastWheelTimeRef.current = now;

      const direction = e.deltaY > 0 ? 1 : -1;
      const nextVal = clampValue(latestValueRef.current + direction);
      commitAndScrollTo(nextVal, "smooth");
    };

    frame.addEventListener("wheel", handleWheel, { passive: false });
    return () => {
      frame.removeEventListener("wheel", handleWheel);
    };
  }, [clampValue, commitAndScrollTo]);

  // Mouse drag handlers for smooth desktop vertical dragging
  useEffect(() => {
    if (!isDragging) return;

    const handleMouseMove = (e: MouseEvent) => {
      const el = scrollRef.current;
      if (!el || !isDraggingRef.current) return;
      const deltaY = e.clientY - dragStartYRef.current;
      if (Math.abs(deltaY) > 4) {
        didDragRef.current = true;
      }
      el.scrollTop = dragStartScrollTopRef.current - deltaY;
    };

    const handleMouseUp = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      setIsDragging(false);

      const el = scrollRef.current;
      if (el) {
        const snappedIndex = Math.round(el.scrollTop / itemHeight);
        const nextVal = clampValue(min + snappedIndex);
        commitAndScrollTo(nextVal, "smooth");
      }

      // Reset didDrag flag after click event queue clears
      setTimeout(() => {
        didDragRef.current = false;
      }, 0);
    };

    window.addEventListener("mousemove", handleMouseMove);
    window.addEventListener("mouseup", handleMouseUp);
    return () => {
      window.removeEventListener("mousemove", handleMouseMove);
      window.removeEventListener("mouseup", handleMouseUp);
    };
  }, [isDragging, clampValue, commitAndScrollTo, itemHeight, min]);

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    if (e.button !== 0) return;
    const el = scrollRef.current;
    if (!el) return;
    isDraggingRef.current = true;
    didDragRef.current = false;
    dragStartYRef.current = e.clientY;
    dragStartScrollTopRef.current = el.scrollTop;
    setIsDragging(true);
  };

  // Mobile native touch scroll handler: debounced ~100ms, never mutates scrollTop
  const handleNativeScroll = () => {
    if (isDraggingRef.current) return;
    if (Date.now() < programmaticScrollUntilRef.current) return;

    if (settleTimerRef.current) clearTimeout(settleTimerRef.current);
    settleTimerRef.current = setTimeout(() => {
      const el = scrollRef.current;
      if (!el || isDraggingRef.current) return;
      const index = Math.round(el.scrollTop / itemHeight);
      const nextVal = clampValue(min + index);
      if (nextVal !== latestValueRef.current) {
        latestValueRef.current = nextVal;
        onChangeRef.current(nextVal);
      }
    }, SCROLL_SETTLE_MS);
  };

  const handleItemClick = (item: number) => {
    if (didDragRef.current) return;
    commitAndScrollTo(item, "smooth");
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      commitAndScrollTo(latestValueRef.current + 1, "smooth");
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      commitAndScrollTo(latestValueRef.current - 1, "smooth");
    }
  };

  return (
    <div
      className={`rounded-2xl bg-[#09090B] border border-[#27272A] flex flex-col ${
        compact ? "p-2.5" : "p-3.5"
      }`}
    >
      {/* Header with Label, Active Value & Subtle Desktop -/+ Steppers */}
      <div
        className={`flex items-center justify-between gap-1 px-0.5 ${
          compact ? "mb-1.5" : "mb-2.5"
        }`}
      >
        <div className="min-w-0">
          <span className="block text-[10px] sm:text-[11px] font-semibold uppercase tracking-[0.12em] text-[#A1A1AA]">
            {label}
          </span>
          {!compact && (
            <span className="text-sm font-extrabold text-[#34D399] tabular-nums">
              {formatVal(value)}{" "}
              <span className="text-xs font-medium text-[#A1A1AA]">{unit}</span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => commitAndScrollTo(latestValueRef.current - 1, "smooth")}
            disabled={value <= min}
            aria-label={`Decrease ${label}`}
            className={`${
              compact ? "h-6 w-6" : "h-7 w-7"
            } rounded-lg bg-[#121215] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] hover:text-[#34D399] hover:border-[#10B981]/60 disabled:opacity-35 transition-colors cursor-pointer`}
          >
            <Minus className="w-3 h-3" />
          </button>
          <button
            type="button"
            onClick={() => commitAndScrollTo(latestValueRef.current + 1, "smooth")}
            disabled={value >= max}
            aria-label={`Increase ${label}`}
            className={`${
              compact ? "h-6 w-6" : "h-7 w-7"
            } rounded-lg bg-[#121215] border border-[#27272A] flex items-center justify-center text-[#A1A1AA] hover:text-[#34D399] hover:border-[#10B981]/60 disabled:opacity-35 transition-colors cursor-pointer`}
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      </div>

      {/* Wheel Frame */}
      <div
        ref={frameRef}
        className={`relative overflow-hidden rounded-xl bg-[#121215] border border-[#27272A]/80 select-none focus:outline-none focus:ring-2 focus:ring-[#10B981]/60 ${
          isDragging ? "cursor-grabbing" : "cursor-grab"
        }`}
        style={{ height: `${itemHeight * visibleItems}px` }}
        tabIndex={0}
        role="listbox"
        aria-label={`${label} in ${unit}`}
        onKeyDown={handleKeyDown}
        onMouseDown={handleMouseDown}
      >
        {/* Center Active Wind Green Highlight Band */}
        <div
          className="pointer-events-none absolute inset-x-1.5 z-10 rounded-lg border border-[#10B981]/55 bg-[#10B981]/12 shadow-[0_0_20px_-6px_rgba(16,185,129,0.5)]"
          style={{
            top: `${spacerHeight}px`,
            height: `${itemHeight}px`,
          }}
        />

        {/* Top & Bottom Fade Masks */}
        <div
          className="pointer-events-none absolute inset-x-0 top-0 z-20"
          style={{
            height: `${spacerHeight}px`,
            background:
              "linear-gradient(to bottom, #121215 10%, rgba(18,18,21,0.75) 55%, rgba(18,18,21,0) 100%)",
          }}
        />
        <div
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20"
          style={{
            height: `${spacerHeight}px`,
            background:
              "linear-gradient(to top, #121215 10%, rgba(18,18,21,0.75) 55%, rgba(18,18,21,0) 100%)",
          }}
        />

        {/* Scroll-Snap Drum */}
        <div
          ref={scrollRef}
          onScroll={handleNativeScroll}
          className={`h-full overflow-y-scroll no-scrollbar overscroll-contain relative z-10 ${
            isDragging ? "" : "snap-y snap-mandatory"
          }`}
          style={{
            paddingTop: `${spacerHeight}px`,
            paddingBottom: `${spacerHeight}px`,
          }}
        >
          {values.map((item) => {
            const distance = Math.abs(item - value);
            const isActive = distance === 0;
            const isNear = distance === 1;

            return (
              <button
                key={item}
                type="button"
                role="option"
                aria-selected={isActive}
                onClick={() => handleItemClick(item)}
                className={`w-full flex items-center justify-center gap-1 transition-all duration-150 ${
                  isDragging ? "cursor-grabbing" : "snap-center cursor-pointer"
                }`}
                style={{ height: `${itemHeight}px` }}
              >
                <span
                  className={`tabular-nums transition-all duration-150 ${
                    isActive
                      ? compact
                        ? "text-lg font-extrabold text-[#34D399]"
                        : "text-2xl font-extrabold text-[#34D399] scale-105"
                      : isNear
                      ? compact
                        ? "text-xs font-semibold text-[#A1A1AA]"
                        : "text-base font-semibold text-[#A1A1AA]"
                      : "text-sm font-medium text-[#52525B]"
                  }`}
                >
                  {formatVal(item)}
                </span>
                {isActive && !compact && unit && (
                  <span className="text-xs font-semibold text-[#10B981] mt-1">
                    {unit}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}
