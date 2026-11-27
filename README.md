# Portfolio interactivo de bloques

Mi portfolio en forma de isla de bloques: se recorre con un personaje y cada zona enseña una parte de mi perfil. Los proyectos y los lenguajes se leen de mi cuenta de GitHub.

Web: https://jaaviidiaz.github.io

Hecho con React, Vite, React Three Fiber y Tailwind CSS.

## Cómo ejecutarlo

Hace falta Node.js 20.19 o posterior (recomendado el 22).

```bash
npm install
npm run dev
npm test
npm run build
```

`npm run dev` abre la web en http://localhost:5173. No funciona abriendo `index.html` con doble clic porque Vite tiene que servirlo.

## Controles

| Acción | Teclado y ratón | Táctil |
| --- | --- | --- |
| Andar | WASD, flechas o clic en el suelo | Tocar el suelo |
| Abrir | E o clic en el objeto | Tocar el objeto o el aviso |
| Viajar | Teclas 1 a 5 o barra inferior | Barra inferior |
| Zoom | Rueda del ratón, + y - | Pellizco o botones |
| Cerrar | Escape o E | Botón X |

Al pulsar otra vez el destino en el que ya estás, se abre su ventana.

## Carpetas

- `src/config/profile.js`: mis textos, contacto, formación y tecnologías.
- `src/data`: llamadas a la API de GitHub, caché y datos de respaldo.
- `src/game`: mapa, colisiones, búsqueda de rutas y teclado.
- `src/scene`: la escena 3D, el personaje, la cámara y las texturas.
- `src/hud`: la interfaz (barra rápida, minimapa y ventanas).
- `src/store`: estado de la interfaz con Zustand.
- `tests`: pruebas del juego y de la capa de datos.
- `public`: el icono y el CV.

## Datos de GitHub

La web usa primero la caché del navegador si tiene menos de una hora. Si no, consulta la API. Cuando la API falla tira de la caché antigua y, como último recurso, de `src/data/fallback.js`.

Esto es así porque sin token GitHub solo permite 60 peticiones por hora y cada carga completa gasta dos más una por repositorio.

La descripción de cada proyecto sale del campo About del repositorio, y el enlace a la demo del campo Website o de GitHub Pages.

## Formulario de contacto

Por defecto abre la aplicación de correo con el mensaje ya escrito. Para enviarlo desde la propia web hay que definir `VITE_CONTACT_ENDPOINT` con la dirección de un servicio de formularios (por ejemplo Formspree), en `.env.local` o en las variables de Actions del repositorio.

## Publicación

Cada `push` a `main` ejecuta `.github/workflows/deploy.yml`, que pasa las pruebas, compila y publica en GitHub Pages. En Settings > Pages la fuente tiene que ser GitHub Actions.

## Créditos

Está inspirado en los juegos de bloques, pero no tiene relación con Mojang ni Microsoft y no usa recursos de Minecraft: las texturas, los iconos y el personaje se generan por código. Las tipografías son VT323, Press Start 2P e Inter (licencia OFL, a través de Fontsource).
