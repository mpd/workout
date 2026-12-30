import {
  formatNumber,
  getLevelForBase,
  getTotalWeight,
} from "./powerblock";
import {
  ExerciseMeta,
  ExerciseId,
  WeightSettings,
  WorkoutStep,
} from "./types";

export const DEFAULT_SETTINGS: WeightSettings = {
  heavy: 35, // Purple
  moderate: 25, // White
  single: 45, // Green
  adders: 0,
  unit: "lb",
  rounds: 3,
  rdlMode: "two-leg",
  soundEnabled: true,
};

export const EXERCISES: Record<ExerciseId, ExerciseMeta> = {
  "rdl-two-leg": {
    id: "rdl-two-leg",
    code: "1A",
    name: "Romanian Deadlift (RDL)",
    shortName: "Two-Leg RDL",
    block: "heavy",
    dumbbellCount: 2,
    muscleGroups: "Hamstrings, Glutes",
    targetText: "8–10 reps",
    restSeconds: 60,
    formCues: [
      "Soft bend in knees, spine flat & braced",
      "Push hips straight back as bells slide down thighs",
      "Stop when you feel a deep hamstring stretch (mid-shin)",
      "Drive hips forward and squeeze glutes to stand tall",
    ],
    avoidTip: "Don’t round your lower back or let the bells drift away from your legs.",
    tempoTip: "Lower slowly for 3 full seconds, pause 1 sec at bottom, stand briskly.",
  },
  "rdl-kickstand": {
    id: "rdl-kickstand",
    code: "1A",
    name: "Kickstand (B-Stance) RDL",
    shortName: "Kickstand RDL",
    block: "heavy",
    dumbbellCount: 2,
    muscleGroups: "Hamstrings, Glutes (Unilateral)",
    targetText: "8–10 reps / side",
    unilateralNote: "Start on LEFT leg. Match that exact rep count on RIGHT.",
    restSeconds: 60,
    formCues: [
      "Back toe rests 2–3 in behind heel for light balance (10–20% load)",
      "Front leg carries 80–90% of the weight with a soft knee",
      "Hinge hips straight back, keeping shoulders and hips square",
      "Drive through the front heel and glute to return tall",
    ],
    avoidTip: "Don’t twist your torso or push off the back toe.",
    tempoTip: "3-second controlled lower on the front leg; keep hips level.",
  },
  "bent-over-row": {
    id: "bent-over-row",
    code: "1B",
    name: "Two-Arm Bent-Over Row",
    shortName: "Bent-Over Row",
    block: "heavy",
    dumbbellCount: 2,
    muscleGroups: "Upper Back, Lats, Biceps",
    targetText: "8–10 reps",
    restSeconds: 75,
    formCues: [
      "Hinge forward ~45° with a flat back and tight core",
      "Let arms hang straight down below your shoulders",
      "Pull elbows back toward your hips, squeezing shoulder blades",
      "Lower smoothly until arms are fully extended",
    ],
    avoidTip: "Don’t shrug your shoulders toward your ears or jerk with momentum.",
    tempoTip: "Hold the squeeze at the top for 1 sec, lower for 3 full seconds.",
  },
  "floor-press": {
    id: "floor-press",
    code: "2A",
    name: "Dumbbell Floor Press",
    shortName: "Floor Press",
    block: "moderate",
    dumbbellCount: 2,
    muscleGroups: "Chest, Triceps",
    targetText: "10–12 reps",
    restSeconds: 60,
    formCues: [
      "Lie on your back, knees bent, feet planted flat",
      "Tuck elbows at a ~45° angle (not flared straight out)",
      "Lower until the backs of your upper arms gently touch the floor",
      "Press straight up and lock out softly over mid-chest",
    ],
    avoidTip: "Don’t bounce your elbows hard off the floor.",
    tempoTip: "Take 3 seconds on the way down and pause cleanly on the floor.",
  },
  "overhead-press": {
    id: "overhead-press",
    code: "2B",
    name: "Dumbbell Overhead Press",
    shortName: "Overhead Press",
    block: "moderate",
    dumbbellCount: 2,
    muscleGroups: "Shoulders, Triceps",
    targetText: "10–12 reps",
    restSeconds: 75,
    formCues: [
      "Stand tall, squeeze glutes and brace your ribs down",
      "Start with bells at shoulder height, elbows slightly forward",
      "Press straight up until biceps finish near your ears",
      "Lower with control back to shoulder height",
    ],
    avoidTip: "Don’t arch your lower back—use a slight push-press dip only if needed.",
    tempoTip: "Lower strictly for 3 seconds without leaning back.",
  },
  "goblet-squat": {
    id: "goblet-squat",
    code: "3A",
    name: "Goblet Squat",
    shortName: "Goblet Squat",
    block: "single",
    dumbbellCount: 1,
    muscleGroups: "Quads, Glutes, Core",
    targetText: "10–12 reps",
    restSeconds: 45,
    formCues: [
      "Hold one PowerBlock vertically against your upper chest",
      "Feet slightly wider than shoulder-width, toes turned out slightly",
      "Sit straight down between your knees while keeping chest tall",
      "Drive through whole feet to stand up and squeeze glutes",
    ],
    avoidTip: "Don’t let your knees cave inward or heels lift off the floor.",
    tempoTip: "3 seconds down, 1-second pause at the bottom, drive up strong.",
  },
  "suitcase-carry": {
    id: "suitcase-carry",
    code: "3B",
    name: "Suitcase Carry",
    shortName: "Suitcase Carry",
    block: "single",
    dumbbellCount: 1,
    muscleGroups: "Core, Obliques, Grip",
    targetText: "30–40 steps / side",
    unilateralNote: "Start in LEFT hand. Switch to RIGHT and match exact steps.",
    restSeconds: 60,
    formCues: [
      "Hold one dumbbell at your side like a heavy suitcase",
      "Stand dead-straight—resist leaning toward or away from the weight",
      "Keep shoulders level, chest proud, and core braced",
      "Take slow, controlled steps with steady breathing",
    ],
    avoidTip: "Don’t hike your weighted shoulder or rush your steps.",
    tempoTip: "Slow down your stride—deliberate heel-to-toe steps increase core work.",
  },
};

export function formatWeight(
  weight: number,
  dumbbellCount: 1 | 2,
  unit: "lb" | "kg"
): string {
  const w = formatNumber(weight);
  return dumbbellCount === 2 ? `2 × ${w} ${unit}` : `1 × ${w} ${unit}`;
}

export function formatColorWeight(
  colorName: string,
  totalWeight: number,
  dumbbellCount: 1 | 2,
  unit: "lb" | "kg"
): string {
  const w = formatNumber(totalWeight);
  const count = dumbbellCount === 2 ? "2×" : "1×";
  return `${count} ${colorName} · ${w} ${unit}`;
}

export function buildWorkoutSteps(settings: WeightSettings): WorkoutStep[] {
  const steps: WorkoutStep[] = [];
  const { heavy, moderate, single, adders, unit, rounds, rdlMode } = settings;

  const heavyLevel = getLevelForBase(heavy);
  const moderateLevel = getLevelForBase(moderate);
  const singleLevel = getLevelForBase(single);

  const heavyTotal = getTotalWeight(heavy, adders);
  const moderateTotal = getTotalWeight(moderate, adders);
  const singleTotal = getTotalWeight(single, adders);

  const rdl = EXERCISES[rdlMode === "kickstand" ? "rdl-kickstand" : "rdl-two-leg"];
  const row = EXERCISES["bent-over-row"];
  const floorPress = EXERCISES["floor-press"];
  const ohp = EXERCISES["overhead-press"];
  const goblet = EXERCISES["goblet-squat"];
  const carry = EXERCISES["suitcase-carry"];

  // Block 1: Heavy Dual
  for (let r = 1; r <= rounds; r++) {
    steps.push({
      kind: "exercise",
      key: `b1-r${r}-1a`,
      block: "heavy",
      blockNumber: 1,
      blockTitle: "Heavy Dual",
      round: r,
      totalRounds: rounds,
      exercise: rdl,
      weightPerBell: heavyTotal,
      colorLevel: heavyLevel,
      adders,
      dumbbellCount: 2,
      unit,
      restAfterSeconds: rdl.restSeconds,
      isLastInWorkout: false,
    });
    steps.push({
      kind: "rest",
      key: `b1-r${r}-rest1`,
      durationSeconds: rdl.restSeconds,
      blockNumber: 1,
      nextLabel: `1B · ${row.shortName}`,
      nextWeightText: formatColorWeight(heavyLevel.name, heavyTotal, 2, unit),
      nextColorLevel: heavyLevel,
      nextExerciseId: row.id,
      isBlockTransition: false,
    });
    steps.push({
      kind: "exercise",
      key: `b1-r${r}-1b`,
      block: "heavy",
      blockNumber: 1,
      blockTitle: "Heavy Dual",
      round: r,
      totalRounds: rounds,
      exercise: row,
      weightPerBell: heavyTotal,
      colorLevel: heavyLevel,
      adders,
      dumbbellCount: 2,
      unit,
      restAfterSeconds: row.restSeconds,
      isLastInWorkout: false,
    });

    if (r < rounds) {
      steps.push({
        kind: "rest",
        key: `b1-r${r}-rest2`,
        durationSeconds: row.restSeconds,
        blockNumber: 1,
        nextLabel: `Round ${r + 1} · 1A · ${rdl.shortName}`,
        nextWeightText: formatColorWeight(heavyLevel.name, heavyTotal, 2, unit),
        nextColorLevel: heavyLevel,
        nextExerciseId: rdl.id,
        isBlockTransition: false,
      });
    }
  }

  // Transition 1
  const diff = heavyTotal - moderateTotal;
  const adderNote = adders > 0 ? ` (keep ${adders} adder${adders > 1 ? "s" : ""})` : "";
  const diffText =
    diff > 0
      ? `Move both pins to ${moderateLevel.name} (down ${formatNumber(diff)} ${unit})${adderNote}.`
      : diff < 0
      ? `Move both pins to ${moderateLevel.name} (up ${formatNumber(Math.abs(diff))} ${unit})${adderNote}.`
      : `Keep both pins on ${moderateLevel.name}${adderNote}.`;

  steps.push({
    kind: "transition",
    key: "transition-1",
    transitionNumber: 1,
    restDurationSeconds: row.restSeconds,
    title: "Adjust for Block 2",
    instruction: diffText,
    fromText: formatWeight(heavyTotal, 2, unit),
    toText: formatWeight(moderateTotal, 2, unit),
    fromColorLevel: heavyLevel,
    toColorLevel: moderateLevel,
    adders,
    nextBlockTitle: "Moderate Dual",
    nextBlockNumber: 2,
    nextExerciseName: floorPress.shortName,
    nextWeightPerBell: moderateTotal,
    nextDumbbellCount: 2,
    unit,
  });

  // Block 2: Moderate Dual
  for (let r = 1; r <= rounds; r++) {
    steps.push({
      kind: "exercise",
      key: `b2-r${r}-2a`,
      block: "moderate",
      blockNumber: 2,
      blockTitle: "Moderate Dual",
      round: r,
      totalRounds: rounds,
      exercise: floorPress,
      weightPerBell: moderateTotal,
      colorLevel: moderateLevel,
      adders,
      dumbbellCount: 2,
      unit,
      restAfterSeconds: floorPress.restSeconds,
      isLastInWorkout: false,
    });
    steps.push({
      kind: "rest",
      key: `b2-r${r}-rest1`,
      durationSeconds: floorPress.restSeconds,
      blockNumber: 2,
      nextLabel: `2B · ${ohp.shortName}`,
      nextWeightText: formatColorWeight(moderateLevel.name, moderateTotal, 2, unit),
      nextColorLevel: moderateLevel,
      nextExerciseId: ohp.id,
      isBlockTransition: false,
    });
    steps.push({
      kind: "exercise",
      key: `b2-r${r}-2b`,
      block: "moderate",
      blockNumber: 2,
      blockTitle: "Moderate Dual",
      round: r,
      totalRounds: rounds,
      exercise: ohp,
      weightPerBell: moderateTotal,
      colorLevel: moderateLevel,
      adders,
      dumbbellCount: 2,
      unit,
      restAfterSeconds: ohp.restSeconds,
      isLastInWorkout: false,
    });

    if (r < rounds) {
      steps.push({
        kind: "rest",
        key: `b2-r${r}-rest2`,
        durationSeconds: ohp.restSeconds,
        blockNumber: 2,
        nextLabel: `Round ${r + 1} · 2A · ${floorPress.shortName}`,
        nextWeightText: formatColorWeight(moderateLevel.name, moderateTotal, 2, unit),
        nextColorLevel: moderateLevel,
        nextExerciseId: floorPress.id,
        isBlockTransition: false,
      });
    }
  }

  // Transition 2
  steps.push({
    kind: "transition",
    key: "transition-2",
    transitionNumber: 2,
    restDurationSeconds: ohp.restSeconds,
    title: "Switch to Single Dumbbell",
    instruction: `Set one aside. Move pin to ${singleLevel.name} (${formatNumber(singleTotal)} ${unit})${adderNote}.`,
    fromText: formatWeight(moderateTotal, 2, unit),
    toText: formatWeight(singleTotal, 1, unit),
    fromColorLevel: moderateLevel,
    toColorLevel: singleLevel,
    adders,
    nextBlockTitle: "Single Finisher",
    nextBlockNumber: 3,
    nextExerciseName: goblet.shortName,
    nextWeightPerBell: singleTotal,
    nextDumbbellCount: 1,
    unit,
  });

  // Block 3: Single Dumbbell Finisher
  for (let r = 1; r <= rounds; r++) {
    steps.push({
      kind: "exercise",
      key: `b3-r${r}-3a`,
      block: "single",
      blockNumber: 3,
      blockTitle: "Single Finisher",
      round: r,
      totalRounds: rounds,
      exercise: goblet,
      weightPerBell: singleTotal,
      colorLevel: singleLevel,
      adders,
      dumbbellCount: 1,
      unit,
      restAfterSeconds: goblet.restSeconds,
      isLastInWorkout: false,
    });
    steps.push({
      kind: "rest",
      key: `b3-r${r}-rest1`,
      durationSeconds: goblet.restSeconds,
      blockNumber: 3,
      nextLabel: `3B · ${carry.shortName}`,
      nextWeightText: formatColorWeight(singleLevel.name, singleTotal, 1, unit),
      nextColorLevel: singleLevel,
      nextExerciseId: carry.id,
      isBlockTransition: false,
    });
    const isLast = r === rounds;
    steps.push({
      kind: "exercise",
      key: `b3-r${r}-3b`,
      block: "single",
      blockNumber: 3,
      blockTitle: "Single Finisher",
      round: r,
      totalRounds: rounds,
      exercise: carry,
      weightPerBell: singleTotal,
      colorLevel: singleLevel,
      adders,
      dumbbellCount: 1,
      unit,
      restAfterSeconds: carry.restSeconds,
      isLastInWorkout: isLast,
    });

    if (!isLast) {
      steps.push({
        kind: "rest",
        key: `b3-r${r}-rest2`,
        durationSeconds: carry.restSeconds,
        blockNumber: 3,
        nextLabel: `Round ${r + 1} · 3A · ${goblet.shortName}`,
        nextWeightText: formatColorWeight(singleLevel.name, singleTotal, 1, unit),
        nextColorLevel: singleLevel,
        nextExerciseId: goblet.id,
        isBlockTransition: false,
      });
    }
  }

  return steps;
}

export function formatDuration(totalSeconds: number): string {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function getWorkoutsThisWeek(sessions: { completedAt: string }[]): number {
  const now = new Date();
  const day = now.getDay(); // 0 = Sun, 1 = Mon
  const diffToMonday = (day === 0 ? -6 : 1) - day;
  const startOfWeek = new Date(now);
  startOfWeek.setHours(0, 0, 0, 0);
  startOfWeek.setDate(now.getDate() + diffToMonday);

  return sessions.filter((s) => new Date(s.completedAt) >= startOfWeek).length;
}
