import type { Comuna, Sector } from "@/lib/types/location";

interface GeoPoint {
  comunaId: string;
  sectorId?: string;
  lat: number;
  lng: number;
}

function haversineDistanceKm(aLat: number, aLng: number, bLat: number, bLng: number): number {
  const earthRadiusKm = 6371;
  const dLat = ((bLat - aLat) * Math.PI) / 180;
  const dLng = ((bLng - aLng) * Math.PI) / 180;
  const lat1 = (aLat * Math.PI) / 180;
  const lat2 = (bLat * Math.PI) / 180;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLng = Math.sin(dLng / 2);
  const h = sinDLat * sinDLat + Math.cos(lat1) * Math.cos(lat2) * sinDLng * sinDLng;
  return 2 * earthRadiusKm * Math.asin(Math.sqrt(h));
}

/**
 * Resolves a map pin to the closest known comuna/sector. We only have a
 * single point per comuna and per sector (no real boundary polygons), so
 * this is a nearest-centroid approximation, not a precise lookup.
 */
export function findNearestLocation(
  lat: number,
  lng: number,
  comunas: Comuna[],
  sectores: Sector[],
): { comunaId: string; sectorId?: string } | undefined {
  // Only catalog entries with coordinates can be matched (the backend has none yet).
  const points: GeoPoint[] = [
    ...comunas.flatMap((comuna) =>
      comuna.lat !== undefined && comuna.lng !== undefined
        ? [{ comunaId: comuna.id, lat: comuna.lat, lng: comuna.lng }]
        : [],
    ),
    ...sectores.flatMap((sector) =>
      sector.lat !== undefined && sector.lng !== undefined
        ? [{ comunaId: sector.comunaId, sectorId: sector.id, lat: sector.lat, lng: sector.lng }]
        : [],
    ),
  ];
  if (points.length === 0) return undefined;

  let nearest = points[0];
  let nearestDistanceKm = haversineDistanceKm(lat, lng, nearest.lat, nearest.lng);
  for (const point of points.slice(1)) {
    const distanceKm = haversineDistanceKm(lat, lng, point.lat, point.lng);
    if (distanceKm < nearestDistanceKm) {
      nearest = point;
      nearestDistanceKm = distanceKm;
    }
  }
  return { comunaId: nearest.comunaId, sectorId: nearest.sectorId };
}
