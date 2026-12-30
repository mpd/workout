"use client";

import { useState } from "react";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Dumbbell,
  History,
  Minus,
  Plus,
} from "lucide-react";
import { StorageBackend, WeightSettings, WorkoutSession } from "@/lib/types";
import {
  formatDuration,
  formatWeight,
  getWorkoutsThisWeek,
} from "@/lib/workout";
import { triggerHaptic } from "@/lib/sound";

interface SetupScreenProps {
  settings: WeightSettings;
  sessions: WorkoutSession[];
  backend: StorageBackend;
  onChange: (next: WeightSettings) => void;
  onStart: () => void;
}

interface WeightRowProps {
  label: string;
  subtitle: string;
  value: number;
  lastValue?: number;
  lastUnit?: "lb" | "kg";
  count: 1 | 2;
  unit: "lb" | "kg";
  accent: string;
  onChange: (v: number) => void;
}

function DeltaBadge({
  current,
  previous,
}: {
  current: number;
  previous: number;
}) {
  const diff = current - previous;
  if (diff === 0) return null;
  const positive = diff > 0;
  return (
    <span
      className={`rounded px-1.5 py-0.5 text-[10px] font-bold tabular-nums ${
        positive
          ? "bg-lime-400/15 text-lime-300"
          : "bg-amber-400/15 text-amber-300"
      }`}
    >
      {positive ? `+${diff}` : diff}
    </span>
  );
}

function WeightRow({
  label,
  subtitle,
  value,
  lastValue,
  lastUnit,
  count,
  unit,
  accent,
  onChange,
}: WeightRowProps) {
  const step = unit === "lb" ? 5 : 2;
  const min = unit === "lb" ? 5 : 2;
  const max = unit === "lb" ? 130 : 60;

  const update = (delta: number) => {
    const next = Math.max(min, Math.min(max, value + delta));
    onChange(next);
    triggerHaptic(12);
  };

  const canCompare = typeof lastValue === "number" && lastUnit === unit;

  return (
    <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-800 bg-zinc-900/80 p-3.5">
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2">
          <span className={`h-2 w-2 rounded-full ${accent}`} />
          <p className="text-sm font-bold text-white">{label}</p>
          {canCompare && <DeltaBadge current={value} previous={lastValue} />}
        </div>
        <p className="mt-0.5 text-xs text-zinc-400">{subtitle}</p>
        {canCompare && (
          <p className="mt-0.5 text-[11px] tabular-nums text-zinc-500">
            Last: {lastValue} {unit}
          </p>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={() => update(-step)}
          aria-label={`Decrease ${label}`}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800 text-zinc-100 active:scale-95 active:bg-zinc-700"
        >
          <Minus className="h-5 w-5" />
        </button>

        <div className="w-[74px] text-center">
          <div className="text-xl font-extrabold tabular-nums text-white">
            {value}
            <span className="ml-0.5 text-xs font-semibold text-zinc-400">
              {unit}
            </span>
          </div>
          <div className="text-[10px] font-medium uppercase tracking-wide text-zinc-500">
            {count === 2 ? "× 2" : "× 1"}
          </div>
        </div>

        <button
          type="button"
          onClick={() => update(step)}
          aria-label={`Increase ${label}`}
          className="flex h-11 w-11 items-center justify-center rounded-xl border border-zinc-700 bg-zinc-800 text-zinc-100 active:scale-95 active:bg-zinc-700"
        >
          <Plus className="h-5 w-5" />
        </button>
      </div>
    </div>
  );
}

function formatWeightWithDelta(
  weight: number,
  prevWeight: number | undefined,
  sameUnit: boolean
) {
  if (!sameUnit || typeof prevWeight !== "number") return `${weight}`;
  const diff = weight - prevWeight;
  if (diff === 0) return `${weight}`;
  return `${weight} (${diff > 0 ? `+${diff}` : diff})`;
}

export function SetupScreen({
  settings,
  sessions,
  backend,
  onChange,
  onStart,
}: SetupScreenProps) {
  const [showHistory, setShowHistory] = useState(true);
  const weekCount = getWorkoutsThisWeek(sessions);
  const lastSession = sessions[0];

  const handleUnitToggle = () => {
    const nextUnit = settings.unit === "lb" ? "kg" : "lb";
    const convert = (w: number) =>
      nextUnit === "kg"
        ? Math.max(2, Math.round((w * 0.453592) / 2) * 2)
        : Math.max(5, Math.round((w / 0.453592) / 5) * 5);

    onChange({
      ...settings,
      unit: nextUnit,
      heavy: convert(settings.heavy),
      moderate: convert(settings.moderate),
      single: convert(settings.single),
    });
  };

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-zinc-950">
      {/* Header */}
      <header className="safe-top flex items-center justify-between px-4 pb-3">
        <div>
          <div className="flex items-center gap-2 text-lime-400">
            <Dumbbell className="h-5 w-5" />
            <h1 className="text-xl font-extrabold tracking-tight text-white">
              PowerBlock Full Body
            </h1>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-bold tabular-nums text-zinc-300">
            {weekCount}/2 this week
          </span>
          <button
            type="button"
            onClick={handleUnitToggle}
            className="rounded-lg border border-zinc-800 bg-zinc-900 px-2.5 py-1.5 text-xs font-bold uppercase text-zinc-300 active:bg-zinc-800"
          >
            {settings.unit}
          </button>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 space-y-4 overflow-y-auto px-4 pb-28">
        {/* The 3 Weights */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between px-0.5">
            <h2 className="text-xs font-bold uppercase tracking-wider text-zinc-400">
              Weights
            </h2>
            <span className="text-[11px] font-medium text-zinc-500">
              {lastSession
                ? `Prefilled from ${new Date(
                    lastSession.completedAt
                  ).toLocaleDateString(undefined, {
                    month: "short",
                    day: "numeric",
                  })}`
                : backend === "supabase"
                ? "Supabase"
                : "Local"}
            </span>
          </div>

          <WeightRow
            label="Heavy Dual"
            subtitle="RDL · Bent-Over Row"
            value={settings.heavy}
            lastValue={lastSession?.heavyWeight}
            lastUnit={lastSession?.unit}
            count={2}
            unit={settings.unit}
            accent="bg-lime-400"
            onChange={(heavy) => onChange({ ...settings, heavy })}
          />

          <WeightRow
            label="Moderate Dual"
            subtitle="Floor Press · Overhead Press"
            value={settings.moderate}
            lastValue={lastSession?.moderateWeight}
            lastUnit={lastSession?.unit}
            count={2}
            unit={settings.unit}
            accent="bg-sky-400"
            onChange={(moderate) => onChange({ ...settings, moderate })}
          />

          <WeightRow
            label="Single"
            subtitle="Goblet Squat · Suitcase Carry"
            value={settings.single}
            lastValue={lastSession?.singleWeight}
            lastUnit={lastSession?.unit}
            count={1}
            unit={settings.unit}
            accent="bg-amber-400"
            onChange={(single) => onChange({ ...settings, single })}
          />
        </section>

        {/* Options */}
        <div className="grid grid-cols-2 gap-2.5">
          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-2.5">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
              Rounds
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              {([2, 3] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => {
                    onChange({ ...settings, rounds: r });
                    triggerHaptic(10);
                  }}
                  className={`rounded-xl py-2 text-xs font-bold transition ${
                    settings.rounds === r
                      ? "bg-white text-zinc-950"
                      : "bg-zinc-800/80 text-zinc-300"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-2.5">
            <p className="mb-2 text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
              RDL
            </p>
            <div className="grid grid-cols-2 gap-1.5">
              <button
                type="button"
                onClick={() => {
                  onChange({ ...settings, rdlMode: "two-leg" });
                  triggerHaptic(10);
                }}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  settings.rdlMode === "two-leg"
                    ? "bg-white text-zinc-950"
                    : "bg-zinc-800/80 text-zinc-300"
                }`}
              >
                2-Leg
              </button>
              <button
                type="button"
                onClick={() => {
                  onChange({ ...settings, rdlMode: "kickstand" });
                  triggerHaptic(10);
                }}
                className={`rounded-xl py-2 text-xs font-bold transition ${
                  settings.rdlMode === "kickstand"
                    ? "bg-white text-zinc-950"
                    : "bg-zinc-800/80 text-zinc-300"
                }`}
              >
                Kickstand
              </button>
            </div>
          </div>
        </div>

        {/* History */}
        {sessions.length > 0 && (
          <section className="rounded-2xl border border-zinc-800 bg-zinc-900/50">
            <button
              type="button"
              onClick={() => setShowHistory((s) => !s)}
              className="flex w-full items-center justify-between px-4 py-3 text-left"
            >
              <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-zinc-300">
                <History className="h-4 w-4 text-zinc-400" />
                History ({sessions.length})
              </div>
              {showHistory ? (
                <ChevronUp className="h-4 w-4 text-zinc-400" />
              ) : (
                <ChevronDown className="h-4 w-4 text-zinc-400" />
              )}
            </button>

            {showHistory && (
              <div className="divide-y divide-zinc-800/80 border-t border-zinc-800 px-4">
                {sessions.slice(0, 8).map((s, idx) => {
                  const prev = sessions[idx + 1];
                  const sameUnit = prev?.unit === s.unit;
                  const d = new Date(s.completedAt);
                  const dateLabel = d.toLocaleDateString(undefined, {
                    weekday: "short",
                    month: "short",
                    day: "numeric",
                  });
                  const improved =
                    sameUnit &&
                    prev &&
                    (s.heavyWeight > prev.heavyWeight ||
                      s.moderateWeight > prev.moderateWeight ||
                      s.singleWeight > prev.singleWeight);

                  return (
                    <div
                      key={s.id}
                      className="flex items-center justify-between gap-2 py-2.5 text-xs"
                    >
                      <div>
                        <p className="font-semibold text-zinc-200">
                          {dateLabel}
                        </p>
                        <p className="text-zinc-500">
                          {s.rounds}r ·{" "}
                          {s.rdlMode === "kickstand" ? "Kickstand" : "2-Leg"} ·{" "}
                          {formatDuration(s.durationSeconds)}
                        </p>
                      </div>
                      <div className="text-right tabular-nums">
                        <div
                          className={
                            improved
                              ? "font-semibold text-lime-300"
                              : "text-zinc-300"
                          }
                        >
                          {formatWeightWithDelta(
                            s.heavyWeight,
                            prev?.heavyWeight,
                            sameUnit
                          )}{" "}
                          /{" "}
                          {formatWeightWithDelta(
                            s.moderateWeight,
                            prev?.moderateWeight,
                            sameUnit
                          )}{" "}
                          /{" "}
                          {formatWeightWithDelta(
                            s.singleWeight,
                            prev?.singleWeight,
                            sameUnit
                          )}{" "}
                          <span className="text-zinc-500">{s.unit}</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        )}
      </main>

      {/* Fixed Start Button */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 mx-auto w-full max-w-md border-t border-zinc-800/80 bg-zinc-950/95 px-4 pt-3 backdrop-blur">
        <div className="mb-2 flex items-center justify-center gap-2 text-xs text-zinc-400">
          <span>Block 1:</span>
          <span className="font-bold text-lime-300">
            {formatWeight(settings.heavy, 2, settings.unit)}
          </span>
        </div>
        <button
          type="button"
          onClick={() => {
            triggerHaptic(25);
            onStart();
          }}
          className="flex h-16 w-full items-center justify-center gap-2 rounded-2xl bg-lime-400 text-lg font-extrabold tracking-tight text-zinc-950 shadow-lg shadow-lime-400/15 transition active:scale-[0.98] active:bg-lime-300"
        >
          <span>Start</span>
          <ArrowRight className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}
