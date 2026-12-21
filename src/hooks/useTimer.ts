import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { Session, SessionType, Settings } from "@/lib/types";
import { uid } from "@/lib/utils";
import { notify, playChime } from "@/lib/notify";

export type TimerStatus = "idle" | "running" | "paused";

interface UseTimerOptions {
  settings: Settings;
  onSessionComplete: (session: Session) => void;
}

function durationForMode(mode: SessionType, settings: Settings): number {
  switch (mode) {
    case "focus":
      return settings.focusMinutes * 60;
    case "short":
      return settings.shortBreakMinutes * 60;
    case "long":
      return settings.longBreakMinutes * 60;
  }
}

export function useTimer({ settings, onSessionComplete }: UseTimerOptions) {
  const [mode, setMode] = useState<SessionType>("focus");
  const [status, setStatus] = useState<TimerStatus>("idle");
  const [label, setLabel] = useState("");
  const [secondsLeft, setSecondsLeft] = useState<number>(settings.focusMinutes * 60);
  const [completedFocusCount, setCompletedFocusCount] = useState(0);

  const totalSeconds = useMemo(() => durationForMode(mode, settings), [mode, settings]);

  const startedAtRef = useRef<Date | null>(null);
  const targetEndRef = useRef<number | null>(null);
  const remainingRef = useRef<number>(totalSeconds);
  const tickRef = useRef<number | null>(null);
  const sessionStartRef = useRef<Date | null>(null);
  const elapsedAccumRef = useRef<number>(0); // seconds already elapsed in current run

  // Keep refs in sync for use inside interval
  const modeRef = useRef(mode);
  const labelRef = useRef(label);
  const settingsRef = useRef(settings);
  const totalRef = useRef(totalSeconds);
  const completedFocusRef = useRef(completedFocusCount);
  useEffect(() => {
    modeRef.current = mode;
  }, [mode]);
  useEffect(() => {
    labelRef.current = label;
  }, [label]);
  useEffect(() => {
    settingsRef.current = settings;
  }, [settings]);
  useEffect(() => {
    totalRef.current = totalSeconds;
  }, [totalSeconds]);
  useEffect(() => {
    completedFocusRef.current = completedFocusCount;
  }, [completedFocusCount]);

  const clearTick = useCallback(() => {
    if (tickRef.current !== null) {
      window.clearInterval(tickRef.current);
      tickRef.current = null;
    }
  }, []);

  const persistSession = useCallback(
    (completed: boolean, elapsedSeconds: number) => {
      const start = sessionStartRef.current ?? new Date();
      const end = new Date();
      const session: Session = {
        id: uid(),
        type: modeRef.current,
        label: labelRef.current.trim(),
        durationMinutes: Math.round(totalRef.current / 60),
        completedSeconds: Math.max(0, Math.round(elapsedSeconds)),
        startedAt: start.toISOString(),
        endedAt: end.toISOString(),
        completed,
      };
      // Only save meaningful sessions (>= 5 seconds)
      if (session.completedSeconds >= 5 || completed) {
        onSessionComplete(session);
      }
    },
    [onSessionComplete],
  );

  const switchMode = useCallback(
    (next: SessionType, opts?: { autoStart?: boolean }) => {
      clearTick();
      setMode(next);
      setStatus(opts?.autoStart ? "running" : "idle");
      const nextTotal = durationForMode(next, settingsRef.current);
      setSecondsLeft(nextTotal);
      remainingRef.current = nextTotal;
      elapsedAccumRef.current = 0;
      sessionStartRef.current = opts?.autoStart ? new Date() : null;
      startedAtRef.current = opts?.autoStart ? new Date() : null;
      targetEndRef.current = opts?.autoStart ? Date.now() + nextTotal * 1000 : null;
    },
    [clearTick],
  );

  const handleFinish = useCallback(() => {
    clearTick();
    const elapsed = totalRef.current;
    persistSession(true, elapsed);

    const finishedMode = modeRef.current;
    if (settingsRef.current.soundEnabled) playChime();

    if (finishedMode === "focus") {
      const nextCount = completedFocusRef.current + 1;
      setCompletedFocusCount(nextCount);
      void notify("Фокус-сессия завершена", "Пора сделать перерыв.");
      const isLong = nextCount % settingsRef.current.longBreakEvery === 0;
      const nextMode: SessionType = isLong ? "long" : "short";
      switchMode(nextMode, { autoStart: settingsRef.current.autoStartBreaks });
    } else {
      void notify("Перерыв окончен", "Время вернуться к фокусу.");
      switchMode("focus", { autoStart: settingsRef.current.autoStartFocus });
    }
  }, [clearTick, persistSession, switchMode]);

  // Tick
  useEffect(() => {
    if (status !== "running") {
      clearTick();
      return;
    }
    tickRef.current = window.setInterval(() => {
      if (targetEndRef.current === null) return;
      const msLeft = targetEndRef.current - Date.now();
      const secLeft = Math.max(0, Math.ceil(msLeft / 1000));
      remainingRef.current = secLeft;
      setSecondsLeft(secLeft);
      if (msLeft <= 0) {
        handleFinish();
      }
    }, 250);
    return clearTick;
  }, [status, clearTick, handleFinish]);

  // When settings change and timer is idle, update displayed duration for current mode
  useEffect(() => {
    if (status === "idle") {
      const nextTotal = durationForMode(mode, settings);
      setSecondsLeft(nextTotal);
      remainingRef.current = nextTotal;
      elapsedAccumRef.current = 0;
    }
  }, [settings, mode, status]);

  const start = useCallback(() => {
    if (status === "running") return;
    const now = new Date();
    if (status === "idle") {
      sessionStartRef.current = now;
      elapsedAccumRef.current = 0;
      remainingRef.current = totalRef.current;
    }
    startedAtRef.current = now;
    targetEndRef.current = Date.now() + remainingRef.current * 1000;
    setStatus("running");
  }, [status]);

  const pause = useCallback(() => {
    if (status !== "running") return;
    if (targetEndRef.current !== null) {
      const msLeft = Math.max(0, targetEndRef.current - Date.now());
      remainingRef.current = Math.max(0, Math.ceil(msLeft / 1000));
      setSecondsLeft(remainingRef.current);
    }
    if (startedAtRef.current) {
      elapsedAccumRef.current += (Date.now() - startedAtRef.current.getTime()) / 1000;
    }
    targetEndRef.current = null;
    startedAtRef.current = null;
    setStatus("paused");
  }, [status]);

  const reset = useCallback(() => {
    clearTick();
    if (status !== "idle") {
      // record partial session
      const elapsed =
        elapsedAccumRef.current +
        (startedAtRef.current ? (Date.now() - startedAtRef.current.getTime()) / 1000 : 0);
      if (elapsed >= 5) {
        persistSession(false, Math.min(elapsed, totalRef.current));
      }
    }
    setStatus("idle");
    const nextTotal = durationForMode(modeRef.current, settingsRef.current);
    setSecondsLeft(nextTotal);
    remainingRef.current = nextTotal;
    elapsedAccumRef.current = 0;
    sessionStartRef.current = null;
    startedAtRef.current = null;
    targetEndRef.current = null;
  }, [clearTick, persistSession, status]);

  const skip = useCallback(() => {
    clearTick();
    // record partial if any
    const elapsed =
      elapsedAccumRef.current +
      (startedAtRef.current ? (Date.now() - startedAtRef.current.getTime()) / 1000 : 0);
    if (elapsed >= 5) {
      persistSession(false, Math.min(elapsed, totalRef.current));
    }
    // move to next mode without counting as completed focus
    const finishedMode = modeRef.current;
    if (finishedMode === "focus") {
      const isLong = (completedFocusRef.current + 1) % settingsRef.current.longBreakEvery === 0;
      switchMode(isLong ? "long" : "short");
    } else {
      switchMode("focus");
    }
  }, [clearTick, persistSession, switchMode]);

  const selectMode = useCallback(
    (next: SessionType) => {
      if (next === modeRef.current && status === "idle") return;
      clearTick();
      // save partial if running/paused
      const elapsed =
        elapsedAccumRef.current +
        (startedAtRef.current ? (Date.now() - startedAtRef.current.getTime()) / 1000 : 0);
      if (status !== "idle" && elapsed >= 5) {
        persistSession(false, Math.min(elapsed, totalRef.current));
      }
      setMode(next);
      setStatus("idle");
      const nextTotal = durationForMode(next, settingsRef.current);
      setSecondsLeft(nextTotal);
      remainingRef.current = nextTotal;
      elapsedAccumRef.current = 0;
      sessionStartRef.current = null;
      startedAtRef.current = null;
      targetEndRef.current = null;
    },
    [clearTick, persistSession, status],
  );

  const progress = totalSeconds > 0 ? 1 - secondsLeft / totalSeconds : 0;

  return {
    mode,
    status,
    label,
    setLabel,
    secondsLeft,
    totalSeconds,
    progress,
    completedFocusCount,
    start,
    pause,
    reset,
    skip,
    selectMode,
  };
}
