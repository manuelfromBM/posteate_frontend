import type { Comuna, Sector } from "@/lib/types/location";
import type { LocationsApi } from "@/lib/api/locations-api";
import { httpClient } from "@/lib/http/http-client";

export const httpLocationsApi: LocationsApi = {
  listComunas() {
    return httpClient.get<Comuna[]>("/locations/comunas");
  },
  listSectores(comunaId) {
    return httpClient.get<Sector[]>(`/locations/comunas/${comunaId}/sectores`);
  },
  listAllSectores() {
    return httpClient.get<Sector[]>("/locations/sectores");
  },
};
