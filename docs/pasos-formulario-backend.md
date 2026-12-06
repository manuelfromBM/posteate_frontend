# Formulario de publicar — por paso

Paso 1:

* Listar categorias
* Listar Subcategorías
* A DISCUSIÓN: Lógica para recibir la categoría y subcategoría (opcional) propuesta por el usuario.
  * Una forma sugerida de hacer esto desarrollar una lógica que envie correos a los integrantes del equipo notificando la posible nueva categoría
  * o
  * Podria también tener un panel admin para los integrantes de BM ver todas las notificaciones y marcar Aprovada/Desaprovada las solicitudes de nuevas categorías
  * Dato nuevo: el backend ya tiene tablas para esto (`o_category_requests`, `o_attribute_requests`) con flujo de aprobación admin — pero está totalmente desacoplado de la publicación. Aprobar la categoría no mueve ni actualiza la publicación que el usuario ya creó mientras se revisa. Hay que definir qué categoría le queda a esa publicación entretanto (¿"Otros"? ¿queda oculta hasta que se apruebe?).

Paso 2

* Este paso pide diferentes campos dependiendo que categoría escogio el usuario, por lo que es bastante dinámico
* Debido al dinamismo que posee este paso, se debe revisar el Paso 2 de cada categoria para comprobar que pide del backend y que manda al backend
* El backend ya tiene un sistema de atributos dinámico por categoría (`o_attributes` + `o_category_attributes`), con tipos de dato fijos: `text, textarea, number, boolean, date, datetime, select, multiselect, url`. Lo que falta de nuestro lado es revisar, categoría por categoría, que nuestros tipos de campo actuales mapeen 1 a 1 con esos tipos — y detectar si algún campo que usamos hoy no tiene equivalente.

Paso 3

* Mapa se omite, queda mockeado
* Este paso es siempre el mismo, no cambia nada
  * Igual depende del catálogo de ubicación: falta el nivel "sector" en el backend (hoy solo existe región → provincia → comuna), es el principal pendiente a pedir.
* Solo falta implementar la logica para guardar en cloudinary las imagenes
  * Es bloqueante: el backend espera recibir la publicación con URLs de imágenes ya subidas (no recibe el archivo binario). El flujo real es: subir a Cloudinary primero → recién ahí mandar la publicación con esas URLs.

Paso 4

* Se omite, solo es resumen de lo anterior
* Sin pendientes de backend aquí.
