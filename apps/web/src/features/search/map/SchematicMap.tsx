"use client";

import { isCommuneLimitReached, toggleCommune } from "@/domain";

import { useSearchNavigation } from "../hooks/useSearchNavigation";
import { searchHref, type SearchState } from "../lib/searchState";
import { pinTitle, type CommunePin } from "./communePins";
import type { LatLngBoundsLiteral } from "./google/types";
import styles from "./CommuneMap.module.css";
import pinStyles from "./CommunePin.module.css";

interface SchematicMapProps {
  state: SearchState;
  pins: CommunePin[];
  bounds: LatLngBoundsLiteral;
}

const PADDING = 0.12;

// Fallback (server-rendered, then hydrated): places each commune by its relative
// position, without map tiles. Works with no API key. Pins are buttons rather
// than links, so crawlers do not follow every combination of communes.
export function SchematicMap({ state, pins, bounds }: SchematicMapProps) {
  const { navigate } = useSearchNavigation();
  const atLimit = isCommuneLimitReached(state.communes);
  const latSpan = bounds.north - bounds.south || 1;
  const lngSpan = bounds.east - bounds.west || 1;

  const position = ({ lat, lng }: { lat: number; lng: number }) => ({
    left: `${(PADDING + ((lng - bounds.west) / lngSpan) * (1 - 2 * PADDING)) * 100}%`,
    top: `${(PADDING + ((bounds.north - lat) / latSpan) * (1 - 2 * PADDING)) * 100}%`,
  });

  return (
    <div className={styles.canvas}>
      <div className={styles.schematic}>
        {pins.map((pin) => (
          <button
            type="button"
            key={pin.commune.id}
            onClick={() =>
              navigate(
                searchHref(state, { communes: toggleCommune(state.communes, pin.commune.slug) }),
              )
            }
            disabled={!pin.selected && atLimit}
            aria-pressed={pin.selected}
            className={`${pinStyles.pin} ${styles.schematicPin}`}
            style={position(pin.commune.center)}
            title={pinTitle(pin)}
            aria-label={pinTitle(pin)}
            data-selected={pin.selected || undefined}
            data-empty={pin.count === 0 || undefined}
          >
            <span className={pinStyles.count}>{pin.count.toLocaleString("es-CL")}</span>
            {pin.commune.name}
          </button>
        ))}
        <span className={styles.badge}>Mapa referencial</span>
      </div>
    </div>
  );
}
