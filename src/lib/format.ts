import type { BridgeFeature } from "./types";

/** Returns a display value or null for "empty-ish" inputs. */
export function fmt(value: unknown, unit?: string): string | null {
  if (value === null || value === undefined || value === "" || value === "null") return null;
  return unit ? `${value} ${unit}` : String(value);
}

/** Human title for a bridge, falling back through available fields. */
export function bridgeTitle(f: BridgeFeature): string {
  const p = f.properties;
  if (p.name) return p.name;
  if (p.crosses) return `Мост через ${p.crosses}`;
  if (p.bridge_no) return `Мост ${p.bridge_no}`;
  return `Мост ${p.id}`;
}

/** Lower-cased haystack used for free-text search. */
export function searchString(f: BridgeFeature): string {
  const p = f.properties;
  return [p.name, p.crosses, p.road_name, p.road_number, p.bridge_no, p.id]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();
}

const ruNum = new Intl.NumberFormat("ru-RU");
export function num(n: number): string {
  return ruNum.format(n);
}
