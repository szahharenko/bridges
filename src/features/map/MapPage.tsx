import { useMemo } from "react";
import { SearchBar } from "@/features/bridges/SearchBar";
import { FilterChips } from "@/features/bridges/FilterChips";
import { BridgeSheet } from "@/features/bridges/BridgeSheet";
import { useBridges } from "@/features/bridges/useBridges";
import { useUIStore } from "@/store/uiStore";
import { MapView } from "./MapView";

function Loading() {
  return (
    <div className="absolute inset-0 z-[2000] flex flex-col items-center justify-center gap-3.5 bg-slate-900 text-sm text-white">
      <div
        className="h-9 w-9 rounded-full border-[3px] border-white/25 border-t-white"
        style={{ animation: "spin 1s linear infinite" }}
      />
      <div>Загружаю карту и мосты…</div>
    </div>
  );
}

export function MapPage() {
  const { data: bridges, isLoading, isError, error } = useBridges();
  const selectedId = useUIStore((s) => s.selectedId);
  const select = useUIStore((s) => s.select);

  const selected = useMemo(
    () => bridges?.find((b) => b.properties.id === selectedId) ?? null,
    [bridges, selectedId],
  );

  if (isLoading) return <Loading />;

  if (isError || !bridges) {
    return (
      <div className="absolute inset-0 z-[2000] flex flex-col items-center justify-center gap-3 bg-slate-900 px-8 text-center text-sm text-white">
        <div className="text-base font-semibold">Не удалось загрузить данные мостов</div>
        <div className="opacity-70">{error instanceof Error ? error.message : "Ошибка сети"}</div>
      </div>
    );
  }

  return (
    <div className="absolute inset-0 overflow-hidden">
      <MapView bridges={bridges} />

      <div
        className="pointer-events-none absolute inset-x-0 top-0 z-[1000] px-3"
        style={{
          paddingTop: "calc(10px + var(--safe-top))",
          background: "linear-gradient(180deg,rgba(15,23,42,.92),rgba(15,23,42,0))",
        }}
      >
        <div className="pointer-events-auto mx-auto max-w-[680px] pb-2.5">
          <SearchBar />
          <FilterChips />
        </div>
      </div>

      <BridgeSheet bridge={selected} onClose={() => select(null)} />
    </div>
  );
}
