import { useCallback, useEffect, useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Sidebar, type View } from "@/components/Sidebar";
import { Dashboard } from "@/components/Dashboard";
import { TimerView } from "@/components/TimerView";
import { HistoryView } from "@/components/HistoryView";
import { SettingsModal } from "@/components/SettingsModal";
import { useAppData } from "@/hooks/useAppData";
import { useTimer } from "@/hooks/useTimer";
import { focusMinutesForDay } from "@/lib/stats";
import { todayISO } from "@/lib/utils";
import type { Session, Settings } from "@/lib/types";

function applyTheme(theme: Settings["theme"]) {
  const root = document.documentElement;
  const prefersDark = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const dark = theme === "dark" || (theme === "system" && prefersDark);
  root.classList.toggle("dark", dark);
  root.classList.toggle("light", !dark);
}

export default function App() {
  const { settings, sessions, ready, updateSettings, addSession, replaceAll, clearHistory } =
    useAppData();
  const [view, setView] = useState<View>("timer");
  const [settingsOpen, setSettingsOpen] = useState(false);

  useEffect(() => {
    applyTheme(settings.theme);
  }, [settings.theme]);

  useEffect(() => {
    if (settings.theme !== "system") return;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const handler = () => applyTheme("system");
    media.addEventListener("change", handler);
    return () => media.removeEventListener("change", handler);
  }, [settings.theme]);

  const handleSessionComplete = useCallback(
    (session: Session) => {
      addSession(session);
    },
    [addSession],
  );

  const timer = useTimer({ settings, onSessionComplete: handleSessionComplete });

  // Global hotkeys
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.defaultPrevented) return;
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      const typing =
        tag === "input" ||
        tag === "textarea" ||
        tag === "select" ||
        target?.isContentEditable;

      if (e.key === "Escape") {
        if (settingsOpen) setSettingsOpen(false);
        return;
      }

      if (typing) return;

      if (e.code === "Space") {
        e.preventDefault();
        if (timer.status === "running") timer.pause();
        else timer.start();
        return;
      }
      if (e.key.toLowerCase() === "r") {
        e.preventDefault();
        timer.reset();
        return;
      }
      if (e.key === "1") {
        e.preventDefault();
        timer.selectMode("focus");
        setView("timer");
        return;
      }
      if (e.key === "2") {
        e.preventDefault();
        timer.selectMode("short");
        setView("timer");
        return;
      }
      if (e.key === "3") {
        e.preventDefault();
        timer.selectMode("long");
        setView("timer");
        return;
      }
      if (e.key === ",") {
        e.preventDefault();
        setSettingsOpen(true);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [timer, settingsOpen]);

  const todayMinutes = useMemo(() => focusMinutesForDay(sessions, todayISO()), [sessions]);

  const handleImport = useCallback(
    (nextSessions: Session[], nextSettings: Settings) => {
      replaceAll(nextSessions, nextSettings);
    },
    [replaceAll],
  );

  return (
    <div className="flex h-full bg-bg text-fg">
      <Sidebar
        active={view}
        onNavigate={setView}
        onOpenSettings={() => setSettingsOpen(true)}
        todayMinutes={todayMinutes}
        dailyGoalMinutes={settings.dailyGoalMinutes}
      />

      <main className="flex-1 overflow-y-auto">
        <div className="mx-auto max-w-7xl px-6 py-8 lg:px-8">
          <AnimatePresence mode="wait">
            <motion.div
              key={view}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -6 }}
              transition={{ duration: 0.18, ease: "easeOut" }}
            >
              {view === "dashboard" && (
                <Dashboard sessions={sessions} settings={settings} ready={ready} />
              )}
              {view === "timer" && (
                <TimerView
                  mode={timer.mode}
                  status={timer.status}
                  label={timer.label}
                  onLabelChange={timer.setLabel}
                  secondsLeft={timer.secondsLeft}
                  totalSeconds={timer.totalSeconds}
                  progress={timer.progress}
                  completedFocusCount={timer.completedFocusCount}
                  onStart={timer.start}
                  onPause={timer.pause}
                  onReset={timer.reset}
                  onSkip={timer.skip}
                  onSelectMode={timer.selectMode}
                />
              )}
              {view === "history" && <HistoryView sessions={sessions} onClear={clearHistory} />}
            </motion.div>
          </AnimatePresence>
        </div>
      </main>

      <SettingsModal
        open={settingsOpen}
        onClose={() => setSettingsOpen(false)}
        settings={settings}
        onChange={updateSettings}
        onImport={handleImport}
      />
    </div>
  );
}
