# FocusFlow

**FocusFlow** — красивое десктопное приложение для фокуса и продуктивности: Pomodoro-таймер, учёт сессий и наглядная статистика. Работает полностью офлайн на Windows и Linux.

![FocusFlow icon](src-tauri/icons/icon.svg)

## Возможности

- **Pomodoro-таймер** — режимы «Фокус», «Короткий перерыв», «Длинный перерыв».
- **Гибкие настройки** — длительности, дневная цель, автостарт перерывов/фокуса, звук.
- **Статистика** — фокус за сегодня, серия дней, общее время, график за неделю.
- **История сессий** — поиск, фильтр по типу, группировка по дням.
- **Локальное хранение** — данные сохраняются автоматически в локальный JSON (через `tauri-plugin-store`), без интернета.
- **Экспорт/импорт** — резервная копия в JSON одним кликом.
- **Тёмная/светлая тема** — переключатель (тёмная / светлая / системная).
- **Горячие клавиши** — быстрые действия без мыши.
- **Системный трей** — быстрое открытие окна и выход.

## Горячие клавиши

| Клавиша | Действие |
|---|---|
| `Space` | Старт / пауза |
| `R` | Сброс текущего таймера |
| `1` / `2` / `3` | Режимы: Фокус / Короткий / Длинный перерыв |
| `Esc` | Закрыть окно настроек |

## Стек

- [Tauri 2](https://tauri.app/) (Rust) — лёгкий нативный shell
- [React 18](https://react.dev/) + [TypeScript](https://www.typescriptlang.org/)
- [Vite](https://vitejs.dev/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Framer Motion](https://www.framer.com/motion/) — анимации
- [Recharts](https://recharts.org/) — графики
- [lucide-react](https://lucide.dev/) — иконки

## Структура проекта

```text
focusflow/
├── .github/workflows/build.yml   # CI-сборка Windows + Linux
├── src-tauri/                     # Rust / Tauri
│   ├── capabilities/default.json  # разрешения Tauri
│   ├── icons/                     # иконки приложения
│   ├── src/lib.rs                 # запуск приложения + трей
│   ├── src/main.rs                # точка входа
│   ├── Cargo.toml
│   └── tauri.conf.json
├── src/
│   ├── components/                # UI-компоненты
│   │   ├── Dashboard.tsx
│   │   ├── HistoryView.tsx
│   │   ├── SettingsModal.tsx
│   │   ├── Sidebar.tsx
│   │   ├── TimerView.tsx
│   │   └── ui.tsx
│   ├── hooks/                     # логика таймера и данных
│   │   ├── useAppData.ts
│   │   └── useTimer.ts
│   ├── lib/                       # типы, хранилище, утилиты
│   │   ├── notify.ts
│   │   ├── stats.ts
│   │   ├── storage.ts
│   │   ├── types.ts
│   │   └── utils.ts
│   ├── App.tsx
│   ├── main.tsx
│   └── styles.css
├── package.json
└── README.md
```

## Требования для разработки

- **Node.js** 20+ и **npm**
- **Rust** (stable) и **Cargo** — https://rustup.rs
- Системные зависимости Tauri:

### Linux (Ubuntu/Debian)
```bash
sudo apt-get update
sudo apt-get install -y \
  libwebkit2gtk-4.1-dev libappindicator3-dev librsvg2-dev patchelf libgtk-3-dev xdg-utils
```

### Linux (Fedora)
```bash
sudo dnf install webkit2gtk4.1-devel libappindicator-gtk3-devel librsvg2-devel gtk3-devel patchelf
```

### Linux (Arch)
```bash
sudo pacman -S --needed webkit2gtk-4.1 libappindicator-gtk3 librsvg gtk3 patchelf
```

### Windows
- Microsoft Visual Studio C++ Build Tools
- WebView2 (обычно уже установлен в Windows 10/11)

## Запуск в режиме разработки

```bash
npm install
npm run tauri dev
```

## Сборка

```bash
npm install
npm run tauri build
```

Готовые артефакты появятся в `src-tauri/target/release/bundle/`:

- **Linux**: `.AppImage`, `.deb`
- **Windows**: `.msi`, `.exe` (NSIS)

## Проверки кода

```bash
npm run lint
npm run format:check
npm run build
```

## Данные и приватность

FocusFlow работает **без интернета**. Сессии и настройки сохраняются локально на вашем устройстве (JSON-хранилище приложения). Никакие данные никуда не отправляются.

## Лицензия

MIT
