export interface BridgePhoto {
  url: string;
  date: Date;
  filename: string;
}

export interface BridgePhotoMonth {
  key: string;
  label: string;
  photos: BridgePhoto[];
}

const photoUrls = import.meta.glob("/src/assets/bridge_photos/**/*.{jpg,jpeg,png,JPG,JPEG,PNG}", {
  eager: true,
  query: "?url",
  import: "default",
}) as Record<string, string>;

const RU_MONTHS = [
  "Январь",
  "Февраль",
  "Март",
  "Апрель",
  "Май",
  "Июнь",
  "Июль",
  "Август",
  "Сентябрь",
  "Октябрь",
  "Ноябрь",
  "Декабрь",
];

const byBridge = new Map<string, BridgePhoto[]>();

for (const [path, url] of Object.entries(photoUrls)) {
  const match = path.match(/\/bridge_photos\/([^/]+)\/([^/]+)$/);
  if (!match) continue;
  const [, bridgeId, filename] = match;

  const ts = filename.match(/^(\d{4})-(\d{2})-(\d{2})_(\d{2})-(\d{2})-(\d{2})/);
  if (!ts) continue;
  const date = new Date(+ts[1], +ts[2] - 1, +ts[3], +ts[4], +ts[5], +ts[6]);

  const list = byBridge.get(bridgeId) ?? [];
  list.push({ url, date, filename });
  byBridge.set(bridgeId, list);
}

for (const list of byBridge.values()) {
  list.sort((a, b) => b.date.getTime() - a.date.getTime());
}

export function getBridgePhotos(bridgeId: string): BridgePhoto[] {
  return byBridge.get(bridgeId) ?? [];
}

export function getBridgePhotoMonths(bridgeId: string): BridgePhotoMonth[] {
  const photos = getBridgePhotos(bridgeId);
  const groups = new Map<string, BridgePhoto[]>();
  for (const photo of photos) {
    const key = `${photo.date.getFullYear()}-${String(photo.date.getMonth() + 1).padStart(2, "0")}`;
    const list = groups.get(key) ?? [];
    list.push(photo);
    groups.set(key, list);
  }
  return Array.from(groups.entries()).map(([key, list]) => {
    const [y, m] = key.split("-").map(Number);
    return { key, label: `${RU_MONTHS[m - 1]} ${y}`, photos: list };
  });
}

export function hasBridgePhotos(bridgeId: string): boolean {
  return (byBridge.get(bridgeId)?.length ?? 0) > 0;
}
