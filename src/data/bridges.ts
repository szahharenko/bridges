import type { BridgeCollection, BridgeFeature, DatasetVersion } from "@/lib/types";
import {
  getStoredVersion,
  loadStoredBridges,
  saveBridges,
} from "./db";

const VERSION_URL = "/data/version.json";
const DATA_URL = "/data/bridges.json";

async function fetchVersion(): Promise<DatasetVersion> {
  const res = await fetch(VERSION_URL, { cache: "no-cache" });
  if (!res.ok) throw new Error(`version.json: ${res.status}`);
  return (await res.json()) as DatasetVersion;
}

async function fetchDataset(): Promise<BridgeFeature[]> {
  const res = await fetch(DATA_URL, { cache: "no-cache" });
  if (!res.ok) throw new Error(`bridges.json: ${res.status}`);
  const collection = (await res.json()) as BridgeCollection;
  return collection.features.filter(
    (f) => f.geometry?.type === "Point" && Array.isArray(f.geometry.coordinates),
  );
}

/**
 * Offline-first load.
 *
 * 1. Serve whatever is already in IndexedDB immediately (works offline).
 * 2. If online and the remote dataset version differs (hash/version), pull the
 *    fresh dataset and replace the local copy. The data is read-only, so this
 *    is a one-way refresh — no conflict resolution.
 *
 * When there is nothing cached yet, this awaits the network fetch.
 */
export async function getBridges(): Promise<BridgeFeature[]> {
  const stored = await loadStoredBridges();
  const storedVersion = await getStoredVersion();

  if (stored.length > 0) {
    // Refresh in the background; don't block first paint.
    void refreshIfStale(storedVersion);
    return stored;
  }

  // Cold start: must hit the network (or fail loudly so the UI can show it).
  const [version, features] = await Promise.all([fetchVersion(), fetchDataset()]);
  await saveBridges(features, version);
  return features;
}

async function refreshIfStale(storedVersion: DatasetVersion | null): Promise<void> {
  try {
    const remote = await fetchVersion();
    if (storedVersion && storedVersion.hash === remote.hash) return;
    const features = await fetchDataset();
    await saveBridges(features, remote);
  } catch {
    // Offline or fetch failed — keep serving the cached dataset silently.
  }
}
