# Diez Claves

Herramientas de seguridad digital en español, para cualquier persona. Un proyecto de Gofio Design.
Web: <https://diezclaves.com>

## Estructura

- `index.html`: portada.
- `generador.html`: generador de contraseñas y frases en español.
- `medidor.html`: medidor de contraseñas.
- `articulos/`: artículos, en una carpeta por sección (`articulos/<seccion>/<slug>.html`). Ver `docs/estructura-articulos.md`.
- `assets/`: estilos, diccionario, iconos e imagen para redes.

Todo es HTML estático. Las páginas llevan una política de seguridad de contenido que solo permite, además del propio sitio, Google Tag Manager y Google Analytics, que se cargan únicamente si la persona acepta las cookies (`assets/consentimiento.js`). El generador y el medidor no cargan nada de terceros.

## Diccionario

Las palabras de `assets/diccionario.js` proceden del diccionario de español del proyecto RLA-ES, el que distribuye LibreOffice
(<https://github.com/LibreOffice/dictionaries/tree/master/es>), publicado bajo licencia GPL 3, LGPL 3 o MPL 1.1, a elegir.
Se usan las formas base, sin nombres propios ni siglas, y se han apartado las palabras malsonantes más fuertes.
La lista del modo gamberro es propia de este proyecto.
