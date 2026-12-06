import type { Comuna, Sector } from "@/lib/types/location";

export const MOCK_COMUNAS: Comuna[] = [
  { id: "melipilla", name: "Melipilla", lat: -33.6833, lng: -71.2167 },
  { id: "maria-pinto", name: "María Pinto", lat: -33.5167, lng: -71.1167 },
  { id: "alhue", name: "Alhué", lat: -33.75, lng: -71.1167 },
  { id: "san-pedro", name: "San Pedro", lat: -33.9167, lng: -71.4667 },
  { id: "curacavi", name: "Curacaví", lat: -33.4167, lng: -71.1333 },
];

// No tenemos geodatos reales por sector, así que estas coordenadas son
// aproximaciones (pequeños offsets desde el centro de la comuna) solo para
// poder ubicar el pin en el mapa — igual nunca mostramos la dirección exacta.
export const MOCK_SECTORES: Sector[] = [
  { id: "melipilla-centro", comunaId: "melipilla", name: "Centro", lat: -33.6833, lng: -71.2167 },
  { id: "melipilla-san-manuel", comunaId: "melipilla", name: "San Manuel", lat: -33.669, lng: -71.207 },
  { id: "melipilla-las-palmas", comunaId: "melipilla", name: "Las Palmas", lat: -33.6975, lng: -71.229 },
  { id: "curacavi-centro", comunaId: "curacavi", name: "Centro", lat: -33.4167, lng: -71.1333 },
];
