# Super Noa

Juego infantil de plataformas en 2D creado para navegador. Incluye catorce mundos de campaña con tres pantallas cada uno, un desvío acuático de tres pantallas y un reino secreto desbloqueable en las nubes. Hay doble salto, tres vidas, rutas elevadas, 48 insignias coleccionables, puntos de control, cajas de recompensa, precipicios y dieciséis duelos contra guardianes. La aventura continúa tras el castillo por nuevos destinos hasta llegar al Reino de la Música.

Al terminar una pantalla normal, Noa toca un banderín elevado —también puede hacerlo al saltar—, se coloca junto al gatito y aparece una breve celebración antes de continuar.

El mapa de la aventura es un paisaje ilustrado continuo: los caminos dorados muestran los mundos abiertos y la laguna y el reino de las nubes aparecen como desvíos. Toca un lugar para abrir su resumen, consultar medallas y pegatinas, y elegir una pantalla. En móvil, desliza el mapa horizontalmente.

Los objetivos y las pistas del selector de pantallas están ocultos por defecto. Aparecen al mantener el ratón sobre una pantalla durante 0,9 segundos o al pulsar sus estrellas con ratón, pantalla táctil, teclado o mando; pulsar la tarjeta sigue iniciando la partida. Solo se abre una ayuda a la vez. La ayuda incluye llegar a la meta, encontrar cada pegatina, completar la pantalla sin perder vidas y, cuando hay un guardián, conseguir su reto de amistad, junto con una pista del siguiente objetivo pendiente. Las pantallas cerradas no revelan sus pistas. El álbum también indica dónde falta cada pegatina.

Las mecánicas cuentan con sprites originales de sueño y despertar del lobo, flor cerrada/abriéndose/abierta/avisando, puente de pétalos, aire ascendente, viento, lava, agua del valle y del hielo, poza de entrada, barcos voladores, tablones aéreos y niebla. Se cargan solo donde hacen falta y conservan un dibujo provisional visible si la imagen tarda o falla. Los recortes del puente, los tablones y la cubierta del barco mantienen la superficie transitable original; no cambian colisiones, rutas ni tiempos. `node scripts/build-mechanic-sprites.mjs` regenera sus doce sprites transparentes como WebP sin pérdida (con `cwebp`/`dwebp` de libwebp); añade `--check` para verificar los archivos existentes o `--contact-sheet` para generar una vista conjunta.

Los enemigos del volcán, el valle y el hielo usan recortes individuales de su silueta, no mitades iguales de sus atlas compartidos con los jefes. Las hormigas y los caracoles apoyan sus patas en la base de colisión; los dragones terrestres y las salamandras tienen la altura necesaria para llegar al suelo. El volcán incorpora dos, tres y cuatro dragones voladores respectivamente: sus patrullas se declaran en cada pantalla, oscilan suavemente, se detienen con la pausa y dejan libre el camino bajo sus alas. Su sprite original de cuatro poses se genera con `node scripts/build-flying-dragon.mjs` y se comprueba añadiendo `--check`.

En el bosque de los lobos, las señales `ZZZ` indican que puedes pasar sin recibir daño; antes de despertar, cada lobo avisa y después vuelve a patrullar. El valle tiene puentes de pétalos que se abren y avisan antes de cerrarse: siguen siendo transitables durante el aviso y siempre hay una alternativa mediante los saltos originales. En el reino secreto, las columnas de aire señaladas con flechas elevan suavemente a Noa solo dentro de su zona; no permiten volar libremente. Estos ciclos se detienen con la pausa y las reapariciones usan apoyos permanentes.

La primera pantalla del castillo mide 5.200 unidades, un 30 % más que antes, con una cuarta zona de pinchos, más plataformas, manzanas y un cuarto checkpoint. Cada pantalla del mundo tiene dos perritos mecánicos de cobre sujetos a un poste: patrullan, paran y muestran un aviso antes de lanzarse a morder, sin superar el alcance declarado de su cadena. No se derrotan con pisotones ni con lana; hay plataformas para pasar por arriba y checkpoints fuera de su alcance. El ciclo se congela al pausar. Perro, poste y eslabones son sprites originales que se regeneran con `node scripts/build-castle-hound.mjs`; añade `--check` para verificar sus tres WebP.

### Rincones secretos de gatitos

Las pantallas `1-2`, `3-2`, `6-2`, `10-2` y `12-2` esconden una puerta en una plataforma secundaria segura, aproximadamente entre el 27 % y el 32 % del recorrido, fuera de la cámara inicial. De pie delante de ella, pulsa arriba en teclado o mando, o toca «↑ Entrar». Fuera de la puerta, arriba conserva su salto habitual de teclado. Dentro, detén las orejas, la cara y las patitas para formar uno de los tres gatitos del juego: cada tienda usa su propio grupo, siempre con el gatito de su mundo. Las bandas cambian de gatito cada 850 ms, frente a los dos segundos iniciales, y encajan en la figura más cercana al parar. No hay apuestas, coste, límite de tiempo ni pérdida de vidas. Solo hay una partida por recorrido: salir, morir o reaparecer en un checkpoint no recupera la oportunidad; reiniciar la pantalla sí.

Tres partes iguales conceden **Noa Estelar durante 12 segundos** y marcan la tienda como superada; dos iguales conceden **5 segundos**, sin marcarla superada. El resto forma un gatito divertido, sin premio ni castigo. La protección empieza al volver, se congela con la pausa y evita el daño de enemigos y proyectiles, pero no los fosos, el agua mortal ni el suelo de lava. No hay burbuja: pequeñas estrellas doradas, violetas y blancas rodean a Noa, mientras su figura alterna destellos de luz y su color original. Son pulsos locales suaves de 1,5 Hz, sin iluminar toda la pantalla; con movimiento reducido la luz permanece fija. Al terminar conserva el potenciador que Noa ya tenía; perder una vida cancela las estrellas.

La aventura exterior queda congelada durante la visita. El mapa y las tarjetas muestran una puerta pendiente, visitada o superada, sin permitir entrar desde el mapa ni cambiar las medallas, pegatinas o el ranking. Estas marcas se guardan localmente y se borran al reiniciar la campaña. Las explicaciones siguen dentro de las ayudas que se abren al interactuar, no desplegadas permanentemente.

La entrada conserva su tamaño original. Dentro, el minijuego tiene un marco de madera y se integra en la habitación, dejando visibles los muebles laterales y la alfombra, sin desvanecer la ilustración. En móvil vertical se muestra además la habitación completa sobre el minijuego, sin recortarla. Los gatitos siguen siendo grandes y los controles se adaptan a cada orientación.

### Desvíos secretos y atajos

Cinco aventuras opcionales se descubren dentro de las pantallas, no desde un mapa lleno de marcadores cerrados:

| Entrada | Desvío | Mecánica |
| --- | --- | --- |
| `1-1`, rama alta | El molino de las manzanas | Tablones horizontales sobre dos ruedas giratorias; una campana cambia su dirección sin saltos de posición. |
| `2-1`, repisa de niebla | El sendero de las luciérnagas | Luces que se relevan para iluminar las piedras en un bosque nocturno. |
| `2-2`, repisa de la gruta | El túnel del gatito minero | Vagoneta que transporta a Noa sobre raíles; se puede subir y bajar saltando. |
| `6-1`, pasillo alto | La biblioteca de las patitas | Un interruptor de huella despliega y recoge puentes de libros. |
| `11-1`, flor elevada | El jardín de los gigantes | Hojas que descienden con el peso y se recuperan al salir; una regadera hace crecer una plataforma vegetal. |

Al acercarse a la entrada aparece una flecha: ↑, arriba en el mando o el botón táctil permiten explorar. Las señales del escenario son visuales, sin carteles explicativos permanentes. Se puede volver en cualquier momento; la posición, los enemigos, la cámara, los poderes, las cajas y el tiempo del recorrido original quedan congelados y se recuperan al salir. Los cinco desvíos tienen suelo seguro y no añaden guardianes ni insignias obligatorias. Las manzanas recogidas sí cuentan en el total histórico.

El mapa revela únicamente los caminos descubiertos, con un sendero fino discontinuo y su icono, animación breve y marca de completado. Los caminos principales son más anchos y continuos. Los marcadores, senderos y accesos de los paneles permiten repetir cada desvío. Completar las luciérnagas prepara una conexión Manzanos–Lobos y completar el túnel, Gatitos–Castillo: los atajos solo funcionan cuando ambos destinos ya están desbloqueados. No adelantan la campaña ni sustituyen duelos. Sus iconos quedan animados y Noa utiliza esos caminos al viajar entre mundos. La opción de reducir movimiento elimina las animaciones decorativas, no la física de las plataformas.

Los niveles opcionales, rutas, coordenadas y mecanismos viven en `src/game/niveles/detours.ts`; las entradas se declaran en `levels.ts`. `detourMechanics.ts` calcula las superficies y el transporte en el mismo paso fijo del motor. El campo opcional `detours` se guarda bajo la clave habitual y en versión 2, tolera datos ausentes y se borra al reiniciar la campaña. No cambia los treinta niveles de campaña, las treinta y seis insignias ni los límites del ranking. El arte SVG original se carga de forma diferida al encontrar una entrada o visitar el desvío.

`node scripts/build-secret-shop-art.mjs` regenera el arte original de la tienda; `node scripts/build-shop-world-cats.mjs` prepara las cinco hojas pequeñas a partir de los retratos originales de los doce mundos, sin deformarlos ni cortar sus siluetas. Añade `--check` para verificar los archivos. `node scripts/build-star-music.mjs` compone «Brillo de Noa»: 12 segundos originales a 160 BPM, con notas agudas, corcheas y semicorcheas para transmitir que la invencibilidad es breve, sin subir excesivamente el volumen. Requiere Node.js y FFmpeg; `--check` compara la composición reproducible con el MP3. Suena solo durante las estrellas y la música del mundo continúa desde su posición anterior al terminar. En la cueva de hielo, la primera ráfaga termina antes del nuevo rincón de la tienda para que el viento no empuje a Noa al entrar o salir.

## Desarrollo

```bash
npm install
npm run dev
```

## Verificación y GitHub Pages

```bash
npm test
npm run preview:pages
```

La compilación estática se genera en `dist-pages/`. El workflow `.github/workflows/super-noa-pages.yml` comprueba cada pull request (lint, pruebas, tamaños y pruebas en navegador) y, después de cada push a `main`, publica la web en GitHub Pages si todo pasa.

La comprobación `npm test` ejecuta lint, pruebas de lógica y compilación con comprobación estricta de TypeScript. También puedes ejecutar `npm run typecheck` por separado. Las pruebas cubren reglas de movimiento, estructura de niveles y del mapa, checkpoints seguros, objetivos, recursos pendientes, recogidas al terminar, transiciones pausables, guardados antiguos, entrada del mando y recuperación del ranking.

## Controles

- Movimiento: flechas o `A`/`D`.
- Salto y doble salto: pulsa una o dos veces espacio, `W` o flecha arriba.
- Cajas con huella: se abren saltando y golpeándolas desde abajo.
- Bola de lana: `X` o `K`, después de recoger el potenciador de gato de una caja.
- Pausa: `Esc` o el botón del HUD. El juego se pausa automáticamente al ocultar la pestaña, bloquear el dispositivo o perder el foco; al volver, pulsa «Seguir jugando».
- Los cuadros de ajustes, ayuda y colección mantienen el foco dentro, se cierran con `Esc` y devuelven el foco al botón que los abrió. Rendirse en un duelo pide confirmación tanto con mando como con los botones de pantalla.
- Monstruos finales: gana dos rondas de piedra, papel o tijera. Cada derrota puede repetirse gastando una manzana; sin manzanas se reinicia la pantalla, pero no se pierde una vida. También puedes rendirte y volver al mapa.
- Rutas especiales: ramas elásticas en el mundo 1, plataformas de niebla en el mundo 2, aullidos de aviso en el mundo 3, copas altas en el mundo 4, barcos voladores con cañones en el mundo 5 y pasillos con pinchos y perritos encadenados en el mundo 6. En el mundo de los jabalíes hay un bloque secreto elevado que crea una enredadera hacia el Reino Secreto de las Nubes: golpéalo desde abajo y toca la enredadera para elegir ese camino.
- Álbum: hay una pegatina opcional por pantalla de campaña, tres en la laguna y tres en el reino secreto.
- En móvil o tableta aparecen controles táctiles grandes, etiquetados con `IZQ.`, `DER.`, `LANA` y `SALTAR`. Mantén una dirección con un dedo y toca `SALTAR` con otro para hacer el doble salto.
- También se admite un mando mediante Gamepad API. Usa la cruceta o palanca izquierda para caminar y recorrer los menús, `A` para saltar o confirmar, `X`/`B` para lanzar lana, `B` para volver en menús y duelos, y `Start` para pausar o reanudar. En los duelos, la cruceta o palanca elige el gesto y `A` confirma, avanza de ronda, reintenta o continúa.

El progreso y las pegatinas se guardan únicamente en el navegador con la clave `super-noa-progress-v1`. El formato actual es la versión 2 y conserva la lectura de guardados anteriores. Si el navegador bloquea el almacenamiento, el juego sigue funcionando y muestra un aviso de que el progreso podría perderse. Las 36 insignias tienen sprites troquelados propios agrupados por mundo en `public/assets/stickers/`; el mismo dibujo aparece en la pantalla y en el álbum. El estado «Protegida» se reconoce por una burbuja psíquica dibujada alrededor de Noa en todas sus poses.

El tablón ordena por pantallas de campaña completadas, no por los identificadores del agua o del reino secreto. La tarjeta del alias se guarda antes de registrarla para poder reintentar una respuesta perdida sin reservar otro alias. Si el navegador no puede guardarla, no se inicia el registro. Los fallos de envío se muestran como pendientes y se reintentan al recuperar la conexión; nunca impiden leer el tablón ni seguir jugando.

Apuntarse al tablón es opcional y viene apagado: lo enciende una persona adulta en Ajustes, tras la puerta para adultos (una multiplicación sencilla; `puertaAdultos.ts`), y entonces se elige el alias. Nunca se pide un alias antes de jugar. Apagado (`super-noa-tablon-activo` a `0`), no hay botón «🌍 Tablón» en el inicio ni en el mapa y no se envía nada; los dispositivos que ya tenían tarjeta siguen encendidos. La ventana del tablón enseña si el alias está pendiente, rechazado u oculto y con qué nombre lo ven los demás, y deja cambiarlo; si la revisión lo rechazó, al abrir el juego sale una ventana para adultos que pide otro, sin motivo y sin bloquear (con «Más tarde»). El tablón muestra todas las manzanas recogidas, incluidas las de cajas, reintentos y repeticiones; gastar una manzana no reduce este total histórico. «Borrar progreso» reinicia la campaña y la colección, pero conserva las manzanas históricas del alias para seguir sumando; el ranking mantiene sus mejores logros. En guardados anteriores solo se puede recuperar la suma de los mejores resultados conservados, no las recogidas antiguas que nunca se guardaron. También muestra la fecha del último progreso conseguido, no la del último envío: abrir el tablón o sincronizar de nuevo no cambia la fecha. Los registros históricos sin fecha conocida la muestran como desconocida.

La API migra de forma aditiva las columnas `total_apples` y `achieved_at`, admite clientes anteriores y combina contadores sin permitir que un envío antiguo los reduzca. Ordena por pantallas, pegatinas, retos y manzanas; los empates favorecen la fecha de logro anterior conocida. `/health` solo indica disponibilidad cuando responde PostgreSQL con el esquema necesario. La prueba opcional de integración con PostgreSQL utiliza `TEST_RANKING_DATABASE_URL` y crea un esquema de prueba aislado.

**Revisión de alias.** Cada tarjeta tiene un estado de alias (`pending`, `approved`, `rejected`, `hidden`); los alias que ya existían pasan a `pending` sin perder progreso ni puesto. Un filtro automático en `ranking-domain.mjs` rechaza lo obvio (español e inglés, tras quitar tildes, cambiar números y letras de otros alfabetos que imitan letras y juntar espacios) con el código `alias_not_allowed`. El tablón enseña el alias solo si está aprobado, o el aprobado anterior mientras se revisa un cambio; si no, un nombre provisional fijo por tarjeta (animal del juego y número). El propio dispositivo ve su alias y su estado en `GET /v1/device` y lo cambia con `POST /v1/alias`. La revisión usa `RANKING_ADMIN_TOKEN` (al menos 16 caracteres, solo en el entorno del contenedor; sin ella, sus rutas no existen) con `Authorization: Bearer …`: `GET /v1/admin/aliases?status=pending|approved|rejected|hidden|all` y `POST /v1/admin/aliases/approve`, `reject` y `hide` con `{ "ids": [...] }`, y `POST /v1/admin/aliases/approve-all`. La clave se compara en tiempo constante y nunca aparece en registros ni respuestas.

**Página de revisión.** `revision.html`, en el mismo sitio publicado (`…/revision.html`), no se enlaza desde el juego y lleva `noindex`. Se pega una vez la clave de administración, que se guarda solo en ese navegador (`localStorage`) y viaja solo en la cabecera `Authorization`, nunca en la dirección. Tiene pestañas de pendientes, aprobados, rechazados y ocultos, con su fecha y los botones de aprobar, rechazar, ocultar y aprobar todos; avisa si la clave no vale (y la olvida), si el servidor no tiene la revisión activada o si hay que esperar. En desarrollo, `revision.html?servidor=http://localhost:8088` la prueba contra un servidor local (con `RANKING_ALLOWED_ORIGINS` apuntando al servidor de Vite).

El contenedor del tablón debe ejecutar `node server/ranking-supervisor.mjs`. El supervisor comprueba `main` cada cinco minutos (`RANKING_UPDATE_INTERVAL_MS`), valida una versión antes de activarla y conserva la anterior si falla. Solo reinicia el backend si cambia el contenido de `ranking-server.mjs` o `ranking-domain.mjs` (huella SHA-256), no con cada commit. Una versión que no arranca se recuerda en `ranking-release.json` y, mientras haya un backend sano, no se vuelve a probar hasta pasado el doble del intervalo, y luego el doble cada vez, hasta seis horas (o antes, si llega otro contenido). Sin backend sano, el bucle reintenta a los 5 s, 10, 20… hasta el intervalo, y consulta GitHub como mucho una vez por intervalo. Los cambios del propio supervisor requieren actualizar su archivo y reiniciar su proceso Node; no se recrea el contenedor ni se modifican los volúmenes o PostgreSQL. Al pasar de una versión confirmada a otra, borra de `releases/` todas menos la activa y la anterior.

**Configuración del contenedor.**
- `RANKING_ALLOWED_ORIGINS` (por defecto `https://mocheto.github.io`): orígenes separados por comas que pueden llamar a la API. Si el juego se sirve también desde un dominio propio, hay que añadirlo aquí o el tablón no funcionará desde ese dominio.
- `RANKING_TOKEN_PEPPER` **no se cambia nunca**: las tarjetas se guardan como huella de su token con esa pimienta, así que cambiarla deja todas las tarjetas sin valor y nadie puede volver a enviar progreso con su alias. No hay rotación prevista.
- La conexión con PostgreSQL tiene tiempos máximos (3 s para conectar, 5 s por consulta): con la base de datos colgada, las peticiones fallan pronto en vez de acumularse.
- La migración automática solo amplía los máximos de las restricciones (`CHECK`), nunca los estrecha, para que volver a una versión anterior no impida arrancar.
- Los alias admiten letras latinas (con tildes, ñ y ç), cifras, espacio, guion y guion bajo; otras escrituras se rechazan porque tienen letras iguales a las latinas y permitirían suplantar a alguien.

Los gráficos de partida se cargan por mundo y las pantallas grandes se descargan solo cuando hacen falta. Los fondos e insignias usan WebP de alta calidad para reducir la descarga, conservando la transparencia de los atlas. Mientras llega un atlas de enemigos, su silueta permanece visible.

Cada mundo tiene una melodía propia. Las composiciones originales incluyen el bosque de manzanos, los jabalíes, el reino secreto, Navidad, el desierto, el tren, el reino celeste y las aventuras posteriores; las tres pistas CC0 también se asignan una sola vez. La música conserva su posición al pausar, silenciar o ajustar el volumen. Para regenerar las composiciones sintetizadas se necesita FFmpeg:

```bash
node scripts/build-adventure-music.mjs
node scripts/build-adventure-music.mjs --check
```

Los cañones, sus bolas, los puntos de control y los banderines usan sprites propios en `public/assets/sprites/`.

## Organización del código

- `src/App.tsx` coordina pantallas, HUD, música y pausa automática; `src/game/comun/music.ts` gestiona las pistas de audio; `src/game/progreso/progress.ts` lee, valida y guarda el progreso y `storage.ts` protege todo acceso al almacenamiento local.
- `src/game/partida/GameCanvas.tsx` coordina la partida. `rendering.ts` dibuja los mundos, `assets.ts` carga y reutiliza los recursos de cada mundo, `input.ts` gestiona teclado y tacto, y `gameLoop.ts` ejecuta la física en pasos constantes de 60 Hz.
- `src/game/niveles/levels.ts` mantiene los niveles y sus rutas especiales de forma declarativa; `routes.ts` resuelve el avance de campaña. `WorldMap.tsx` dibuja la interfaz interactiva sobre la ilustración original optimizada `public/assets/worlds/noa-adventure-map-v2.webp`; `worldMapData.ts` define lugares y caminos.
- `src/game/secretShop.ts` y archivos relacionados (`secretShopGame.ts`, `secretShopRuntime.ts`, `secretShopCats.ts`, `secretShopProgress.ts`, `SecretShop.tsx`) gestionan la tienda secreta con minijuego de gatos; `secretDoors.css` y `secretShop.css` contienen sus estilos.
- `src/game/detour*.ts` y `detours.css` codifican los desvíos secretos y su progreso; `starPowerVisuals.ts` renderiza los efectos de protección estelar.
- `src/game/duelos/santaBattle.ts` y archivos relacionados (`santaBattleAssets.ts`, `santaBattleRendering.ts`, `SantaBossBattle.tsx`) gestionan la batalla navideña contra Papá Noel.
- `src/game/duelos/BossBattle.tsx`, `src/game/duelos/GuardianMiniGame.tsx` y `src/game/duelos/guardianGames.ts` implementan los duelos de piedra, papel y tijera.
- `src/game/duelos/chainGuardians.ts` y `src/game/partida/mechanicSprites.ts` controlan perritos encadenados y sprites de mecánicas.
- `src/game/progreso/stickers.ts` cataloga las insignias; `src/game/partida/worldEnemySprites.ts` define los sprites troquelados por mundo; `src/game/partida/worldMechanics.ts` gestiona las mecánicas por mundo.
- `src/game/ranking*.ts` implementa el tablón mundial con alias, envío, recuperación y onboarding.
- `src/game/partida/levelTransition.ts`, `src/game/levelSelectCard.tsx` y `src/game/niveles/levelObjectives.ts` gestionan transiciones, tarjetas del selector y pistas.
- `src/game/touchControls.tsx`, `src/game/partida/TouchControls.tsx`, `src/game/interfaz/Dialog.tsx`, `src/game/interfaz/GameAssetIcon.tsx` y `src/game/interfaz/PixelIcon.tsx` aportan controles móviles, diálogos e iconos.
- `gamepad.ts`, `menuGamepad.ts` y `duelGamepad.ts` interpretan el mando durante la partida, menús y duelos.

## Licencias

El personaje, los doce monstruos finales, los gatitos de recuerdo, los escenarios, el código y los efectos sintetizados se crearon para este proyecto. La música reutilizada de los primeros mundos procede de “Platformer Chiptunes”, de Guy G. Gamerson, publicada bajo CC0; las pistas originales conservan su atribución. Consulta [CREDITS.md](CREDITS.md).
