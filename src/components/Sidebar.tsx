import { BarChart3, Clock3, History, Settings, TimerReset } from "lucide-react";
import { cn } from "@/lib/utils";
import { formatMinutes } from "@/lib/utils";

export type View = "dashboard" | "timer" | "history";

interface SidebarProps {
  active: View;
  onNavigate: (view: View) => void;
  onOpenSettings: () => void;
  todayMinutes: number;
  dailyGoalMinutes: number;
}

const navItems: { id: View; label: string; icon: typeof BarChart3 }[] = [
  { id: "dashboard", label: "Обзор", icon: BarChart3 },
  { id: "timer", label: "Таймер", icon: Clock3 },
  { id: "history", label: "История", icon: History },
];

export function Sidebar({
  active,
  onNavigate,
  onOpenSettings,
  todayMinutes,
  dailyGoalMinutes,
}: SidebarProps) {
  const progress = Math.min(1, dailyGoalMinutes > 0 ? todayMinutes / dailyGoalMinutes : 0);

  return (
    <aside className="flex w-64 shrink-0 flex-col border-r border-border bg-bg-elevated/60 backdrop-blur-md">
      <div className="px-6 py-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent/15 text-accent ring-1 ring-accent/20">
            <TimerReset className="h-5 w-5" />
          </div>
          <div>
            <div className="text-base font-semibold tracking-tight text-fg">FocusFlow</div>
            <div className="text-xs text-fg-muted">Фокус без шума</div>
          </div>
        </div>
      </div>

      <nav className="flex-1 px-3 space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = active === item.id;
          return (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              className={cn(
                "group flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-all duration-200",
                isActive
                  ? "bg-accent/10 text-accent shadow-[inset_0_0_0_1px_rgb(var(--accent)/0.15)]"
                  : "text-fg-muted hover:bg-bg-muted hover:text-fg",
              )}
            >
              <Icon
                className={cn(
                  "h-4 w-4 transition-colors",
                  isActive ? "text-accent" : "text-fg-muted group-hover:text-fg",
                )}
              />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      <div className="px-4 pb-4 space-y-4">
        <div className="rounded-2xl border border-border bg-bg/60 p-4">
          <div className="flex items-center justify-between text-xs text-fg-muted">
            <span>Сегодня</span>
            <span className="font-medium text-fg">{Math.round(progress * 100)}%</span>
          </div>
          <div className="mt-2 text-sm font-semibold text-fg">
            {formatMinutes(Math.round(todayMinutes))}
            <span className="ml-1 font-normal text-fg-muted">
              / {formatMinutes(dailyGoalMinutes)}
            </span>
          </div>
          <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-bg-muted">
            <div
              className="h-full rounded-full bg-accent transition-all duration-500"
              style={{ width: `${progress * 100}%` }}
            />
          </div>
        </div>

        <button
          onClick={onOpenSettings}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-fg-muted transition-all duration-200 hover:bg-bg-muted hover:text-fg"
        >
          <Settings className="h-4 w-4" />
          <span>Настройки</span>
        </button>

        <div className="px-3 pb-1 text-[11px] text-fg-muted/70">
          <span className="kbd">Space</span> старт/пауза · <span className="kbd">R</span> сброс
        </div>
      </div>
    </aside>
  );
}
