"use client";

import { ArcLayer, ScatterplotLayer } from "@deck.gl/layers";
import DeckGL from "@deck.gl/react";
import { useMemo } from "react";
import { Map as MapboxMap } from "react-map-gl/mapbox";
import type { WorldState } from "../types";

type EnergyMapProps = {
  state: WorldState;
  vesselPulse: number;
};

type VesselMarker = {
  id: string;
  name: string;
  commodity: string;
  position: [number, number];
};

type ArcDatum = {
  sourcePosition: [number, number];
  targetPosition: [number, number];
  risk: number;
};

const INITIAL_VIEW_STATE = {
  longitude: 68,
  latitude: 20,
  zoom: 2.2,
  pitch: 30,
  bearing: 0,
};

function statusColor(status: string): [number, number, number, number] {
  if (status === "critical") return [255, 95, 95, 220];
  if (status === "warning") return [255, 191, 64, 210];
  return [76, 208, 143, 200];
}

export function EnergyMap({ state, vesselPulse }: EnergyMapProps) {
  const facilityById = useMemo(
    () => new globalThis.Map(state.facilities.map((facility) => [facility.id, facility])),
    [state.facilities],
  );

  const vesselMarkers = useMemo<VesselMarker[]>(
    () =>
      state.vessels
        .map((vessel, index) => {
          const from = facilityById.get(vessel.fromFacilityId);
          const to = facilityById.get(vessel.toFacilityId);
          if (!from || !to) return null;

          const animatedProgress = (vessel.progress + vesselPulse * 0.018 * (index + 1)) % 1;
          return {
            id: vessel.id,
            name: vessel.name,
            commodity: vessel.commodity,
            position: [
              from.lon + (to.lon - from.lon) * animatedProgress,
              from.lat + (to.lat - from.lat) * animatedProgress,
            ] as [number, number],
          };
        })
        .filter((marker): marker is VesselMarker => marker !== null),
    [facilityById, state.vessels, vesselPulse],
  );

  const routeLayers = useMemo(() => {
    const arcData: ArcDatum[] = state.routes
      .map((route) => {
        const source = facilityById.get(route.fromFacilityId);
        const target = facilityById.get(route.toFacilityId);
        if (!source || !target) return null;
        return {
          sourcePosition: [source.lon, source.lat] as [number, number],
          targetPosition: [target.lon, target.lat] as [number, number],
          risk: route.risk,
        };
      })
      .filter((arc): arc is ArcDatum => arc !== null);

    return [
      new ArcLayer<ArcDatum>({
        id: "routes",
        data: arcData,
        getSourcePosition: (d) => d.sourcePosition,
        getTargetPosition: (d) => d.targetPosition,
        getSourceColor: (d) => [255, 130 + (100 - d.risk), 60, 190],
        getTargetColor: [85, 145, 255, 140],
        getWidth: (d) => Math.max(2, d.risk / 25),
      }),
      new ScatterplotLayer({
        id: "facilities",
        data: state.facilities,
        getPosition: (d) => [d.lon, d.lat],
        getFillColor: (d) => statusColor(d.status),
        getRadius: (d) => (d.type === "chokepoint" ? 36000 : 28000),
        radiusMinPixels: 4,
        radiusMaxPixels: 12,
        pickable: true,
      }),
      new ScatterplotLayer<VesselMarker>({
        id: "vessels",
        data: vesselMarkers,
        getPosition: (d) => d.position,
        getFillColor: [91, 211, 255, 240],
        getRadius: 19000,
        radiusMinPixels: 3,
        radiusMaxPixels: 8,
      }),
    ];
  }, [facilityById, state.facilities, state.routes, vesselMarkers]);

  return (
    <div className="map-shell">
      <DeckGL initialViewState={INITIAL_VIEW_STATE} controller layers={routeLayers}>
        <MapboxMap
          mapboxAccessToken={process.env.NEXT_PUBLIC_MAPBOX_TOKEN}
          mapStyle="https://basemaps.cartocdn.com/gl/dark-matter-gl-style/style.json"
          attributionControl={false}
        />
      </DeckGL>
    </div>
  );
}
