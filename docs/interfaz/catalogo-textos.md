# Catálogo de textos

Todo texto visible de Super Noa vive en `src/textos/es/` (castellano, el de referencia) y `src/textos/ca/` (catalán), y se pide por **clave**. Esta guía explica cómo nombrar claves, cómo añadir textos y qué comprueban las pruebas. Es el resultado del mapa [Textos centralizados: un catálogo en español listo para otros idiomas](https://github.com/Mocheto/super-noa/issues/109). La redacción de los textos para Noa sigue la [guía de escritura](guia-texto-noa.md) y los pictogramas, [pictogramas.md](pictogramas.md).

## Dónde está cada cosa

| Pieza | Para qué sirve |
|---|---|
| `src/textos/es/<zona>.ts` | Los textos en español, una zona por archivo (los minijuegos, uno por juego en `es/minijuegos/`). `es/index.ts` las une para los tipos; `es/base.ts` reúne las que van en el bloque principal. |
| `src/textos/ca/<zona>.ts` | Los mismos en catalán, archivo por archivo. `satisfies Catalogo[…]` hace que no compile si falta o sobra una clave. |
| `src/textos/idioma.ts` | Qué idiomas se pueden elegir, de dónde se carga cada uno, cuál está guardado, `cambiarIdioma()` y `useIdioma()`. |
| `src/textos/zonas/<ruta>.ts` | Una zona diferida: registra sus textos con `registrarZona(ruta, textos)` al importarse. |
| `src/textos/todo.ts` | Registra el catálogo entero; lo importan `textos:json` y `completitud.test.ts`. |
| `src/textos/index.ts` | `t()`, `tClave()`, `partes()`, `textoLienzo()`, `sinPictogramas()`, `puntos()`, `conTextos()`, `existeClave()` y `hojas()`. |
| `src/textos/Texto.tsx` | `<Texto clave="…" />` y `<Pictogramas texto="…" />` para pintar un texto con sus pictogramas en React; `<Pictograma nombre="…" />` suelto, `<Boton clave="…" tipo="seguir" />` y `<BotonControl pictograma="…" etiqueta="….oculto" />`. Sus estilos están en `src/interfaz.css`. |
| `src/textos/pictogramas.ts` | Los 51 nombres de pictograma y su emoji provisional. |
| `src/textos/exportar.ts` | Exportación a JSON con plurales ICU; la usa `npm run textos:json`. |

Zonas actuales: `partida`, `ventanas`, `inicio`, `mapa`, `coleccion`, `duelos`, `minijuegos`, `adultos` (textos de la interfaz) y `pantallas`, `temas`, `mundos`, `caminos`, `pegatinas`, `amigos` y `guardianes` (textos de los datos), además de `casa` y `trajes`.

## Zonas base y diferidas

Para que el bloque principal no cargue los textos de pantallas que aún no se han abierto (issue [Cargar los textos por zona sin que Noa vea nunca una clave](https://github.com/Mocheto/super-noa/issues/301)), las zonas se reparten así:

- **Base** (`es/base.ts`, siempre cargadas): `partida`, `ventanas`, `inicio`, `mapa`, `coleccion`, `adultos`, `pantallas`, `temas`, `mundos`, `caminos`, `pegatinas`, `guardianes` (los leen el álbum y el mapa) y `minijuegos.tienda`.
- **Diferidas** (`src/textos/zonas/`): `duelos`, `amigos`, `casa`, `trajes`, `letras`, las de las páginas aparte (`adultos.revision`, `adultos.sonidos`) y cada minijuego: `minijuegos.comun`, `.abeja`, `.tambor`, `.merienda`, `.vuelo`, `.nido`, `.ruta` (y los demás duelos de lienzo), `.gatitos` y `.avioneta`.

Una zona diferida se registra cuando se evalúa el módulo que la usa, porque ese módulo la importa con un `import` estático de efecto, por ejemplo `import "../textos/zonas/duelos";`. En ESM las dependencias se evalúan antes, así que la zona está registrada antes de cualquier `t()` y viaja en el mismo bloque que su pantalla, y `t()` sigue siendo síncrono. Si aun así se pide una clave de una zona sin cargar, en desarrollo y en las pruebas `t()` falla en el acto; en producción devuelve una cadena vacía y lo avisa en la consola. Noa ve un hueco, nunca la clave.

Los datos que usa la navegación sin abrir la pantalla van aparte de sus textos: `friendData.ts` (amigos sin textos) frente a `friends.ts`.

### Añadir textos a una zona diferida o crear una

- **Textos nuevos en una zona que ya existe:** basta con escribirlos en su archivo de `es/`. Si un módulo nuevo usa sus claves, añádele `import "../textos/zonas/<ruta>";` (la prueba `zonas.test.ts` dice cuál falta).
- **Una zona diferida nueva** (por ejemplo, un minijuego nuevo):
  1. sus textos, en `es/<zona>.ts` (o `es/minijuegos/<juego>.ts`, sumado en `es/minijuegos.ts`);
  2. `src/textos/zonas/<ruta>.ts`, que llama a `registrarZona("<ruta>", textos)`;
  3. el `import` de efecto en cada módulo que use sus claves, y que esos módulos lleguen al resto solo con `import()` (en `App.tsx`, `lazy()`);
  4. `npm run test:logic`: `zonas.test.ts` comprueba los cuatro puntos de su tabla de pruebas.
- **Una zona que debe ir siempre:** se suma en `es/base.ts`. Úsalo solo si la necesitan el inicio, el mapa, el álbum o la partida.

## Claves

Una clave es la ruta hasta una hoja: `zona.elemento.capa`, con nombres en español y `camelCase` o `kebab-case` (`partida.pausa.seguir.rotulo`, `pantallas.1-2.titulo.rotulo`). La clave **no cambia** aunque cambie la redacción. Una clave que no existe no compila: el tipo `ClaveTexto` sale del propio catálogo.

### Las tres capas

| Hoja | Para quién | Reglas |
|---|---|---|
| `rotulo` | Noa | MAYÚSCULAS sin tildes ni diéresis (la Ñ y ¡ ¿ se mantienen), de una a cuatro palabras, sin dos puntos, puntos medios ni puntos suspensivos. |
| `juntos` | La persona adulta que lee en voz alta | Frase normal, con tildes. Va debajo del rótulo y no sale en botones, HUD ni durante la partida. |
| `oculto` | Lector de pantalla (`aria-label`, `alt`) | Frase normal y breve. |

Cualquier hoja **sin capa** es texto para adultos (`adultos.app.ajustes`) y mantiene la redacción normal. La prueba `textos.test.ts` aplica las reglas del `rotulo` a todos los rótulos.

### Variables, plurales y pictogramas

- **Variables**: `{nombre}` en el texto y `t(clave, { nombre: "Noa" })`.
- **Plurales**: un objeto con las categorías de `Intl.PluralRules`: `{ one: "{n} vida", other: "{n} vidas" }`; la variable `n` elige la forma.
- **Pictogramas**: `{pictograma:manzana} MANZANA`. En React lo pinta `<Texto>`; en el lienzo, `textoLienzo(clave)`; para una etiqueta oculta, `sinPictogramas(texto)`. El nombre debe existir en `pictogramas.ts`.
- **Puntos de avance**: `puntos(2, 3)` devuelve `●●○`; se pasa como variable `{puntos}` (`{pictograma:bandera} {puntos}`).

## Cómo pedir un texto

```tsx
import { t } from "../textos";
import { Texto } from "../textos/Texto";

<h2 className="rotulo"><Texto clave="partida.pausa.titulo.rotulo" /></h2>   // con pictograma
<p className="juntos">{t("ventanas.completada.reina.juntos")}</p>            // texto plano
<button aria-label={t("partida.hud.pausa.oculto")}>Ⅱ</button>                // lector de pantalla
context.fillText(textoLienzo("partida.lienzo.dobleSalto.rotulo"), x, y);     // lienzo
```

Para claves construidas con un identificador usa `tClave(\`pantallas.${level.id}.titulo.rotulo\`)`; la prueba de completitud garantiza que existen.

## Textos de los datos

Los datos declarativos **no llevan texto**: tienen un identificador y leen su texto del catálogo con `conTextos()`, que define propiedades que se resuelven al leerlas.

| Dato | Identificador | Claves |
|---|---|---|
| Pantalla (`levels.ts`) | `1-2`, `A-1`, `S-1` | `pantallas.<id>.titulo`, `.pista`, `.siguiente.juntos`, `.habla.paradaN.rotulo` |
| Decorado (`themeNames`) | `orchard-day` | `temas.<tema>.rotulo` / `.juntos` |
| Mundo (`worldMapData.ts`) | `1`…`17` | `mundos.<n>.nombre`, `.gato.rotulo` |
| Camino secreto (`detours.ts`) | `fireflies` | `caminos.<id>.titulo`, `.pista.juntos` |
| Pegatina (`stickers.ts`) | `sticker-1-1` | `pegatinas.<id>.nombre`, `.pista.juntos` |
| Amigo (`friends.ts`) | `slime` | `amigos.<tipo>.nombre` |
| Guardián (`bosses.ts`) | `shark-captain` | `guardianes.<id>.nombre`, `.presentacion.juntos`, `.reto.juntos` |

El `rotulo` de un nombre es la palabra corta («ERIZOS»); su `juntos` conserva el título largo («El jardín de los erizos»).

### Añadir un mundo nuevo

1. Escribe en las zonas anteriores los textos de sus tres pantallas (`pantallas.<id>`), su tema (`temas.<tema>`), el mundo (`mundos.<n>`), sus pegatinas (`pegatinas.<id>`), los amigos que no existan (`amigos.<tipo>`) y su guardián (`guardianes.<id>`, y `juegos.<id>` si lleva juego propio).
2. Sigue la guía de escritura: rótulos de una a cuatro palabras y el título largo en `juntos`.
3. Ejecuta `npm run test:logic`: `completitud.test.ts` falla si a un dato le falta un texto o si sobra uno sin dato.

## Idiomas

Se elige en la portada (`SelectorIdioma.tsx`) o en LETRAS, cambia todo el juego sin recargar y se recuerda en ese navegador (`super-noa-idioma`). Sin elegir, vale el que tuvieran los libros de letras y, si no, el catalán con el navegador en catalán; en los demás casos, castellano.

- El castellano viaja con cada pantalla, por zonas. Los demás idiomas van enteros en un trozo propio (`idioma-ca`), que solo baja quien lo elige y llega antes de pintar nada. Lo que falte, o si el trozo no llega, sale en castellano.
- **Texto nuevo:** se escribe en `es/` y en `ca/`, en el mismo archivo y con la misma clave. Sin el catalán no compila.
- **Nada de leer textos al cargar un módulo** (`const TITULO = t("…")`): se quedarían en el idioma de ese momento. Se leen dentro de una función o con `conTextos()`.
- Las fechas, con `localeActivo()`.
- **En catalán**, los rótulos siguen las reglas del castellano: sin tildes (la Ç se mantiene), sin `¡` ni `¿` y hasta doce letras por palabra. Una palabra con «l·l» no vale como rótulo, y «pol·len» va como POLLEN. Los personajes se llaman igual en todas partes: los nombres están en `guardianes.ts`, `mundos.ts` y `casa.ts`.

**Añadir un idioma** (el inglés, cuando toque): copia `ca/` en `src/textos/<idioma>/` y tradúcela, añade su línea en `CATALOGOS` e `IDIOMAS_A_LA_VISTA` (`idioma.ts`), su nombre de trozo en `vite.github.config.ts` con su límite en `scripts/tamanos-trozos.mjs`, y súmalo a `idioma.test.ts` y `textos.test.ts`. La bandera (`Bandera.tsx`) y los libros de letras en inglés ya están.

## Qué comprueban las pruebas

| Prueba | Falla si… |
|---|---|
| `textos.test.ts` | un `rotulo` incumple las reglas de la guía (mayúsculas, tildes, palabras, signos) o usa un pictograma que no existe. |
| `completitud.test.ts` | a una pantalla, mundo, camino, pegatina, amigo, guardián o juego le falta un texto, sobra uno sin dato, o una clave de `minijuegos` no la usa ningún archivo. |
| `textoSuelto.test.ts` | aparece texto visible escrito en el código fuera del catálogo. Detecta textos en JSX, atributos, cadenas y plantillas, con sus excepciones fijas en `extraerTextos.ts`. |
| `idioma.test.ts` | al catalán le falta o le sobra una clave, no usa las mismas variables y pictogramas, un dato no pasa al idioma nuevo o un módulo lee un texto al cargarse. |
| `exportar.test.ts` | la exportación a JSON no incluye todas las hojas. |
| `zonas.test.ts` | un módulo usa una clave de una zona diferida sin importarla, una zona diferida se alcanza desde `main.tsx` sin `import()`, una zona no la registra su archivo o está también en la base, o la base y las zonas no forman el catálogo entero. |

Si `textoSuelto.test.ts` marca un texto que no es visible (una clave interna, un selector), arréglalo con el detector (`src/textos/extraerTextos.ts`) y no con una excepción por archivo.

## Exportar para traducir

```bash
npm run textos:json
```

Genera `dist-textos/es.json`, un objeto plano `clave → mensaje`, sin guardarlo en el repositorio (`/dist-textos/` está ignorado). Los plurales salen como mensajes ICU: `{n, plural, one {…} other {…}}`. Las marcas `{pictograma:nombre}` se exportan tal cual: una herramienta de traducción estricta con ICU puede exigir cambiarles el nombre al importar.

## Límites conocidos

- Las páginas aparte para la persona adulta (`revision.html` y `sonidos.html`) siguen en castellano.
- El catálogo entero va en el paquete principal: unos 15 kB más comprimidos (158 kB frente a 144 kB). Si importa, se puede partir por zona con `import()` dinámico, que de todos modos hará falta para cargar un idioma bajo demanda.
- Las claves antiguas de `minijuegos` salen del propio texto. Las nuevas siguen `minijuegos.<juego>.<momento>.<elemento>.<capa>`, con el momento `previa`, `practica`, `compas` (una palabra, dura un pulso), `fase` (hasta dos palabras con dibujo, dura un compás) o `resultado`; `textos.test.ts` vigila las reglas de compás y fase. Las piezas comunes están en `minijuegos.comun`. Cada minijuego pasa a las claves nuevas al adoptar la guía en su propia issue.
- Algunas frases de los ajustes y los créditos están partidas en varios fragmentos; conviene unirlas antes de traducir.
- Los rótulos de los minijuegos, los ajustes y algunas ventanas van sin pictograma hasta que se ejecute el rediseño visual de la interfaz.
