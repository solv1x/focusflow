import { useRef, useState } from "react";
import { Download, Upload, Moon, Sun, Monitor } from "lucide-react";
import { Modal, Button, Input, Switch } from "./ui";
import type { Settings } from "@/lib/types";
import { exportData, importData } from "@/lib/storage";
import type { Session } from "@/lib/types";
import { cn } from "@/lib/utils";

interface SettingsModalProps {
  open: boolean;
  onClose: () => void;
  settings: Settings;
  onChange: (patch: Partial<Settings>) => void;
  onImport: (sessions: Session[], settings: Settings) => void;
}

function NumberField({
  label,
  value,
  min,
  max,
  suffix,
  onChange,
}: {
  label: string;
  value: number;
  min: number;
  max: number;
  suffix?: string;
  onChange: (v: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-medium text-fg-muted">{label}</span>
      <div className="relative">
        <Input
          type="number"
          min={min}
          max={max}
          value={value}
          onChange={(e) => {
            const n = Number(e.target.value);
            if (!Number.isNaN(n)) onChange(Math.min(max, Math.max(min, n)));
          }}
          className="pr-12"
        />
        {suffix && (
          <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs text-fg-muted">
            {suffix}
          </span>
        )}
      </div>
    </label>
  );
}

export function SettingsModal({ open, onClose, settings, onChange, onImport }: SettingsModalProps) {
  const fileRef = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const handleExport = async () => {
    try {
      const json = await exportData();
      const blob = new Blob([json], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `focusflow-backup-${new Date().toISOString().slice(0, 10)}.json`;
      a.click();
      URL.revokeObjectURL(url);
      setMessage({ kind: "ok", text: "Экспорт готов. Файл сохранён." });
    } catch {
      setMessage({ kind: "err", text: "Не удалось экспортировать данные." });
    }
  };

  const handleImport = async (file: File) => {
    try {
      const text = await file.text();
      const data = await importData(text);
      onImport(data.sessions, data.settings);
      setMessage({ kind: "ok", text: "Данные импортированы." });
    } catch {
      setMessage({ kind: "err", text: "Не удалось импортировать файл. Проверьте формат." });
    }
  };

  const themeOptions: { value: Settings["theme"]; label: string; icon: typeof Sun }[] = [
    { value: "light", label: "Светлая", icon: Sun },
    { value: "dark", label: "Тёмная", icon: Moon },
    { value: "system", label: "Система", icon: Monitor },
  ];

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Настройки"
      description="Настройте ритм работы под себя. Изменения сохраняются автоматически."
      wide
    >
      <div className="space-y-8">
        <section>
          <h3 className="text-sm font-semibold text-fg mb-4">Таймер</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberField
              label="Фокус"
              value={settings.focusMinutes}
              min={1}
              max={120}
              suffix="мин"
              onChange={(v) => onChange({ focusMinutes: v })}
            />
            <NumberField
              label="Короткий перерыв"
              value={settings.shortBreakMinutes}
              min={1}
              max={60}
              suffix="мин"
              onChange={(v) => onChange({ shortBreakMinutes: v })}
            />
            <NumberField
              label="Длинный перерыв"
              value={settings.longBreakMinutes}
              min={1}
              max={90}
              suffix="мин"
              onChange={(v) => onChange({ longBreakMinutes: v })}
            />
            <NumberField
              label="Длинный перерыв каждые"
              value={settings.longBreakEvery}
              min={2}
              max={8}
              suffix="сесс."
              onChange={(v) => onChange({ longBreakEvery: v })}
            />
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-fg mb-4">Цель и поведение</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <NumberField
              label="Дневная цель"
              value={settings.dailyGoalMinutes}
              min={15}
              max={720}
              suffix="мин"
              onChange={(v) => onChange({ dailyGoalMinutes: v })}
            />
            <div className="hidden sm:block" />
            <div className="flex items-center justify-between rounded-xl border border-border bg-bg/40 px-4 py-3">
              <div>
                <div className="text-sm text-fg">Автостарт перерывов</div>
                <div className="text-xs text-fg-muted">Запускать перерыв после фокуса</div>
              </div>
              <Switch
                checked={settings.autoStartBreaks}
                onCheckedChange={(v) => onChange({ autoStartBreaks: v })}
                label="Автостарт перерывов"
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border bg-bg/40 px-4 py-3">
              <div>
                <div className="text-sm text-fg">Автостарт фокуса</div>
                <div className="text-xs text-fg-muted">Запускать фокус после перерыва</div>
              </div>
              <Switch
                checked={settings.autoStartFocus}
                onCheckedChange={(v) => onChange({ autoStartFocus: v })}
                label="Автостарт фокуса"
              />
            </div>
            <div className="flex items-center justify-between rounded-xl border border-border bg-bg/40 px-4 py-3 sm:col-span-2">
              <div>
                <div className="text-sm text-fg">Звуковой сигнал</div>
                <div className="text-xs text-fg-muted">Мягкий сигнал по завершении таймера</div>
              </div>
              <Switch
                checked={settings.soundEnabled}
                onCheckedChange={(v) => onChange({ soundEnabled: v })}
                label="Звуковой сигнал"
              />
            </div>
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-fg mb-4">Тема</h3>
          <div className="grid grid-cols-3 gap-3">
            {themeOptions.map((opt) => {
              const Icon = opt.icon;
              const active = settings.theme === opt.value;
              return (
                <button
                  key={opt.value}
                  onClick={() => onChange({ theme: opt.value })}
                  className={cn(
                    "flex items-center justify-center gap-2 rounded-xl border px-3 py-3 text-sm font-medium transition-all",
                    active
                      ? "border-accent/50 bg-accent/10 text-accent ring-1 ring-accent/20"
                      : "border-border bg-bg/40 text-fg-muted hover:text-fg hover:bg-bg-muted",
                  )}
                >
                  <Icon className="h-4 w-4" />
                  {opt.label}
                </button>
              );
            })}
          </div>
        </section>

        <section>
          <h3 className="text-sm font-semibold text-fg mb-4">Данные</h3>
          <div className="flex flex-wrap items-center gap-3">
            <Button variant="secondary" onClick={handleExport}>
              <Download className="h-4 w-4" />
              Экспорт JSON
            </Button>
            <Button variant="secondary" onClick={() => fileRef.current?.click()}>
              <Upload className="h-4 w-4" />
              Импорт JSON
            </Button>
            <input
              ref={fileRef}
              type="file"
              accept="application/json,.json"
              className="hidden"
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) void handleImport(f);
                e.target.value = "";
              }}
            />
          </div>
          <p className="mt-2 text-xs text-fg-muted">
            Данные хранятся локально. Экспортируйте резервную копию, чтобы перенести их на другое устройство.
          </p>
          {message && (
            <div
              className={cn(
                "mt-3 rounded-xl px-3 py-2 text-xs",
                message.kind === "ok"
                  ? "bg-emerald-500/10 text-emerald-300 border border-emerald-500/20"
                  : "bg-red-500/10 text-red-300 border border-red-500/20",
              )}
            >
              {message.text}
            </div>
          )}
        </section>

        <section className="border-t border-border pt-5">
          <div className="text-xs text-fg-muted space-y-1">
            <p>
              <span className="font-medium text-fg">Горячие клавиши:</span> Space — старт/пауза, R — сброс,
              1/2/3 — режимы, Esc — закрыть окно настроек.
            </p>
            <p>FocusFlow v0.1.0 · работает офлайн · ваши данные остаются на вашем устройстве.</p>
          </div>
        </section>
      </div>
    </Modal>
  );
}
