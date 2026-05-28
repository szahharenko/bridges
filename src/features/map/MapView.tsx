import { useEffect, useMemo, useRef } from "react";
import maplibregl, {
  type GeoJSONSource,
  type MapGeoJSONFeature,
  type ExpressionSpecification,
} from "maplibre-gl";
import "maplibre-gl/dist/maplibre-gl.css";
import { Crosshair, Home } from "lucide-react";
import { ESTONIA_BOUNDS, ESTONIA_CENTER, osmRasterStyle } from "@/lib/mapStyle";
import { CLASS_META } from "@/lib/bridgeClass";
import { searchString } from "@/lib/format";
import { useUIStore } from "@/store/uiStore";
import { useGeolocation } from "@/features/location/useGeolocation";
import { CountPill } from "@/features/bridges/CountPill";
import type { BridgeCollection, BridgeFeature } from "@/lib/types";

const SOURCE = "bridges";
const SELECTED_SOURCE = "selected";

// color-by-road_class expression for the unclustered points
const colorByClass: ExpressionSpecification = [
  "match",
  ["get", "road_class"],
  "state",
  CLASS_META.state.color,
  "local",
  CLASS_META.local.color,
  "major_non_state",
  CLASS_META.major_non_state.color,
  "structure",
  CLASS_META.structure.color,
  CLASS_META.other.color,
];

export function MapView({ bridges }: { bridges: BridgeFeature[] }) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<maplibregl.Map | null>(null);
  const readyRef = useRef(false);

  const query = useUIStore((s) => s.query);
  const activeClasses = useUIStore((s) => s.activeClasses);
  const selectedId = useUIStore((s) => s.selectedId);
  const select = useUIStore((s) => s.select);
  const { locate } = useGeolocation();
  const youMarkerRef = useRef<maplibregl.Marker | null>(null);

  // Filtered set derived from query + active road classes.
  const filtered = useMemo<BridgeFeature[]>(() => {
    const q = query.trim().toLowerCase();
    return bridges.filter((f) => {
      if (!activeClasses[f.properties.road_class]) return false;
      if (q && !searchString(f).includes(q)) return false;
      return true;
    });
  }, [bridges, query, activeClasses]);

  const collection = useMemo<BridgeCollection>(
    () => ({ type: "FeatureCollection", features: filtered }),
    [filtered],
  );

  // keep a ref to the latest collection for the (async) map "load" handler
  const collectionRef = useRef(collection);
  collectionRef.current = collection;

  // --- create map once ---
  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;
    const map = new maplibregl.Map({
      container: containerRef.current,
      style: osmRasterStyle,
      center: ESTONIA_CENTER,
      zoom: 6.5,
      attributionControl: { compact: true },
    });
    mapRef.current = map;
    map.addControl(new maplibregl.NavigationControl({ showCompass: false }), "bottom-right");

    map.on("load", () => {
      map.addSource(SOURCE, {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
        cluster: true,
        clusterMaxZoom: 13,
        clusterRadius: 55,
      });
      map.addSource(SELECTED_SOURCE, {
        type: "geojson",
        data: { type: "FeatureCollection", features: [] },
      });

      map.addLayer({
        id: "clusters",
        type: "circle",
        source: SOURCE,
        filter: ["has", "point_count"],
        paint: {
          "circle-color": "#1d4ed8",
          "circle-opacity": 0.85,
          "circle-radius": ["step", ["get", "point_count"], 16, 25, 22, 100, 30, 750, 40],
          "circle-stroke-width": 3,
          "circle-stroke-color": "rgba(255,255,255,.85)",
        },
      });
      map.addLayer({
        id: "cluster-count",
        type: "symbol",
        source: SOURCE,
        filter: ["has", "point_count"],
        layout: {
          "text-field": ["get", "point_count_abbreviated"],
          "text-font": ["Open Sans Bold", "Noto Sans Bold"],
          "text-size": 13,
        },
        paint: { "text-color": "#ffffff" },
      });
      map.addLayer({
        id: "unclustered",
        type: "circle",
        source: SOURCE,
        filter: ["!", ["has", "point_count"]],
        paint: {
          "circle-color": colorByClass,
          "circle-radius": 6,
          "circle-stroke-width": 2,
          "circle-stroke-color": "#ffffff",
        },
      });
      map.addLayer({
        id: "selected-ring",
        type: "circle",
        source: SELECTED_SOURCE,
        paint: {
          "circle-radius": 14,
          "circle-color": "rgba(0,0,0,0)",
          "circle-stroke-width": 3,
          "circle-stroke-color": colorByClass,
        },
      });

      readyRef.current = true;
      const src = map.getSource(SOURCE) as GeoJSONSource | undefined;
      src?.setData(collectionRef.current);

      // expand clusters on click
      map.on("click", "clusters", (e) => {
        const feats = map.queryRenderedFeatures(e.point, { layers: ["clusters"] });
        const clusterId = feats[0]?.properties?.cluster_id;
        if (clusterId == null) return;
        const source = map.getSource(SOURCE) as GeoJSONSource;
        void source.getClusterExpansionZoom(clusterId).then((zoom) => {
          const geom = feats[0].geometry;
          if (geom.type === "Point") {
            map.easeTo({ center: geom.coordinates as [number, number], zoom });
          }
        });
      });

      // select a bridge on click
      map.on("click", "unclustered", (e) => {
        const f = e.features?.[0] as MapGeoJSONFeature | undefined;
        const id = f?.properties?.id;
        if (typeof id === "string") select(id);
      });

      const setPointer = (v: boolean) => {
        map.getCanvas().style.cursor = v ? "pointer" : "";
      };
      for (const layer of ["clusters", "unclustered"]) {
        map.on("mouseenter", layer, () => setPointer(true));
        map.on("mouseleave", layer, () => setPointer(false));
      }
    });

    return () => {
      map.remove();
      mapRef.current = null;
      readyRef.current = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // --- push filtered data to the source whenever it changes ---
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    const src = map.getSource(SOURCE) as GeoJSONSource | undefined;
    src?.setData(collection);
  }, [collection]);

  // --- highlight + fly to the selected bridge ---
  useEffect(() => {
    const map = mapRef.current;
    if (!map || !readyRef.current) return;
    const src = map.getSource(SELECTED_SOURCE) as GeoJSONSource | undefined;
    if (!src) return;
    const bridge = selectedId ? bridges.find((b) => b.properties.id === selectedId) : undefined;
    if (bridge) {
      src.setData({ type: "FeatureCollection", features: [bridge] });
      map.flyTo({
        center: bridge.geometry.coordinates,
        zoom: Math.max(map.getZoom(), 14),
        essential: true,
      });
    } else {
      src.setData({ type: "FeatureCollection", features: [] });
    }
  }, [selectedId, bridges]);

  const onLocate = async () => {
    const pos = await locate();
    const map = mapRef.current;
    if (!map) return;
    if (!pos) {
      map.fitBounds(ESTONIA_BOUNDS, { padding: 40 });
      return;
    }
    youMarkerRef.current?.remove();
    const el = document.createElement("div");
    el.style.cssText =
      "width:16px;height:16px;border-radius:50%;background:#22c55e;border:3px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.4)";
    youMarkerRef.current = new maplibregl.Marker({ element: el })
      .setLngLat([pos.lng, pos.lat])
      .addTo(map);
    map.flyTo({ center: [pos.lng, pos.lat], zoom: 13, essential: true });
  };

  const onHome = () => {
    select(null);
    mapRef.current?.fitBounds(ESTONIA_BOUNDS, { padding: 40 });
  };

  return (
    <>
      <div ref={containerRef} className="absolute inset-0 bg-[#aadaff]" />
      <button
        type="button"
        onClick={onLocate}
        title="Моё местоположение"
        className="absolute bottom-[140px] right-3.5 z-[1000] flex h-12 w-12 items-center justify-center rounded-xl2 bg-white text-brand shadow-soft active:scale-95"
      >
        <Crosshair className="h-[22px] w-[22px]" />
      </button>
      <button
        type="button"
        onClick={onHome}
        title="Вся Эстония"
        className="absolute bottom-[84px] right-3.5 z-[1000] flex h-12 w-12 items-center justify-center rounded-xl2 bg-white text-brand shadow-soft active:scale-95"
      >
        <Home className="h-[22px] w-[22px]" />
      </button>
      <CountPill shown={filtered.length} total={bridges.length} />
    </>
  );
}
