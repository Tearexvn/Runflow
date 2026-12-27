import {
  LocalizedText,
  PlannedWorkout,
  RunnerTier,
  StructuredWorkoutBlocks,
  TargetDistance,
  WorkoutIntensity,
  WorkoutType,
} from "./types";

export interface StructuredWorkoutTemplate {
  type: WorkoutType;
  intensity: WorkoutIntensity;
  title: LocalizedText;
  summaryLine: LocalizedText;
  estimatedKm: number;
  durationMins: number;
  targetRpe: string;
  blocks: StructuredWorkoutBlocks;
}

export const ALL_LIBRARY_CATEGORIES: WorkoutType[] = [
  "Easy Run",
  "Recovery Run",
  "Run / Walk",
  "Fartlek",
  "Tempo",
  "Cruise Intervals",
  "Intervals",
  "Pyramid Intervals",
  "Hill Repeats",
  "Progression Run",
  "Long Run",
  "Fast-Finish Long Run",
  "Rest",
];

const TIER_INDEX: Record<RunnerTier, number> = {
  Beginner: 0,
  Recreational: 1,
  "Competitive Amateur": 2,
  "Sub-Elite": 3,
  Elite: 4,
};

const DISTANCE_LONG_BONUS: Record<TargetDistance, number> = {
  "5K": 0,
  "10K": 2,
  "21K": 5,
  "42K": 9,
};

function roundHalf(km: number): number {
  return Math.round(km * 2) / 2;
}

function estimateMins(km: number, tier: RunnerTier, fast = false): number {
  const baseMinPerKm = [7.2, 6.3, 5.5, 4.9, 4.4][TIER_INDEX[tier]];
  const pace = fast ? baseMinPerKm * 0.9 : baseMinPerKm;
  return Math.max(20, Math.round((km * pace) / 5) * 5);
}

/**
 * Generates a structured 3-block Garmin-style workout from the 13-category library,
 * scaled cleanly across all 5 runner tiers and target distances.
 */
export function buildStructuredWorkout(params: {
  type: WorkoutType;
  tier: RunnerTier;
  week?: number;
  targetDistance?: TargetDistance;
}): StructuredWorkoutTemplate {
  const { type, tier, week = 1, targetDistance = "10K" } = params;
  const ti = TIER_INDEX[tier];
  const isDeload = week === 4;
  const weekScale = week === 1 ? 1 : week === 2 ? 1.1 : week === 3 ? 1.2 : 0.85;

  switch (type) {
    /* 1. EASY RUN */
    case "Easy Run": {
      const baseKm = [3.5, 5, 7, 9, 11][ti];
      const km = roundHalf(Math.max(3, baseKm * weekScale));
      const addStrides = ti >= 2 && !isDeload;
      const stridesCount = ti >= 3 ? 4 : 3;
      return {
        type: "Easy Run",
        intensity: "easy",
        title: {
          vi: addStrides ? "Easy Run + Strides" : "Easy Run nền tảng",
          en: addStrides ? "Easy Run + Strides" : "Aerobic Easy Run",
        },
        summaryLine: {
          vi: addStrides
            ? `Easy Run — ${km} km + ${stridesCount} × 100m Strides`
            : `Easy Run — ${km} km`,
          en: addStrides
            ? `Easy Run — ${km} km + ${stridesCount} × 100m Strides`
            : `Easy Run — ${km} km`,
        },
        estimatedKm: addStrides ? roundHalf(km + 0.5) : km,
        durationMins: estimateMins(km, tier),
        targetRpe: "3–4",
        blocks: {
          warmup: {
            summary: {
              vi: "5 phút đi bộ nhanh và xoay khớp nhẹ",
              en: "5 min brisk walk and light joint mobility",
            },
            rpe: "2",
          },
          mainSet: {
            headline: {
              vi: addStrides
                ? `${km} km Easy Run + ${stridesCount} × 100m Strides cuối buổi`
                : `${km} km Easy Run đều nhịp`,
              en: addStrides
                ? `${km} km Easy Run + ${stridesCount} × 100m Strides to finish`
                : `${km} km steady Easy Run`,
            },
            rpe: "3–4",
            recovery: addStrides
              ? {
                  vi: "Đi bộ 60 giây giữa mỗi tổ Strides",
                  en: "60 sec walk between each Stride",
                }
              : undefined,
            feelCue: {
              vi: "Thoải mái, giữ nhịp thở êm và có thể nói trọn câu.",
              en: "Relaxed and conversational — able to speak in full sentences.",
            },
            paceZone: "easy",
          },
          cooldown: {
            summary: {
              vi: "5 phút đi bộ chậm và giãn cơ nhẹ",
              en: "5 min easy walk and light stretching",
            },
            rpe: "1–2",
          },
        },
      };
    }

    /* 2. RECOVERY RUN */
    case "Recovery Run": {
      const km = [2.5, 4, 5, 6, 7][ti];
      return {
        type: "Recovery Run",
        intensity: "easy",
        title: { vi: "Recovery Run thả lỏng", en: "Recovery Run Shakeout" },
        summaryLine: {
          vi: `Recovery Run — ${km} km`,
          en: `Recovery Run — ${km} km`,
        },
        estimatedKm: km,
        durationMins: estimateMins(km, tier),
        targetRpe: "2–3",
        blocks: {
          warmup: {
            summary: {
              vi: "5 phút đi bộ làm ấm khớp cổ chân và hông",
              en: "5 min easy walk to loosen ankles and hips",
            },
            rpe: "1–2",
          },
          mainSet: {
            headline: {
              vi: `${km} km chạy rất nhẹ thả lỏng cơ`,
              en: `${km} km very light shakeout jog`,
            },
            rpe: "2–3",
            feelCue: {
              vi: "Cực kỳ nhẹ nhàng, không ép Pace, kết thúc thấy chân đỡ mỏi hơn.",
              en: "Effortless shakeout — finish feeling fresher than you started.",
            },
            paceZone: "recovery",
          },
          cooldown: {
            summary: {
              vi: "5 phút đi bộ và giãn bắp chân, đùi sau",
              en: "5 min walk and calf/hamstring stretch",
            },
            rpe: "1–2",
          },
        },
      };
    }

    /* 3. RUN / WALK */
    case "Run / Walk": {
      const reps = isDeload ? 5 : Math.min(8, 5 + week);
      const km = roundHalf(reps * 0.45);
      return {
        type: "Run / Walk",
        intensity: "easy",
        title: { vi: "Run / Walk làm quen", en: "Run / Walk Foundation" },
        summaryLine: {
          vi: `Run / Walk — ${reps} × (2 phút chạy / 2 phút đi bộ)`,
          en: `Run / Walk — ${reps} × (2 min jog / 2 min walk)`,
        },
        estimatedKm: km,
        durationMins: 10 + reps * 4,
        targetRpe: "3–4",
        blocks: {
          warmup: {
            summary: {
              vi: "5 phút đi bộ nhanh làm ấm cơ thể",
              en: "5 min brisk walk to warm up",
            },
            rpe: "2",
          },
          mainSet: {
            headline: {
              vi: `${reps} × (2 phút chạy nhẹ / 2 phút đi bộ)`,
              en: `${reps} × (2 min easy jog / 2 min brisk walk)`,
            },
            rpe: "3–4",
            recovery: {
              vi: "2 phút đi bộ đều giữa mỗi tổ chạy",
              en: "2 min steady walk between each jog",
            },
            feelCue: {
              vi: "Giữ bước chạy nhẹ, không hụt hơi, tập trung vào nhịp thở đều.",
              en: "Light, unhurried jogs with steady breathing throughout.",
            },
            paceZone: "easy",
          },
          cooldown: {
            summary: {
              vi: "5 phút đi bộ chậm và giãn cơ chân",
              en: "5 min easy walk and leg stretches",
            },
            rpe: "1–2",
          },
        },
      };
    }

    /* 4. FARTLEK */
    case "Fartlek": {
      const reps = [4, 6, 8, 9, 10][ti] - (isDeload ? 2 : 0);
      const warmupKm = ti >= 2 ? 1.5 : 1;
      const cooldownKm = ti >= 2 ? 1.5 : 1;
      const totalKm = roundHalf(warmupKm + cooldownKm + reps * 0.8);
      return {
        type: "Fartlek",
        intensity: "hard",
        title: { vi: "Fartlek biến tốc 400m", en: "Structured 400m Fartlek" },
        summaryLine: {
          vi: `Fartlek — ${reps} × (400m nhanh / 400m chậm)`,
          en: `Fartlek — ${reps} × (400m fast / 400m easy)`,
        },
        estimatedKm: totalKm,
        durationMins: estimateMins(totalKm, tier, true),
        targetRpe: "7–8",
        blocks: {
          warmup: {
            summary: {
              vi: `${warmupKm} km Easy Run (RPE 3–4)`,
              en: `${warmupKm} km Easy Run (RPE 3–4)`,
            },
            rpe: "3–4",
            strides: {
              vi: "2 × 100m Strides mở nhịp chân",
              en: "2 × 100m Strides to open up",
            },
          },
          mainSet: {
            headline: {
              vi: `${reps} × (400m nhanh / 400m chạy chậm)`,
              en: `${reps} × (400m fast / 400m easy jog)`,
            },
            rpe: "7–8",
            recovery: {
              vi: "400m chạy thật chậm liên tục giữa các đoạn nhanh",
              en: "400m continuous easy jog between surges",
            },
            feelCue: {
              vi: "Đoạn nhanh dứt khoát và kiểm soát, đoạn chậm thả lỏng hoàn toàn.",
              en: "Crisp, athletic surges paired with genuinely relaxed floats.",
            },
            paceZone: "interval",
          },
          cooldown: {
            summary: {
              vi: `${cooldownKm} km chạy chậm và giãn cơ`,
              en: `${cooldownKm} km easy jog and stretching`,
            },
            rpe: "2–3",
          },
        },
      };
    }

    /* 5. TEMPO / THRESHOLD */
    case "Tempo": {
      const tempoKm = [2.5, 4, 5, 6, 8][ti] - (isDeload ? 1 : 0);
      const warmupKm = ti >= 2 ? 2 : 1.5;
      const cooldownKm = ti >= 2 ? 1.5 : 1;
      const totalKm = roundHalf(warmupKm + tempoKm + cooldownKm);
      return {
        type: "Tempo",
        intensity: "hard",
        title: {
          vi: isDeload ? "Tempo duy trì ngưỡng" : "Tempo ngưỡng liên tục",
          en: isDeload ? "Maintenance Tempo Run" : "Continuous Threshold Tempo",
        },
        summaryLine: {
          vi: `Tempo — ${tempoKm} km liên tục`,
          en: `Tempo — ${tempoKm} km continuous`,
        },
        estimatedKm: totalKm,
        durationMins: estimateMins(totalKm, tier, true),
        targetRpe: "7",
        blocks: {
          warmup: {
            summary: {
              vi: `${warmupKm} km Easy Run (RPE 3–4)`,
              en: `${warmupKm} km Easy Run (RPE 3–4)`,
            },
            rpe: "3–4",
            strides:
              ti >= 1
                ? {
                    vi: "2 × 100m Strides làm nóng nhịp",
                    en: "2 × 100m Strides to prime rhythm",
                  }
                : undefined,
          },
          mainSet: {
            headline: {
              vi: `${tempoKm} km Tempo đều tốc độ`,
              en: `${tempoKm} km steady Threshold Tempo`,
            },
            rpe: "7",
            feelCue: {
              vi: "Căng nhưng kiểm soát được — thở có nhịp, chỉ nói được vài từ ngắn.",
              en: "Comfortably hard — rhythmic breathing, short phrases only.",
            },
            paceZone: "tempo",
          },
          cooldown: {
            summary: {
              vi: `${cooldownKm} km chạy chậm / đi bộ thả lỏng`,
              en: `${cooldownKm} km easy jog / walk cool-down`,
            },
            rpe: "2–3",
          },
        },
      };
    }

    /* 6. CRUISE INTERVALS */
    case "Cruise Intervals": {
      const specs = [
        { reps: 3, dist: "1 km", kmPerRep: 1, rec: "90 giây đi bộ / chạy chậm", recEn: "90 sec walk / easy jog" },
        { reps: 4, dist: "1 km", kmPerRep: 1, rec: "200m chạy chậm", recEn: "200m easy jog" },
        { reps: 3, dist: "2 km", kmPerRep: 2, rec: "400m chạy chậm", recEn: "400m easy jog" },
        { reps: 4, dist: "2 km", kmPerRep: 2, rec: "400m chạy chậm", recEn: "400m easy jog" },
        { reps: 5, dist: "2 km", kmPerRep: 2, rec: "400m chạy chậm", recEn: "400m easy jog" },
      ][ti];
      const reps = Math.max(2, specs.reps - (isDeload ? 1 : 0));
      const warmupKm = ti >= 2 ? 2 : 1.5;
      const cooldownKm = 1.5;
      const totalKm = roundHalf(
        warmupKm + cooldownKm + reps * specs.kmPerRep + (reps - 1) * 0.35
      );
      return {
        type: "Cruise Intervals",
        intensity: "hard",
        title: { vi: "Cruise Intervals ngưỡng", en: "Threshold Cruise Intervals" },
        summaryLine: {
          vi: `Cruise Intervals — ${reps} × ${specs.dist}`,
          en: `Cruise Intervals — ${reps} × ${specs.dist}`,
        },
        estimatedKm: totalKm,
        durationMins: estimateMins(totalKm, tier, true),
        targetRpe: "7",
        blocks: {
          warmup: {
            summary: {
              vi: `${warmupKm} km Easy Run (RPE 3–4)`,
              en: `${warmupKm} km Easy Run (RPE 3–4)`,
            },
            rpe: "3–4",
            strides: {
              vi: "3 × 100m Strides",
              en: "3 × 100m Strides",
            },
          },
          mainSet: {
            headline: {
              vi: `${reps} × ${specs.dist} ở ngưỡng Tempo`,
              en: `${reps} × ${specs.dist} at Threshold effort`,
            },
            rpe: "7",
            recovery: {
              vi: specs.rec,
              en: specs.recEn,
            },
            feelCue: {
              vi: "Duy trì nhịp đều giữa các tổ, không bứt tốc quá sớm ở tổ đầu.",
              en: "Even, controlled threshold effort — never race the first rep.",
            },
            paceZone: "tempo",
          },
          cooldown: {
            summary: {
              vi: `${cooldownKm} km chạy chậm thả lỏng`,
              en: `${cooldownKm} km easy cool-down jog`,
            },
            rpe: "2–3",
          },
        },
      };
    }

    /* 7. INTERVALS (VO2max) */
    case "Intervals": {
      const specs = [
        { reps: 5, dist: "400m", repKm: 0.4, recKm: 0.2, recVi: "200m chạy cực chậm hoặc đi bộ", recEn: "200m very easy jog or walk" },
        { reps: 6, dist: "400m", repKm: 0.4, recKm: 0.2, recVi: "200m chạy cực chậm hoặc đi bộ", recEn: "200m very easy jog or walk" },
        { reps: 5, dist: "800m", repKm: 0.8, recKm: 0.4, recVi: "400m chạy chậm / đi bộ", recEn: "400m easy jog / walk" },
        { reps: 5, dist: "1 km", repKm: 1.0, recKm: 0.4, recVi: "400m chạy chậm phục hồi", recEn: "400m easy recovery jog" },
        { reps: 5, dist: "1.2 km", repKm: 1.2, recKm: 0.4, recVi: "400m chạy chậm phục hồi", recEn: "400m easy recovery jog" },
      ][ti];
      const reps = Math.max(4, specs.reps - (isDeload ? 1 : 0));
      const warmupKm = ti >= 2 ? 2 : 1.5;
      const cooldownKm = 1.5;
      const totalKm = roundHalf(
        warmupKm + cooldownKm + reps * specs.repKm + (reps - 1) * specs.recKm + 0.3
      );
      return {
        type: "Intervals",
        intensity: "hard",
        title: { vi: `Intervals ${specs.dist}`, en: `${specs.dist} VO2max Intervals` },
        summaryLine: {
          vi: `Intervals — ${reps} × ${specs.dist}`,
          en: `Intervals — ${reps} × ${specs.dist}`,
        },
        estimatedKm: totalKm,
        durationMins: estimateMins(totalKm, tier, true),
        targetRpe: "8–9",
        blocks: {
          warmup: {
            summary: {
              vi: `${warmupKm} km Easy Run (RPE 3–4)`,
              en: `${warmupKm} km Easy Run (RPE 3–4)`,
            },
            rpe: "3–4",
            strides: {
              vi: "3 × 100m Strides mở guồng chân",
              en: "3 × 100m Strides to prime turnover",
            },
          },
          mainSet: {
            headline: {
              vi: `${reps} × ${specs.dist}`,
              en: `${reps} × ${specs.dist}`,
            },
            rpe: "8–9",
            recovery: {
              vi: specs.recVi,
              en: specs.recEn,
            },
            feelCue: {
              vi: "Nhanh và mạnh, thở gấp, chỉ nói được 1–2 từ ở cuối mỗi tổ.",
              en: "Fast and strong — gasping, only 1–2 words by the end of each rep.",
            },
            paceZone: "interval",
          },
          cooldown: {
            summary: {
              vi: `${cooldownKm} km chạy chậm / đi bộ (RPE 2–3)`,
              en: `${cooldownKm} km easy jog / walk (RPE 2–3)`,
            },
            rpe: "2–3",
          },
        },
      };
    }

    /* 8. PYRAMID INTERVALS */
    case "Pyramid Intervals": {
      const sequence =
        ti >= 3
          ? "400m – 800m – 1.2km – 800m – 400m"
          : "400m – 800m – 1km – 800m – 400m";
      const mainKm = ti >= 3 ? 3.6 : 3.4;
      const warmupKm = 2;
      const cooldownKm = 1.5;
      const totalKm = roundHalf(warmupKm + cooldownKm + mainKm + 1.4);
      return {
        type: "Pyramid Intervals",
        intensity: "hard",
        title: { vi: "Pyramid Intervals", en: "Pyramid Intervals" },
        summaryLine: {
          vi: `Pyramid Intervals — ${sequence}`,
          en: `Pyramid Intervals — ${sequence}`,
        },
        estimatedKm: totalKm,
        durationMins: estimateMins(totalKm, tier, true),
        targetRpe: "8",
        blocks: {
          warmup: {
            summary: {
              vi: `${warmupKm} km Easy Run (RPE 3–4)`,
              en: `${warmupKm} km Easy Run (RPE 3–4)`,
            },
            rpe: "3–4",
            strides: {
              vi: "3 × 100m Strides",
              en: "3 × 100m Strides",
            },
          },
          mainSet: {
            headline: {
              vi: sequence,
              en: sequence,
            },
            rpe: "8",
            recovery: {
              vi: "Chạy chậm 200m sau 400m; chạy chậm 400m sau 800m–1.2km",
              en: "200m easy jog after 400m; 400m easy jog after 800m–1.2km",
            },
            feelCue: {
              vi: "Giữ form chạy gọn ở đỉnh kim tự tháp và tăng guồng ở 2 tổ cuối.",
              en: "Stay smooth at the apex and sharpen cadence on the way down.",
            },
            paceZone: "interval",
          },
          cooldown: {
            summary: {
              vi: `${cooldownKm} km chạy chậm thả lỏng`,
              en: `${cooldownKm} km easy cool-down jog`,
            },
            rpe: "2–3",
          },
        },
      };
    }

    /* 9. HILL REPEATS */
    case "Hill Repeats": {
      const reps = [4, 6, 8, 9, 10][ti] - (isDeload ? 2 : 0);
      const warmupKm = ti >= 2 ? 2 : 1.5;
      const cooldownKm = 1.5;
      const totalKm = roundHalf(warmupKm + cooldownKm + reps * 0.4);
      return {
        type: "Hill Repeats",
        intensity: "hard",
        title: { vi: "Hill Repeats 200m", en: "200m Hill Repeats" },
        summaryLine: {
          vi: `Hill Repeats — ${reps} × 200m lên dốc`,
          en: `Hill Repeats — ${reps} × 200m uphill`,
        },
        estimatedKm: totalKm,
        durationMins: estimateMins(totalKm, tier, true),
        targetRpe: "8–9",
        blocks: {
          warmup: {
            summary: {
              vi: `${warmupKm} km Easy Run trên đường bằng (RPE 3–4)`,
              en: `${warmupKm} km Easy Run on flat ground (RPE 3–4)`,
            },
            rpe: "3–4",
          },
          mainSet: {
            headline: {
              vi: `${reps} × 200m chạy lên dốc (độ dốc vừa 4–6%)`,
              en: `${reps} × 200m uphill surges (4–6% grade)`,
            },
            rpe: "8–9",
            recovery: {
              vi: "Chạy rất chậm hoặc đi bộ xuống chân dốc để hồi phục",
              en: "Slow jog or walk all the way back down",
            },
            feelCue: {
              vi: "Nâng gối gọn, đánh tay mạnh, giữ lưng thẳng khi leo dốc.",
              en: "Tall posture, strong arm drive, quick turnover up the hill.",
            },
            paceZone: "repetition",
          },
          cooldown: {
            summary: {
              vi: `${cooldownKm} km chạy chậm trên đường bằng`,
              en: `${cooldownKm} km easy flat cool-down jog`,
            },
            rpe: "2–3",
          },
        },
      };
    }

    /* 10. PROGRESSION RUN */
    case "Progression Run": {
      const easyKm = [3, 4, 5, 7, 9][ti];
      const tempoKm = [1.5, 2, 3, 3, 4][ti];
      const totalKm = roundHalf(easyKm + tempoKm + 1);
      return {
        type: "Progression Run",
        intensity: "hard",
        title: { vi: "Progression Run tăng tốc cuối", en: "Progression Run" },
        summaryLine: {
          vi: `Progression Run — ${easyKm} km nhẹ + ${tempoKm} km Tempo`,
          en: `Progression Run — ${easyKm} km easy + ${tempoKm} km Tempo`,
        },
        estimatedKm: totalKm,
        durationMins: estimateMins(totalKm, tier),
        targetRpe: "4 → 7",
        blocks: {
          warmup: {
            summary: {
              vi: "5 phút đi bộ nhanh và xoay khớp nhẹ",
              en: "5 min brisk walk and light mobility",
            },
            rpe: "2",
          },
          mainSet: {
            headline: {
              vi: `${easyKm} km Easy Run (RPE 3–4), chuyển sang ${tempoKm} km cuối ở mức Tempo (RPE 7)`,
              en: `${easyKm} km Easy Run (RPE 3–4), closing with ${tempoKm} km at Tempo (RPE 7)`,
            },
            rpe: "4 → 7",
            feelCue: {
              vi: "Kiên nhẫn ở nửa đầu và tăng dần Pace mượt mà ở đoạn cuối.",
              en: "Patience early, then smoothly dial up the effort over the final kilometers.",
            },
            paceZone: "tempo",
          },
          cooldown: {
            summary: {
              vi: "1 km chạy cực chậm / đi bộ thả lỏng",
              en: "1 km very easy jog / walk cool-down",
            },
            rpe: "2",
          },
        },
      };
    }

    /* 11. LONG RUN */
    case "Long Run": {
      const baseKm = [5, 8, 11, 14, 17][ti] + DISTANCE_LONG_BONUS[targetDistance];
      const km = roundHalf(Math.max(5, baseKm * weekScale));
      return {
        type: "Long Run",
        intensity: "easy",
        title: {
          vi: isDeload ? "Long Run giảm tải" : "Long Run sức bền",
          en: isDeload ? "Cutback Long Run" : "Endurance Long Run",
        },
        summaryLine: {
          vi: `Long Run — ${km} km`,
          en: `Long Run — ${km} km`,
        },
        estimatedKm: km,
        durationMins: estimateMins(km, tier),
        targetRpe: "3–5",
        blocks: {
          warmup: {
            summary: {
              vi: "1 km đầu chạy thật chậm để làm ấm gân cơ (RPE 2–3)",
              en: "First 1 km extra easy to warm tendons and legs (RPE 2–3)",
            },
            rpe: "2–3",
          },
          mainSet: {
            headline: {
              vi: `${roundHalf(Math.max(3, km - 1.5))} km chạy đường dài đều nhịp`,
              en: `${roundHalf(Math.max(3, km - 1.5))} km steady aerobic endurance`,
            },
            rpe: "3–5",
            feelCue: {
              vi: "Giữ nhịp bền bỉ, kết thúc buổi chạy vẫn còn dư sức chạy thêm 10 phút.",
              en: "Patient rhythm — finish feeling like you could run 10 more minutes.",
            },
            paceZone: "long",
          },
          cooldown: {
            summary: {
              vi: "500m đi bộ thả lỏng, bù nước và giãn cơ kỹ",
              en: "500m easy walk, hydrate, and stretch thoroughly",
            },
            rpe: "1–2",
          },
        },
      };
    }

    /* 12. FAST-FINISH LONG RUN */
    case "Fast-Finish Long Run": {
      const totalBase =
        [8, 10, 13, 16, 20][ti] + DISTANCE_LONG_BONUS[targetDistance];
      const km = roundHalf(totalBase * weekScale);
      const finishKm = ti >= 3 ? 4 : 3;
      const steadyKm = roundHalf(Math.max(4, km - finishKm - 1));
      return {
        type: "Fast-Finish Long Run",
        intensity: "hard",
        title: { vi: "Fast-Finish Long Run", en: "Fast-Finish Long Run" },
        summaryLine: {
          vi: `Fast-Finish Long Run — ${km} km (${finishKm} km cuối Tempo)`,
          en: `Fast-Finish Long Run — ${km} km (final ${finishKm} km Tempo)`,
        },
        estimatedKm: km,
        durationMins: estimateMins(km, tier),
        targetRpe: "4 → 7",
        blocks: {
          warmup: {
            summary: {
              vi: "1 km đầu chạy cực nhẹ (RPE 2–3)",
              en: "First 1 km very easy warm-up (RPE 2–3)",
            },
            rpe: "2–3",
          },
          mainSet: {
            headline: {
              vi: `${steadyKm} km Long Run đều nhịp + ${finishKm} km cuối ở mức Tempo (RPE 7)`,
              en: `${steadyKm} km steady Long Run + final ${finishKm} km at Tempo (RPE 7)`,
            },
            rpe: "4 → 7",
            feelCue: {
              vi: "Tiết kiệm sức ở phần đầu để giữ Pace chắc và mạnh trong những km cuối.",
              en: "Conserve early so you finish strong on tired legs.",
            },
            paceZone: "tempo",
          },
          cooldown: {
            summary: {
              vi: "5–10 phút đi bộ thả lỏng và giãn cơ sâu",
              en: "5–10 min walk cool-down and deep stretching",
            },
            rpe: "1–2",
          },
        },
      };
    }

    /* LIGHT WALK (Readiness Red Override) */
    case "Light Walk":
      return {
        type: "Light Walk",
        intensity: "rest",
        title: {
          vi: "Ngày nghỉ hoặc Đi bộ hồi phục 20 phút",
          en: "Rest Day or 20-Min Recovery Walk",
        },
        summaryLine: {
          vi: "Ngày nghỉ / Đi bộ hồi phục 20 phút",
          en: "Rest Day / 20-min light walk",
        },
        estimatedKm: 1.5,
        durationMins: 20,
        targetRpe: "1–2",
        blocks: {
          warmup: {
            summary: {
              vi: "Xoay khớp nhẹ nhàng 3 phút",
              en: "3 min gentle joint mobility",
            },
            rpe: "1",
          },
          mainSet: {
            headline: {
              vi: "Nghỉ hoàn toàn hoặc đi bộ hồi phục 20 phút ngoài trời",
              en: "Full rest or gentle 20-minute outdoor walk",
            },
            rpe: "1–2",
            feelCue: {
              vi: "Không gắng sức — ưu tiên ngủ đủ, bù nước và để đôi chân hồi phục.",
              en: "Zero strain — prioritize sleep, hydration, and fresh legs tomorrow.",
            },
            paceZone: "none",
          },
          cooldown: {
            summary: {
              vi: "5 phút giãn cơ nhẹ (bắp chân, đùi trước, hông)",
              en: "5 min light mobility (calves, quads, hips)",
            },
            rpe: "1",
          },
        },
      };

    /* 13. REST */
    case "Rest":
    default:
      return {
        type: "Rest",
        intensity: "rest",
        title: { vi: "Ngày nghỉ & Phục hồi", en: "Full Rest & Adaptation" },
        summaryLine: {
          vi: "Ngày nghỉ — Phục hồi hoàn toàn",
          en: "Rest Day — Full recovery",
        },
        estimatedKm: 0,
        durationMins: 0,
        targetRpe: "0",
        blocks: {
          warmup: {
            summary: {
              vi: "Không có bài chạy hôm nay",
              en: "No running scheduled today",
            },
            rpe: "0",
          },
          mainSet: {
            headline: {
              vi: "Nghỉ ngơi, ngủ đủ giấc và giãn cơ nhẹ nếu muốn",
              en: "Rest, hydrate, and optional light stretching",
            },
            rpe: "0",
            feelCue: {
              vi: "Thể lực thực sự tăng lên trong lúc bạn nghỉ ngơi.",
              en: "Fitness adaptations happen during recovery.",
            },
            paceZone: "none",
          },
          cooldown: {
            summary: {
              vi: "Sẵn sàng thể trạng cho buổi chạy tiếp theo",
              en: "Recharge for your next session",
            },
            rpe: "0",
          },
        },
      };
  }
}

/**
 * Ensures any PlannedWorkout (including legacy localStorage plans saved before
 * the structured library existed) always resolves cleanly to 3-block details.
 */
export function resolveStructuredWorkout(
  workout: PlannedWorkout,
  tier: RunnerTier = "Recreational",
  targetDistance: TargetDistance = "10K"
): {
  summaryLine: LocalizedText;
  estimatedKm: number;
  blocks: StructuredWorkoutBlocks;
} {
  if (workout.blocks && workout.summaryLine) {
    return {
      summaryLine: workout.summaryLine,
      estimatedKm: workout.estimatedKm ?? 0,
      blocks: workout.blocks,
    };
  }

  const fallback = buildStructuredWorkout({
    type: workout.type,
    tier,
    week: workout.week,
    targetDistance,
  });

  return {
    summaryLine: fallback.summaryLine,
    estimatedKm: workout.estimatedKm ?? fallback.estimatedKm,
    blocks: fallback.blocks,
  };
}
