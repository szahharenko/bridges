import type { StyleSpecification } from "maplibre-gl";

/**
 * Prototype basemap: OpenStreetMap raster tiles rendered through MapLibre.
 *
 * This is intentionally swappable. The production plan (tech-stack.md) is a
 * bundled Estonia PMTiles vector extract read via the `pmtiles://` protocol —
 * when that file exists, replace this style's `sources`/`layers` with a vector
 * style and register the protocol once at startup:
 *
 *   import { Protocol } from "pmtiles";
 *   const protocol = new Protocol();
 *   maplibregl.addProtocol("pmtiles", protocol.tile);
 *   // source: { type: "vector", url: "pmtiles:///tiles/estonia.pmtiles" }
 */
export const osmRasterStyle: StyleSpecification = {
  version: 8,
  glyphs: "https://demotiles.maplibre.org/font/{fontstack}/{range}.pbf",
  sources: {
    osm: {
      type: "raster",
      tiles: [
        "https://a.tile.openstreetmap.org/{z}/{x}/{y}.png",
        "https://b.tile.openstreetmap.org/{z}/{x}/{y}.png",
        "https://c.tile.openstreetmap.org/{z}/{x}/{y}.png",
      ],
      tileSize: 256,
      attribution: "© OpenStreetMap contributors",
      maxzoom: 19,
    },
  },
  layers: [
    {
      id: "osm",
      type: "raster",
      source: "osm",
    },
  ],
};

/** Rough bounding box of Estonia: [west, south, east, north]. */
export const ESTONIA_BOUNDS: [number, number, number, number] = [21.5, 57.3, 28.3, 59.9];
export const ESTONIA_CENTER: [number, number] = [25.0, 58.6];
