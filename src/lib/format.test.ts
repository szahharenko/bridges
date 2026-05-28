import { describe, expect, it } from "vitest";
import { bridgeTitle, fmt, searchString } from "./format";
import { classMeta } from "./bridgeClass";
import type { BridgeFeature } from "./types";

function makeBridge(props: Partial<BridgeFeature["properties"]>): BridgeFeature {
  return {
    type: "Feature",
    geometry: { type: "Point", coordinates: [26.0, 58.0] },
    properties: {
      id: "EE-TR-1",
      source: "teeregister",
      bridge_no: null,
      name: null,
      crosses: null,
      road_number: null,
      road_name: null,
      km: null,
      length_m: null,
      width_m: null,
      year_built: null,
      year_renov: null,
      road_class: "state",
      ...props,
    },
  };
}

describe("fmt", () => {
  it("returns null for empty-ish values", () => {
    expect(fmt(null)).toBeNull();
    expect(fmt("")).toBeNull();
    expect(fmt("null")).toBeNull();
    expect(fmt(undefined)).toBeNull();
  });
  it("appends units", () => {
    expect(fmt(12, "м")).toBe("12 м");
    expect(fmt(0)).toBe("0");
  });
});

describe("bridgeTitle", () => {
  it("prefers name, then crosses, then id", () => {
    expect(bridgeTitle(makeBridge({ name: "Раквере мост" }))).toBe("Раквере мост");
    expect(bridgeTitle(makeBridge({ crosses: "Эмайыги" }))).toBe("Мост через Эмайыги");
    expect(bridgeTitle(makeBridge({}))).toBe("Мост EE-TR-1");
  });
});

describe("searchString", () => {
  it("is lower-cased and combines searchable fields", () => {
    const s = searchString(makeBridge({ name: "Narva", road_name: "Tallinn-Narva" }));
    expect(s).toContain("narva");
    expect(s).toContain("tallinn-narva");
  });
});

describe("classMeta", () => {
  it("falls back to 'other' for unknown classes", () => {
    expect(classMeta("nonsense").key).toBe("other");
    expect(classMeta("state").label).toBe("Гос. дорога");
  });
});
