import {
  AdjustedWorkoutResult,
  HealthProfile,
  MedicalCondition,
  PlannedWorkout,
  RunnerTier,
  RunningInjury,
  TargetDistance,
  WorkoutType,
} from "./types";

export type Language = "vi" | "en";

export const TIER_LABELS: Record<Language, Record<RunnerTier, string>> = {
  vi: {
    Beginner: "Newbie",
    Recreational: "Phong trào",
    "Competitive Amateur": "Phong trào mạnh",
    "Sub-Elite": "Bán chuyên",
    Elite: "Chuyên nghiệp",
  },
  en: {
    Beginner: "Beginner",
    Recreational: "Recreational",
    "Competitive Amateur": "Competitive Amateur",
    "Sub-Elite": "Sub-Elite",
    Elite: "Elite",
  },
};

export const TIER_SHORT_LABELS: Record<Language, Record<RunnerTier, string>> = {
  vi: {
    Beginner: "Newbie",
    Recreational: "P.Trào",
    "Competitive Amateur": "PT Mạnh",
    "Sub-Elite": "Bán chuyên",
    Elite: "Ch.Nghiệp",
  },
  en: {
    Beginner: "Beginner",
    Recreational: "Rec.",
    "Competitive Amateur": "Comp. Am.",
    "Sub-Elite": "Sub-Elite",
    Elite: "Elite",
  },
};

export const TIER_SUMMARIES: Record<Language, Record<RunnerTier, string>> = {
  vi: {
    Beginner: "Xây nền tảng hiếu khí nhẹ nhàng và giúp gân cơ thích nghi.",
    Recreational: "Duy trì nhịp chạy ổn định với Easy Run và Tempo vừa sức.",
    "Competitive Amateur":
      "Kết hợp các bài chất lượng và Long Run tăng tiến để cải thiện Pace.",
    "Sub-Elite":
      "Khối lượng hiếu khí cao kết hợp Tempo và Intervals cường độ chuẩn.",
    Elite: "Tải tập tối ưu với độ chính xác cao trong phục hồi và phong độ.",
  },
  en: {
    Beginner: "Building comfortable aerobic consistency and tendon resilience.",
    Recreational:
      "Steady weekly rhythm with balanced easy runs and gentle tempo flow.",
    "Competitive Amateur":
      "Structured quality sessions and progressive long runs to build speed.",
    "Sub-Elite":
      "High-volume aerobic base paired with sharp threshold and interval work.",
    Elite:
      "Peak-capacity training load with precision recovery and high-end flow.",
  },
};

export const DAY_LABELS_I18N: Record<Language, readonly string[]> = {
  vi: ["T2", "T3", "T4", "T5", "T6", "T7", "CN"],
  en: ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"],
};

export const DISTANCE_LABELS: Record<
  Language,
  Record<TargetDistance, { label: string; subtitle: string; badge: string }>
> = {
  vi: {
    "5K": { label: "5K", subtitle: "Tốc độ & nhịp hiếu khí linh hoạt", badge: "5.0K" },
    "10K": { label: "10K", subtitle: "Cân bằng sức bền & ngưỡng Tempo", badge: "10.0K" },
    "21K": { label: "Half Marathon", subtitle: "Nhịp độ ổn định & sức bền sâu", badge: "21.1K" },
    "42K": { label: "Full Marathon", subtitle: "Sức bền hiếu khí đường dài", badge: "42.2K" },
  },
  en: {
    "5K": { label: "5K", subtitle: "Speed & brisk aerobic flow", badge: "5.0K" },
    "10K": { label: "10K", subtitle: "Balanced endurance & threshold", badge: "10.0K" },
    "21K": { label: "Half Marathon", subtitle: "Sustained rhythm & stamina", badge: "21.1K" },
    "42K": { label: "Full Marathon", subtitle: "Deep aerobic resilience", badge: "42.2K" },
  },
};

export const MEDICAL_CONDITION_LABELS: Record<
  Language,
  Record<MedicalCondition, string>
> = {
  vi: {
    None: "Không có",
    Asthma: "Hen suyễn",
    "High Blood Pressure": "Huyết áp cao",
    "Heart Condition": "Bệnh tim mạch",
    Diabetes: "Tiểu đường",
    Other: "Khác",
  },
  en: {
    None: "None",
    Asthma: "Asthma",
    "High Blood Pressure": "High Blood Pressure",
    "Heart Condition": "Heart Condition",
    Diabetes: "Diabetes",
    Other: "Other",
  },
};

export const INJURY_LABELS: Record<Language, Record<RunningInjury, string>> = {
  vi: {
    None: "Không có",
    "Runner's Knee": "Đau đầu gối",
    "Shin Splints": "Đau ống đồng",
    "Plantar Fasciitis": "Viêm cân gan chân",
    "Achilles / Calf": "Gân Achilles / Bắp chân",
    "Ankle Sprain": "Lật cổ chân",
    "Lower Back": "Đau lưng dưới",
    Other: "Khác",
  },
  en: {
    None: "None",
    "Runner's Knee": "Runner's Knee",
    "Shin Splints": "Shin Splints",
    "Plantar Fasciitis": "Plantar Fasciitis",
    "Achilles / Calf": "Achilles / Calf",
    "Ankle Sprain": "Ankle Sprain",
    "Lower Back": "Lower Back",
    Other: "Other",
  },
};

export const SLEEP_LABELS: Record<Language, Record<number, string>> = {
  vi: {
    1: "Kiệt sức",
    2: "Mệt mỏi",
    3: "Bình thường",
    4: "Khỏe khoắn",
    5: "Đầy năng lượng",
  },
  en: {
    1: "Drained",
    2: "Fatigued",
    3: "Okay",
    4: "Rested",
    5: "Fully Charged",
  },
};

export const MUSCLE_LABELS: Record<Language, Record<number, string>> = {
  vi: {
    1: "Nặng / Đau mỏi",
    2: "Căng cơ",
    3: "Bình thường",
    4: "Thoải mái",
    5: "Chân rất tươi",
  },
  en: {
    1: "Heavy / Sore",
    2: "Tight",
    3: "Normal",
    4: "Loose",
    5: "Fresh Legs",
  },
};

export const RPE_DESCRIPTIONS: Record<
  Language,
  Record<number, { label: string; description: string }>
> = {
  vi: {
    1: { label: "Rất nhẹ", description: "Đi bộ nhẹ nhàng, gần như không tốn sức" },
    2: { label: "Nhẹ", description: "Chạy khởi động nhẹ, hít thở hoàn toàn thoải mái" },
    3: { label: "Dễ chịu", description: "Nói chuyện thành câu dài dễ dàng" },
    4: { label: "Nhẹ nhàng", description: "Vẫn nói tròn câu, cơ thể bắt đầu ấm lên" },
    5: { label: "Vừa phải", description: "Nhịp chạy đều, nói được các câu ngắn" },
    6: { label: "Khá nặng", description: "Tập trung hít thở, chỉ nói vài từ ngắt quãng" },
    7: { label: "Nặng (Ngưỡng)", description: "Thở gấp hơn, chỉ nói được 1–2 từ" },
    8: { label: "Rất nặng", description: "Thở dốc, chỉ nói 1–2 từ, duy trì Pace cao" },
    9: { label: "Gần tối đa", description: "Nước rút cường độ rất cao, không thể nói" },
    10: { label: "Tối đa", description: "Bứt tốc hết sức, cạn kiệt năng lượng" },
  },
  en: {
    1: { label: "Very Light", description: "Gentle walk, barely noticeable effort" },
    2: { label: "Light", description: "Easy warm-up jog, effortless breathing" },
    3: { label: "Easy", description: "Can speak in full sentences comfortably" },
    4: { label: "Easy+", description: "Can speak in full sentences, slight warmth" },
    5: { label: "Moderate", description: "Steady cruise, speaking in short sentences" },
    6: { label: "Steady Hard", description: "Focused breathing, only a few words at a time" },
    7: { label: "Hard (Threshold)", description: "Gasping slightly, only 1–2 words comfortably" },
    8: { label: "Very Hard", description: "Gasping, only 1–2 words, pushing pace" },
    9: { label: "Near Max", description: "All-out surge, unable to speak" },
    10: { label: "Max Effort", description: "Absolute sprint finish, completely spent" },
  },
};

export function getSafetyNoteLocalized(
  healthProfile: HealthProfile,
  lang: Language
): string {
  if (!healthProfile.hasSafetyFlag) return "";
  if (lang === "en") return healthProfile.safetyNote;

  const activeMedical = healthProfile.medicalConditions.filter((c) => c !== "None");
  const activeInjuries = healthProfile.injuries.filter((i) => i !== "None");

  if (activeInjuries.includes("Runner's Knee")) {
    return "Chú ý bảo vệ đầu gối — nên khởi động kỹ trước khi chạy.";
  }
  if (activeInjuries.includes("Shin Splints")) {
    return "Giảm chấn cho ống đồng — ưu tiên bước ngắn, nhẹ và khởi động kỹ.";
  }
  if (activeInjuries.includes("Plantar Fasciitis")) {
    return "Vào bài từ từ — làm ấm bàn chân và bắp chân trước khi chạy.";
  }
  if (activeInjuries.includes("Achilles / Calf")) {
    return "Bảo vệ gân Achilles & bắp chân — tăng tốc độ thật chậm lúc đầu.";
  }
  if (activeInjuries.includes("Ankle Sprain")) {
    return "Chú ý mặt đường bằng phẳng — xoay khớp cổ chân kỹ trước khi chạy.";
  }
  if (activeInjuries.includes("Lower Back")) {
    return "Giữ tư thế thả lỏng — kích hoạt cơ lõi nhẹ trước buổi chạy.";
  }
  if (
    activeMedical.includes("Heart Condition") ||
    activeMedical.includes("High Blood Pressure")
  ) {
    return "Kiểm soát nhịp thở, giữ Pace vừa sức và khởi động/giãn cơ đầy đủ.";
  }
  if (activeMedical.includes("Asthma")) {
    return "Làm ấm chậm 10 phút đầu để nhịp thở ổn định.";
  }
  if (activeMedical.includes("Diabetes")) {
    return "Chú ý nạp năng lượng, bù nước và giữ cường độ ổn định.";
  }

  return "Lắng nghe cơ thể — ưu tiên khởi động kỹ và giữ RPE trong vùng kiểm soát.";
}

export function getWorkoutDisplay(
  workout: PlannedWorkout,
  lang: Language
): { typeLabel: string; title: string; description: string; feelCue: string } {
  const typeLabel = getWorkoutTypeLabel(workout.type, lang);

  if (lang === "en") {
    return {
      typeLabel,
      title: workout.title,
      description: workout.description,
      feelCue: workout.feelCue,
    };
  }

  const mins = workout.durationMins;
  // If structured blocks exist, use them directly for crisp, consistent copy
  if (workout.blocks && workout.summaryLine) {
    return {
      typeLabel,
      title: workout.summaryLine.vi,
      description: workout.blocks.mainSet.headline.vi,
      feelCue: workout.blocks.mainSet.feelCue.vi,
    };
  }

  switch (workout.type) {
    case "Easy Run":
      return {
        typeLabel,
        title:
          workout.title === "Auto-Adjusted Easy Run"
            ? "Easy Run (Đã điều chỉnh)"
            : workout.week === 4
            ? "Easy Run hồi phục"
            : "Easy Run nền tảng",
        description: `Chạy ${mins} phút ở nhịp thoải mái để xây nền tảng hiếu khí mà không gây mỏi cơ.`,
        feelCue: "Nhẹ nhàng — có thể trò chuyện thành câu dài dễ dàng.",
      };
    case "Tempo":
      return {
        typeLabel,
        title: workout.week === 4 ? "Tempo duy trì" : "Tempo ngưỡng",
        description: `Khởi động nhẹ 10 phút, chạy Tempo đều ở mức vừa căng, sau đó giãn cơ để hoàn thành ${mins} phút.`,
        feelCue: "Tập trung — thở có nhịp, chỉ nói được câu ngắn.",
      };
    case "Intervals":
      return {
        typeLabel,
        title: "Intervals theo cảm nhận",
        description: `Khởi động 10 phút, chạy biến tốc các tổ nhanh xen kẽ chạy nhẹ hồi phục, tổng thời lượng ~${mins} phút.`,
        feelCue: "Nhanh và dứt khoát — thở gấp, chỉ nói được 1–2 từ ở tổ nhanh.",
      };
    case "Long Run":
      return {
        typeLabel,
        title: workout.week === 4 ? "Long Run giảm tải" : "Long Run sức bền",
        description: `Chạy liên tục ${mins} phút. Bắt đầu thật chậm rãi và giữ nhịp ổn định đến cuối bài.`,
        feelCue: "Kiên nhẫn — kết thúc buổi chạy vẫn còn dư sức chạy thêm 10 phút.",
      };
    case "Light Walk":
      return {
        typeLabel,
        title: "Ngày nghỉ hoặc Đi bộ hồi phục 20 phút",
        description:
          "Nghỉ hoàn toàn hoặc đi bộ hồi phục 20 phút kết hợp giãn cơ để tăng tuần hoàn.",
        feelCue: "Không gắng sức — ưu tiên ngủ đủ và hồi phục chân.",
      };
    case "Rest":
    default:
      return {
        typeLabel,
        title: "Ngày nghỉ & Phục hồi",
        description:
          "Thể lực tăng trưởng trong lúc nghỉ ngơi. Uống đủ nước, giãn cơ nhẹ và nạp lại năng lượng.",
        feelCue: "Nghỉ hoàn toàn — không có bài chạy hôm nay.",
      };
  }
}

export function getAdjustedCopy(
  adjusted: AdjustedWorkoutResult,
  totalScore: number | null,
  lang: Language
): { headline: string; reason: string } {
  if (lang === "en") {
    return {
      headline: adjusted.adjustmentHeadline,
      reason: adjusted.adjustmentReason,
    };
  }

  if (adjusted.zone === "none" || totalScore === null) {
    return {
      headline: "Đánh giá Readiness trước khi chạy",
      reason:
        "Cập nhật Readiness trong 10 giây để điều chỉnh bài tập hôm nay theo thể trạng thực tế.",
    };
  }

  if (adjusted.zone === "green") {
    return {
      headline: `Readiness: ${totalScore}/10 — Giữ nguyên bài tập`,
      reason:
        adjusted.original.type === "Rest"
          ? "Thể trạng rất tốt. Hãy tận hưởng ngày nghỉ để bùng nổ ở buổi chạy tiếp theo."
          : "Giấc ngủ và đôi chân đều sẵn sàng. Thực hiện bài tập hôm nay đúng giáo án.",
    };
  }

  if (adjusted.zone === "amber") {
    if (adjusted.wasAdjusted) {
      return {
        headline: `Đã điều chỉnh từ ${adjusted.original.type} sang Easy Run`,
        reason: `Đã điều chỉnh từ ${adjusted.original.type} sang Easy Run do Readiness ở mức trung bình (${totalScore}/10).`,
      };
    }
    return {
      headline: `Readiness: ${totalScore}/10 — Giữ cường độ nhẹ`,
      reason:
        adjusted.original.type === "Rest"
          ? "Đúng lịch ngày nghỉ. Tập trung ngủ đủ và bổ sung nước."
          : `Bài ${adjusted.original.type} hôm nay vốn nhẹ nhàng. Giữ RPE ở mức 3–4, không ép Pace.`,
    };
  }

  // Red
  if (adjusted.wasAdjusted) {
    return {
      headline: `Ưu tiên phục hồi: ${adjusted.original.type} → Ngày nghỉ / Đi bộ hồi phục`,
      reason: `Readiness thấp (${totalScore}/10). Nên nghỉ ngơi hoặc đi bộ hồi phục 20 phút để tránh quá tải.`,
    };
  }
  return {
    headline: `Readiness: ${totalScore}/10 — Nên nghỉ hoàn toàn`,
    reason: "Cơ thể đang cần hồi phục. Nghỉ ngơi hoàn toàn hôm nay và ngủ sớm.",
  };
}

export const translations = {
  vi: {
    tagline: "Chạy theo cảm nhận.",
    loading: "Đang tải RunFlow...",

    // Navigation & Settings
    navDashboard: "Tổng quan",
    navPlan: "Giáo án",
    navSetupPlan: "Tạo giáo án",
    navProfile: "Hồ sơ",
    settingsTitle: "Cài đặt",
    settingsLanguageSection: "Ngôn ngữ",
    settingsLanguageDesc: "Chọn ngôn ngữ hiển thị cho ứng dụng RunFlow.",
    langVi: "Tiếng Việt",
    langEn: "English",
    close: "Đóng",
    back: "Quay lại",
    next: "Tiếp tục",
    edit: "Chỉnh sửa",

    // Layer 1: Health & Body Profile
    quickCheckBadge: "Thiết lập nhanh",
    healthEyebrow: "Hồ sơ Sức khỏe & Thể trạng",
    healthInitialTitle: "Cá nhân hóa trải nghiệm chạy.",
    healthInitialSubtitle:
      "Chia sẻ vài thông số cơ bản trước — bạn sẽ thiết lập giáo án ngay trong ứng dụng.",
    healthEditEyebrow: "Hồ sơ & An toàn",
    healthEditSubtitle:
      "Cập nhật chỉ số cơ thể, bệnh lý nền hoặc tiền sử chấn thương bất cứ lúc nào.",
    bodyMetricsEyebrow: "Chỉ số cơ thể",
    heightWeightTitle: "Chiều cao & Cân nặng",
    scrollOrTap: "Cuộn hoặc chạm",
    heightLabel: "Chiều cao",
    weightLabel: "Cân nặng",
    medicalTitle: "Bệnh lý nền",
    medicalSubtitle: "Giúp RunFlow giữ nhịp tập luyện an toàn cho bạn.",
    medicalOtherPlaceholder: "Mô tả ngắn tình trạng sức khỏe (tùy chọn)",
    injuriesTitle: "Chấn thương hiện tại hoặc trước đây",
    injuriesSubtitle: "Chọn vùng cần lưu ý khi khởi động và lên tải.",
    injuryOtherPlaceholder: "Mô tả ngắn chấn thương (tùy chọn)",
    safetyEnabled: "Đã bật nhắc nhở an toàn",
    safetyClear: "Thể trạng ổn định",
    safetyClearDesc:
      "Chưa có lưu ý chấn thương hay bệnh lý. Bạn có thể cập nhật sau trong mục Hồ sơ.",
    safetyPreviewPrefix: "Nhắc nhở trên thẻ bài tập:",
    enterDashboardCta: "Vào Tổng quan RunFlow",
    saveHealthProfile: "Lưu hồ sơ sức khỏe",
    healthProfileSaved: "Đã lưu hồ sơ sức khỏe",
    resetAllData: "Xóa toàn bộ dữ liệu cục bộ & Bắt đầu lại",

    // Dashboard Empty Plan CTA
    readyForPlanBadge: "Sẵn sàng lên giáo án",
    noPlanTitle: "Chưa có giáo án — Thiết lập giáo án ngay",
    noPlanDescPrefix: "Hồ sơ sức khỏe của bạn",
    noPlanDescSuffix:
      "đã được lưu. Chọn cự ly, kinh nghiệm và lịch chạy để tạo giáo án 4 tuần theo cảm nhận.",
    setupFlowPlanBtn: "Thiết lập giáo án",
    logFreeRunBtn: "Ghi nhận buổi chạy tự do",
    savedBodyProfileEyebrow: "Hồ sơ cơ thể đã lưu",
    healthSnapshotTitle: "Tổng quan Sức khỏe",
    medicalShort: "Bệnh lý:",
    injuriesShort: "Chấn thương:",

    // Dashboard Active Plan
    todaysWorkoutPrefix: "Hôm nay",
    weekLabel: "Tuần",
    targetDuration: "Thời lượng mục tiêu",
    targetEffort: "Cường độ mục tiêu (RPE)",
    restDayLabel: "Ngày nghỉ",
    recoveryLabel: "Phục hồi",
    feelCuePrefix: "Cảm nhận:",
    sleepEnergyShort: "Giấc ngủ & Năng lượng:",
    legsShort: "Độ tươi cơ:",
    preRunCheckInBtn: "Đánh giá Readiness",
    updateReadinessBtn: "Cập nhật Readiness",
    postRunCheckInBtn: "Ghi nhận buổi chạy",
    logAnotherRunBtn: "Ghi thêm buổi chạy",
    recentSessionsEyebrow: "Các buổi chạy gần đây",
    todayLabel: "Hôm nay",
    minUnit: "phút",
    loadUnitShort: "Training Load",
    daysPerWeekShort: "buổi/tuần",
    estKmPrefix: "Ước tính",
    viewWorkoutDetails: "Chạm để xem chi tiết",
    blockWarmup: "Khởi động",
    blockMainSet: "Bài chính",
    blockCooldown: "Thả lỏng",
    blockRecovery: "Nghỉ giữa tổ",
    blockFeel: "Cảm giác",
    targetPaceLabel: "Pace tham khảo",
    workoutDetailTitle: "Chi tiết bài tập",

    // Adaptive Re-evaluation Banner
    adaptiveAdjustBtn: "Chuyển sang",
    adaptiveReevaluateBtn: "Đánh giá lại",
    adaptiveUpHeadline: (rpe: number) =>
      `4 buổi gần nhất đạt RPE trung bình ${rpe} — thể lực đang rất tốt`,
    adaptiveUpDetail: (curr: string, next: string) =>
      `Bài tập đang nhẹ hơn dự kiến ở hạng ${curr}. Bạn có thể nâng lên ${next} hoặc đánh giá lại giáo án.`,
    adaptiveDownHeadline: (rpe: number) =>
      `4 buổi gần nhất đạt RPE trung bình ${rpe} — tải tập đang khá căng`,
    adaptiveDownDetail: (curr: string, prev: string) =>
      `Cường độ gần đây cao hơn mức tối ưu của hạng ${curr}. Có thể giảm về ${prev} để phục hồi tốt hơn.`,

    // Pre-Run Check-in Modal
    preRunEyebrow: "Đánh giá trước buổi chạy",
    preRunTitle: "Hôm nay cơ thể bạn thế nào?",
    readinessScoreLabel: "Readiness",
    zoneGreen: "Sẵn sàng cao (Xanh)",
    zoneAmber: "Trung bình (Vàng)",
    zoneRed: "Cần phục hồi (Đỏ)",
    sleepEnergyLabel: "Giấc ngủ & Năng lượng",
    sleepScaleLow: "1 = Kiệt sức",
    sleepScaleHigh: "5 = Đầy năng lượng",
    muscleFreshnessLabel: "Độ tươi của cơ",
    muscleScaleLow: "1 = Nặng / Đau mỏi",
    muscleScaleHigh: "5 = Chân rất tươi",
    autoAdjustPreview: "Dự kiến điều chỉnh",
    badgeModified: "Đã điều chỉnh",
    badgeUnchanged: "Giữ nguyên",
    applyReadinessBtn: (score: number) => `Áp dụng Readiness (${score}/10)`,

    // Post-Run Check-in Modal
    postRunEyebrow: "Sau buổi chạy",
    postRunTitle: "Ghi nhận buổi chạy",
    actualDurationLabel: "Thời gian chạy (phút)",
    rpeLabel: "RPE (1–10)",
    talkTestPrefix: "Nhịp thở",
    autoLoadLabel: "Training Load",
    loadUnitsLabel: "Training Load",
    loadLight: "Tải nhẹ hồi phục",
    loadSolid: "Tải hiếu khí tốt",
    loadHigh: "Tải chất lượng cao",
    loadPeak: "Tải cường độ đỉnh",
    quickNoteLabel: "Ghi chú nhanh (tùy chọn)",
    quickNotePlaceholder: "VD: Trời mát, chân nhẹ dần sau 10 phút đầu",
    saveRunBtn: "Lưu buổi chạy & Training Load",

    // Chart
    chartEyebrow: "Training Load 7 ngày",
    chartAvgRpe: "RPE TB",
    chartRestDay: "Ngày nghỉ / Chưa ghi nhận",
    chartEmptyHint:
      "Ghi nhận buổi chạy sau khi tập để theo dõi Training Load (Thời gian × RPE).",
    loadSampleWeekBtn: "Tải dữ liệu mẫu",

    // Weekly Schedule
    scheduleEyebrow: "Lịch tập 4 tuần",
    scheduleRuns: "buổi chạy",
    scheduleTotal: "tổng",
    scheduleRecover: "Ngày nghỉ",
    scheduleLogged: "Đã xong",
    scheduleNow: "Hôm nay",
    weekPhase: {
      1: "Nền tảng",
      2: "Tăng tải",
      3: "Đỉnh chu kỳ",
      4: "Giảm tải",
    } as Record<number, string>,

    // 5-Step Plan Setup Wizard
    stepOf5: (step: number) => `Bước ${step} / 5`,
    calibrationAutoSkipped: "Đã bỏ qua bước hiệu chỉnh",
    stepHeaders: {
      1: {
        title: "Chọn mục tiêu",
        subtitle: "Chọn cự ly và định hướng tập luyện phù hợp với bạn.",
      },
      2: {
        title: "Nền tảng hiện tại",
        subtitle: "Trả lời nhanh theo trí nhớ — không cần chạy thử hay đồng hồ.",
      },
      3: {
        title: "Hiệu chỉnh nhanh",
        subtitle: "Nhập thành tích gần nhất nếu nhớ, hoặc chọn chạy theo cảm nhận.",
      },
      4: {
        title: "Lịch chạy trong tuần",
        subtitle: "Chọn các ngày chạy trong tuần và ngày chạy dài.",
      },
      5: {
        title: "Phân hạng & Xem trước giáo án",
        subtitle: "Chấm điểm minh bạch dựa trên nền tảng và hồ sơ an toàn của bạn.",
      },
    } as Record<number, { title: string; subtitle: string }>,
    targetDistanceLabel: "Cự ly mục tiêu",
    goalTypeLabel: "Định hướng mục tiêu",
    goalFinishTitle: "Hoàn thành thoải mái (Theo cảm nhận)",
    goalFinishDesc: "Xây sức bền ổn định với các buổi Easy Run và Long Run nhẹ nhàng.",
    goalPaceTitle: "Cải thiện Pace / Mục tiêu thời gian",
    goalPaceDesc: "Kết hợp bài Tempo và Intervals theo RPE để nâng tốc độ.",
    experienceLabel: "Kinh nghiệm chạy bộ",
    expOptions: {
      never: { label: "Chưa từng chạy bộ", hint: "Bắt đầu từ đầu — bỏ qua bước nhập PR" },
      lt_3m: { label: "Dưới 3 tháng", hint: "Đang xây dựng thói quen chạy đều" },
      "3_12m": { label: "3–12 tháng", hint: "Đã chạy tương đối đều trong năm qua" },
      "1_3y": { label: "1–3 năm", hint: "Có nền tảng ổn định và quen các bài dài" },
      "3y_plus": { label: "Trên 3 năm", hint: "Kinh nghiệm dày dặn, thể lực bền bỉ" },
    },
    dailyActivityLabel: "Mức độ vận động hàng ngày",
    activityOptions: {
      sedentary: { label: "Ít vận động", hint: "Công việc văn phòng, ít tập thể dục" },
      lightly_active: { label: "Vận động nhẹ / Đi bộ đều", hint: "Đi lại thường xuyên hoặc đi bộ vài buổi/tuần" },
      other_sports: { label: "Chơi thể thao khác", hint: "Tập gym, đạp xe, đá bóng, bơi lội đều đặn" },
    },
    weeklyVolumeLabel: "Khối lượng chạy ước tính mỗi tuần",
    volumeOptions: {
      under_10: "Dưới 10 km/tuần",
      "10_25": "10–25 km/tuần",
      "25_50": "25–50 km/tuần",
      "50_plus": "Trên 50 km/tuần",
      untracked: "Không đo quãng đường",
    },
    modeRaceTime: "Biết thành tích / PR",
    modeByFeel: "Chạy theo cảm nhận",
    checkDistancesLabel: "Chọn một hoặc nhiều cự ly gần nhất",
    selectAtLeastOneDist:
      "Chọn ít nhất một cự ly bên trên, hoặc chuyển sang \"Chạy theo cảm nhận\".",
    recentTimePrefix: "Thành tích gần nhất",
    hoursLabel: "Giờ",
    minShortLabel: "Phút",
    secShortLabel: "Giây",
    feelQ1: "1. Buổi chạy dài nhất gần đây bạn cảm thấy thế nào?",
    feelQ1Hint: "Nhớ lại lần chạy xa hơn bình thường gần nhất của bạn.",
    feelOptions: {
      easy: { label: "Nhẹ nhàng", sub: "Thoải mái, dư sức" },
      moderate: { label: "Vừa sức", sub: "Hơi mệt nhưng kiểm soát tốt" },
      tough: { label: "Khá nặng", sub: "Chân nặng, thấm mệt" },
    },
    feelQ2: "2. Sau một buổi chạy mệt, chân bạn thường hồi phục trong bao lâu?",
    feelQ2Hint: "Giúp cân chỉnh mật độ các bài nặng và ngày nghỉ.",
    recoveryOptions: {
      next_day: { label: "Hôm sau đã khỏe", sub: "Hồi phục nhanh" },
      two_days: { label: "Khoảng 2 ngày", sub: "Hồi phục trung bình" },
      three_plus: { label: "Từ 3 ngày trở lên", sub: "Cần nghỉ thêm" },
    },
    selectRunningDaysTitle: "Chọn các ngày chạy trong tuần",
    selectRunningDaysHint: "Chọn tối thiểu 3 ngày bạn sắp xếp chạy được.",
    daysCountSuffix: "ngày",
    min3DaysWarning: "Vui lòng chọn tối thiểu 3 ngày chạy để tạo giáo án cân bằng.",
    longRunDayTitle: "Ngày chạy dài",
    longRunDayHint: "Chọn ngày bạn có nhiều thời gian nhất cho buổi chạy dài.",
    longRunPillSuffix: "Chạy dài",
    selectDaysFirst: "Hãy chọn các ngày chạy ở trên trước.",
    runnerClassificationLabel: "Phân hạng",
    pointsUnit: "điểm",
    itemizedBreakdownLabel: "Chi tiết đánh giá",
    bdExperience: "Kinh nghiệm chạy bộ",
    bdVolume: "Vận động / Khối lượng tuần",
    bdCalibration: "Hiệu chỉnh PR / Cảm nhận",
    bdHealth: "Điều chỉnh An toàn & Chấn thương",
    bdTotal: "Tổng cộng",
    calSkipped: "Bỏ qua",
    calRaceTime: "Hiệu chỉnh PR",
    calFeel: "Hiệu chỉnh cảm nhận",
    planPreviewWeek1: "Xem trước giáo án · Tuần 1",
    runShort: "Chạy",
    longShort: "Dài",
    restShort: "Nghỉ",
    startFlowPlanBtn: "Bắt đầu giáo án",
  },

  en: {
    tagline: "Run by feel.",
    loading: "Loading RunFlow...",

    // Navigation & Settings
    navDashboard: "Dashboard",
    navPlan: "Plan",
    navSetupPlan: "Setup Plan",
    navProfile: "Profile",
    settingsTitle: "Settings",
    settingsLanguageSection: "Language",
    settingsLanguageDesc: "Choose the display language for RunFlow.",
    langVi: "Tiếng Việt",
    langEn: "English",
    close: "Close",
    back: "Back",
    next: "Next",
    edit: "Edit",

    // Layer 1: Health & Body Profile
    quickCheckBadge: "Quick Check",
    healthEyebrow: "Health & Body Profile",
    healthInitialTitle: "Let's personalize your flow.",
    healthInitialSubtitle:
      "Share a few quick health basics first — you'll set up your training plan inside the app.",
    healthEditEyebrow: "Profile & Safety Settings",
    healthEditSubtitle:
      "Update your body metrics, medical conditions, or injury flags anytime.",
    bodyMetricsEyebrow: "Body Metrics",
    heightWeightTitle: "Height & Weight",
    scrollOrTap: "Scroll or tap",
    heightLabel: "Height",
    weightLabel: "Weight",
    medicalTitle: "Medical Conditions",
    medicalSubtitle: "Underlying health factors so RunFlow keeps your pacing safe.",
    medicalOtherPlaceholder: "Briefly describe condition (optional)",
    injuriesTitle: "Current or Past Injuries",
    injuriesSubtitle: "Select anything to keep in mind during warm-ups and runs.",
    injuryOtherPlaceholder: "Briefly describe injury (optional)",
    safetyEnabled: "Safety Reminder Enabled",
    safetyClear: "All Clear",
    safetyClearDesc:
      "No medical or injury flags selected. You can update this anytime in Profile.",
    safetyPreviewPrefix: "Workout card reminder:",
    enterDashboardCta: "Enter RunFlow Dashboard",
    saveHealthProfile: "Save Health Profile",
    healthProfileSaved: "Health Profile Saved",
    resetAllData: "Reset All Local Data & Start Fresh",

    // Dashboard Empty Plan CTA
    readyForPlanBadge: "Ready for Your Plan",
    noPlanTitle: "No Active Plan Yet — Set Up Your Flow Plan",
    noPlanDescPrefix: "Your Health & Body Profile",
    noPlanDescSuffix:
      "is saved. Choose your goal, background, and weekly running days to generate a 4-week feel-based plan.",
    setupFlowPlanBtn: "Set Up Your Flow Plan",
    logFreeRunBtn: "Log a Free Run",
    savedBodyProfileEyebrow: "Saved Body Profile",
    healthSnapshotTitle: "Health & Safety Snapshot",
    medicalShort: "Medical:",
    injuriesShort: "Injuries:",

    // Dashboard Active Plan
    todaysWorkoutPrefix: "Today's Workout",
    weekLabel: "Week",
    targetDuration: "Target Duration",
    targetEffort: "Target Effort (RPE)",
    restDayLabel: "Rest Day",
    recoveryLabel: "Recovery",
    feelCuePrefix: "Feel Cue:",
    sleepEnergyShort: "Sleep/Energy:",
    legsShort: "Legs:",
    preRunCheckInBtn: "Pre-Run Check-in",
    updateReadinessBtn: "Update Readiness",
    postRunCheckInBtn: "Post-Run Check-in",
    logAnotherRunBtn: "Log Another Run",
    recentSessionsEyebrow: "Recent Logged Sessions",
    todayLabel: "Today",
    minUnit: "min",
    loadUnitShort: "Load",
    daysPerWeekShort: "d/wk",
    estKmPrefix: "Est.",
    viewWorkoutDetails: "View workout details",
    blockWarmup: "Warm-up",
    blockMainSet: "Main Set",
    blockCooldown: "Cool-down",
    blockRecovery: "Recovery",
    blockFeel: "Feel",
    targetPaceLabel: "Target Pace",
    workoutDetailTitle: "Workout Details",

    // Adaptive Re-evaluation Banner
    adaptiveAdjustBtn: "Adjust to",
    adaptiveReevaluateBtn: "Re-evaluate",
    adaptiveUpHeadline: (rpe: number) =>
      `Your last 4 runs averaged RPE ${rpe} — feeling strong!`,
    adaptiveUpDetail: (curr: string, next: string) =>
      `Workouts feel lighter than expected for ${curr}. Step up to ${next} or re-evaluate your plan.`,
    adaptiveDownHeadline: (rpe: number) =>
      `Your last 4 runs averaged RPE ${rpe} — effort is running high`,
    adaptiveDownDetail: (curr: string, prev: string) =>
      `Recent sessions felt tougher than expected for ${curr}. Ease to ${prev} to protect recovery.`,

    // Pre-Run Check-in Modal
    preRunEyebrow: "Pre-Run Check-in",
    preRunTitle: "How does your body feel?",
    readinessScoreLabel: "Readiness Score",
    zoneGreen: "Peak Flow (Green)",
    zoneAmber: "Moderate (Amber)",
    zoneRed: "Low Readiness (Red)",
    sleepEnergyLabel: "Sleep Quality & Energy",
    sleepScaleLow: "1 = Drained",
    sleepScaleHigh: "5 = Fully Charged",
    muscleFreshnessLabel: "Muscle Freshness / Soreness",
    muscleScaleLow: "1 = Heavy / Sore",
    muscleScaleHigh: "5 = Fresh Legs",
    autoAdjustPreview: "Auto-Adjustment Preview",
    badgeModified: "Modified",
    badgeUnchanged: "Unchanged",
    applyReadinessBtn: (score: number) => `Apply Readiness (${score}/10)`,

    // Post-Run Check-in Modal
    postRunEyebrow: "Post-Run Check-in",
    postRunTitle: "Log Your Run & Feel",
    actualDurationLabel: "Actual Run Duration (mins)",
    rpeLabel: "RPE (Perceived Exertion 1–10)",
    talkTestPrefix: "Talk Test",
    autoLoadLabel: "Auto-Calculated Training Load",
    loadUnitsLabel: "Load Units",
    loadLight: "Light Recovery Load",
    loadSolid: "Solid Aerobic Load",
    loadHigh: "High Quality Load",
    loadPeak: "Peak Stress Load",
    quickNoteLabel: "Quick Note (optional)",
    quickNotePlaceholder: "e.g., Breezy evening, legs loosened up after 10 mins",
    saveRunBtn: "Save Run & Training Load",

    // Chart
    chartEyebrow: "7-Day Training Load",
    chartAvgRpe: "avg RPE",
    chartRestDay: "Rest / No run logged",
    chartEmptyHint:
      "Log a post-run check-in to track your Training Load (Duration × RPE).",
    loadSampleWeekBtn: "Load Sample Week",

    // Weekly Schedule
    scheduleEyebrow: "4-Week Training Schedule",
    scheduleRuns: "runs",
    scheduleTotal: "total",
    scheduleRecover: "Recover",
    scheduleLogged: "Logged",
    scheduleNow: "Now",
    weekPhase: {
      1: "Foundation",
      2: "Build",
      3: "Peak Starter",
      4: "Deload",
    } as Record<number, string>,

    // 5-Step Plan Setup Wizard
    stepOf5: (step: number) => `Step ${step} of 5`,
    calibrationAutoSkipped: "Calibration auto-skipped",
    stepHeaders: {
      1: {
        title: "Choose your goal",
        subtitle: "Pick the distance and style that excites you most.",
      },
      2: {
        title: "Your current background",
        subtitle: "Answer from memory — no tests or watch data required.",
      },
      3: {
        title: "Quick calibration",
        subtitle: "Share a recent time if you know one, or simply go by feel.",
      },
      4: {
        title: "Build your weekly schedule",
        subtitle: "Choose the exact days you want to run and your Long Run day.",
      },
      5: {
        title: "Your Flow Classification & Plan",
        subtitle: "Transparent scoring based on your background and safety profile.",
      },
    } as Record<number, { title: string; subtitle: string }>,
    targetDistanceLabel: "Target Distance",
    goalTypeLabel: "Goal Type",
    goalFinishTitle: "Finish Comfortably (By Feel)",
    goalFinishDesc: "Build enjoyable endurance with conversational aerobic runs.",
    goalPaceTitle: "Improve Pace / Time Goal",
    goalPaceDesc: "Includes structured Tempo and feel-based Intervals to get faster.",
    experienceLabel: "Running Experience",
    expOptions: {
      never: { label: "Never ran before", hint: "Starting from scratch — we'll skip PR questions" },
      lt_3m: { label: "Less than 3 months", hint: "Building the habit of regular jogs" },
      "3_12m": { label: "3–12 months", hint: "Running somewhat regularly this past year" },
      "1_3y": { label: "1–3 years", hint: "Solid base and familiar with longer efforts" },
      "3y_plus": { label: "3+ years", hint: "Long-term runner with established conditioning" },
    },
    dailyActivityLabel: "General Daily Activity",
    activityOptions: {
      sedentary: { label: "Mostly sedentary", hint: "Desk work with minimal daily exercise" },
      lightly_active: { label: "Lightly active / Regular walking", hint: "On your feet often or walking several times a week" },
      other_sports: { label: "Active in other sports", hint: "Regular gym, cycling, football, swimming, etc." },
    },
    weeklyVolumeLabel: "Estimated Weekly Volume",
    volumeOptions: {
      under_10: "Under 10 km/wk",
      "10_25": "10–25 km/wk",
      "25_50": "25–50 km/wk",
      "50_plus": "50+ km/wk",
      untracked: "I don't track distance",
    },
    modeRaceTime: "I know a recent time",
    modeByFeel: "No watch / By feel",
    checkDistancesLabel: "Check one or more recent distances",
    selectAtLeastOneDist:
      "Select at least one distance above, or switch to \"No watch / By feel\".",
    recentTimePrefix: "Recent Time",
    hoursLabel: "Hours",
    minShortLabel: "Min",
    secShortLabel: "Sec",
    feelQ1: "1. How did your longest recent run generally feel?",
    feelQ1Hint: "Think back to the last time you ran a bit farther than usual.",
    feelOptions: {
      easy: { label: "Easy", sub: "Smooth & light" },
      moderate: { label: "Moderate", sub: "Honest effort" },
      tough: { label: "Tough", sub: "Legs felt heavy" },
    },
    feelQ2: "2. How fast do your legs usually recover after a tiring run?",
    feelQ2Hint: "Helps us calibrate your weekly intensity and rest spacing.",
    recoveryOptions: {
      next_day: { label: "Fresh next day", sub: "Quick bounce-back" },
      two_days: { label: "2 days", sub: "Typical recovery" },
      three_plus: { label: "3+ days", sub: "Need extra rest" },
    },
    selectRunningDaysTitle: "Select Your Running Days",
    selectRunningDaysHint: "Tap at least 3 days you can comfortably run each week.",
    daysCountSuffix: "days",
    min3DaysWarning: "Please select at least 3 running days to generate a balanced plan.",
    longRunDayTitle: "Preferred Long Run Day",
    longRunDayHint: "Pick the day you usually have the most time for your Long Run.",
    longRunPillSuffix: "Long Run",
    selectDaysFirst: "Select running days above first.",
    runnerClassificationLabel: "Runner Classification",
    pointsUnit: "pts",
    itemizedBreakdownLabel: "Itemized Point Breakdown",
    bdExperience: "Running Experience",
    bdVolume: "Activity / Weekly Volume",
    bdCalibration: "PR / Feel Calibration",
    bdHealth: "Health & Injury Safety Adjustment",
    bdTotal: "Total Score",
    calSkipped: "Skipped (New Runner)",
    calRaceTime: "PR Time Calibration",
    calFeel: "Feel & Recovery Calibration",
    planPreviewWeek1: "Plan Preview · Week 1",
    runShort: "Run",
    longShort: "Long",
    restShort: "Rest",
    startFlowPlanBtn: "Start My Flow Plan",
  },
};

export type TranslationDict = (typeof translations)["en"];

export function getWorkoutTypeLabel(type: WorkoutType, lang: Language): string {
  if (lang === "vi") {
    if (type === "Rest") return "Ngày nghỉ";
    if (type === "Light Walk") return "Đi bộ hồi phục";
  }
  return type;
}
