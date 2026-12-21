import { useCallback, useEffect, useState } from "react";
import { DEFAULT_SETTINGS, type Session, type Settings } from "@/lib/types";
import { loadSessions, loadSettings, saveSessions, saveSettings } from "@/lib/storage";

export function useAppData() {
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [sessions, setSessions] = useState<Session[]>([]);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [s, sess] = await Promise.all([loadSettings(), loadSessions()]);
      if (!mounted) return;
      setSettings(s);
      setSessions(sess);
      setReady(true);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const updateSettings = useCallback((patch: Partial<Settings>) => {
    setSettings((prev) => {
      const next = { ...prev, ...patch };
      void saveSettings(next);
      return next;
    });
  }, []);

  const addSession = useCallback((session: Session) => {
    setSessions((prev) => {
      const next = [session, ...prev];
      void saveSessions(next);
      return next;
    });
  }, []);

  const replaceAll = useCallback((nextSessions: Session[], nextSettings: Settings) => {
    setSessions(nextSessions);
    setSettings(nextSettings);
    void saveSessions(nextSessions);
    void saveSettings(nextSettings);
  }, []);

  const clearHistory = useCallback(() => {
    setSessions([]);
    void saveSessions([]);
  }, []);

  return { settings, sessions, ready, updateSettings, addSession, replaceAll, clearHistory };
}
