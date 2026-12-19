"use client";

import dynamic from "next/dynamic";
import { Controller, useFormContext } from "react-hook-form";
import type { Comuna, Region, Sector } from "@/lib/types/location";
import type { PostFormValues } from "@/features/post-form/types";
import { SelectField } from "@/features/post-form/fields/SelectField";
import { findNearestLocation } from "@/lib/geo/nearest-location";
import styles from "./LocationPicker.module.css";

const LocationMap = dynamic(() => import("./LocationMap").then((mod) => mod.LocationMap), {
  ssr: false,
  loading: () => <div className={styles.mapPlaceholder}>Cargando mapa...</div>,
});

interface LocationPickerProps {
  regiones: Region[];
  comunas: Comuna[];
  sectores: Sector[];
  allSectores: Sector[];
}

function hasCoordinates<T extends { lat?: number; lng?: number }>(
  point: T | undefined,
): point is T & { lat: number; lng: number } {
  return point?.lat !== undefined && point.lng !== undefined;
}

export function LocationPicker({ regiones, comunas, sectores, allSectores }: LocationPickerProps) {
  const { control, watch, setValue } = useFormContext<PostFormValues>();
  const comunaId = watch("comunaId");
  const sectorId = watch("sectorId");

  const selectedComuna = comunas.find((comuna) => comuna.id === comunaId);
  const selectedSector = allSectores.find((sector) => sector.id === sectorId);
  // Only the mock catalog has coordinates: without them there's no map to show.
  const center = [selectedSector, selectedComuna, comunas[0]].find(hasCoordinates);

  function handlePinMove(lat: number, lng: number) {
    const nearest = findNearestLocation(lat, lng, comunas, allSectores);
    if (!nearest) return;
    const comuna = comunas.find((c) => c.id === nearest.comunaId);
    if (comuna) setValue("regionId", comuna.regionId, { shouldValidate: true });
    setValue("comunaId", nearest.comunaId, { shouldValidate: true });
    setValue("sectorId", nearest.sectorId, { shouldValidate: true });
  }

  return (
    <div className={center ? styles.layout : undefined}>
      <div className={styles.fields}>
        <Controller
          name="regionId"
          control={control}
          rules={{ required: "Selecciona tu región." }}
          render={({ field, fieldState }) => (
            <SelectField
              field={{
                label: "Región",
                required: true,
                options: regiones.map((region) => ({ value: region.id, label: region.name })),
              }}
              value={field.value}
              onChange={(value) => {
                field.onChange(value);
                setValue("comunaId", undefined);
                setValue("sectorId", undefined);
              }}
              error={fieldState.error?.message}
            />
          )}
        />

        <Controller
          name="comunaId"
          control={control}
          rules={{ required: "Selecciona tu comuna." }}
          render={({ field, fieldState }) => (
            <SelectField
              field={{
                label: "Comuna",
                required: true,
                options: comunas.map((comuna) => ({ value: comuna.id, label: comuna.name })),
              }}
              value={field.value}
              onChange={(value) => {
                field.onChange(value);
                setValue("sectorId", undefined);
              }}
              error={fieldState.error?.message}
            />
          )}
        />

        {sectores.length > 0 && (
          <SelectField
            field={{
              label: "Sector (opcional)",
              required: false,
              helperText: "Nunca mostramos tu dirección exacta — solo tu comuna y sector.",
              options: sectores.map((sector) => ({ value: sector.id, label: sector.name })),
            }}
            value={sectorId}
            onChange={(value) => setValue("sectorId", value)}
          />
        )}
      </div>

      {center && (
        <div className={styles.mapWrap}>
          <LocationMap center={[center.lat, center.lng]} onMarkerMove={handlePinMove} />
          <p className={styles.mapHint}>Arrastra el pin o haz clic en el mapa para ajustar la ubicación.</p>
        </div>
      )}
    </div>
  );
}
