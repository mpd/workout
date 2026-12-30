export type BlockKey = "heavy" | "moderate" | "single";
export type RdlMode = "two-leg" | "kickstand";
export type WeightUnit = "lb" | "kg";

export type ExerciseId =
  | "rdl-two-leg"
  | "rdl-kickstand"
  | "bent-over-row"
  | "floor-press"
  | "overhead-press"
  | "goblet-squat"
  | "suitcase-carry";

export interface WeightSettings {
  heavy: number;
  moderate: number;
  single: number;
  unit: WeightUnit;
  rounds: 2 | 3;
  rdlMode: RdlMode;
  soundEnabled: boolean;
}

export interface ExerciseMeta {
  id: ExerciseId;
  code: "1A" | "1B" | "2A" | "2B" | "3A" | "3B";
  name: string;
  shortName: string;
  block: BlockKey;
  dumbbellCount: 1 | 2;
  muscleGroups: string;
  targetText: string;
  unilateralNote?: string;
  restSeconds: number;
  formCues: string[];
  avoidTip: string;
  tempoTip: string;
}

export type WorkoutStep =
  | {
      kind: "exercise";
      key: string;
      block: BlockKey;
      blockNumber: 1 | 2 | 3;
      blockTitle: string;
      round: number;
      totalRounds: number;
      exercise: ExerciseMeta;
      weightPerBell: number;
      dumbbellCount: 1 | 2;
      unit: WeightUnit;
      restAfterSeconds: number;
      isLastInWorkout: boolean;
    }
  | {
      kind: "rest";
      key: string;
      durationSeconds: number;
      blockNumber: 1 | 2 | 3;
      nextLabel: string;
      nextWeightText: string;
      nextExerciseId: ExerciseId;
      isBlockTransition: false;
    }
  | {
      kind: "transition";
      key: string;
      transitionNumber: 1 | 2;
      restDurationSeconds: number;
      title: string;
      instruction: string;
      fromText: string;
      toText: string;
      nextBlockTitle: string;
      nextBlockNumber: 2 | 3;
      nextExerciseName: string;
      nextWeightPerBell: number;
      nextDumbbellCount: 1 | 2;
      unit: WeightUnit;
    };

export interface WorkoutSession {
  id: string;
  completedAt: string; // ISO string
  durationSeconds: number;
  rounds: 2 | 3;
  rdlMode: RdlMode;
  heavyWeight: number;
  moderateWeight: number;
  singleWeight: number;
  unit: WeightUnit;
  tempoFlags: ExerciseId[];
  notes?: string;
}

export type StorageBackend = "supabase" | "local";
