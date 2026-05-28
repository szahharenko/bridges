import { Search } from "lucide-react";
import { useUIStore } from "@/store/uiStore";

export function SearchBar() {
  const query = useUIStore((s) => s.query);
  const setQuery = useUIStore((s) => s.setQuery);

  return (
    <div className="flex items-center gap-2">
      <div className="flex select-none items-center gap-2 whitespace-nowrap rounded-xl bg-slate-900/55 px-3 py-2 text-[15px] font-bold text-white backdrop-blur">
        <span aria-hidden>🌉</span>
        <span className="leading-tight">
          Sillad
          <span className="block text-[11px] font-medium opacity-80">Мосты Эстонии</span>
        </span>
      </div>
      <label className="flex h-11 flex-1 items-center gap-2 rounded-xl bg-white px-3 shadow-soft">
        <Search className="h-[18px] w-[18px] flex-none text-slate-400" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Поиск: название, дорога, река…"
          autoComplete="off"
          className="min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none"
        />
      </label>
    </div>
  );
}
