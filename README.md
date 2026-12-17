# J&R

Sitio estático en español con portada, contador, carta, galería, música y un código QR descargable.

## Cambiar el contenido

Edita `config.js`. Los archivos de imagen y audio se guardan en `assets/` y usan rutas relativas.

- `cover` contiene la foto de portada. Quita `className: 'foto-inclinada'` al usar una foto rectangular convencional.
- `togetherSince` contiene la fecha de inicio en formato `AAAA-MM-DD`. El contador usa la medianoche de Perú. `demoDate` permite marcar una fecha provisional.
- `letter`, `heroName`, `heroAccent` y `heroNote` contienen los textos de la dedicatoria.
- `memories` es la lista de fotos. Cada entrada indica el archivo (`src`), el título (`title`) y la descripción accesible (`alt`).
- `music` contiene el archivo de audio, título y artista.
- `publicUrl` es opcional. El QR apunta automáticamente al sitio publicado. En local y sin una URL configurada, el QR aparece como muestra.

## Vista previa y publicación

Abre `index.html` para ver la página. También puedes servir la carpeta con `python -m http.server 8000` y abrir `http://localhost:8000/`.

Para publicar, sube el contenido de esta carpeta a la raíz del repositorio. En GitHub, entra en **Settings → Pages**, selecciona **Deploy from a branch** y elige **main** y **/ (root)**. El sitio está listo para publicarse sin un paso de compilación. [Guía de GitHub Pages](https://docs.github.com/en/pages/getting-started-with-github-pages/creating-a-github-pages-site)

El componente de QR usa [QR Code Generator, de Kazuhiko Arase](https://github.com/kazuhikoarase/qrcode-generator), bajo la licencia MIT incluida en `vendor/`.
