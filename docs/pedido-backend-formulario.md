# Qué necesitamos del backend — formulario de publicar

> Alcance: solo el formulario de crear publicación. Fuera de esto por ahora:
> mapa/coordenadas (sigue con mock, no se toca), funciones sociales
> (likes/comentarios/etc.), feed/listados.

## 1. Categorías

- Listar categorías publicables (id/slug, nombre, descripción).
- Listar subcategorías de una categoría elegida.
- Atributos/campos de la categoría final elegida: key, tipo de dato, label,
  requerido, opciones (si aplica), unidad, alguna pista de presentación
  (ej. que un número se muestre como moneda).
- Definir si el ícono de cada categoría lo entrega el backend o sigue como
  config estática del frontend.

## 2. Ubicación — solo catálogo, sin mapa

Necesitamos **3 niveles en cascada**: **Región → Comuna → Sector.**

- Listar regiones.
- Listar comunas de una región.
- Listar sectores de una comuna (**hoy no existe** — es lo principal que
  falta crear).

El mapa y las coordenadas quedan fuera de esto por ahora; seguimos usando
el mock que ya tenemos ahí.

## 3. Crear publicación

- Confirmar el payload final: categoría/subcategoría elegida, atributos,
  región/comuna/sector elegidos, contacto, vigencia.
- Falta un endpoint para subir imágenes (recibe el archivo, devuelve lo
  necesario para incluirlo en la publicación).
- Falta definir dónde y cómo se guarda el contacto (whatsapp/llamada/correo/
  otro) — no existe hoy en el modelo.
- Definir si el frontend puede sugerir una vigencia (fecha de vencimiento) o
  si el backend la calcula solo.
- Definir cómo se vincula "proponer categoría nueva" con la publicación que
  se crea mientras se revisa esa propuesta.

## 4. Formato de respuesta

- Confirmar envelope de respuesta: éxito y error.
