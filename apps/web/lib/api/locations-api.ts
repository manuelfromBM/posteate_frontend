import type { Comuna, Region, Sector } from "@/lib/types/location";

/** Cascading catalog: Región → Comuna → Sector. */
export interface LocationsApi {
  listRegiones(): Promise<Region[]>;
  listComunas(regionId: string): Promise<Comuna[]>;
  listSectores(comunaId: string): Promise<Sector[]>;
  /**
   * Every sector with coordinates, used to resolve a map pin to its nearest
   * sector. Only the mock has coordinates today; the http version returns [].
   */
  listAllSectores(): Promise<Sector[]>;
}
