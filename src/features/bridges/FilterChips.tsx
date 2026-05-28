import { cn } from "@/lib/utils";
import { CLASS_META, ROAD_CLASSES } from "@/lib/bridgeClass";
import { useUIStore } from "@/store/uiStore";

export function FilterChips() {
  const activeClasses = useUIStore((s) => s.activeClasses);
  const toggleClass = useUIStore((s) => s.toggleClass);

  return (
    <div className="no-scrollbar mt-2 flex gap-1.5 overflow-x-auto pb-0.5">
      {ROAD_CLASSES.map((key) => {
        const meta = CLASS_META[key];
        const active = activeClasses[key];
        return (
          <button
            key={key}
            type="button"
            onClick={() => toggleClass(key)}
            className={cn(
              "flex flex-none items-center gap-1.5 rounded-full border border-white/25 bg-slate-900/50 px-[11px] py-1.5 text-xs font-semibold text-white backdrop-blur transition",
              !active && "opacity-40",
            )}
          >
            <span
              className="h-[9px] w-[9px] rounded-full"
              style={{ backgroundColor: meta.color }}
            />
            {meta.label}
          </button>
        );
      })}
    </div>
  );
}
