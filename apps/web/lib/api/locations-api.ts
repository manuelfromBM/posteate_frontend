import type { Comuna, Sector } from "@/lib/types/location";

export interface LocationsApi {
  listComunas(): Promise<Comuna[]>;
  listSectores(comunaId: string): Promise<Sector[]>;
  /** Every sector across every comuna — used to resolve a map pin to its nearest sector. */
  listAllSectores(): Promise<Sector[]>;
}
