import { DEFAULT_SETTINGS, type Session, type Settings } from "./types";

const SESSIONS_KEY = "focusflow.sessions";
const SETTINGS_KEY = "focusflow.settings";

interface StoreLike {
  get<T>(key: string): Promise<T | undefined | null>;
  set(key: string, value: unknown): Promise<void>;
  save(): Promise<void>;
}

function isTauri(): boolean {
  return typeof window !== "undefined" && "__TAURI_INTERNALS__" in window;
}

async function getStore(): Promise<StoreLike | null> {
  if (!isTauri()) return null;
  try {
    const { load } = await import("@tauri-apps/plugin-store");
    const store = await load("focusflow.json", { autoSave: false, defaults: {} });
    return store as unknown as StoreLike;
  } catch {
    return null;
  }
}

let storePromise: Promise<StoreLike | null> | null = null;
function store(): Promise<StoreLike | null> {
  if (!storePromise) storePromise = getStore();
  return storePromise;
}

function readLocal<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return null;
    return JSON.parse(raw) as T;
  } catch {
    return null;
  }
}

function writeLocal(key: string, value: unknown): void {
  localStorage.setItem(key, JSON.stringify(value));
}

export async function loadSessions(): Promise<Session[]> {
  const s = await store();
  if (s) {
    const data = await s.get<Session[]>(SESSIONS_KEY);
    if (Array.isArray(data)) return data;
  }
  const local = readLocal<Session[]>(SESSIONS_KEY);
  return Array.isArray(local) ? local : [];
}

export async function saveSessions(sessions: Session[]): Promise<void> {
  const s = await store();
  if (s) {
    await s.set(SESSIONS_KEY, sessions);
    await s.save();
  }
  writeLocal(SESSIONS_KEY, sessions);
}

export async function loadSettings(): Promise<Settings> {
  const s = await store();
  if (s) {
    const data = await s.get<Partial<Settings>>(SETTINGS_KEY);
    if (data && typeof data === "object") {
      return { ...DEFAULT_SETTINGS, ...data };
    }
  }
  const local = readLocal<Partial<Settings>>(SETTINGS_KEY);
  if (local && typeof local === "object") {
    return { ...DEFAULT_SETTINGS, ...local };
  }
  return { ...DEFAULT_SETTINGS };
}

export async function saveSettings(settings: Settings): Promise<void> {
  const s = await store();
  if (s) {
    await s.set(SETTINGS_KEY, settings);
    await s.save();
  }
  writeLocal(SETTINGS_KEY, settings);
}

export async function exportData(): Promise<string> {
  const [sessions, settings] = await Promise.all([loadSessions(), loadSettings()]);
  return JSON.stringify({ version: 1, exportedAt: new Date().toISOString(), sessions, settings }, null, 2);
}

export async function importData(json: string): Promise<{ sessions: Session[]; settings: Settings }> {
  const parsed = JSON.parse(json) as unknown;
  if (!parsed || typeof parsed !== "object") throw new Error("Неверный формат файла");
  const obj = parsed as Record<string, unknown>;
  const sessions = Array.isArray(obj.sessions) ? (obj.sessions as Session[]) : [];
  const settingsRaw =
    obj.settings && typeof obj.settings === "object" ? (obj.settings as Partial<Settings>) : {};
  const settings = { ...DEFAULT_SETTINGS, ...settingsRaw };
  await saveSessions(sessions);
  await saveSettings(settings);
  return { sessions, settings };
}
