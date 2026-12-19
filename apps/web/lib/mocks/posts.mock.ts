import type { Post } from "@/lib/types/post";

function photo(label: string, color: string): string {
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600"><rect width="800" height="600" fill="${color}"/><text x="400" y="315" font-family="sans-serif" font-size="44" fill="white" text-anchor="middle">${label}</text></svg>`;
  return `data:image/svg+xml,${encodeURIComponent(svg)}`;
}

const DAY_MS = 86_400_000;

export const MOCK_POSTS: Post[] = [
  {
    id: "mock-1",
    slug: "chevrolet-sail-2018",
    title: "Chevrolet Sail 2018",
    description: "Único dueño, mantenciones al día.\n\nSe puede ver en Melipilla durante la semana.",
    categoryId: "vehiculos",
    subcategoryId: "vehiculos-autos",
    regionId: "13",
    comunaId: "melipilla",
    sectorId: "melipilla-centro",
    attributes: {
      intencion: "vender",
      precio: 5490000,
      negociable: "si",
      marca: "Chevrolet",
      modelo: "Sail",
      anio: 2018,
      kilometraje: 84000,
    },
    contact: { method: "whatsapp", value: "+56900000000" },
    imageUrls: [photo("Foto 1", "#7c3aed"), photo("Foto 2", "#a78bfa"), photo("Foto 3", "#5b5370")],
    status: "activo",
    createdAt: new Date(Date.now() - 2 * DAY_MS).toISOString(),
    expiresAt: new Date(Date.now() + 28 * DAY_MS).toISOString(),
  },
];
