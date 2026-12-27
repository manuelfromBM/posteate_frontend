"use client";

import { useCallback, type ReactNode } from "react";

import { toggleCommune } from "@/domain";
import { publicEnv } from "@/shared/config/publicEnv";

import { useSearchNavigation } from "../hooks/useSearchNavigation";
import { searchHref, type SearchState } from "../lib/searchState";
import type { CommunePin } from "./communePins";
import { GoogleCommuneMap } from "./GoogleCommuneMap";
import type { LatLngBoundsLiteral } from "./google/types";

interface CommuneMapProps {
  state: SearchState;
  pins: CommunePin[];
  bounds: LatLngBoundsLiteral;
  // Schematic map shown when Google Maps is not configured or fails.
  fallback: ReactNode;
}

export function CommuneMap({ state, pins, bounds, fallback }: CommuneMapProps) {
  const { navigate } = useSearchNavigation();

  // At the commune limit, clicking an unselected pin does nothing (the map note says why).
  const selectCommune = useCallback(
    (slug: string) => {
      const communes = toggleCommune(state.communes, slug);
      if (communes !== state.communes) navigate(searchHref(state, { communes }));
    },
    [navigate, state],
  );

  if (!publicEnv.googleMapsApiKey) {
    if (process.env.NODE_ENV === "development") {
      console.warn(
        "[map] NEXT_PUBLIC_GOOGLE_MAPS_API_KEY is not set; showing the schematic map. " +
          "Define it in apps/web/.env.local and restart `next dev`.",
      );
    }
    return fallback;
  }

  return (
    <GoogleCommuneMap
      apiKey={publicEnv.googleMapsApiKey}
      mapId={publicEnv.googleMapsMapId}
      pins={pins}
      bounds={bounds}
      onSelect={selectCommune}
      fallback={fallback}
    />
  );
}
