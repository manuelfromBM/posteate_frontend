import type { LocationsApi } from "@/lib/api/locations-api";
import { MOCK_COMUNAS, MOCK_REGIONES, MOCK_SECTORES } from "@/lib/mocks/locations.mock";

const FAKE_LATENCY_MS = 150;

function delay<T>(value: T): Promise<T> {
  return new Promise((resolve) => setTimeout(() => resolve(value), FAKE_LATENCY_MS));
}

export const mockLocationsApi: LocationsApi = {
  async listRegiones() {
    return delay(MOCK_REGIONES);
  },
  async listComunas(regionId) {
    return delay(MOCK_COMUNAS.filter((comuna) => comuna.regionId === regionId));
  },
  async listSectores(comunaId) {
    return delay(MOCK_SECTORES.filter((sector) => sector.comunaId === comunaId));
  },
  async listAllSectores() {
    return delay(MOCK_SECTORES);
  },
};
