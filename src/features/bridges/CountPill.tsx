import { num } from "@/lib/format";

export function CountPill({ shown, total }: { shown: number; total: number }) {
  return (
    <div className="pointer-events-none absolute bottom-6 left-3.5 z-[1000] rounded-full bg-white px-3.5 py-2 text-[13px] font-semibold text-ink shadow-soft">
      Показано <b className="text-brand">{num(shown)}</b> из {num(total)}
    </div>
  );
}
