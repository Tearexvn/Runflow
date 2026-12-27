import { PaceZone, RaceTimeEntry, TargetDistance } from "./types";

const DISTANCE_KM: Record<TargetDistance, number> = {
  "5K": 5,
  "10K": 10,
  "21K": 21.0975,
  "42K": 42.195,
};

export interface ReferencePaceZones {
  equivalent5kSecPerKm: number;
  recovery: string;
  easy: string;
  long: string;
  tempo: string;
  interval: string;
  repetition: string;
}

function formatPace(secPerKm: number): string {
  const rounded = Math.round(secPerKm);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${mins}:${String(secs).padStart(2, "0")}`;
}

function formatRange(fastSec: number, slowSec: number): string {
  return `${formatPace(fastSec)}–${formatPace(slowSec)} /km`;
}

/**
 * Uses Riegel's formula (T2 = T1 * (D2/D1)^1.06) to normalize any entered PR
 * into an equivalent 5K pace (sec/km), then derives Jack Daniels-aligned
 * training pace ranges (min/km).
 *
 * Returns null if no valid PR data exists so the UI can cleanly omit Pace.
 */
export function calculatePaceZonesFromPRs(
  raceTimes?: Partial<Record<TargetDistance, RaceTimeEntry>>
): ReferencePaceZones | null {
  if (!raceTimes) return null;

  let best5kSecPerKm: number | null = null;

  for (const [distKey, entry] of Object.entries(raceTimes) as Array<
    [TargetDistance, RaceTimeEntry | undefined]
  >) {
    if (!entry) continue;
    const totalSec = entry.hours * 3600 + entry.minutes * 60 + entry.seconds;
    if (totalSec <= 0) continue;

    const distKm = DISTANCE_KM[distKey];
    // Convert entered race time to equivalent 5K time via Riegel exponent 1.06
    const eq5kTotalSec = totalSec * Math.pow(5 / distKm, 1.06);
    const eq5kSecPerKm = eq5kTotalSec / 5;

    // Guard against implausible extreme values (< 2:30/km or > 12:00/km)
    if (eq5kSecPerKm < 150 || eq5kSecPerKm > 720) continue;

    if (best5kSecPerKm === null || eq5kSecPerKm < best5kSecPerKm) {
      best5kSecPerKm = eq5kSecPerKm;
    }
  }

  if (best5kSecPerKm === null) return null;

  const base = best5kSecPerKm;
  return {
    equivalent5kSecPerKm: base,
    recovery: formatRange(base * 1.28, base * 1.36),
    easy: formatRange(base * 1.2, base * 1.28),
    long: formatRange(base * 1.18, base * 1.26),
    tempo: formatRange(base * 1.05, base * 1.09),
    interval: formatRange(base * 0.98, base * 1.02),
    repetition: formatRange(base * 0.92, base * 0.96),
  };
}

export function getPaceForZone(
  zones: ReferencePaceZones | null,
  paceZone: PaceZone
): string | null {
  if (!zones || paceZone === "none") return null;
  return zones[paceZone];
}
