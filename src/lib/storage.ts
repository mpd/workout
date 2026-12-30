import { inferBaseAndAdders, snapToBaseWeight } from "./powerblock";
import { getSupabaseClient } from "./supabase";
import { StorageBackend, WeightSettings, WorkoutSession } from "./types";
import { DEFAULT_SETTINGS } from "./workout";

const SETTINGS_KEY = "powerblock_settings_v1";
const SESSIONS_KEY = "powerblock_sessions_v1";

export function getStorageBackend(): StorageBackend {
  return getSupabaseClient() ? "supabase" : "local";
}

function readLocalSettings(): WeightSettings {
  if (typeof window === "undefined") return DEFAULT_SETTINGS;
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    return { ...DEFAULT_SETTINGS, ...JSON.parse(raw) };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function writeLocalSettings(settings: WeightSettings): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

function readLocalSessions(): WorkoutSession[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(SESSIONS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalSessions(sessions: WorkoutSession[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(SESSIONS_KEY, JSON.stringify(sessions));
  } catch {
    // Ignore storage quota errors
  }
}

export async function loadSettings(): Promise<WeightSettings> {
  const local = readLocalSettings();
  const supabase = getSupabaseClient();
  if (!supabase) return local;

  try {
    const { data, error } = await supabase
      .from("workout_preferences")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    if (error || !data) return local;

    const merged: WeightSettings = {
      heavy: snapToBaseWeight(Number(data.heavy_weight) || local.heavy),
      moderate: snapToBaseWeight(Number(data.moderate_weight) || local.moderate),
      single: snapToBaseWeight(Number(data.single_weight) || local.single),
      adders: local.adders,
      unit: "lb",
      rounds: data.rounds === 2 ? 2 : 3,
      rdlMode: data.rdl_mode === "kickstand" ? "kickstand" : "two-leg",
      soundEnabled: typeof data.sound_enabled === "boolean" ? data.sound_enabled : true,
    };
    writeLocalSettings(merged);
    return merged;
  } catch {
    return local;
  }
}

export async function saveSettings(settings: WeightSettings): Promise<void> {
  writeLocalSettings(settings);
  const supabase = getSupabaseClient();
  if (!supabase) return;

  try {
    await supabase.from("workout_preferences").upsert({
      id: "default",
      heavy_weight: settings.heavy,
      moderate_weight: settings.moderate,
      single_weight: settings.single,
      unit: settings.unit,
      rounds: settings.rounds,
      rdl_mode: settings.rdlMode,
      sound_enabled: settings.soundEnabled,
      updated_at: new Date().toISOString(),
    });
  } catch {
    // Keep local copy even if offline
  }
}

export interface LoadedAppState {
  settings: WeightSettings;
  sessions: WorkoutSession[];
  syncError: string | null;
}

export async function loadAppState(): Promise<LoadedAppState> {
  const [prefs, sessionsResult] = await Promise.all([
    loadSettings(),
    loadSessionsWithStatus(),
  ]);
  const { sessions, error: syncError } = sessionsResult;
  const latest = sessions[0];

  if (!latest) {
    return { settings: prefs, sessions, syncError };
  }

  // Prefill weights, adders, rounds, and RDL mode from the most recent completed workout (SQL / local)
  const { bases, adders } = inferBaseAndAdders([
    latest.heavyWeight,
    latest.moderateWeight,
    latest.singleWeight,
  ]);
  const settings: WeightSettings = {
    ...prefs,
    heavy: bases[0],
    moderate: bases[1],
    single: bases[2],
    adders,
    unit: "lb",
    rounds: latest.rounds,
    rdlMode: latest.rdlMode,
  };

  return { settings, sessions, syncError };
}

export async function loadSessions(): Promise<WorkoutSession[]> {
  const { sessions } = await loadSessionsWithStatus();
  return sessions;
}

export async function loadSessionsWithStatus(): Promise<{
  sessions: WorkoutSession[];
  error: string | null;
}> {
  const local = readLocalSessions();
  const supabase = getSupabaseClient();
  if (!supabase) return { sessions: local, error: null };

  try {
    const { data, error } = await supabase
      .from("workout_sessions")
      .select("*")
      .order("completed_at", { ascending: false })
      .limit(30);

    if (error) {
      console.error("Supabase loadSessions error:", error);
      return { sessions: local, error: error.message };
    }
    if (!data) return { sessions: local, error: null };

    const mapped: WorkoutSession[] = data.map((row) => ({
      id: String(row.id),
      completedAt: String(row.completed_at),
      durationSeconds: Number(row.duration_seconds) || 0,
      rounds: row.rounds === 2 ? 2 : 3,
      rdlMode: row.rdl_mode === "kickstand" ? "kickstand" : "two-leg",
      heavyWeight: Number(row.heavy_weight) || 0,
      moderateWeight: Number(row.moderate_weight) || 0,
      singleWeight: Number(row.single_weight) || 0,
      unit: row.unit === "kg" ? "kg" : "lb",
      tempoFlags: Array.isArray(row.tempo_flags) ? row.tempo_flags : [],
      notes: row.notes ?? undefined,
    }));

    writeLocalSessions(mapped);
    return { sessions: mapped, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to load sessions";
    console.error("Supabase loadSessions exception:", err);
    return { sessions: local, error: msg };
  }
}

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

export async function saveSession(
  session: WorkoutSession
): Promise<{ savedToCloud: boolean; error: string | null }> {
  const existing = readLocalSessions();
  const updated = [session, ...existing.filter((s) => s.id !== session.id)].slice(0, 30);
  writeLocalSessions(updated);

  const supabase = getSupabaseClient();
  if (!supabase) return { savedToCloud: false, error: null };

  try {
    const payload: Record<string, unknown> = {
      completed_at: session.completedAt,
      duration_seconds: session.durationSeconds,
      rounds: session.rounds,
      rdl_mode: session.rdlMode,
      heavy_weight: session.heavyWeight,
      moderate_weight: session.moderateWeight,
      single_weight: session.singleWeight,
      unit: session.unit,
      tempo_flags: session.tempoFlags,
      notes: session.notes ?? null,
    };
    if (UUID_REGEX.test(session.id)) {
      payload.id = session.id;
    }

    const { error } = await supabase.from("workout_sessions").insert(payload);
    if (error) {
      console.error("Supabase saveSession error:", error);
      return { savedToCloud: false, error: error.message };
    }
    return { savedToCloud: true, error: null };
  } catch (err) {
    const msg = err instanceof Error ? err.message : "Failed to save session";
    console.error("Supabase saveSession exception:", err);
    return { savedToCloud: false, error: msg };
  }
}
