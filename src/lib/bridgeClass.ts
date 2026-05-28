import type { RoadClass } from "./types";

export interface ClassMeta {
  key: RoadClass;
  label: string;
  /** Hex color, kept in sync with tailwind `cls.*` tokens. */
  color: string;
}

export const CLASS_META: Record<RoadClass, ClassMeta> = {
  state: { key: "state", label: "Гос. дорога", color: "#1d4ed8" },
  local: { key: "local", label: "Местная дорога", color: "#0891b2" },
  major_non_state: { key: "major_non_state", label: "Магистраль (не гос.)", color: "#9333ea" },
  structure: { key: "structure", label: "Инж. сооружение", color: "#d97706" },
  other: { key: "other", label: "Прочее", color: "#64748b" },
};

export const ROAD_CLASSES: RoadClass[] = [
  "state",
  "local",
  "major_non_state",
  "structure",
  "other",
];

export function classMeta(c: RoadClass | string | null | undefined): ClassMeta {
  if (c && c in CLASS_META) return CLASS_META[c as RoadClass];
  return CLASS_META.other;
}
