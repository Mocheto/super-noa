# Cortes para partir CasaGatitos.tsx

Investigación de [#566](https://github.com/Mocheto/super-noa/issues/566), hija del mapa [#564](https://github.com/Mocheto/super-noa/issues/564). Revisa el plan de [#298](https://github.com/Mocheto/super-noa/issues/298) ([informe](https://github.com/Mocheto/super-noa/blob/research/estado-app-casa/research/estado-app-casa.md)) con el código de `main` en `cb493ae` (2026-12-02). No cambia código: propone cortes y su orden.

Fuentes: `src/game/CasaGatitos.tsx` (todas las líneas citadas son de ese archivo salvo que se diga otra cosa), `useTemporizadores.ts`, `useJuegoPelota.ts`, `useEstadoRef.ts`, `ConejosCasa.tsx`, `JaulaHamsters.tsx`, `PeceraCasa.tsx`, `BosqueCasa.tsx`, `casaInteraccion.ts`, `casaDormir.ts`, `package.json` (`test:logic`) y `AGENTS.md`.

## Medidas

| | #298 (`078683b`) | Hoy (`cb493ae`) |
|---|---|---|
| Líneas | 1392 | 2376 |
| `useState` (llamadas) | 43 | 53, más 12 `useEfimero` (un estado cada uno), `useRespuestas` y `useJuegoPelota` |
| `useRef` | 21 | 46 |
| `useEffect` | 28 | 49 (8 sin lista de dependencias y 11 con `exhaustive-deps` desactivado) |
| `useLayoutEffect` / `useCallback` / `useMemo` | 1 / 3 / 2 | 1 / 9 / 2 |
| Escritores de `andantes` (`setAndantes`) | 12 | 17 |
| Llamadas a `guardar(` | ~20 | 24 |
| Llamadas a `setVista(` | — | 20 |
| Usos de `sonidoRef.current` | 30 | 43 |
| `window.setTimeout` / `setInterval` / `requestAnimationFrame` sueltos | 24 timeouts | 7 / 7 / 6 (todos con su limpieza en un efecto) más 9 `temporizadores.despues` |

(La issue cuenta 54/47/50 porque incluye la línea del `import`.) El `return` va de la línea 1909 a la 2304: **395 líneas de JSX**, de ellas 138 de bandejas (2121–2258). Fuera del componente hay 70 líneas de muestras y constantes (2307–2376).

Hijos que ya están fuera y no hace falta tocar: `BosqueCasa` (1013 líneas, 27 estados propios), `ConejosCasa` (mandos por `ref`: `tocar`, `comida`, `comidaAlCercano`, `estrenar`, `entrando`), `JaulaHamsters` (mandos: `tocar`, `coger`, `mover`, `soltar`, `rellenar`, `estrenar`), `PeceraCasa` (recibe el toque como prop `ToquePecera`) y `useJuegoPelota` (reloj propio, avisa con `mover`, `atrapa`, `bote`). Son el modelo a seguir: la casa pasa toques y recibe avisos.

## Conclusión

- **Del plan de #298, el corte 7 está hecho** (`useTemporizadores`, `useEfimero`, `useRespuestas`, commit `0f27d7c`, #309). Los cortes de App también, y no entran aquí.
- **Siguen valiendo**, con más piezas: sonido (`useSonidoCasa`), arte pintado (`useArteGatitos` + `useFondoPared` + `useRelojAnimacion`), vista (`useVistaCasa`), reloj y hora de dormir, `useAndantes`, visitante, jardín, quién está en casa, decorar, y al final el bucle y el dedo. El objeto común `CasaComun` también, ampliado con `responder` y `temporizadores`.
- **Sobran**: `casaAtender.ts` puro (los cuidados ya salen de funciones puras: `cuidar`, `darDeComer`, `botar`, `jugarDeUnaVez`; lo que se repite es el pegamento de sonido y bocadillo, que basta con una función local `responderCuidado`) y `useEfimero` para la pelota (ahora la lleva `useJuegoPelota`).
- **Nuevos**, por lo que ha llegado desde entonces: el JSX como primer corte (sin estado, ~600 líneas), `useCerrarAlTocarFuera` (menú y abanicos), `useClimaCasa` + portillo, `useRegalosCasa`, `useMadrigueraVista`, `useBosqueEnCasa`, `useEscondite`, `usePluma` + `usePelotaCasa` y, para el dedo, una función pura `queSeToca()` que sustituye la cadena de 14 `else if` de `acabarDedo`.
- El centro sigue siendo `andantes`, y ahora más: **17 escritores** (eran 12). El escondite, la pluma y la pelota lo leen o escriben desde efectos y referencias. Por eso esos tres van después de `useAndantes`.
- Ningún corte necesita cambiar nada en pantalla. El riesgo está en los **11 efectos con dependencias recortadas a mano** (687, 707, 733, 745, 1051, 1056, 1253, 1263, 1820 y los dos de montaje del sonido) y en los **8 sin lista** (434, 990, 1031, 1378, 1401, 1403, 1405 y el de arrastre en 1461). Al moverlos hay que conservar exactamente qué valor ven (el del render en que se suscribieron o el último por `ref`).

## Estado por zona (hoy)

«Líneas» son las de la declaración y la lógica; el JSX va aparte.

| Zona | Estado y refs | Efectos | Lógica | JSX |
|---|---|---|---|---|
| **A. Núcleo y llegada** | `casa`+`casaRef`, `guardar`, `inicial`, `llegan`, `estreno`, `fase`, `brilla` (237–245, 388, 402, 513–521) | llegada (1265–1269), Escape (1333–1344) | `seguir`, `salir` (1707–1723) | ventana de llegada (2296–2303) |
| **B. Sonido** | `sonidoRef`, `nanaRef` (391, 415) | 3 (405–424): crear sonido, ajustar, nana con baño, buenas noches, bosque y lluvia | `sonarBano`, `sonarConejos`, `sonarPecera`, `sonarJaula` | — |
| **C. Arte pintado** | `hojas`, `hojasPelota`, `poseArropado`, `fondo`, `ahora`; `dibujoPecera/Puertas/Jaula` con `useDibujoDeColor` (264, 357–359, 373, 527–529) | 4: fondo (530), arropado (1102), hojas y pelota (1123), reloj de animación (1085) | `variantes`, `hojaDe`, `hojaPelotaDe`, `arropadoHoja` (1095–1122) | — |
| **D. Vista y medidas** | `medidas`, `vista`, `seccionRef`, `visorRef`, `escenaRef`, `deslizRef`, `autoRef` | medir (`useLayoutEffect` 481–504), centrar al entrar (507–511), autodeslizar (1441–1458; también mueve hámster y gatito cogido) | `vistaMin/Max/X`, `anchoVisible` (474–479), `deslizar`, `quedaIzquierda/Derecha`, `camara`, `fueraDeVista` (1735–1761); `setVista` desde 20 sitios | flechas de borde (2105–2106) |
| **E. Deambular** | `andantes`, `estadosRef`, `seVanRef`, `rapidosRef` | bucle (1196–1253), se van solos (1256–1263), maullidos (1073–1082) | `gatitos`, `lista`, `sitios`, `sitioDia/Noche`, `pararGatito`, `tocar` (453–473); `aspectos` (1771–1798) | gatitos (2063–2089) |
| **F. Bandeja y dedo** | `arrastre`, `cogido`+`cogidoRef`, `pendienteRef`, `abanico`, `dedoPelotaRef`, `dedoCogidoRef`, `llevaHamster`+`Ref` | arrastre sin dependencias (1461–1516), cerrar abanicos (328–338) | `cogerObjeto`, `usarConTeclado`, `empezarDedo`, `llevar`, `moverDedo`, `acabarDedo`, `soltarGatito` (1518–1705) | cinco bandejas (2121–2258) |
| **G. Reloj y dormir** | `nocheReloj`, `horaDeDormir`, `fechaCasa`, `acostando`, `lamparaApagada`, `buenasNoches`, `pestanaVisible`, `estuvoOcultaRef`, `nocheRef` | reloj + huellas mezclados (1281–1303), visibilidad (1275–1279), noche saca al escondido (1054–1056) | `empezarADormir`, `comprobarBuenasNoches`, `cambiarLampara`, `terminarDeDormir`, `taparGatito` (797–850) | lámpara (2091), bandeja de dormir (2134–2151), «¡BUENAS NOCHES!» (2265) |
| **H. Jardín** | `estancia`, `botando`+`Ref`, `posadas`, `toqueMariposa`+`toqueAtendidoRef`, `riego`, `luzPuerta` | toque de mariposa (683–687) | `cambiarDeEstancia`, `empezarABotar`, `cruzarPuerta`, `mariposasEn`, `tocarMariposa`, `regarMacetero` (587–765) | colchoneta, maceteros, luciérnagas, mariposas (2029–2061) |
| **I. Visitante** | `visita`, `reaccion`, `abanicoAmigos`, `visitaPensadaRef` | 4 (690–745): llamar, toc, oler (escribe `andantes`), irse | `sobreVisitante`, `tocarVisitante`, `darleDeComer`, `platoConTeclado` (767–795) | 2042–2055, 2107–2110, ficha (1958) |
| **J. Quién en casa** | `eligiendo`, `saliendo`+`Ref`, `esperando`, `llena` (376–384) | — | `cambiarDeSitio`, `cerrarEleccion` (escribe `andantes` ×3), `elegirQuien` | ventana EN CASA (2269–2288) |
| **K. Decorar, baño, vestidor, foto** | `decorando`, `elegido`, `destello`, `meneo`, `bano`, `vestidor`, `flash` | — | `cambiarDecorar`, `ponerVersion` (escribe `andantes`), `hacerFoto`, `salirDelVestidor`, `terminarBano` | zonas de decorar (2009–2019), bandeja de decorar (2121–2133), vestidor y baño (2261–2264) |
| **L. Regalos** *(nuevo)* | `regalos`, `premio`, `confeti` (362–365) | guardar la primera vez (537) | `abrirCaja`, `ponerPremio` (540–571; llama a `ponerVersion`, nido y cuevas) | caja, confeti, tarjeta (2094–2095, 2289–2295) |
| **M. Menú del gatito** *(nuevo)* | `menu`+`menuRef` (268–270) | cerrar al tocar fuera (272–280) | `abrirMenu`, `acariciar`, `conMenu` | `MenuGatito` (2103) |
| **N. Tablero** *(nuevo)* | `saludo`, `irConGatito` (371–372) | ir con el gatito tras cruzar (1815–1820) | `saludar`, `tocarFicha`, `mostrarTablero`, `modos` (1800–1870) | fila de modos y tablero (1921–1966) |
| **O. Clima y portillo** *(nuevo)* | `climaLienzoRef`, `miranFueraRef`, `portilloRef`; `clima` derivado (261) | pintar clima (1153–1174), pintar portillo (1137–1149) | — | lienzos (1979, 2023) |
| **P. Bosque** *(nuevo)* | `enBosque`, `anuncio`, `turnoAnuncio`, `proximoAnuncioRef`, `sonarAnuncioRef` (292–296, 428–437) | anuncios (429–447) | `entrarAlBosque`, `salirDelBosque` (617–631), `pideEnBosque` | `BosqueCasa` (1910–1916), portillo y aviso (1978–1990) |
| **Q. Madriguera** *(nuevo)* | `bajoTierra`, `paso`, `conejosRef`, `abanicoConejos`, `decorandoCuevas`, `parteCueva`, `flechaRef` (298–304) | foco de la flecha (1327–1331) | `bajarConEllos`, `mirarMadriguera` (1306–1324), `mirandoMadriguera` | flechas, `ConejosCasa`, luz (1972–1995), bandeja (2165–2209) |
| **R. Jaula** *(nuevo)* | `jaulaRef`, `pistaHamster`, `avisoHamster` (397–401) | — | `guardarHamsters`, `avisarHamster`, `mirandoJaula`, pista (1748–1751) | `JaulaHamsters` (2006), bandeja (2152–2164), pista y rótulo (2111–2117) |
| **S. Pecera y escondite** *(nuevo)* | `toquePecera`, `toquesPeceraRef`, `escondite`+`Ref`, `cucu`, `delEscondite`, `colandoRef`, `esperaColarse`, `colarseRef`, `salirRef` (310–317, 393–394, 989, 1014–1015) | 6 (990, 992–1006, 1009–1011, 1016–1031, 1032–1041, 1043–1051) | `meterEnElMueble`, `salirDelMueble`, `abrirOCerrar`, `sacarADormir`, `cabeEnElMueble`, `esconderConTeclado`, `verElMueble` (925–986) | `PeceraCasa` (2002–2005), «¡CUCU!» (2115) |
| **T. Pelota y pluma** *(nuevo)* | `pelotaCapaRef`, `atraparPelotaRef`, `estanciaPelotaRef`, `plumaRef`, `capaPlumaRef`, `descansoRef`, `dedoPlumaRef`, `atraparRef`, `listaRef` | pelota (1373–1378), pluma (1401–1435) | `useJuegoPelota` (1181), `lanzar` (1352–1371), `atraparLaPluma`, `plumaConTeclado` (1381–1395) | capa de pelota y de pluma (2096–2099) |

### Quién escribe en `andantes` (17)

`pararGatito` (472), `cambiarDeEstancia` (592), `empezarABotar` ×2 (601, 610), oler al visitante (724), `empezarADormir` (814), `taparGatito` (846), `cerrarEleccion` ×3 (872, 876, 883), `ponerVersion` (901), `meterEnElMueble` (931), `salirDelMueble` (940), colarse (1028), `useJuegoPelota.mover` (1186), el bucle (1204) y `soltarGatito` (1698). Se reducen a cinco órdenes: **parar**, **ir** (`ir(andante, destino, pose, segundos, momento)`), **colocar** (nuevo andante en un punto, con pose y `hasta`), **quitar** y **acercar varios** (oler visitante y oler mueble).

### Quién lee los refs del bucle

El bucle (1196–1253) lee `cogidoRef`, `menuRef`, `botandoRef`, `pelotaRef` (de `useJuegoPelota`), `plumaRef`, `descansoRef`, `seVanRef`, `saliendoRef`, `rapidosRef` y `miranFueraRef`, y se vuelve a montar con `fase`, `gatitos`, `noche`, `reduceMotion`, `bano` y `enJardin`. Es la lista de lo que `useAndantes` tiene que recibir cuando se lleve el bucle: un único `quietoRef`/«¿quién manda sobre este gatito?» en lugar de diez refs.

## Interfaces propuestas

Todas las zonas reciben el mismo objeto, creado una vez en el componente (sin Context: los hijos son directos):

```ts
type CasaComun = {
  casaRef: RefObject<CasaProgress>;
  guardar(nueva: CasaProgress): void;
  sonido: RefObject<SonidoCasa | null>;
  temporizadores: Temporizadores;
  responder: (r: Omit<Respuesta, "id">, ms: number) => number;
  reduceMotion: boolean;
};
```

La lógica pura que aparezca al partir va a `.ts` con prueba de `node --test`: `test:logic` solo carga `src/game/*.test.ts` (`package.json`), así que los hooks deben quedar finos.

## Cortes ordenados por riesgo

Cada corte es una `wayfinder:task` con un commit que no cambia nada visible; `npm run lint`, `npm run test:logic` y `npm run build:pages` en verde, y lo jugado con `?prueba=casa` en la tableta vertical (800×1280), 375×812, 740×340 y escritorio. «Valía en #298» indica si estaba en el plan anterior.

### 1. JSX sin estado a componentes (riesgo bajo; nuevo como corte propio)

- **Qué:** `BandejaCasa.tsx` con las cinco bandejas (decorar, dormir, jaula, madriguera, cuidar; 2121–2258), `TableroGatitos` (1921–1966), `VentanaEnCasa` (2269–2288), `VentanaLlegada` (2296–2303), `GatitoCasa` (un gatito con sus piezas y bocadillos, 2063–2089), `VisitanteJardin` (2042–2055) y `casaMuestras.tsx` con `Muestra`, `MuestraCueva`, `MuestraDeColor`, `celdaDeMueble`, `CaraConejo`, `CaraHamster`, `FlechaMadriguera` (155–164, 2307–2371).
- **Se lleva:** ningún estado. Reciben valores y manejadores por props.
- **Expone:** componentes de presentación. La casa baja unas 600 líneas.
- **En pantalla:** nada. Las clases CSS y el orden del DOM no cambian (el `z-index` de los gatitos depende de `andante.y`, no del orden).
- **Comprobar:** cada bandeja (cuidar en habitación y jardín, decorar con siluetas por ganar, dormir, jaula, madriguera arriba y abajo con decorar cuevas), abanicos de cuenco, plato y conejos; tablero en vertical (ficha del visitante, EN CASA); la ventana EN CASA llena; llegada de uno, varios y más de cinco; teclado (Tab y Enter en la bandeja).
- #298 lo dejaba como «además»; ahora va primero porque reduce el archivo sin tocar estado.

### 2. Ajustes de prueba a un módulo puro (riesgo bajo; nuevo)

- **Qué:** `ajustes`, `climaForzado`, `verBosque`, `verCopas`, `verJaula`, `conRegaloDePrueba`, `conNecesidadesDePrueba`, `nombresJuntos` (145–208) a `casaPruebas.ts`, con su prueba (`?casaNecesidades=pide`, `?casaRegalo=1`).
- **En pantalla:** nada. **Comprobar:** `?prueba=casa&bosque=1`, `&copas=1`, `&jaula=1`, `casaHora=20`, `casaClima=nieve`, `casaNecesidades=pide`, `casaVisita=wolf`, `casaRegalo=1`.

### 3. `useSonidoCasa` (riesgo bajo; valía en #298, corte 8)

- **Se lleva:** `sonidoRef`, `nanaRef` y sus tres efectos (405–424). La fórmula del volumen de la nana (baño ×0,5, buenas noches ×0,4, bosque ×0) pasa a una función pura `volumenNana()` en `casaNana.ts` con prueba.
- **Entrada:** `muted`, `effectsVolume`, `musicVolume`, `bano`, `buenasNoches`, `enBosque`, `noche`, `clima`.
- **Expone:** `{ sonido, nana, despertar() }` (`despertar` es el `onPointerDownCapture` de 1909).
- **Comprobar:** maullidos, nana al primer toque, más baja en el baño y tras «¡BUENAS NOCHES!», callada en el bosque, rumor de lluvia, silencio y volumen desde ajustes.

### 4. `useArteGatitos` + `useFondoPared` + `useRelojAnimacion` (riesgo bajo; valía en #298, corte 8, ampliado)

- **Se lleva:** `hojas`, `hojasPelota` (nuevo), `poseArropado`, `fondo`, `ahora` y sus cuatro efectos (530, 1085, 1102, 1123). `variantesDe(casa)` (1095–1101) pasa a `casaGatoArte.ts`, pura y con prueba (el lazo se pinta solo sin nada en la cabeza).
- **Expone:** `{ variantes, hojaDe, hojaPelotaDe, arropadoHoja }`, `fondo`, `ahora`.
- **Comprobar:** gatito sucio, mejor amigo con lazo y con sombrero (sin lazo), arropado con su mantita, hoja de la pelota de cada modelo, pared cambiada, movimiento reducido (cuadro quieto), mariposas y luciérnagas (también usan `ahora`).

### 5. `useCerrarAlTocarFuera` y `useMenuGatito` (riesgo bajo; nuevo)

- **Qué:** los efectos de 272–280 y 328–338 son el mismo patrón (escucha `pointerdown` en captura y cierra si el toque no cae en un selector). Un hook genérico `useCerrarAlTocarFuera(abierto, selector, cerrar)`; `useMenuGatito` se lleva `menu`+`menuRef`, `abrirMenu`, `acariciar`.
- **Comprobar:** menú del gatito que se cierra al tocar fuera y no se abre con uno dormido, arropado, botando o saliendo; abanicos de cuenco y plato que se cierran al tocar otro botón de la bandeja (issue 330).

### 6. `useClimaCasa` + `usePortillo` (riesgo bajo; nuevo)

- **Se lleva:** `clima` (261), `climaLienzoRef`, `miranFueraRef` y el efecto de pintar (1153–1174); `portilloRef` y su efecto (1137–1149).
- **Expone:** `{ clima, lienzoRef, miranFueraRef }`; `portilloRef`. `miranFueraRef` lo lee el bucle: se pasa tal cual.
- **Comprobar:** `casaClima=lluvia|nieve|arcoiris` en habitación y jardín (también con la ampliación de la madriguera), cambio de estancia, volver del bosque (el lienzo se repinta: dependencia `enBosque`), gatito moviendo la cola con nieve, portillo cerrado antes del mundo 3 y con el lobo asomando.

### 7. `useRegalosCasa` (riesgo bajo-medio; nuevo)

- **Se lleva:** `regalos`, `premio`, `confeti`, el efecto de 537 y `abrirCaja`.
- **Expone:** `{ regalos, premio, confeti, abrirCaja(), cerrarTarjeta(): Premio | null }`. Colocar el premio (mueble, nido o cueva, 553–571) queda en el componente porque llama a decorar, al bosque, a la madriguera y a la vista.
- **Comprobar:** `?casaRegalo=1&funciones=regalos`: caja, confeti, tarjeta (con movimiento tranquilo, sin espera), colocación de un mueble (la vista va a él), de un nido y de una cueva; siluetas con lazo al decorar.

### 8. `useVistaCasa` (riesgo medio, maquetación; valía en #298, corte 9)

- **Se lleva:** `medidas`, `vista`, `seccionRef`, `visorRef`, `escenaRef`, `deslizRef`, `autoRef`, el `useLayoutEffect` de medir (481–504), centrar al entrar (507–511), `vistaMin/Max/X`, `anchoVisible`, `deslizar`, `quedaIzquierda/Derecha`, `camara`, `fueraDeVista`, `enEscena`.
- **Expone:** `{ medidas, vistaX, anchoVisible, vistaMin, vistaMax, camara, centrar(x), ir(x), desliz: { empezar, mover, acabar }, enEscena(evento), autoRef }`. Las 20 llamadas a `setVista(centrarEn(...))` pasan a `centrar(x)`. `BosqueCasa` sigue recibiendo `medidas` con la misma forma.
- **Ojo:** el bucle de autodeslizar (1441–1458) mueve también el hámster (`jaulaRef.mover`) y el gatito cogido (`llevar`); el hook recibe un `alDeslizar()` que la casa rellena, en lugar de conocer a la jaula.
- **Comprobar:** tableta vertical 800×1280 (tablero encima), 375×812 (bandeja debajo), 740×340 (bandeja al lado), girar, deslizar la habitación hasta la pecera y la jaula, autodeslizar llevando un objeto, un gatito y un hámster al borde, flechas del borde, vista al entrar con un gatito que pide, `&jaula=1`.

### 9. `useMadrigueraVista` y `useBosqueEnCasa` (riesgo bajo-medio; nuevos)

- **`useMadrigueraVista`:** `bajoTierra`, `paso` (lo usa también `deslizar`: se expone `ponerPaso`), `conejosRef`, `abanicoConejos`, `decorandoCuevas`, `parteCueva`, `flechaRef` y su efecto de foco; `bajarConEllos`, `mirarMadriguera`. Necesita `cerrarAbanicos()` y `cerrarMenu()` de fuera.
- **`useBosqueEnCasa`:** `enBosque`, `anuncio`, `turnoAnuncio`, `proximoAnuncioRef`, `sonarAnuncioRef` y el efecto de anuncios; `entrarAlBosque`, `salirDelBosque`. Salir cambia la estancia y la vista: recibe `alSalir(vista)`.
- **Comprobar:** bajar y subir por la flecha, el botón y Escape; «Buscar a los conejos» con bajada sola; decorar cuevas; entrar al bosque por el portillo y por el aviso del animal que pide, aullido y ululato cada 40–90 s, volver al jardín junto al portillo, dormir desde el bosque.

### 10. `useRelojCasa` + `useHoraDeDormir` (riesgo medio; valía en #298, corte 11)

- **`useRelojCasa`:** `nocheReloj`, `horaDeDormir`, `fechaCasa`, `pestanaVisible`, `estuvoOcultaRef` y el reloj de 1281–1303 **partido en dos**: tiempo (avanzar, noche, hora, fecha) y huellas (que usa `sitios` de los andantes y se queda en la zona E). Avisa `alAmanecer()` para encender la lámpara.
- **`useHoraDeDormir`:** `acostando`, `lamparaApagada`, `buenasNoches`, `arropados`; `cambiarLampara`, `terminar`, `tapar`. `empezarADormir` (798–816) sigue en el componente como orquestador: cambia estancia, madriguera, vista, decorar, escondite y andantes.
- **Comprobar:** `casaHora=20`: estrella, mantita a todos, lámpara en la escena y en la bandeja, «¡BUENAS NOCHES!» una vez, salir y volver; ocultar la pestaña un rato y volver (las necesidades se ponen al día y no se guarda con la pestaña oculta); de día la lámpara se enciende; jardín de noche; dormir desde la madriguera (la vista no se queda en x negativas).

### 11. `useAndantes`, solo la interfaz de órdenes (riesgo alto; valía en #298, corte 12)

- **Se lleva:** `andantes`, `estadosRef`, `seVanRef`, `rapidosRef`, `gatitos`, `lista`, `sitios`, `sitioDia/Noche`, `pararGatito`, y las cinco órdenes que sustituyen a los 17 `setAndantes`. El bucle y el efecto de «se van solos» se quedan todavía en el componente.
- **Expone:** `{ andantes, lista, sitios, parar(i), ir(mundo, destino, pose, s, momento, { rapido }), colocar(mundo, punto, pose, hasta), quitar(mundo), acercar(mundos, destinos, s), todosADormir(), seVan, rapidos }`.
- **Comprobar:** todo lo que mueve gatitos: llegada por la puerta, coger y soltar (suelo, bañera, armario, colchoneta, puerta, mueble), dormir, oler mueble y visitante, EN CASA (salidas y entradas deprisa), botar, colarse en el mueble, pelota y pluma.

### 12. `useEscondite` (riesgo medio, tras el 11; nuevo)

- **Se lleva:** `escondite`+`Ref`, `ponerEscondite`, `cucu`, `delEscondite`, `colandoRef`, `esperaColarse`, `colarseRef`, `salirRef`, los seis efectos (990–1056) y `meterEnElMueble`, `salirDelMueble`, `abrirOCerrar`, `sacarADormir`, `cabeEnElMueble`, `esconderConTeclado`.
- **Entrada:** `CasaComun`, las órdenes de `useAndantes` (`colocar`, `ir`), `cogidoRef`, `pendienteRef`, y un `estaLibre(mundo)` para colarse (hoy mira menú, baño, vestidor, botando, saliendo, se van y pelota, 1021–1022).
- **Expone:** `{ escondite, cucu, delEscondite, meter, abrirOCerrar, sacarADormir, cabe, esconderConTeclado }`.
- **Ojo:** el efecto de 1043–1051 depende solo de `andantes` y lee lo demás del render actual; al moverlo, leer `noche`, `gatitos` y `cogidoRef` igual.
- **Comprobar:** abrir y cerrar puertas, meter un gatito (dedo y teclado), cola y maullido dentro, «¡CUCU!» con corazón si tenía ganas, salida sola al minuto (no con un gatito en el dedo), uno que se cuela de día, mandar de paseo al escondido, salida a la hora de dormir.

### 13. `useVisitante` (riesgo medio, tras el 11; valía en #298, corte 13)

- **Se lleva:** `visita`, `reaccion`, `abanicoAmigos`, `visitaPensadaRef`, los cuatro efectos (690–745) y `sobreVisitante`, `tocarVisitante`, `darleDeComer`, `platoConTeclado`, `piesVisitante`, `llamando`. Las transiciones (`llama → dentro → seva`, tiempos) pasan a `casaVisitante.ts` con prueba.
- **Entrada:** `CasaComun`, `fase`, `enJardin`, `noche`, `levelStats`, `onAmistad`, `acercar` de `useAndantes`.
- **Comprobar:** `casaVisita=wolf`: toc toc cada 10 s, ficha del tablero, aviso en el borde, abrir por la puerta y tocándolo, gatitos que lo huelen, saludo, plato con la favorita y con otra, despedida a los 20 s, se va sin comer a los 3 min, foto del jardín con visitante, aviso dentro del bosque.

### 14. `useJardin`, `useQuienEnCasa`, `useDecorar` (riesgo medio, tras el 11; valían en #298, corte 14)

- **`useJardin`:** `estancia`, `botando`+`Ref`, `posadas`, `toqueMariposa`+`toqueAtendidoRef` (y su efecto), `riego`, `luzPuerta`; `cambiarDeEstancia`, `empezarABotar`, `cruzarPuerta`, `mariposasEn`, `tocarMariposa`, `regarMacetero`, `regarConTeclado`, `mariposaConTeclado`.
- **`useQuienEnCasa`:** `eligiendo`, `saliendo`+`Ref`, `esperando`, `llena`; `abrir`, `cambiarDeSitio`, `cerrarEleccion`.
- **`useDecorar`:** `decorando`, `elegido`, `destello`, `meneo`; `alternar`, `elegir`, `ponerVersion` (con `jaulaRef.estrenar`).
- El tablero (`saludo`, `irConGatito`, `tocarFicha`) va con `useJardin`, porque cruza la puerta.
- **Comprobar:** cruzar la puerta (tocándola, con teclado y soltando un gatito), botar, mariposas, regar los tres maceteros; EN CASA con seis o más rescatados; decorar los trece muebles (pecera y jaula incluidas) y el gatito o hámster que va a verlo; ficha del tablero de la otra estancia.

### 15. `usePluma` y `usePelotaCasa` (riesgo medio-alto, tras el 11; nuevos)

- **`usePluma`:** `plumaRef`, `capaPlumaRef`, `descansoRef`, `dedoPlumaRef`, `atraparRef`, `listaRef`, el bucle de `requestAnimationFrame` (1406–1435), `atraparLaPluma`, `plumaConTeclado`. Expone `plumaRef` y `descansoRef` para el bucle, como `useJuegoPelota` expone `enMarchaRef`.
- **`usePelotaCasa`:** envuelve `useJuegoPelota` con `lanzar` (1352–1371), `atraparPelotaRef`, `estanciaPelotaRef`, `pelotaCapaRef` y `dedoPelotaRef`.
- **Comprobar:** pluma con gatitos con y sin ganas, «fiu», atrapar y descanso, teclado; pelota lanzada con impulso, gatito que la persigue, sujeta y empuja, los demás miran, dormidos quietos, cambiar de estancia o decorar a media jugada.

### 16. El bucle dentro de `useAndantes` y el dedo en `useDedoCasa` (riesgo alto; valía en #298, corte 16)

- **Bucle:** 1196–1253 y «se van solos» (1256–1263) pasan al hook. Los diez refs que lee se juntan en una función `quienManda(mundo): "dedo" | "pelota" | "pluma" | "quieto" | null` que la casa rellena.
- **Dedo:** `arrastre`, `cogido`+`Ref`, `pendienteRef`, `dedoCogidoRef`, `llevaHamster`+`Ref`, el efecto de arrastre (1461–1516, sin dependencias: se vuelve a suscribir en cada render y así ve siempre lo último; conservarlo así o pasar a un `ref` de manejadores), `cogerObjeto`, `usarConTeclado`, `empezarDedo`, `moverDedo`, `acabarDedo`, `soltarGatito`.
- **Lo puro:** la cadena de 14 ramas de `acabarDedo` (1627–1648) y la de `soltarGatito` (1682–1704) pasan a `queSeToca(punto, contexto)` y `dondeSeSuelta(punto, contexto)` en `casaInteraccion.ts`, que devuelven una etiqueta (`"flechaSubir"`, `"portillo"`, `"caja"`, `"lampara"`, `"puertasMueble"`, `"pecera"`, `"jaula"`, `"visitante"`, `"mariposa"`, `"puerta"`…), con prueba del orden de prioridad. La casa solo reparte.
- **Comprobar:** lo del 11 más frotar, el temblor de 24 px que no coge, mantener y soltar enseguida, escoba sobre huellas, tocar la lámpara, la pecera (peces y puertas), la jaula, un hámster escapado cogido y llevado al borde, la caja del regalo delante de un gatito, una mariposa delante de un gatito, conejos arriba y abajo.

## Qué del plan de #298 queda

| #298 | Hoy |
|---|---|
| 7. `useTemporizadores` + `useEfimero` + `useRespuestas` | **Hecho** (`0f27d7c`, #309) |
| 8. sonido + hojas + fondo + reloj de animación | **Vale**, partido en los cortes 3 y 4 (más `hojasPelota`) |
| 9. `useVistaCasa` | **Vale** (corte 8), con `alDeslizar` por la jaula y el gatito cogido |
| 11. reloj + hora de dormir | **Vale** (corte 10); el reloj ahora también lleva la visibilidad de la pestaña |
| 12. `useAndantes` (órdenes) | **Vale** (corte 11): 17 escritores en vez de 12 |
| 13. `useVisitante` | **Vale** (corte 13) |
| 14. jardín, quién en casa, decorar | **Vale** (corte 14), más el tablero |
| 16. bucle y dedo | **Vale** (corte 16), con `queSeToca` puro |
| `casaAtender.ts` puro | **Sobra**: los cuidados ya son puros; basta `responderCuidado` local |
| `useEfimero` para la pelota | **Sobra**: la lleva `useJuegoPelota` |
| — | **Nuevos**: 1 (JSX), 2 (pruebas), 5 (tocar fuera, menú), 6 (clima, portillo), 7 (regalos), 9 (madriguera, bosque), 12 (escondite), 15 (pluma, pelota) |

## Lo que no se propone

- Un único `useReducer` para la casa: mezclaría la animación (cada 100 ms) con el guardado.
- Context de React: los hijos son directos; `CasaComun` basta.
- Tocar `BosqueCasa` (1013 líneas): ya está fuera y se comunica por props; partirlo es otra pregunta.
- Cambiar comportamiento a la vez que se parte (por ejemplo, el efecto de arrastre sin dependencias o los 11 efectos con dependencias recortadas): primero mover tal cual; arreglar, en su propia tarea.
