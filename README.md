# Luchybarber — sitio web (edición premium, animada)

Web estática (HTML + CSS + JS, sin compilar). Lista para subir tal cual a un repositorio
y publicar con **GitHub Pages** (Settings → Pages → Deploy from a branch → `/root`).

## Experiencia / animaciones
Motor de animación propio en JavaScript (sin librerías, funciona offline, 60fps):
- **Intro / preloader**: el logo neón se enciende y la pantalla se abre hacia la web.
- **Héroe con la fachada real del local**: foto de fondo con efecto Ken Burns, **partículas**
  flotando, un **barrido de luz** y el logo neón con pulso.
- Paleta **ultraviolet** (violeta · rosa · aqua sobre fondo ciruela) y aurora en movimiento.
- **Scroll reveals**, **tipografía cinética**, **parallax**, **cursor luminoso** con física,
  **botones magnéticos** con brillo, **tarjetas con tilt 3D** y borde con degradado.
- **Contadores** animados, **carruseles** con flechas y la sección **showcase** que cambia con el scroll.
- En **móvil** también hay animaciones (más suaves) y menos texto para no tener que bajar tanto.
- Respeta `prefers-reduced-motion` y nunca deja nada invisible (incluso sin JS).

## Reservas / contacto
La web **no usa WhatsApp**. Las citas se piden **por teléfono** o **por Instagram (DM)**.

## Estructura
```
index.html  servicios.html  galeria.html  nosotros.html  contacto.html
favicon.ico   .nojekyll
assets/
  css/styles.css   Sistema de diseño + todas las animaciones
  js/script.js     Motor de animación e interacciones
  img/             Fotos optimizadas (.webp), incl. la fachada del local
  logo/            Logo neón (fondo transparente) + iconos
```

## Datos editables (buscar y reemplazar en los .html)
- Teléfono `985 02 45 19` / `+34985024519` · Dirección `Ram&oacute;n y Cajal, 54`
- Instagram / TikTok / Facebook: enlaces en el pie de cada página
- Google (mapa, cómo llegar, reseña): id del negocio `ChIJUbgGvQp9Ng0RvnMnMrXbcrk`
- Los precios aparecen como “Cita previa”; edítalos en `servicios.html` si quieres mostrarlos.

## Nota
- El **mapa de Google** puede verse en blanco en algunas previsualizaciones por restricciones de
  red; en un dominio público (GitHub Pages, etc.) se muestra con normalidad.

Lo imposible lo hacemos posible.
