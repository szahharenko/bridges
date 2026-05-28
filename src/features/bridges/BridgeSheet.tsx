import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { classMeta } from "@/lib/bridgeClass";
import { bridgeTitle, fmt } from "@/lib/format";
import { buttonVariants } from "@/components/ui/button";
import type { BridgeFeature } from "@/lib/types";
import { BridgePhotos } from "./BridgePhotos";

interface Row {
  k: string;
  v: string | null;
}

function Section({ title, rows }: { title: string; rows: Row[] }) {
  return (
    <div className="mt-[18px]">
      <h3 className="mb-2 text-[12px] font-bold uppercase tracking-[.06em] text-brand">{title}</h3>
      {rows.map((r, i) => (
        <div
          key={i}
          className="flex justify-between gap-3.5 border-b border-slate-100 py-[9px] text-sm last:border-b-0"
        >
          <span className="flex-none text-muted">{r.k}</span>
          {r.v === null ? (
            <span className="text-right font-normal text-slate-300">—</span>
          ) : (
            <span className="text-right font-semibold">{r.v}</span>
          )}
        </div>
      ))}
    </div>
  );
}

export function BridgeSheet({
  bridge,
  onClose,
}: {
  bridge: BridgeFeature | null;
  onClose: () => void;
}) {
  const open = bridge !== null;
  const p = bridge?.properties;
  const [lng, lat] = bridge?.geometry.coordinates ?? [0, 0];
  const meta = classMeta(p?.road_class);

  const sub = [p?.road_name, p?.road_number ? `№ ${p.road_number}` : null]
    .filter(Boolean)
    .join(" · ");

  const dest = `${lat},${lng}`;

  return (
    <div
      className={cn(
        "fixed z-[1100] bg-white shadow-soft transition-transform duration-300 ease-out",
        // mobile: bottom sheet
        "inset-x-0 bottom-0 max-h-[82%] rounded-t-[18px]",
        open ? "translate-y-0" : "translate-y-[110%]",
        // desktop: right drawer
        "sm:inset-y-0 sm:right-0 sm:left-auto sm:h-full sm:w-[380px] sm:max-h-full sm:rounded-none sm:border-l sm:border-line",
        open ? "sm:translate-x-0" : "sm:translate-x-[110%]",
      )}
      role="dialog"
      aria-hidden={!open}
    >
      <div className="flex h-full flex-col">
        <div className="mx-auto mt-2 h-[5px] w-[42px] flex-none rounded-[3px] bg-line sm:hidden" />
        <div className="relative border-b border-line px-[18px] pb-3 pt-3.5">
          <button
            type="button"
            onClick={onClose}
            aria-label="Закрыть"
            className="absolute right-3.5 top-3 flex h-7 w-7 items-center justify-center rounded-lg bg-line text-muted"
          >
            <X className="h-4 w-4" />
          </button>
          <h2 className="m-0 pr-9 text-[19px] leading-tight">
            {bridge ? bridgeTitle(bridge) : "—"}
          </h2>
          {sub && <div className="mt-1 text-[13px] text-muted">{sub}</div>}
          <span
            className="mt-2 inline-block rounded-full px-[9px] py-[3px] text-[11px] font-bold text-white"
            style={{ backgroundColor: meta.color }}
          >
            {meta.label}
          </span>
        </div>

        {bridge && p && (
          <div className="flex-1 overflow-y-auto px-[18px] pb-7 pt-1.5">
            <Section
              title="Базовые"
              rows={[
                { k: "Название", v: fmt(p.name) },
                { k: "Пересекает", v: fmt(p.crosses) },
                { k: "Дорога", v: fmt(p.road_name) },
                { k: "№ дороги", v: fmt(p.road_number) },
                { k: "Координаты", v: `${lat.toFixed(5)}, ${lng.toFixed(5)}` },
                { k: "Километр", v: fmt(p.km, "км") },
              ]}
            />
            <Section
              title="Инженерные"
              rows={[
                { k: "Длина", v: fmt(p.length_m, "м") },
                { k: "Ширина", v: fmt(p.width_m, "м") },
                { k: "№ моста", v: fmt(p.bridge_no) },
              ]}
            />
            <Section
              title="Эксплуатация"
              rows={[
                { k: "Год постройки", v: fmt(p.year_built) },
                { k: "Год реновации", v: fmt(p.year_renov) },
                { k: "Класс дороги", v: meta.label },
                { k: "Идентификатор", v: fmt(p.id) },
                {
                  k: "Источник",
                  v:
                    p.source === "teeregister"
                      ? "Teeregister (гос. реестр)"
                      : p.source === "osm"
                        ? "OpenStreetMap"
                        : fmt(p.source),
                },
              ]}
            />
            <BridgePhotos bridgeId={String(p.id)} />
            <div className="mt-[18px] flex gap-2">
              <a
                className={cn(buttonVariants({ variant: "primary" }), "flex-1")}
                href={`https://www.google.com/maps/dir/?api=1&destination=${dest}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                Маршрут
              </a>
              <a
                className={cn(buttonVariants({ variant: "secondary" }), "flex-1")}
                href={`https://www.openstreetmap.org/?mlat=${lat}&mlon=${lng}#map=18/${lat}/${lng}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                На OSM
              </a>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
