# Super Noa

Juego de plataformas en 2D para el navegador, hecho para una niña de cinco años. Noa recorre mundos e islas, rescata gatitos, juega con los guardianes y cuida de una casa llena de animales. Está pensado primero para tableta en vertical, y también se juega en móvil y ordenador.

**Jugar:** https://mocheto.github.io/super-noa/

## Desarrollo

Hace falta Node.js (la versión mínima está en `package.json`). Algunas pruebas usan `cwebp` y `dwebp`, de libwebp, y las del navegador, `npx playwright install chromium` la primera vez.

```bash
npm install
npm run dev            # el juego en desarrollo
npm test               # todas las comprobaciones, como en la CI
npm run preview:pages  # lo compilado en dist-pages/
```

Cada pull request pasa esas comprobaciones, y cada push a `main` que las pasa se publica en GitHub Pages.

## Controles

| | Teclado | Mando |
| --- | --- | --- |
| Caminar | flechas o `A`/`D` | cruceta o palanca izquierda |
| Saltar (dos veces, doble salto) | espacio, `W` o flecha arriba | `A` |
| Acción: lanzar lana, o lo que haga la forma de Noa | `X` o `K` | `X` o `B` |
| Pausa | `Esc` | `Start` |

En tableta y móvil salen botones en la pantalla. El progreso se guarda solo en el navegador; la copia se hace en Ajustes.

## Documentación

- [`AGENTS.md`](AGENTS.md): reglas del proyecto, verificación e índice de la arquitectura por zonas.
- [`docs/arquitectura/`](docs/arquitectura/): cómo funciona cada zona, incluido [el tablón y su servidor](docs/arquitectura/tablon.md).
- [`docs/anadir-un-mundo.md`](docs/anadir-un-mundo.md): cómo añadir un mundo.
- [`docs/interfaz/`](docs/interfaz/) y [`docs/art/`](docs/art/): textos, estilo visual y arte.
- [`GLOSSARY.md`](GLOSSARY.md): vocabulario del juego.

Aquí no se cuentan mundos, pantallas ni pegatinas: esas cifras cambian y salen de los datos del juego.

## Licencias

El personaje, los escenarios, el código y los efectos se crearon para este proyecto. Parte de la música es CC0. Consulta [CREDITS.md](CREDITS.md).
