# Sillad — карта мостов Эстонии

Первый прототип приложения для **Highway Engineering OÜ**. Одна кодовая база
(React + TypeScript) → веб + iOS + Android, оффлайн-просмотр мостов на карте.

Стек соответствует утверждённому `../tech-stack.md`.

## Что уже работает

- Карта **MapLibre GL** с подложкой OpenStreetMap (raster) — заглушка под будущий
  PMTiles-экстракт Эстонии (см. `src/lib/mapStyle.ts`).
- **3184 моста** из `estonia_bridges.geojson` как кластеризованный GeoJSON-источник.
- Поиск по названию / дороге / реке и фильтры по классу дороги (чипы).
- Карточка моста: адаптивная — нижняя шторка на мобильном, правый дровер на десктопе.
- Геолокация «найти меня» (через Capacitor Geolocation — работает и в браузере, и нативно).
- **Оффлайн-first:** датасет кешируется в IndexedDB (Dexie), тайлы и app-shell — через PWA service worker.
- **Capacitor** настроен; Android-платформа добавляется одной командой (проверено).

## Стек

| Слой | Выбор |
|---|---|
| Язык / UI | TypeScript (strict) · React 18 · Vite |
| Стили | Tailwind CSS + shadcn-style компоненты |
| Карта | MapLibre GL JS (+ PMTiles в планах) |
| Хранилище | Dexie / IndexedDB |
| Данные / состояние | TanStack Query (+персист) · Zustand |
| Кросс-платформа | Capacitor (iOS / Android) |
| Качество | ESLint · Prettier · Vitest · (Playwright в планах) |

## Запуск

```bash
npm install
npm run dev          # http://localhost:5173
```

Прочие команды:

```bash
npm run build        # tsc -b + vite build → dist/
npm run preview      # предпросмотр production-сборки
npm run typecheck    # проверка типов
npm run lint         # ESLint
npm run test         # Vitest
```

## Сборка под мобильные (Capacitor)

```bash
npm run build              # сначала собрать веб в dist/
npx cap add android        # один раз — создаёт android/ (нужен Android Studio/SDK)
npx cap add ios            # один раз — создаёт ios/ (нужен macOS + Xcode + CocoaPods)
npx cap sync               # после каждого build — копирует dist/ в нативные проекты
npx cap open android       # открыть в Android Studio
```

Папки `android/` и `ios/` намеренно в `.gitignore` — они регенерируются командами выше.

## Структура

```
src/
├─ app/          точка входа, провайдеры (TanStack Query + персист), роутинг
├─ features/
│  ├─ map/       MapLibre, кластеризация, FAB-кнопки, страница карты
│  ├─ bridges/   поиск, фильтры-чипы, счётчик, карточка моста, useBridges
│  └─ location/  геолокация
├─ data/         Dexie-схема + загрузка/синхронизация датасета
├─ store/        Zustand UI-стор (запрос, фильтры, выбранный мост)
├─ components/ui shadcn-style примитивы
└─ lib/          типы, палитра классов, форматирование, стиль карты
public/data/     bridges.json (3184) + version.json (версия/хеш для синка)
```

## Поток данных

1. Старт — мосты читаются из IndexedDB (мгновенно, оффлайн).
2. При сети TanStack Query фоном сверяет хеш версии и при изменении подтягивает свежий датасет.
3. MapLibre рисует мосты как кластеризованный источник поверх подложки.
4. Тап по мосту → Zustand сохраняет выбор → открывается карточка; камера летит к мосту.

## Следующие шаги

- Заменить OSM-raster на бандленный **PMTiles**-экстракт Эстонии (полный оффлайн карты).
- Code-splitting карты (бандл MapLibre ~1.1 МБ).
- E2E-тесты (Playwright), CI.
- Сгенерировать иконки/сплеши приложения.
