export interface Region {
  id: string;
  name: string;
}

/**
 * lat/lng only exist in the mock catalog: the backend has no coordinates yet,
 * so the map (and resolving a pin to its nearest comuna/sector) only works
 * when they are present.
 */
export interface Comuna {
  id: string;
  name: string;
  regionId: string;
  lat?: number;
  lng?: number;
}

export interface Sector {
  id: string;
  name: string;
  comunaId: string;
  lat?: number;
  lng?: number;
}
