export type PowerBlockColor = "Empty" | "Black" | "White" | "Purple" | "Green";
export type AdderCount = 0 | 1 | 2;

export interface PowerBlockLevel {
  base: number;
  name: PowerBlockColor;
  swatchClass: string;
  chipClass: string;
}

export const POWERBLOCK_LEVELS: PowerBlockLevel[] = [
  {
    base: 5,
    name: "Empty",
    swatchClass: "bg-zinc-600 border border-zinc-400/60",
    chipClass: "bg-zinc-800/90 text-zinc-200 ring-zinc-600",
  },
  {
    base: 15,
    name: "Black",
    swatchClass: "bg-zinc-950 border border-zinc-300",
    chipClass: "bg-zinc-900 text-zinc-100 ring-zinc-400/70",
  },
  {
    base: 25,
    name: "White",
    swatchClass: "bg-white border border-zinc-300",
    chipClass: "bg-white/15 text-white ring-white/50",
  },
  {
    base: 35,
    name: "Purple",
    swatchClass: "bg-purple-500 border border-purple-300",
    chipClass: "bg-purple-500/20 text-purple-200 ring-purple-400/50",
  },
  {
    base: 45,
    name: "Green",
    swatchClass: "bg-emerald-500 border border-emerald-300",
    chipClass: "bg-emerald-500/20 text-emerald-200 ring-emerald-400/50",
  },
];

export const BASE_MIN = 5;
export const BASE_MAX = 45;
export const BASE_STEP = 10;

export function snapToBaseWeight(weight: number): number {
  const clamped = Math.max(BASE_MIN, Math.min(BASE_MAX, weight));
  const steps = Math.round((clamped - BASE_MIN) / BASE_STEP);
  return BASE_MIN + Math.max(0, Math.min(POWERBLOCK_LEVELS.length - 1, steps)) * BASE_STEP;
}

export function getLevelForBase(baseWeight: number): PowerBlockLevel {
  const snapped = snapToBaseWeight(baseWeight);
  return (
    POWERBLOCK_LEVELS.find((l) => l.base === snapped) ?? POWERBLOCK_LEVELS[0]
  );
}

export function getTotalWeight(baseWeight: number, adders: AdderCount): number {
  return snapToBaseWeight(baseWeight) + adders * 2.5;
}

export function formatNumber(n: number): string {
  return Number.isInteger(n) ? `${n}` : n.toFixed(1);
}

export function splitTotalWeight(
  totalWeight: number,
  adders: AdderCount
): { base: number; total: number; level: PowerBlockLevel } {
  const rawBase = totalWeight - adders * 2.5;
  const base = snapToBaseWeight(rawBase);
  return {
    base,
    total: totalWeight,
    level: getLevelForBase(base),
  };
}

/**
 * Given a saved total weight from workout_sessions (e.g. 35, 37.5, 40, 45),
 * infer the PowerBlock color base and adder count cleanly.
 */
export function inferBaseAndAdders(weights: number[]): {
  bases: number[];
  adders: AdderCount;
} {
  const remainderCounts = new Map<number, number>();
  for (const w of weights) {
    const rem = ((w - BASE_MIN) % BASE_STEP + BASE_STEP) % BASE_STEP;
    const roundedRem = Math.round(rem * 2) / 2;
    if (roundedRem === 0 || roundedRem === 2.5 || roundedRem === 5) {
      remainderCounts.set(roundedRem, (remainderCounts.get(roundedRem) ?? 0) + 1);
    }
  }

  let bestRem = 0;
  let bestCount = -1;
  for (const [rem, count] of remainderCounts.entries()) {
    if (count > bestCount) {
      bestCount = count;
      bestRem = rem;
    }
  }

  const adders: AdderCount =
    bestRem === 5 ? 2 : bestRem === 2.5 ? 1 : 0;

  const bases = weights.map((w) => snapToBaseWeight(w - adders * 2.5));
  return { bases, adders };
}
