"use client";

import { useEffect, type ComponentProps, type ComponentType } from "react";
import { MapContainer, Marker, TileLayer, useMap, useMapEvents } from "react-leaflet";
import L, { type LeafletMouseEvent } from "leaflet";
import "leaflet/dist/leaflet.css";
import styles from "./LocationPicker.module.css";

// react-leaflet's types don't expose every Leaflet MapOptions key (e.g. `tap`,
// the touch-tap gesture handler we disable below for more reliable clicks on
// hybrid mouse+touch devices).
const Map = MapContainer as ComponentType<ComponentProps<typeof MapContainer> & { tap?: boolean }>;

const PIN_ICON = L.divIcon({
  className: styles.pin,
  html: `<svg width="26" height="34" viewBox="0 0 26 34" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M13 0C5.8 0 0 5.8 0 13c0 9.7 13 21 13 21s13-11.3 13-21C26 5.8 20.2 0 13 0z" fill="#7c3aed"/>
    <circle cx="13" cy="13" r="5" fill="white"/>
  </svg>`,
  iconSize: [26, 34],
  iconAnchor: [13, 34],
});

interface LocationMapProps {
  center: [number, number];
  onMarkerMove: (lat: number, lng: number) => void;
}

function RecenterOnChange({ center }: { center: [number, number] }) {
  const map = useMap();
  const [lat, lng] = center;
  useEffect(() => {
    map.setView([lat, lng], Math.max(map.getZoom(), 12));
  }, [lat, lng, map]);
  return null;
}

function ClickToMove({ onMarkerMove }: { onMarkerMove: (lat: number, lng: number) => void }) {
  useMapEvents({
    click(event: LeafletMouseEvent) {
      onMarkerMove(event.latlng.lat, event.latlng.lng);
    },
  });
  return null;
}

export function LocationMap({ center, onMarkerMove }: LocationMapProps) {
  return (
    <Map center={center} zoom={13} scrollWheelZoom={false} tap={false} className={styles.map}>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />
      <RecenterOnChange center={center} />
      <ClickToMove onMarkerMove={onMarkerMove} />
      <Marker
        position={center}
        icon={PIN_ICON}
        draggable
        eventHandlers={{
          dragend: (event) => {
            const latlng = event.target.getLatLng();
            onMarkerMove(latlng.lat, latlng.lng);
          },
        }}
      />
    </Map>
  );
}
