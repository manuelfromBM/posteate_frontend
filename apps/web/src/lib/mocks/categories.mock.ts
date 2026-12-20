import type { Category } from "@/lib/types/category";
import type { FieldSchema } from "@/lib/types/field-schema";

function sub(categorySlug: string, slug: string, name: string) {
  return { id: `${categorySlug}-${slug}`, slug, name };
}

export const MOCK_CATEGORIES: Category[] = [
  {
    id: "compra-venta",
    slug: "compra-venta",
    name: "Compra y venta",
    description: "Artículos nuevos o usados, de cualquier rubro.",
    icon: "shopping-bag",
    subcategories: [
      sub("compra-venta", "electronica", "Electrónica"),
      sub("compra-venta", "hogar", "Hogar"),
      sub("compra-venta", "ropa", "Ropa"),
      sub("compra-venta", "otros", "Otros"),
    ],
  },
  {
    id: "arriendos",
    slug: "arriendos",
    name: "Arriendos y propiedades",
    description: "Casas, departamentos, piezas y locales.",
    icon: "home",
    subcategories: [
      sub("arriendos", "casas", "Casas"),
      sub("arriendos", "departamentos", "Departamentos"),
      sub("arriendos", "piezas", "Piezas"),
      sub("arriendos", "locales", "Locales comerciales"),
    ],
  },
  {
    id: "vehiculos",
    slug: "vehiculos",
    name: "Vehículos",
    description: "Autos, motos, camionetas y repuestos.",
    icon: "car",
    subcategories: [
      sub("vehiculos", "autos", "Autos"),
      sub("vehiculos", "motos", "Motos"),
      sub("vehiculos", "camionetas", "Camionetas"),
      sub("vehiculos", "repuestos", "Repuestos"),
    ],
  },
  {
    id: "empleos",
    slug: "empleos",
    name: "Empleos",
    description: "Ofertas y búsquedas de trabajo.",
    icon: "briefcase",
    subcategories: [
      sub("empleos", "tiempo-completo", "Tiempo completo"),
      sub("empleos", "medio-tiempo", "Medio tiempo"),
      sub("empleos", "por-obra", "Por obra o faena"),
      sub("empleos", "practicas", "Prácticas"),
    ],
  },
  {
    id: "servicios",
    slug: "servicios",
    name: "Servicios",
    description: "Ofrece o busca un servicio profesional.",
    icon: "wrench",
    subcategories: [
      sub("servicios", "hogar", "Hogar"),
      sub("servicios", "belleza", "Belleza"),
      sub("servicios", "tecnologia", "Tecnología"),
      sub("servicios", "clases", "Clases particulares"),
    ],
  },
  {
    id: "eventos",
    slug: "eventos",
    name: "Eventos",
    description: "Fiestas, actividades deportivas y culturales.",
    icon: "party-popper",
    subcategories: [
      sub("eventos", "fiestas", "Fiestas"),
      sub("eventos", "deportivos", "Deportivos"),
      sub("eventos", "culturales", "Culturales"),
      sub("eventos", "comunitarios", "Comunitarios"),
    ],
  },
  {
    id: "mascotas",
    slug: "mascotas",
    name: "Mascotas",
    description: "Perdidas, encontradas o en adopción.",
    icon: "paw-print",
    subcategories: [
      sub("mascotas", "perros", "Perros"),
      sub("mascotas", "gatos", "Gatos"),
      sub("mascotas", "otros", "Otros animales"),
    ],
  },
  {
    id: "perdidos-encontrados",
    slug: "perdidos-encontrados",
    name: "Perdidos y encontrados",
    description: "Objetos o pertenencias perdidas o encontradas.",
    icon: "search",
    subcategories: [
      sub("perdidos-encontrados", "objetos", "Objetos"),
      sub("perdidos-encontrados", "documentos", "Documentos"),
    ],
  },
  {
    id: "promociones",
    slug: "promociones",
    name: "Promociones",
    description: "Descuentos y ofertas de comercios locales.",
    icon: "tag",
    subcategories: [
      sub("promociones", "comercios", "Comercios"),
      sub("promociones", "restaurantes", "Restaurantes"),
      sub("promociones", "servicios", "Servicios"),
    ],
  },
  {
    id: "avisos-comunitarios",
    slug: "avisos-comunitarios",
    name: "Avisos comunitarios",
    description: "Juntas de vecinos, municipalidad, alertas.",
    icon: "megaphone",
    subcategories: [
      sub("avisos-comunitarios", "juntas-vecinos", "Juntas de vecinos"),
      sub("avisos-comunitarios", "municipalidad", "Municipalidad"),
      sub("avisos-comunitarios", "alertas", "Alertas"),
    ],
  },
  {
    id: "noticias-locales",
    slug: "noticias-locales",
    name: "Noticias / información local",
    description: "Información y novedades de la comunidad.",
    icon: "newspaper",
    subcategories: [
      sub("noticias-locales", "local", "Local"),
      sub("noticias-locales", "regional", "Regional"),
    ],
  },
  {
    id: "otros",
    slug: "otros",
    name: "Otros",
    description: "Lo que no calza en ninguna categoría anterior.",
    icon: "sparkles",
    subcategories: [sub("otros", "general", "General")],
  },
];

/**
 * Attributes specific to each category — the part of the form that changes
 * depending on what the user wants to publish. Categories not listed here
 * (avisos-comunitarios, noticias-locales, otros) only use the generic fields.
 */
export const MOCK_CATEGORY_FIELD_SCHEMAS: Record<string, FieldSchema[]> = {
  "compra-venta": [
    {
      key: "intencion",
      kind: "segmented",
      label: "¿Qué quieres hacer?",
      required: true,
      options: [
        { value: "vender", label: "Vender" },
        { value: "comprar", label: "Busco comprar" },
        { value: "regalar", label: "Regalar" },
        { value: "donar", label: "Donar" },
        { value: "cambiar", label: "Cambiar" },
      ],
    },
    {
      key: "precio",
      kind: "currency",
      label: "Precio",
      required: true,
      placeholder: "0",
    },
    {
      key: "negociable",
      kind: "segmented",
      label: "¿Es negociable?",
      required: false,
      options: [
        { value: "si", label: "Sí" },
        { value: "no", label: "No" },
      ],
    },
    {
      key: "condicion",
      kind: "segmented",
      label: "Condición",
      required: true,
      options: [
        { value: "nuevo", label: "Nuevo" },
        { value: "usado", label: "Usado" },
      ],
    },
  ],
  vehiculos: [
    {
      key: "intencion",
      kind: "segmented",
      label: "¿Qué quieres hacer?",
      required: true,
      options: [
        { value: "vender", label: "Vender" },
        { value: "comprar", label: "Busco comprar" },
      ],
    },
    {
      key: "precio",
      kind: "currency",
      label: "Precio",
      required: true,
      placeholder: "0",
    },
    {
      key: "negociable",
      kind: "segmented",
      label: "¿Es negociable?",
      required: false,
      options: [
        { value: "si", label: "Sí" },
        { value: "no", label: "No" },
      ],
    },
    { key: "marca", kind: "text", label: "Marca", required: true, placeholder: "Ej: Chevrolet" },
    { key: "modelo", kind: "text", label: "Modelo", required: true, placeholder: "Ej: Sail" },
    {
      key: "anio",
      kind: "number",
      label: "Año",
      required: true,
      validation: { min: 1950, max: new Date().getFullYear() + 1 },
    },
    {
      key: "kilometraje",
      kind: "number",
      label: "Kilometraje",
      required: false,
      unit: "km",
    },
  ],
  arriendos: [
    {
      key: "intencion",
      kind: "segmented",
      label: "¿Qué quieres hacer?",
      required: true,
      options: [
        { value: "arrendar", label: "Arrendar" },
        { value: "busco-arriendo", label: "Busco arriendo" },
        { value: "vender", label: "Vender" },
        { value: "comprar", label: "Busco comprar" },
      ],
    },
    {
      key: "precio",
      kind: "currency",
      label: "Precio de arriendo",
      required: true,
      placeholder: "0",
      unit: "/mes",
    },
    {
      key: "tipoPropiedad",
      kind: "card-select",
      label: "Tipo de propiedad",
      required: true,
      options: [
        { value: "casa", label: "Casa", description: "Casa completa" },
        { value: "departamento", label: "Departamento", description: "Unidad en edificio" },
        { value: "pieza", label: "Pieza", description: "Habitación individual" },
        { value: "local", label: "Local comercial", description: "Espacio para negocio" },
      ],
    },
    { key: "habitaciones", kind: "number", label: "Habitaciones", required: false },
    { key: "banos", kind: "number", label: "Baños", required: false },
    { key: "metrosCuadrados", kind: "number", label: "Superficie", required: false, unit: "m²" },
  ],
  empleos: [
    {
      key: "intencion",
      kind: "segmented",
      label: "¿Qué quieres hacer?",
      required: true,
      options: [
        { value: "ofrecer", label: "Ofrecer empleo" },
        { value: "buscar", label: "Buscar empleo" },
      ],
    },
    {
      key: "tipoContrato",
      kind: "segmented",
      label: "Tipo de contrato",
      required: true,
      options: [
        { value: "full-time", label: "Tiempo completo" },
        { value: "part-time", label: "Medio tiempo" },
        { value: "por-obra", label: "Por obra" },
        { value: "practica", label: "Práctica" },
      ],
    },
    {
      key: "jornada",
      kind: "select",
      label: "Jornada",
      required: true,
      options: [
        { value: "presencial", label: "Presencial" },
        { value: "remoto", label: "Remoto" },
        { value: "hibrido", label: "Híbrido" },
      ],
    },
    { key: "renta", kind: "currency", label: "Renta ofrecida", required: false },
  ],
  servicios: [
    {
      key: "intencion",
      kind: "segmented",
      label: "¿Qué quieres hacer?",
      required: true,
      options: [
        { value: "ofrecer", label: "Ofrecer servicio" },
        { value: "buscar", label: "Buscar servicio" },
      ],
    },
    {
      key: "modalidad",
      kind: "segmented",
      label: "Modalidad",
      required: true,
      options: [
        { value: "presencial", label: "Presencial" },
        { value: "remoto", label: "Remoto" },
      ],
    },
    { key: "tarifa", kind: "currency", label: "Tarifa", required: false },
  ],
  eventos: [
    { key: "fechaEvento", kind: "date", label: "Fecha del evento", required: true },
    { key: "lugar", kind: "text", label: "Lugar", required: true, placeholder: "Ej: Plaza de Armas" },
    { key: "precioEntrada", kind: "currency", label: "Precio de entrada", required: false },
  ],
  mascotas: [
    {
      key: "tipoMascota",
      kind: "card-select",
      label: "Tipo de mascota",
      required: true,
      options: [
        { value: "perro", label: "Perro" },
        { value: "gato", label: "Gato" },
        { value: "otro", label: "Otro animal" },
      ],
    },
    {
      key: "estado",
      kind: "segmented",
      label: "Estado",
      required: true,
      options: [
        { value: "perdida", label: "Perdida" },
        { value: "encontrada", label: "Encontrada" },
        { value: "en-adopcion", label: "En adopción" },
      ],
    },
    { key: "recompensa", kind: "currency", label: "Recompensa", required: false },
  ],
  "perdidos-encontrados": [
    {
      key: "tipo",
      kind: "segmented",
      label: "¿Lo perdiste o lo encontraste?",
      required: true,
      options: [
        { value: "perdido", label: "Lo perdí" },
        { value: "encontrado", label: "Lo encontré" },
      ],
    },
    { key: "fechaSuceso", kind: "date", label: "Fecha", required: true },
    { key: "lugarSuceso", kind: "text", label: "Lugar", required: true },
    { key: "recompensa", kind: "currency", label: "Recompensa", required: false },
  ],
  promociones: [
    {
      key: "descuento",
      kind: "text",
      label: "Descuento u oferta",
      required: true,
      placeholder: "Ej: 20% de descuento",
    },
    { key: "vigencia", kind: "date", label: "Válido hasta", required: false },
  ],
};
