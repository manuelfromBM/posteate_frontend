import type { Comuna, Region, Sector } from "@/lib/types/location";
import type { LocationsApi } from "@/lib/api/locations-api";
import type { ComunaDto, RegionDto, SectorDto } from "@/lib/api/http/dto";
import { httpClient } from "@/lib/http/http-client";

function toRegion(dto: RegionDto): Region {
  return { id: dto.id, name: dto.nombre };
}

function toComuna(dto: ComunaDto): Comuna {
  return { id: dto.id, name: dto.nombre, regionId: dto.idRegion };
}

function toSector(dto: SectorDto): Sector {
  return { id: dto.id, name: dto.nombre, comunaId: dto.idComuna };
}

export const httpLocationsApi: LocationsApi = {
  async listRegiones() {
    const regiones = await httpClient.get<RegionDto[]>("/regiones");
    return regiones.map(toRegion);
  },
  async listComunas(regionId) {
    const comunas = await httpClient.get<ComunaDto[]>(`/regiones/${encodeURIComponent(regionId)}/comunas`);
    return comunas.map(toComuna);
  },
  async listSectores(comunaId) {
    const sectores = await httpClient.get<SectorDto[]>(`/comunas/${encodeURIComponent(comunaId)}/sectores`);
    return sectores.map(toSector);
  },
  async listAllSectores() {
    // The backend has no coordinates (nor an "all sectors" endpoint), so there
    // is nothing a map pin could be matched against.
    return [];
  },
};
