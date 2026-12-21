import { motion } from "framer-motion";
import { Flame, Target, Clock, CheckCircle2, TrendingUp } from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";
import { Card, CardContent, CardHeader, CardTitle, Skeleton } from "./ui";
import type { Session, Settings } from "@/lib/types";
import { buildWeekStats, calcStreak, focusMinutesForDay, sessionsCountForDay, totalFocusMinutes } from "@/lib/stats";
import { formatMinutes, shortDate, todayISO, weekdayShort } from "@/lib/utils";

interface DashboardProps {
  sessions: Session[];
  settings: Settings;
  ready: boolean;
}

export function Dashboard({ sessions, settings, ready }: DashboardProps) {
  const today = todayISO();
  const todayMinutes = focusMinutesForDay(sessions, today);
  const todaySessions = sessionsCountForDay(sessions, today);
  const streak = calcStreak(sessions);
  const total = totalFocusMinutes(sessions);
  const week = buildWeekStats(sessions).map((d) => ({
    ...d,
    name: weekdayShort(d.date),
    label: shortDate(d.date),
  }));
  const goalProgress = Math.min(100, Math.round((todayMinutes / Math.max(1, settings.dailyGoalMinutes)) * 100));

  const cards = [
    {
      title: "Сегодня",
      value: formatMinutes(Math.round(todayMinutes)),
      note: `Цель: ${formatMinutes(settings.dailyGoalMinutes)}`,
      icon: Target,
      accent: "text-accent bg-accent/10",
    },
    {
      title: "Сессии сегодня",
      value: String(todaySessions),
      note: todaySessions === 1 ? "сессия завершена" : "завершённых сессий",
      icon: CheckCircle2,
      accent: "text-emerald-400 bg-emerald-400/10",
    },
    {
      title: "Серия",
      value: `${streak} дн.`,
      note: streak > 0 ? "Не теряйте темп!" : "Начните серию сегодня",
      icon: Flame,
      accent: "text-orange-400 bg-orange-400/10",
    },
    {
      title: "Всего фокуса",
      value: formatMinutes(total),
      note: "за всё время",
      icon: Clock,
      accent: "text-sky-400 bg-sky-400/10",
    },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-fg">Обзор</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Ваша продуктивность в одном месте. Спокойно, ясно, без лишнего.
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card, i) => {
          const Icon = card.icon;
          return (
            <motion.div
              key={card.title}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04, duration: 0.25 }}
            >
              <Card className="h-full">
                <CardContent className="p-5">
                  {ready ? (
                    <div className="flex items-start justify-between gap-4">
                      <div>
                        <p className="text-xs font-medium uppercase tracking-wider text-fg-muted">
                          {card.title}
                        </p>
                        <p className="mt-3 text-2xl font-semibold tracking-tight text-fg">
                          {card.value}
                        </p>
                        <p className="mt-1.5 text-xs text-fg-muted">{card.note}</p>
                      </div>
                      <div className={`rounded-xl p-2.5 ${card.accent}`}>
                        <Icon className="h-4 w-4" />
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      <Skeleton className="h-3 w-20" />
                      <Skeleton className="h-7 w-24" />
                      <Skeleton className="h-3 w-32" />
                    </div>
                  )}
                </CardContent>
              </Card>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2 text-base">
                <TrendingUp className="h-4 w-4 text-accent" />
                Фокус за неделю
              </CardTitle>
              <p className="mt-1 text-xs text-fg-muted">Минуты глубокой работы за последние 7 дней</p>
            </div>
          </CardHeader>
          <CardContent>
            <div className="h-72 w-full">
              {ready ? (
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={week} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="focusGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="rgb(var(--accent))" stopOpacity={0.95} />
                        <stop offset="100%" stopColor="rgb(var(--accent))" stopOpacity={0.35} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgb(var(--border))" vertical={false} />
                    <XAxis
                      dataKey="name"
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "rgb(var(--fg-muted))", fontSize: 12 }}
                    />
                    <YAxis
                      tickLine={false}
                      axisLine={false}
                      tick={{ fill: "rgb(var(--fg-muted))", fontSize: 12 }}
                      width={40}
                    />
                    <Tooltip
                      cursor={{ fill: "rgb(var(--bg-muted))", opacity: 0.4 }}
                      contentStyle={{
                        background: "rgb(var(--bg-elevated))",
                        border: "1px solid rgb(var(--border))",
                        borderRadius: "12px",
                        color: "rgb(var(--fg))",
                        fontSize: "12px",
                      }}
                      formatter={(value: number) => [`${value} мин`, "Фокус"]}
                      labelFormatter={(_, payload) => {
                        const item = payload?.[0]?.payload as { label?: string } | undefined;
                        return item?.label ?? "";
                      }}
                    />
                    <Bar dataKey="focusMinutes" fill="url(#focusGrad)" radius={[8, 8, 0, 0]} maxBarSize={48} />
                  </BarChart>
                </ResponsiveContainer>
              ) : (
                <Skeleton className="h-full w-full" />
              )}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Дневная цель</CardTitle>
            <p className="mt-1 text-xs text-fg-muted">Сколько фокуса вы запланировали на день</p>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="flex items-center justify-center py-2">
              <div className="relative h-40 w-40">
                <svg className="h-full w-full -rotate-90" viewBox="0 0 100 100">
                  <circle cx="50" cy="50" r="42" fill="none" stroke="rgb(var(--border))" strokeWidth="8" />
                  <motion.circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="rgb(var(--accent))"
                    strokeWidth="8"
                    strokeLinecap="round"
                    strokeDasharray={2 * Math.PI * 42}
                    initial={{ strokeDashoffset: 2 * Math.PI * 42 }}
                    animate={{ strokeDashoffset: 2 * Math.PI * 42 * (1 - goalProgress / 100) }}
                    transition={{ duration: 0.8, ease: "easeOut" }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-3xl font-semibold text-fg">{goalProgress}%</span>
                  <span className="text-xs text-fg-muted">от цели</span>
                </div>
              </div>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">Сфокусировано</span>
                <span className="font-medium text-fg">{formatMinutes(Math.round(todayMinutes))}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">Цель</span>
                <span className="font-medium text-fg">{formatMinutes(settings.dailyGoalMinutes)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-fg-muted">Осталось</span>
                <span className="font-medium text-fg">
                  {formatMinutes(Math.max(0, Math.round(settings.dailyGoalMinutes - todayMinutes)))}
                </span>
              </div>
            </div>
            {goalProgress >= 100 && (
              <div className="rounded-xl border border-emerald-500/20 bg-emerald-500/10 px-3 py-2 text-xs text-emerald-300">
                Цель на сегодня выполнена. Отличная работа!
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
