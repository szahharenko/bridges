/** Road classification of a bridge — mirrors the source dataset `road_class`. */
export type RoadClass = "state" | "local" | "major_non_state" | "structure" | "other";

/** Raw bridge properties as stored in the dataset (estonia_bridges.geojson). */
export interface BridgeProperties {
  id: string;
  source: string | null;
  bridge_no: string | number | null;
  name: string | null;
  crosses: string | null;
  road_number: string | number | null;
  road_name: string | null;
  km: number | null;
  length_m: number | null;
  width_m: number | null;
  year_built: number | null;
  year_renov: number | null;
  road_class: RoadClass;
}

export interface BridgeFeature {
  type: "Feature";
  geometry: { type: "Point"; coordinates: [number, number] }; // [lng, lat]
  properties: BridgeProperties;
}

export interface BridgeCollection {
  type: "FeatureCollection";
  features: BridgeFeature[];
}

/** Dataset version descriptor used to decide whether a refresh is needed. */
export interface DatasetVersion {
  version: string;
  count: number;
  hash: string;
  generatedAt: string;
}
