/**
 * Wire shapes of the Go backend (/api). Mirrors docs/backend-contract.types.ts
 * and the Go DTOs. Only the http-*-api files use these: they map them to the
 * app's own types in lib/types, so the rest of the app never sees the wire
 * format.
 */

// ---- Categorías ----

export type TipoDatoAtributo =
  | "texto"
  | "textoLargo"
  | "numero"
  | "booleano"
  | "fecha"
  | "fechaHora"
  | "seleccion"
  | "seleccionMultiple"
  | "url";

export interface OpcionAtributoDto {
  valor: string;
  etiqueta: string;
}

export interface AtributoCategoriaDto {
  clave: string;
  tipoDato: TipoDatoAtributo;
  etiqueta: string;
  requerido: boolean;
  opciones?: OpcionAtributoDto[];
  unidad?: string;
}

export interface SubcategoriaDto {
  slug: string;
  nombre: string;
}

export interface CategoriaDto {
  slug: string;
  nombre: string;
  descripcion: string;
  subcategorias: SubcategoriaDto[];
}

export interface ProponerCategoriaRequestDto {
  nombre: string;
  nombreSubcategoriaPropuesta?: string;
  categoriaRespaldoSlug: string;
}

export type EstadoRevisionDto = "pendiente" | "aprobada" | "rechazada";

export interface SolicitudCreadaDto {
  id: string;
  estado: EstadoRevisionDto;
}

// ---- Ubicación ----

export interface RegionDto {
  id: string;
  nombre: string;
}

export interface ComunaDto {
  id: string;
  nombre: string;
  idRegion: string;
}

export interface SectorDto {
  id: string;
  nombre: string;
  idComuna: string;
}

// ---- Imágenes ----

export interface SubirImagenRespuestaDto {
  url: string;
  claveAlmacenamiento: string;
}

// ---- Publicaciones ----

export type MetodoContactoDto = "whatsapp" | "llamada" | "correo" | "otro";

export interface ContactoPublicacionDto {
  metodo: MetodoContactoDto;
  valor: string;
}

export interface ImagenPublicacionDto {
  url: string;
  claveAlmacenamiento: string;
  esPortada: boolean;
  orden: number;
}

export type ValorAtributoDto = string | number | boolean | string[];

export interface CrearPublicacionRequestDto {
  categoriaSlug: string;
  subcategoriaSlug?: string;
  titulo: string;
  descripcion: string;
  atributos: Record<string, ValorAtributoDto>;
  idRegion: string;
  idComuna: string;
  idSector?: string;
  /** Required by the backend today — see the note in http-posts-api.ts. */
  contacto?: ContactoPublicacionDto;
  imagenes: ImagenPublicacionDto[];
  /** RFC 3339. Omitted → the backend applies its default validity. */
  fechaExpiracion?: string;
}

export interface PublicacionDto {
  id: string;
  slug: string;
  categoriaSlug: string;
  subcategoriaSlug?: string;
  titulo: string;
  descripcion: string;
  atributos: Record<string, ValorAtributoDto>;
  idRegion: string;
  idComuna: string;
  idSector?: string;
  contacto: ContactoPublicacionDto;
  urlsImagenes: string[];
  estado: "activo" | "pausado" | "resuelto" | "expirado";
  fechaCreacion: string;
  fechaExpiracion: string;
}
