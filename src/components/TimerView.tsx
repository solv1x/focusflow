import { motion } from "framer-motion";
import { Pause, Play, RotateCcw, SkipForward, Coffee, Brain, Armchair } from "lucide-react";
import { Button, Card } from "./ui";
import type { SessionType } from "@/lib/types";
import type { TimerStatus } from "@/hooks/useTimer";
import { cn, formatTime } from "@/lib/utils";

interface TimerViewProps {
  mode: SessionType;
  status: TimerStatus;
  label: string;
  onLabelChange: (v: string) => void;
  secondsLeft: number;
  totalSeconds: number;
  progress: number;
  completedFocusCount: number;
  onStart: () => void;
  onPause: () => void;
  onReset: () => void;
  onSkip: () => void;
  onSelectMode: (m: SessionType) => void;
}

const modeMeta: Record<
  SessionType,
  { label: string; hint: string; icon: typeof Brain; color: string }
> = {
  focus: { label: "Фокус", hint: "Время глубокой работы", icon: Brain, color: "rgb(var(--accent))" },
  short: { label: "Короткий перерыв", hint: "Перезагрузитесь", icon: Coffee, color: "rgb(var(--success))" },
  long: { label: "Длинный перерыв", hint: "Отдохните как следует", icon: Armchair, color: "#38bdf8" },
};

export function TimerView({
  mode,
  status,
  label,
  onLabelChange,
  secondsLeft,
  totalSeconds,
  progress,
  completedFocusCount,
  onStart,
  onPause,
  onReset,
  onSkip,
  onSelectMode,
}: TimerViewProps) {
  const meta = modeMeta[mode];
  const Icon = meta.icon;

  const size = 300;
  const stroke = 10;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const dashOffset = circumference * (1 - progress);
  const isRunning = status === "running";

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col items-center gap-8 py-4">
      <div className="text-center">
        <motion.div
          key={mode}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          className="inline-flex items-center gap-2 rounded-full border border-border bg-bg-elevated/70 px-4 py-1.5 text-sm text-fg-muted"
        >
          <Icon className="h-4 w-4" style={{ color: meta.color }} />
          <span>{meta.hint}</span>
        </motion.div>
      </div>

      <div className="flex items-center gap-2 rounded-2xl border border-border bg-bg-elevated/60 p-1.5">
        {(Object.keys(modeMeta) as SessionType[]).map((m) => {
          const active = m === mode;
          return (
            <button
              key={m}
              onClick={() => onSelectMode(m)}
              className={cn(
                "relative rounded-xl px-4 py-2 text-sm font-medium transition-colors duration-200",
                active ? "text-fg" : "text-fg-muted hover:text-fg",
              )}
            >
              {active && (
                <motion.div
                  layoutId="mode-pill"
                  className="absolute inset-0 rounded-xl bg-bg-muted border border-border shadow-sm"
                  transition={{ type: "spring", stiffness: 400, damping: 30 }}
                />
              )}
              <span className="relative z-10">{modeMeta[m].label}</span>
            </button>
          );
        })}
      </div>

      <Card className="flex w-full flex-col items-center px-8 py-10">
        <div className="relative" style={{ width: size, height: size }}>
          <svg width={size} height={size} className="-rotate-90">
            <circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke="rgb(var(--border))"
              strokeWidth={stroke}
            />
            <motion.circle
              cx={size / 2}
              cy={size / 2}
              r={radius}
              fill="none"
              stroke={meta.color}
              strokeWidth={stroke}
              strokeLinecap="round"
              strokeDasharray={circumference}
              animate={{ strokeDashoffset: dashOffset }}
              transition={{ duration: 0.4, ease: "easeOut" }}
              style={{ filter: "drop-shadow(0 0 6px rgba(99,102,241,0.35))" }}
            />
          </svg>
          <div className="absolute inset-0 flex flex-col items-center justify-center">
            <motion.div
              key={secondsLeft}
              initial={{ opacity: 0.7, scale: 0.995 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-6xl font-semibold tracking-tight tabular-nums text-fg"
            >
              {formatTime(secondsLeft)}
            </motion.div>
            <div className="mt-3 text-sm text-fg-muted">
              {isRunning ? "В фокусе..." : status === "paused" ? "Пауза" : "Готовы?"}
            </div>
            <div className="mt-1 text-xs text-fg-muted/70">
              из {formatTime(totalSeconds)}
            </div>
          </div>
        </div>

        <div className="mt-8 w-full max-w-md">
          <label className="mb-2 block text-xs font-medium text-fg-muted">
            Над чем работаете? (необязательно)
          </label>
          <input
            value={label}
            onChange={(e) => onLabelChange(e.target.value)}
            placeholder="Например: Дизайн лендинга"
            className="w-full rounded-xl border border-border bg-bg-muted/50 px-4 py-2.5 text-sm text-fg placeholder:text-fg-muted/60 outline-none transition focus:border-accent/60 focus:ring-2 focus:ring-accent/20"
          />
        </div>

        <div className="mt-8 flex items-center gap-3">
          <Button variant="secondary" size="icon" onClick={onReset} aria-label="Сбросить" title="Сброс (R)">
            <RotateCcw className="h-4 w-4" />
          </Button>
          {isRunning ? (
            <Button size="lg" onClick={onPause} className="min-w-[160px]">
              <Pause className="h-4 w-4" />
              Пауза
            </Button>
          ) : (
            <Button size="lg" onClick={onStart} className="min-w-[160px]">
              <Play className="h-4 w-4" />
              {status === "paused" ? "Продолжить" : "Старт"}
            </Button>
          )}
          <Button variant="secondary" size="icon" onClick={onSkip} aria-label="Пропустить" title="Пропустить">
            <SkipForward className="h-4 w-4" />
          </Button>
        </div>

        <div className="mt-8 flex items-center gap-2 text-sm text-fg-muted">
          <span className="inline-flex h-2 w-2 rounded-full bg-accent" />
          Завершено фокус-сессий: <span className="font-medium text-fg">{completedFocusCount}</span>
        </div>
      </Card>
    </div>
  );
}
