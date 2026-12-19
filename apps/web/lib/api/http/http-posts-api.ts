import type { Post } from "@/lib/types/post";
import type { PostsApi } from "@/lib/api/posts-api";
import type {
  CrearPublicacionRequestDto,
  ImagenPublicacionDto,
  PublicacionDto,
  SubirImagenRespuestaDto,
} from "@/lib/api/http/dto";
import { HttpError, httpClient } from "@/lib/http/http-client";

/** POST /imagenes: one multipart file per request (field "archivo"). */
async function uploadImage(file: File): Promise<SubirImagenRespuestaDto> {
  const formData = new FormData();
  formData.append("archivo", file);
  return httpClient.post<SubirImagenRespuestaDto>("/imagenes", formData);
}

function toPost(dto: PublicacionDto): Post {
  return {
    id: dto.id,
    slug: dto.slug,
    title: dto.titulo,
    description: dto.descripcion,
    categoryId: dto.categoriaSlug,
    subcategoryId: dto.subcategoriaSlug,
    regionId: dto.idRegion,
    comunaId: dto.idComuna,
    sectorId: dto.idSector,
    attributes: dto.atributos,
    // A post without contact comes back with both fields blank.
    contact: dto.contacto?.metodo ? { method: dto.contacto.metodo, value: dto.contacto.valor } : undefined,
    imageUrls: dto.urlsImagenes,
    status: dto.estado,
    createdAt: dto.fechaCreacion,
    expiresAt: dto.fechaExpiracion,
  };
}

export const httpPostsApi: PostsApi = {
  async getPost(slug) {
    try {
      return toPost(await httpClient.get<PublicacionDto>(`/publicaciones/${encodeURIComponent(slug)}`));
    } catch (error) {
      if (error instanceof HttpError && error.code === "publicacion_no_encontrada") return null;
      throw error;
    }
  },
  async createPost(draft) {
    // Images go up first; the post only carries their URLs and storage keys.
    const uploaded = await Promise.all(draft.images.map(uploadImage));
    const imagenes: ImagenPublicacionDto[] = uploaded.map((image, index) => ({
      url: image.url,
      claveAlmacenamiento: image.claveAlmacenamiento,
      esPortada: index === 0,
      orden: index,
    }));

    const body: CrearPublicacionRequestDto = {
      categoriaSlug: draft.categoryId,
      subcategoriaSlug: draft.subcategoryId,
      titulo: draft.title,
      descripcion: draft.description,
      atributos: draft.attributes,
      idRegion: draft.regionId,
      idComuna: draft.comunaId,
      idSector: draft.sectorId,
      // The backend still requires a contact; the form treats it as optional.
      contacto: draft.contact ? { metodo: draft.contact.method, valor: draft.contact.value } : undefined,
      imagenes,
      fechaExpiracion: draft.expiresAt,
    };

    const publicacion = await httpClient.post<PublicacionDto>("/publicaciones", body);
    return toPost(publicacion);
  },
};
