import Dexie, { type Table } from "dexie";
import type { BridgeFeature, DatasetVersion } from "@/lib/types";

/** A bridge row stored locally for instant, offline-capable loads. */
export interface BridgeRow {
  id: string;
  lng: number;
  lat: number;
  feature: BridgeFeature;
}

export interface MetaRow {
  key: string;
  value: DatasetVersion;
}

class SilladDB extends Dexie {
  bridges!: Table<BridgeRow, string>;
  meta!: Table<MetaRow, string>;

  constructor() {
    super("sillad");
    this.version(1).stores({
      bridges: "id",
      meta: "key",
    });
  }
}

export const db = new SilladDB();

export const META_VERSION_KEY = "dataset-version";

export async function getStoredVersion(): Promise<DatasetVersion | null> {
  const row = await db.meta.get(META_VERSION_KEY);
  return row?.value ?? null;
}

export async function saveBridges(
  features: BridgeFeature[],
  version: DatasetVersion,
): Promise<void> {
  const rows: BridgeRow[] = features.map((f) => ({
    id: f.properties.id,
    lng: f.geometry.coordinates[0],
    lat: f.geometry.coordinates[1],
    feature: f,
  }));
  await db.transaction("rw", db.bridges, db.meta, async () => {
    await db.bridges.clear();
    await db.bridges.bulkPut(rows);
    await db.meta.put({ key: META_VERSION_KEY, value: version });
  });
}

export async function loadStoredBridges(): Promise<BridgeFeature[]> {
  const rows = await db.bridges.toArray();
  return rows.map((r) => r.feature);
}
