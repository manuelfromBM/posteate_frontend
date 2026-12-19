import { cache } from "react";
import { categoriesApi, locationsApi, postsApi } from "@/lib/api";
import type { Category, Subcategory } from "@/lib/types/category";
import type { FieldSchema } from "@/lib/types/field-schema";
import type { Post } from "@/lib/types/post";

export interface PostDetailData {
  post: Post;
  category?: Category;
  subcategory?: Subcategory;
  fields: FieldSchema[];
  /** "Sector, Comuna, Región", with whatever parts could be resolved. */
  locationLabel: string;
}

/** The catalogs only add labels: if one fails, the post is still worth showing. */
async function orEmpty<T>(name: string, request: Promise<T[]>): Promise<T[]> {
  try {
    return await request;
  } catch (error) {
    console.error(`[detalle] no se pudo cargar ${name}`, error);
    return [];
  }
}

/**
 * Loads a post plus the catalogs needed to turn its ids into names. Returns
 * null when it doesn't exist. Cached per request, since both the page and its
 * metadata need it.
 */
export const loadPostDetail = cache(async (slug: string): Promise<PostDetailData | null> => {
  const post = await postsApi.getPost(slug);
  if (!post) return null;

  const [categories, fields, regiones, comunas, sectores] = await Promise.all([
    orEmpty("categorías", categoriesApi.listCategories()),
    orEmpty("atributos", categoriesApi.getFieldSchema(post.categoryId)),
    orEmpty("regiones", locationsApi.listRegiones()),
    orEmpty("comunas", locationsApi.listComunas(post.regionId)),
    post.sectorId ? orEmpty("sectores", locationsApi.listSectores(post.comunaId)) : [],
  ]);

  const category = categories.find((item) => item.id === post.categoryId);

  return {
    post,
    category,
    subcategory: category?.subcategories.find((item) => item.id === post.subcategoryId),
    fields,
    locationLabel: [
      sectores.find((item) => item.id === post.sectorId)?.name,
      comunas.find((item) => item.id === post.comunaId)?.name,
      regiones.find((item) => item.id === post.regionId)?.name,
    ]
      .filter(Boolean)
      .join(", "),
  };
});
