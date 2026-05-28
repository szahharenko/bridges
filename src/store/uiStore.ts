import { create } from "zustand";
import type { RoadClass } from "@/lib/types";
import { ROAD_CLASSES } from "@/lib/bridgeClass";

type ActiveClasses = Record<RoadClass, boolean>;

const allActive = (): ActiveClasses =>
  ROAD_CLASSES.reduce((acc, c) => {
    acc[c] = true;
    return acc;
  }, {} as ActiveClasses);

interface UIState {
  /** Free-text search query. */
  query: string;
  /** Which road classes are currently visible. */
  activeClasses: ActiveClasses;
  /** Currently selected bridge id (drives the detail sheet). */
  selectedId: string | null;

  setQuery: (q: string) => void;
  toggleClass: (c: RoadClass) => void;
  select: (id: string | null) => void;
}

export const useUIStore = create<UIState>((set) => ({
  query: "",
  activeClasses: allActive(),
  selectedId: null,

  setQuery: (q) => set({ query: q }),
  toggleClass: (c) =>
    set((s) => ({ activeClasses: { ...s.activeClasses, [c]: !s.activeClasses[c] } })),
  select: (id) => set({ selectedId: id }),
}));
