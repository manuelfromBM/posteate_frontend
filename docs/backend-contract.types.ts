// Contrato formulario de publicar — lo que el backend debe entregar/aceptar.
// Alcance: solo el formulario. Fuera: mapa/coordenadas, likes/comentarios, feed.

export interface RespuestaExitosa<T> {
  data: T;
}

export interface RespuestaError {
  error: {
    code: string;
    message: string;
  };
}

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

export interface OpcionAtributo {
  valor: string;
  etiqueta: string;
}

export interface AtributoCategoriaDto {
  clave: string;
  tipoDato: TipoDatoAtributo;
  etiqueta: string;
  requerido: boolean;
  opciones?: OpcionAtributo[];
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

// GET /categorias                               -> RespuestaExitosa<CategoriaDto[]>
// GET /categorias/:slug/atributos                -> RespuestaExitosa<AtributoCategoriaDto[]>

// ---- Ubicación (solo catálogo, sin mapa) ----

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

// GET /regiones                                  -> RespuestaExitosa<RegionDto[]>
// GET /regiones/:idRegion/comunas                 -> RespuestaExitosa<ComunaDto[]>
// GET /comunas/:idComuna/sectores                 -> RespuestaExitosa<SectorDto[]>   (hoy no existe)

// ---- Imágenes ----

export interface SubirImagenRespuestaDto {
  url: string;
  claveAlmacenamiento: string;
}

// POST /imagenes (multipart, un archivo)         -> RespuestaExitosa<SubirImagenRespuestaDto>

// ---- Crear publicación ----

export type MetodoContacto = "whatsapp" | "llamada" | "correo" | "otro";

export interface ContactoPublicacionDto {
  metodo: MetodoContacto;
  valor: string;
}

export interface ImagenPublicacionDto {
  url: string;
  claveAlmacenamiento: string;
  esPortada: boolean;
  orden: number;
}

export interface CrearPublicacionRequestDto {
  categoriaSlug: string;
  subcategoriaSlug?: string;
  titulo: string;
  descripcion: string;
  atributos: Record<string, string | number | boolean | string[]>;
  idRegion: string;
  idComuna: string;
  idSector?: string;
  contacto: ContactoPublicacionDto;
  imagenes: ImagenPublicacionDto[];
  fechaExpiracion?: string; // opcional, por si el frontend puede sugerirla
}

export interface PublicacionDto extends Omit<CrearPublicacionRequestDto, "imagenes"> {
  id: string;
  slug: string;
  estado: "activo" | "pausado" | "resuelto" | "expirado";
  urlsImagenes: string[];
  fechaCreacion: string;
  fechaExpiracion: string;
}

// POST /publicaciones                            -> RespuestaExitosa<PublicacionDto>

// ---- Categoría propuesta por el usuario ----

export interface ProponerCategoriaRequestDto {
  nombre: string;
  nombreSubcategoriaPropuesta?: string;
  categoriaRespaldoSlug: string;
}

export type EstadoRevisionCategoriaPropuesta = "pendiente" | "aprobada" | "rechazada";

// POST /solicitudes-categoria                     -> RespuestaExitosa<{ id: string; estado: EstadoRevisionCategoriaPropuesta }>
