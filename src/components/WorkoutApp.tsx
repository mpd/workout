"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  CheckCircle2,
  Dumbbell,
  Gauge,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import {
  ExerciseId,
  StorageBackend,
  WeightSettings,
  WorkoutSession,
} from "@/lib/types";
import {
  formatNumber,
  getLevelForBase,
  getTotalWeight,
} from "@/lib/powerblock";
import {
  buildWorkoutSteps,
  DEFAULT_SETTINGS,
  formatColorWeight,
  formatDuration,
  formatWeight,
  getWorkoutsThisWeek,
} from "@/lib/workout";
import {
  getStorageBackend,
  loadAppState,
  saveSession,
  saveSettings,
} from "@/lib/storage";
import { triggerHaptic } from "@/lib/sound";
import { useWakeLock } from "@/lib/useWakeLock";
import { SetupScreen } from "./SetupScreen";
import { FormDiagram } from "./FormDiagram";
import { CountdownRing, RestTimer } from "./RestTimer";

type Screen = "setup" | "active" | "complete";

export function WorkoutApp() {
  const [hydrated, setHydrated] = useState(false);
  const [backend, setBackend] = useState<StorageBackend>("local");
  const [settings, setSettings] = useState<WeightSettings>(DEFAULT_SETTINGS);
  const [sessions, setSessions] = useState<WorkoutSession[]>([]);

  const [screen, setScreen] = useState<Screen>("setup");
  const [stepIndex, setStepIndex] = useState(0);
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [tempoFlags, setTempoFlags] = useState<ExerciseId[]>([]);
  const [completedSession, setCompletedSession] =
    useState<WorkoutSession | null>(null);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<string | null>(null);

  useWakeLock(screen === "active");

  useEffect(() => {
    setBackend(getStorageBackend());
    loadAppState().then(({ settings: s, sessions: hist, syncError: err }) => {
      setSettings(s);
      setSessions(hist);
      setSyncError(err);
      setHydrated(true);
    });
  }, []);

  // Passive elapsed workout timer
  useEffect(() => {
    if (screen !== "active") return;
    const interval = setInterval(() => {
      setElapsedSeconds((prev) => prev + 1);
    }, 1000);
    return () => clearInterval(interval);
  }, [screen]);

  const steps = useMemo(() => buildWorkoutSteps(settings), [settings]);
  const currentStep = steps[stepIndex];

  const handleSettingsChange = useCallback((next: WeightSettings) => {
    setSettings(next);
    saveSettings(next);
  }, []);

  const handleStart = useCallback(() => {
    setStepIndex(0);
    setElapsedSeconds(0);
    setTempoFlags([]);
    setCompletedSession(null);
    setScreen("active");
    saveSettings(settings);
  }, [settings]);

  const finishWorkout = useCallback(async () => {
    const newSession: WorkoutSession = {
      id:
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `session-${Date.now()}`,
      completedAt: new Date().toISOString(),
      durationSeconds: Math.max(1, elapsedSeconds),
      rounds: settings.rounds,
      rdlMode: settings.rdlMode,
      heavyWeight: getTotalWeight(settings.heavy, settings.adders),
      moderateWeight: getTotalWeight(settings.moderate, settings.adders),
      singleWeight: getTotalWeight(settings.single, settings.adders),
      unit: "lb",
      tempoFlags,
    };
    setCompletedSession(newSession);
    setSessions((prev) => [newSession, ...prev]);
    setSaveStatus(backend === "supabase" ? "Saving to Supabase…" : "Saved locally");
    setScreen("complete");
    triggerHaptic(80);
    const result = await saveSession(newSession);
    if (result.error) {
      setSyncError(result.error);
      setSaveStatus(`Saved locally (Supabase error: ${result.error})`);
    } else if (result.savedToCloud) {
      setSyncError(null);
      setSaveStatus("Saved to Supabase");
    } else {
      setSaveStatus("Saved locally");
    }
  }, [backend, elapsedSeconds, settings, tempoFlags]);

  const handleNext = useCallback(() => {
    triggerHaptic(20);
    if (stepIndex >= steps.length - 1) {
      finishWorkout();
      return;
    }
    setStepIndex((prev) => prev + 1);
  }, [stepIndex, steps.length, finishWorkout]);

  const handleBack = useCallback(() => {
    if (stepIndex === 0) {
      setScreen("setup");
      return;
    }
    setStepIndex((prev) => Math.max(0, prev - 1));
  }, [stepIndex]);

  const toggleTempoFlag = useCallback((id: ExerciseId) => {
    triggerHaptic(15);
    setTempoFlags((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  }, []);

  const toggleSound = useCallback(() => {
    handleSettingsChange({ ...settings, soundEnabled: !settings.soundEnabled });
  }, [handleSettingsChange, settings]);

  if (!hydrated) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-zinc-950 text-zinc-400">
        <Dumbbell className="h-7 w-7 animate-pulse text-lime-400" />
      </div>
    );
  }

  if (screen === "setup") {
    return (
      <SetupScreen
        settings={settings}
        sessions={sessions}
        backend={backend}
        syncError={syncError}
        onChange={handleSettingsChange}
        onStart={handleStart}
      />
    );
  }

  if (screen === "complete" && completedSession) {
    const weekCount = getWorkoutsThisWeek(sessions);
    const prevSession = sessions.find((s) => s.id !== completedSession.id);
    const sameUnit = prevSession?.unit === completedSession.unit;
    const renderDelta = (curr: number, prev: number | undefined) => {
      if (!sameUnit || typeof prev !== "number") return null;
      const diff = curr - prev;
      if (diff === 0) return null;
      return (
        <span
          className={`ml-1.5 text-xs font-bold ${
            diff > 0 ? "text-lime-300" : "text-amber-300"
          }`}
        >
          {diff > 0 ? `+${diff}` : diff}
        </span>
      );
    };

    return (
      <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col justify-between bg-zinc-950 px-5 py-8">
        <div className="flex flex-1 flex-col items-center justify-center text-center">
          <div className="flex h-20 w-20 items-center justify-center rounded-full bg-lime-400/15 ring-1 ring-lime-400/40">
            <CheckCircle2 className="h-11 w-11 text-lime-400" />
          </div>
          <h1 className="mt-5 text-3xl font-extrabold tracking-tight text-white">
            Saved
          </h1>
          {saveStatus && (
            <p
              className={`mt-1.5 text-xs font-medium ${
                saveStatus.includes("error")
                  ? "text-amber-300"
                  : "text-zinc-400"
              }`}
            >
              {saveStatus}
            </p>
          )}

          <div className="mt-8 grid w-full grid-cols-3 gap-2.5">
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                Time
              </p>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-white">
                {formatDuration(completedSession.durationSeconds)}
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                Rounds
              </p>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-white">
                {completedSession.rounds}
              </p>
            </div>
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-3">
              <p className="text-[11px] font-semibold uppercase tracking-wide text-zinc-400">
                This Week
              </p>
              <p className="mt-1 text-xl font-extrabold tabular-nums text-lime-300">
                {weekCount}/2
              </p>
            </div>
          </div>

          <div className="mt-4 w-full rounded-2xl border border-zinc-800 bg-zinc-900/60 p-4 text-left text-xs text-zinc-300">
            <p className="mb-2 font-bold uppercase tracking-wider text-zinc-400">
              Weights {sameUnit ? "vs. Last" : ""}
            </p>
            <div className="flex justify-between py-1">
              <span>Heavy Dual ({getLevelForBase(settings.heavy).name})</span>
              <span className="font-bold tabular-nums text-white">
                {formatWeight(
                  completedSession.heavyWeight,
                  2,
                  completedSession.unit
                )}
                {renderDelta(
                  completedSession.heavyWeight,
                  prevSession?.heavyWeight
                )}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span>Moderate Dual ({getLevelForBase(settings.moderate).name})</span>
              <span className="font-bold tabular-nums text-white">
                {formatWeight(
                  completedSession.moderateWeight,
                  2,
                  completedSession.unit
                )}
                {renderDelta(
                  completedSession.moderateWeight,
                  prevSession?.moderateWeight
                )}
              </span>
            </div>
            <div className="flex justify-between py-1">
              <span>Single ({getLevelForBase(settings.single).name})</span>
              <span className="font-bold tabular-nums text-white">
                {formatWeight(
                  completedSession.singleWeight,
                  1,
                  completedSession.unit
                )}
                {renderDelta(
                  completedSession.singleWeight,
                  prevSession?.singleWeight
                )}
              </span>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setScreen("setup")}
          className="safe-bottom flex h-16 w-full items-center justify-center rounded-2xl bg-lime-400 text-lg font-extrabold text-zinc-950 active:scale-[0.98]"
        >
          Done
        </button>
      </div>
    );
  }

  // Active Guided Workout
  const progressPct = ((stepIndex + 1) / Math.max(1, steps.length)) * 100;
  const activeBlockNumber =
    currentStep.kind === "transition"
      ? currentStep.nextBlockNumber
      : currentStep.blockNumber;

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col bg-zinc-950">
      {/* Top Bar */}
      <header className="safe-top sticky top-0 z-10 bg-zinc-950/95 px-4 pb-2 backdrop-blur">
        <div className="flex items-center justify-between">
          <button
            type="button"
            onClick={handleBack}
            aria-label="Go back"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 active:bg-zinc-800"
          >
            <ArrowLeft className="h-4 w-4" />
          </button>

          <div className="flex items-center gap-2 text-xs font-bold text-zinc-300">
            <span className="rounded-md bg-zinc-900 px-2 py-1 tabular-nums text-zinc-300">
              {formatDuration(elapsedSeconds)}
            </span>
            <span className="text-zinc-600">•</span>
            <span className="text-zinc-400">
              Block {activeBlockNumber}/3
            </span>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={toggleSound}
              aria-label="Toggle chime sound"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-300 active:bg-zinc-800"
            >
              {settings.soundEnabled ? (
                <Volume2 className="h-4 w-4 text-lime-400" />
              ) : (
                <VolumeX className="h-4 w-4 text-zinc-500" />
              )}
            </button>
            <button
              type="button"
              onClick={() => {
                if (window.confirm("Exit this workout? Progress won’t be saved.")) {
                  setScreen("setup");
                }
              }}
              aria-label="Exit workout"
              className="flex h-9 w-9 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900 text-zinc-400 active:bg-zinc-800"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>

        {/* Thin progress bar */}
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-zinc-900">
          <div
            className="h-full rounded-full bg-lime-400 transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </header>

      {/* Step Body */}
      <main className="flex flex-1 flex-col px-4 pb-28 pt-2">
        {currentStep.kind === "exercise" && (
          <div className="flex flex-1 flex-col gap-3">
            {/* Block/Round + Giant Weight Reminder */}
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="rounded-lg bg-zinc-900 px-2.5 py-1 text-xs font-extrabold text-lime-400 ring-1 ring-zinc-800">
                  {currentStep.exercise.code}
                </span>
                <span className="text-xs font-semibold text-zinc-400">
                  Round {currentStep.round} of {currentStep.totalRounds}
                </span>
              </div>

              <div
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-sm font-extrabold ring-1 ${currentStep.colorLevel.chipClass}`}
              >
                <span
                  className={`h-3 w-3 rounded-sm ${currentStep.colorLevel.swatchClass}`}
                />
                <span>
                  {formatColorWeight(
                    currentStep.colorLevel.name,
                    currentStep.weightPerBell,
                    currentStep.dumbbellCount,
                    currentStep.unit
                  )}
                </span>
                {currentStep.adders > 0 && (
                  <span className="text-[11px] font-semibold opacity-75">
                    (+{formatNumber(currentStep.adders * 2.5)})
                  </span>
                )}
              </div>
            </div>

            {/* Exercise Name & Target Reps */}
            <div>
              <h1 className="text-2xl font-extrabold leading-tight tracking-tight text-white">
                {currentStep.exercise.name}
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2">
                <span className="rounded-lg bg-zinc-800 px-2.5 py-1 text-sm font-bold text-white">
                  {currentStep.exercise.targetText}
                </span>
                <span className="text-xs font-medium text-zinc-400">
                  {currentStep.exercise.muscleGroups}
                </span>
              </div>
            </div>

            {/* Unilateral Reminder */}
            {currentStep.exercise.unilateralNote && (
              <div className="rounded-xl border border-amber-400/30 bg-amber-400/10 px-3 py-2 text-xs font-semibold text-amber-200">
                {currentStep.exercise.unilateralNote}
              </div>
            )}

            {/* Form Illustration */}
            <FormDiagram exerciseId={currentStep.exercise.id} />

            {/* Form Cues */}
            <div className="rounded-2xl border border-zinc-800 bg-zinc-900/60 p-3.5">
              <p className="mb-2 text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                Form Checklist
              </p>
              <ul className="space-y-1.5">
                {currentStep.exercise.formCues.map((cue) => (
                  <li
                    key={cue}
                    className="flex items-start gap-2 text-sm leading-snug text-zinc-200"
                  >
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-lime-400" />
                    <span>{cue}</span>
                  </li>
                ))}
              </ul>
              <p className="mt-2.5 border-t border-zinc-800 pt-2 text-xs text-zinc-400">
                <span className="font-semibold text-zinc-300">Tip:</span>{" "}
                {currentStep.exercise.avoidTip}
              </p>
            </div>

            {/* Optional 3-sec tempo toggle ("Too easy?" cueing) */}
            <div className="rounded-2xl border border-zinc-800/90 bg-zinc-900/40 p-3">
              <button
                type="button"
                onClick={() => toggleTempoFlag(currentStep.exercise.id)}
                className="flex w-full items-center justify-between gap-2 text-left"
              >
                <div className="flex items-center gap-2">
                  <Gauge
                    className={`h-4 w-4 ${
                      tempoFlags.includes(currentStep.exercise.id)
                        ? "text-sky-400"
                        : "text-zinc-500"
                    }`}
                  />
                  <span className="text-xs font-semibold text-zinc-300">
                    3s slow lower
                  </span>
                </div>
                <span
                  className={`rounded-md px-2 py-0.5 text-[10px] font-bold uppercase ${
                    tempoFlags.includes(currentStep.exercise.id)
                      ? "bg-sky-400/20 text-sky-300"
                      : "bg-zinc-800 text-zinc-500"
                  }`}
                >
                  {tempoFlags.includes(currentStep.exercise.id) ? "ON" : "OFF"}
                </span>
              </button>

              {tempoFlags.includes(currentStep.exercise.id) && (
                <div className="mt-2.5 space-y-1.5">
                  <p className="text-xs text-sky-200/90">
                    {currentStep.exercise.tempoTip}
                  </p>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-800">
                    <div className="tempo-bar h-full rounded-full bg-sky-400" />
                  </div>
                  <div className="flex justify-between text-[10px] font-medium text-zinc-500">
                    <span>Lower (3s)</span>
                    <span>Pause (1s)</span>
                    <span>Lift</span>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {currentStep.kind === "rest" && (
          <RestTimer
            key={currentStep.key}
            durationSeconds={currentStep.durationSeconds}
            nextLabel={currentStep.nextLabel}
            nextWeightText={currentStep.nextWeightText}
            nextColorLevel={currentStep.nextColorLevel}
            nextExerciseId={currentStep.nextExerciseId}
            soundEnabled={settings.soundEnabled}
            onComplete={handleNext}
          />
        )}

        {currentStep.kind === "transition" && (
          <div className="flex flex-1 flex-col items-center justify-between gap-4 py-2 text-center">
            <CountdownRing
              key={currentStep.key}
              durationSeconds={currentStep.restDurationSeconds}
              label={`Rest · Block ${currentStep.nextBlockNumber}`}
              soundEnabled={settings.soundEnabled}
              onComplete={handleNext}
              size="md"
            />

            <div className="w-full space-y-3">
              <div>
                <h1 className="text-2xl font-extrabold tracking-tight text-white">
                  {currentStep.title}
                </h1>
                <p className="mt-1 text-sm text-zinc-400">
                  {currentStep.instruction}
                </p>
              </div>

              <div className="flex w-full items-center justify-center gap-3 rounded-3xl border border-zinc-800 bg-zinc-900/80 p-4">
                <div className="flex flex-col items-center text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-zinc-500">
                    From
                  </p>
                  <div className="mt-1.5 inline-flex items-center gap-1.5 text-sm font-bold text-zinc-400 line-through">
                    <span
                      className={`h-3 w-3 rounded-sm opacity-60 ${currentStep.fromColorLevel.swatchClass}`}
                    />
                    {currentStep.fromColorLevel.name}
                  </div>
                  <p className="mt-0.5 text-xs tabular-nums text-zinc-500">
                    {currentStep.fromText}
                  </p>
                </div>

                <ArrowRight className="h-6 w-6 shrink-0 text-lime-400" />

                <div className="flex flex-col items-center text-center">
                  <p className="text-[10px] font-semibold uppercase tracking-wider text-lime-400">
                    Set To
                  </p>
                  <div
                    className={`mt-1.5 inline-flex items-center gap-2 rounded-xl px-3 py-1 text-lg font-extrabold ring-1 ${currentStep.toColorLevel.chipClass}`}
                  >
                    <span
                      className={`h-3.5 w-3.5 rounded-sm ${currentStep.toColorLevel.swatchClass}`}
                    />
                    {currentStep.toColorLevel.name}
                  </div>
                  <p className="mt-1 text-sm font-bold tabular-nums text-white">
                    {currentStep.toText}
                    {currentStep.adders > 0 && (
                      <span className="ml-1 text-xs font-medium text-zinc-400">
                        ({currentStep.adders} add)
                      </span>
                    )}
                  </p>
                </div>
              </div>

              <div className="w-full rounded-2xl border border-zinc-800 bg-zinc-900/50 px-4 py-3 text-left">
                <p className="text-[11px] font-bold uppercase tracking-wider text-zinc-400">
                  Up Next · Block {currentStep.nextBlockNumber} ({currentStep.nextBlockTitle})
                </p>
                <p className="mt-0.5 text-base font-bold text-white">
                  {currentStep.nextExerciseName}
                </p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Fixed Bottom Thumb Button */}
      <div className="safe-bottom fixed inset-x-0 bottom-0 mx-auto w-full max-w-md border-t border-zinc-800/80 bg-zinc-950/95 px-4 pt-3 backdrop-blur">
        <button
          type="button"
          onClick={handleNext}
          className="flex h-16 w-full items-center justify-center gap-2 rounded-2xl bg-lime-400 text-lg font-extrabold tracking-tight text-zinc-950 shadow-lg shadow-lime-400/15 transition active:scale-[0.98] active:bg-lime-300"
        >
          <span>
            {currentStep.kind === "exercise"
              ? currentStep.isLastInWorkout
                ? "Finish"
                : "Next"
              : "Skip rest"}
          </span>
          <ArrowRight className="h-6 w-6" />
        </button>
      </div>
    </div>
  );
}
