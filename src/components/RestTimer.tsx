"use client";

import { useEffect, useRef, useState } from "react";
import { FormDiagram } from "./FormDiagram";
import { ExerciseId } from "@/lib/types";
import { PowerBlockLevel } from "@/lib/powerblock";
import { playRestCompleteChime, triggerHaptic } from "@/lib/sound";

interface CountdownRingProps {
  durationSeconds: number;
  label?: string;
  soundEnabled: boolean;
  onComplete: () => void;
  size?: "md" | "lg";
}

export function CountdownRing({
  durationSeconds,
  label = "Rest",
  soundEnabled,
  onComplete,
  size = "lg",
}: CountdownRingProps) {
  const [totalSeconds, setTotalSeconds] = useState(durationSeconds);
  const [remaining, setRemaining] = useState(durationSeconds);

  const endTimeRef = useRef<number>(Date.now() + durationSeconds * 1000);
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  const soundEnabledRef = useRef(soundEnabled);

  useEffect(() => {
    onCompleteRef.current = onComplete;
  }, [onComplete]);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  useEffect(() => {
    endTimeRef.current = Date.now() + durationSeconds * 1000;
    finishedRef.current = false;
    setTotalSeconds(durationSeconds);
    setRemaining(durationSeconds);

    let finishTimeout: ReturnType<typeof setTimeout> | null = null;

    const tick = () => {
      const msLeft = endTimeRef.current - Date.now();
      const secsLeft = Math.max(0, Math.ceil(msLeft / 1000));
      setRemaining(secsLeft);

      if (msLeft <= 0 && !finishedRef.current) {
        finishedRef.current = true;
        if (soundEnabledRef.current) playRestCompleteChime();
        triggerHaptic(60);
        finishTimeout = setTimeout(() => onCompleteRef.current(), 250);
      }
    };

    const interval = setInterval(tick, 250);
    return () => {
      clearInterval(interval);
      if (finishTimeout) clearTimeout(finishTimeout);
    };
  }, [durationSeconds]);

  const adjust = (delta: number) => {
    const now = Date.now();
    const minEnd = now + 5000;
    endTimeRef.current = Math.max(minEnd, endTimeRef.current + delta * 1000);
    const nextRemaining = Math.max(
      5,
      Math.ceil((endTimeRef.current - now) / 1000)
    );
    setRemaining(nextRemaining);
    setTotalSeconds((prev) => Math.max(nextRemaining, prev + delta));
    triggerHaptic(15);
  };

  const isCompact = size === "md";
  const boxClass = isCompact ? "h-40 w-40" : "h-52 w-52";
  const radius = 86;
  const circumference = 2 * Math.PI * radius;
  const progress = Math.max(
    0,
    Math.min(1, remaining / Math.max(1, totalSeconds))
  );
  const dashOffset = circumference * (1 - progress);

  const mins = Math.floor(remaining / 60);
  const secs = remaining % 60;
  const timeText =
    mins > 0 ? `${mins}:${secs.toString().padStart(2, "0")}` : `${secs}`;

  return (
    <div className="flex flex-col items-center">
      <span className="text-xs font-semibold uppercase tracking-widest text-sky-400">
        {label}
      </span>

      <div className={`relative mt-3 flex items-center justify-center ${boxClass}`}>
        <svg className={`-rotate-90 ${boxClass}`} viewBox="0 0 200 200">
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
            className="transition-[stroke-dashoffset] duration-300 ease-linear"
          />
        </svg>
        <div className="absolute flex flex-col items-center">
          <span
            className={`${
              isCompact ? "text-5xl" : "text-6xl"
            } font-bold tabular-nums tracking-tight text-white`}
          >
            {timeText}
          </span>
          <span className="mt-0.5 text-[11px] font-medium uppercase tracking-wider text-zinc-400">
            {mins > 0 ? "min : sec" : "seconds"}
          </span>
        </div>
      </div>

      <div className="mt-2.5 flex items-center gap-3">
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
  );
}

interface RestTimerProps {
  durationSeconds: number;
  nextLabel: string;
  nextWeightText: string;
  nextColorLevel: PowerBlockLevel;
  nextExerciseId: ExerciseId;
  soundEnabled: boolean;
  onComplete: () => void;
}

export function RestTimer({
  durationSeconds,
  nextLabel,
  nextWeightText,
  nextColorLevel,
  nextExerciseId,
  soundEnabled,
  onComplete,
}: RestTimerProps) {
  return (
    <div className="flex flex-1 flex-col items-center justify-between gap-4 py-2">
      <CountdownRing
        durationSeconds={durationSeconds}
        soundEnabled={soundEnabled}
        onComplete={onComplete}
      />

      <div className="w-full space-y-2 rounded-2xl border border-zinc-800/90 bg-zinc-900/60 p-3.5">
        <div className="flex items-center justify-between gap-2">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-zinc-400">
              Up Next
            </p>
            <p className="text-base font-bold text-white">{nextLabel}</p>
          </div>
          <span
            className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-bold ring-1 ${nextColorLevel.chipClass}`}
          >
            <span
              className={`h-2.5 w-2.5 rounded-sm ${nextColorLevel.swatchClass}`}
            />
            {nextWeightText}
          </span>
        </div>
        <FormDiagram exerciseId={nextExerciseId} compact />
      </div>
    </div>
  );
}
