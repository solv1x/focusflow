import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Trash2, Clock3, Coffee, Brain, Armchair, Search, Filter } from "lucide-react";
import { Button, Card, CardContent, CardHeader, CardTitle, Input } from "./ui";
import type { Session, SessionType } from "@/lib/types";
import { cn, formatMinutes } from "@/lib/utils";

interface HistoryViewProps {
  sessions: Session[];
  onClear: () => void;
}

type FilterType = "all" | SessionType;

const typeMeta: Record<SessionType, { label: string; icon: typeof Brain; className: string }> = {
  focus: { label: "Фокус", icon: Brain, className: "text-accent bg-accent/10" },
  short: { label: "Короткий перерыв", icon: Coffee, className: "text-emerald-400 bg-emerald-400/10" },
  long: { label: "Длинный перерыв", icon: Armchair, className: "text-sky-400 bg-sky-400/10" },
};

function formatDay(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("ru-RU", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
}

function formatClock(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleTimeString("ru-RU", { hour: "2-digit", minute: "2-digit" });
}

export function HistoryView({ sessions, onClear }: HistoryViewProps) {
  const [filter, setFilter] = useState<FilterType>("all");
  const [query, setQuery] = useState("");
  const [confirmClear, setConfirmClear] = useState(false);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return sessions.filter((s) => {
      if (filter !== "all" && s.type !== filter) return false;
      if (q && !s.label.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [sessions, filter, query]);

  const groups = useMemo(() => {
    const map = new Map<string, Session[]>();
    for (const s of filtered) {
      const key = s.startedAt.slice(0, 10);
      const arr = map.get(key) ?? [];
      arr.push(s);
      map.set(key, arr);
    }
    return Array.from(map.entries()).sort((a, b) => (a[0] < b[0] ? 1 : -1));
  }, [filtered]);

  const totalMinutes = Math.round(
    filtered.filter((s) => s.type === "focus").reduce((a, s) => a + s.completedSeconds / 60, 0),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-fg">История</h1>
          <p className="mt-1 text-sm text-fg-muted">
            Все ваши сессии сохраняются локально на устройстве.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {confirmClear ? (
            <>
              <span className="text-xs text-fg-muted mr-1">Точно очистить?</span>
              <Button
                variant="danger"
                size="sm"
                onClick={() => {
                  onClear();
                  setConfirmClear(false);
                }}
              >
                Да, очистить
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setConfirmClear(false)}>
                Отмена
              </Button>
            </>
          ) : (
            <Button
              variant="secondary"
              size="sm"
              onClick={() => setConfirmClear(true)}
              disabled={sessions.length === 0}
            >
              <Trash2 className="h-4 w-4" />
              Очистить
            </Button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <Card className="md:col-span-2">
          <CardContent className="p-4 flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-muted" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Поиск по названию задачи..."
                className="pl-9"
              />
            </div>
            <div className="flex items-center gap-2">
              <Filter className="h-4 w-4 text-fg-muted hidden sm:block" />
              <select
                value={filter}
                onChange={(e) => setFilter(e.target.value as FilterType)}
                className="h-10 rounded-xl border border-border bg-bg-muted/60 px-3 text-sm text-fg outline-none focus:border-accent/60 focus:ring-2 focus:ring-accent/20"
              >
                <option value="all">Все типы</option>
                <option value="focus">Фокус</option>
                <option value="short">Короткий перерыв</option>
                <option value="long">Длинный перерыв</option>
              </select>
            </div>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 flex items-center gap-4">
            <div className="rounded-xl bg-accent/10 p-2.5 text-accent">
              <Clock3 className="h-4 w-4" />
            </div>
            <div>
              <div className="text-xs text-fg-muted">Фокус в выборке</div>
              <div className="text-lg font-semibold text-fg">{formatMinutes(totalMinutes)}</div>
            </div>
          </CardContent>
        </Card>
      </div>

      {groups.length === 0 ? (
        <Card>
          <CardContent className="py-16 text-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-bg-muted text-fg-muted">
              <Clock3 className="h-5 w-5" />
            </div>
            <h3 className="text-base font-medium text-fg">Пока пусто</h3>
            <p className="mt-1 text-sm text-fg-muted">
              {sessions.length === 0
                ? "Завершите первую фокус-сессию — и она появится здесь."
                : "По текущему фильтру ничего не найдено."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {groups.map(([day, items]) => {
            const dayFocus = Math.round(
              items.filter((s) => s.type === "focus").reduce((a, s) => a + s.completedSeconds / 60, 0),
            );
            return (
              <Card key={day}>
                <CardHeader className="flex flex-row items-center justify-between gap-4 border-b border-border pb-4">
                  <div>
                    <CardTitle className="text-base capitalize">{formatDay(items[0]!.startedAt)}</CardTitle>
                    <p className="mt-1 text-xs text-fg-muted">
                      {items.length} {items.length === 1 ? "сессия" : "сессий"} · фокус {formatMinutes(dayFocus)}
                    </p>
                  </div>
                </CardHeader>
                <CardContent className="p-0">
                  <ul className="divide-y divide-border">
                    {items.map((s, idx) => {
                      const meta = typeMeta[s.type];
                      const Icon = meta.icon;
                      return (
                        <motion.li
                          key={s.id}
                          initial={{ opacity: 0, y: 4 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: idx * 0.015 }}
                          className="flex items-center gap-4 px-5 py-3.5 hover:bg-bg-muted/30 transition-colors"
                        >
                          <div className={cn("rounded-xl p-2", meta.className)}>
                            <Icon className="h-4 w-4" />
                          </div>
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center gap-2">
                              <span className="text-sm font-medium text-fg">{meta.label}</span>
                              {!s.completed && (
                                <span className="rounded-md bg-bg-muted px-1.5 py-0.5 text-[10px] text-fg-muted">
                                  прервано
                                </span>
                              )}
                            </div>
                            <div className="truncate text-xs text-fg-muted">
                              {s.label || "Без названия"}
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <div className="text-sm font-medium tabular-nums text-fg">
                              {formatMinutes(Math.max(1, Math.round(s.completedSeconds / 60)))}
                            </div>
                            <div className="text-xs text-fg-muted">
                              {formatClock(s.startedAt)}–{formatClock(s.endedAt)}
                            </div>
                          </div>
                        </motion.li>
                      );
                    })}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
