"use client";

import { useEffect, useRef, useState } from "react";
import { FormDiagram } from "./FormDiagram";
import { ExerciseId } from "@/lib/types";
import { playRestCompleteChime, triggerHaptic } from "@/lib/sound";

interface RestTimerProps {
  durationSeconds: number;
  nextLabel: string;
  nextWeightText: string;
  nextExerciseId: ExerciseId;
  soundEnabled: boolean;
  onComplete: () => void;
}

export function RestTimer({
  durationSeconds,
  nextLabel,
  nextWeightText,
  nextExerciseId,
  soundEnabled,
  onComplete,
}: RestTimerProps) {
  const [totalSeconds, setTotalSeconds] = useState(durationSeconds);
  const [remaining, setRemaining] = useState(durationSeconds);
  const finishedRef = useRef(false);

  useEffect(() => {
    setTotalSeconds(durationSeconds);
    setRemaining(durationSeconds);
    finishedRef.current = false;
  }, [durationSeconds]);

  useEffect(() => {
    if (remaining <= 0) {
      if (!finishedRef.current) {
        finishedRef.current = true;
        if (soundEnabled) playRestCompleteChime();
        triggerHaptic(60);
        const timeout = setTimeout(() => onComplete(), 250);
        return () => clearTimeout(timeout);
      }
      return;
    }

    const interval = setInterval(() => {
      setRemaining((prev) => Math.max(0, prev - 1));
    }, 1000);

    return () => clearInterval(interval);
  }, [remaining, onComplete, soundEnabled]);

  const adjust = (delta: number) => {
    setRemaining((prev) => Math.max(5, prev + delta));
    setTotalSeconds((prev) => Math.max(5, prev + delta));
    triggerHaptic(15);
  };

  const radius = 86;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(0, Math.min(1, remaining / Math.max(1, totalSeconds)));
  const dashOffset = circumference * (1 - progress);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const timeText = mins > 0 ? `${mins}:${secs.toString().padStart(2, "0")}` : `${secs}`;

  return (
    <div className="flex flex-1 flex-col items-center justify-between gap-4 py-2">
      <div className="flex flex-col items-center">
        <span className="text-xs font-semibold uppercase tracking-widest text-sky-400">
          Rest &amp; Recover
        </span>

        {/* Countdown ring */}
        <div className="relative mt-4 flex h-52 w-52 items-center justify-center">
          <svg className="h-52 w-52 -rotate-90" viewBox="0 0 200 200">
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#27272a"
              strokeWidth="12"
            />
            <circle
              cx="100"
              cy="100"
              r={radius}
              fill="none"
              stroke="#38bdf8"
              strokeWidth="12"
              strokeLinecap="round"
              strokeDasharray={circumference}
              strokeDashoffset={dashOffset}
              className="transition-[stroke-dashoffset] duration-700 ease-linear"
            />
          </svg>
          <div className="absolute flex flex-col items-center">
            <span className="text-6xl font-bold tabular-nums tracking-tight text-white">
              {timeText}
            </span>
            <span className="mt-0.5 text-xs font-medium uppercase tracking-wider text-zinc-400">
              {mins > 0 ? "min : sec" : "seconds"}
            </span>
          </div>
        </div>

        {/* Tiny adjusters */}
        <div className="mt-3 flex items-center gap-3">
          <button
            type="button"
            onClick={() => adjust(-15)}
            className="rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 active:scale-95 active:bg-zinc-800"
          >
            −15s
          </button>
          <button
            type="button"
            onClick={() => adjust(15)}
            className="rounded-full border border-zinc-800 bg-zinc-900 px-3.5 py-1.5 text-xs font-semibold text-zinc-300 active:scale-95 active:bg-zinc-800"
          >
            +15s
          </button>
        </div>
      </div>

      {/* Next up preview */}
      <div className="w-full space-y-2 rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Up Next
            </p>
            <p className="text-base font-bold text-white">{nextLabel}</p>
          </div>
          <span className="shrink-0 rounded-xl bg-lime-400/15 px-3 py-1.5 text-sm font-bold text-lime-300 ring-1 ring-lime-400/30">
            {nextWeightText}
          </span>
        </div>
        <FormDiagram exerciseId={nextExerciseId} compact />
      </div>
    </div>
  );
}
