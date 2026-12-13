# Más animales en el bosque de la casa

Especificación del mapa [«Más animales y Noa dentro de la casa de los gatitos» (#583)](https://github.com/Mocheto/super-noa/issues/583). Las decisiones y su porqué están en sus issues (#584, #585 y #587 a #592). Amplía [el bosque](bosque.md): lo que aquí no cambia sigue como está. Noa en la casa va en [su especificación](noa.md). **Construido** (13-12-2026): el claro como centro y las pantallas de lobitos y zorritos, con el escondite, la linterna y el coro (#603); los ciervos, con su prado, el aro, el gran salto y sus escenas (#604); los osos, con el panal, la Reina Melisa, la miel, el tronco, el baile, el abrazo y sus escenas (#605); las tortugas y el águila (#606); la visita de un vecino (#607).

El boceto aceptado está en la rama `boceto/mas-animales` (`prototypes/casa-mas-animales-boceto.html?salidas=A`); sus fondos son recortes y sus dibujos, de relleno: vale la disposición, no el arte. Vocabulario en `GLOSSARY.md`, «Casa de los gatitos».

Las medidas y los detalles marcados con † no se decidieron uno a uno: se fijan aquí y se pueden cambiar al construir.

## Animales nuevos

| Nombre | Id† | Especie | Favorita | Juego | Truco (2 corazones) | Llega al completar |
|---|---|---|---|---|---|---|
| Castaña | `castana` | cierva | piña | aro de flores | el gran salto | mundo 6 |
| Trébol | `trebol` | cervatillo | seta | aro de flores | el gran salto | mundo 6 |
| Mora | `mora` | osa | miel | tronco rodante | el baile | mundo 11 |
| Turrón | `turron` | osezno | miel | tronco rodante | el baile | mundo 11 |

Son animales del bosque como los que ya hay: comer, mimos y jugar con los mismos números, corazones, pañuelo y fiesta con 5, sin baño ni cogerlos.

Reactivos, sin cuidados ni nada guardado: las dos **tortugas** del estanque, el **águila**, y la **Reina Melisa** con sus abejas.

## El claro, ahora centro

Se quedan el roble con la flecha a las copas, los sitios para recoger, el estanque y la cesta. La guarida y el tronco se van a sus pantallas.

| Salida | Dónde† | Hasta que llegan |
|---|---|---|
| Lobitos | flecha con cara y «LOBITOS» en el borde izquierdo de la vista | abierta desde que se abre el portillo (mundo 3) |
| Zorritos | flecha con cara y «ZORRITOS» en el borde derecho de la vista | tapada con hiedra hasta el mundo 12 |
| Ciervos | hueco entre los árboles del fondo, hacia x = 315 | tapado con hiedra hasta el mundo 6 |
| Osos | hueco entre los árboles del fondo, hacia x = 940 | tapado con hiedra hasta el mundo 11 |

- Las dos flechas de los lados van fijas a la vista: se ven se haya deslizado donde se haya deslizado†.
- Los sitios para recoger siguen donde están, aunque ya no haya guarida ni tronco al lado.
- El portillo sigue llevando al claro. Cuando alguien acaba de llegar, su salida brilla; la ventana común de las llegadas sale la primera vez que se entra en su pantalla†.
- El bocadillo de «pide» del portillo lleva directo a la pantalla del animal (el de Ulu, a las copas; los de la alcoba de Noa no tienen que ver).
- Las partidas guardadas no cambian: llegadas, corazones y trucos se conservan; solo cambia dónde se ve a cada uno.

## Las cuatro pantallas

Cada una es una vista del bosque con su fondo de 1280 × 540, con todo lo que se toca en los 720 px del centro†, como las copas: en la tableta vertical no hace falta deslizar. Abajo a la izquierda, el botón para volver al claro.

| Pantalla | En la escena | Bandeja (además de cesta, estrella y marco) |
|---|---|---|
| Lobitos | la guarida de piedra | palo y, hasta el mundo 12, lupa |
| Zorritos | el tronco hueco y el montón de hojas | pelota (de día) y lupa |
| Ciervos | prado con flores | aro de flores |
| Osos | árbol con el panal, la Reina Melisa y el tronco rodante | — |

La bandeja del claro se queda con la cesta, la estrella, el marco y la vuelta al jardín; de noche, además, la linterna. La de las copas no cambia.

El **tablero de fichas** es el mismo en el claro, las copas y las pantallas: todos los animales que han llegado, tres por fila†. Al tocar una ficha se va a su pantalla y la vista a él.

## Ciervos

- Cuidados como los lobitos: caricia desde el menú y comida de la cesta.
- **Aro de flores:** Noa lo arrastra desde la bandeja, lo deja en el prado y el ciervo con ganas de jugar lo atraviesa de un salto. Varias veces cuentan como un juego, como el palo†.
- **Trébol** sigue a su madre y, si Noa toca a Castaña, la imita.
- **Gran salto:** con estela de pétalos.
- Duermen juntos de noche; mismo clima y fotos que los cachorros.
- **Escenas:** carrera de saltos, una mariposa que se posa en el hocico de Trébol, siesta juntos y saludo al entrar Noa.

### Corona, arroyo y «¡Ven!»

Especificación del mapa [«Más acciones para los ciervos del bosque» (#610)](https://github.com/Mocheto/super-noa/issues/610); las decisiones están en #611 a #614 y el arte, en [`docs/art/casa-ciervos-acciones-v1.md`](../art/casa-ciervos-acciones-v1.md). Las medidas son px de escena (1280 × 540).

Para las tres: cuentan como mimos o juego para los corazones, no traen necesidades nuevas, nunca hay «ahora no» y no se guarda nada en la partida.

**Corona de flores**

- En el prado hay tres margaritas grandes delante (x ≈ 420, 640 y 860†), pintadas por delante de los ciervos para que siempre se puedan tocar. Noa las toca una a una (quedan en capullo) y con la tercera se teje la corona; vuelven a abrirse.
- La corona suelta aparece en la bandeja, junto al aro. Solo hay una suelta a la vez.
- Se arrastra a Castaña o a Trébol; cada uno puede llevar la suya. Cuenta como una caricia y ladean la cabeza entre pétalos.
- La llevan hasta que Noa sale del bosque, también al cambiar de pantalla. Sale en las fotos.
- De noche se les puede poner dormidos sin despertarlos; con lluvia o nieve sigue habiendo flores.
- Escena (solo de día): a veces la de Trébol le resbala sobre un ojo, sacude la cabeza y Castaña se la coloca con el hocico.

**Arroyo**

- Franja de agua de lado a lado, entre el seto y las flores, pintada en el fondo (centro en y ≈ 408†).
- Tres sitios: la orilla de piedras (x = 420, beber), el agua ancha (x = 640, chapotear) y el paso entre juncos (x = 870, saltar).
- Va el ciervo libre más cercano; si es Castaña, Trébol la sigue y la imita. Chapotear y saltar cuentan como juego; beber es solo un gesto.
- No responde mientras el aro está puesto o saltan, y al revés. Sobre el agua el salto es el normal.
- Escena (solo de día y con buen tiempo): a veces Trébol salta corto, cae al agua y al sacudirse salpica a su madre.
- De noche brilla la luna y tocarlo solo hace ondas, sin despertarlos. Con lluvia, ondas de gotas. Con nieve se hiela: al beber rompen el hielo con la pezuña, al chapotear resbalan sin caerse y el salto no cambia.

**«¡Ven!»**

- Noa pone el dedo en un ciervo y lo mueve: van en fila, Castaña delante y Trébol detrás, por la hierba de delante del arroyo (x 330–950, y 455–535) sin cruzarlo. Tocar sin mover sigue abriendo el menú.
- Al levantar el dedo se paran, miran, dan un saltito y Trébol choca suave con su madre. Un paseo de unos segundos cuenta como juego†.
- El menú de cada ciervo tiene «¡VEN!», que hace solo un paseo de ida y vuelta (también es la alternativa con teclado).
- No empieza de noche, con el aro puesto, en el gran salto ni con alguien en el arroyo. Si hay una escena suelta, el dedo la corta.
- Con movimiento tranquilo siguen el dedo andando, sin saltito ni choque al parar.

## Osos

- **Panal:** Noa lo toca y Melisa deja un tarrito. Noa lo arrastra a un oso. Uno cada vez, sin guardarse y sin ocupar sitio en la cesta†. Sin hambre (o dormido) dice «ahora no» y el tarrito se va a los pocos segundos; el panal deja otro.
- La miel es la favorita de los dos; con hambre, lo de la cesta también les vale†.
- **Melisa** es la de «La abeja ninja». Al tocarla saluda y baila; no hay duelo en la casa.
- **Tronco rodante:** está en la escena†. Noa lo empuja con el dedo y el oso se sube y camina haciendo equilibrio. No se cae ni se hace daño.
- **Baile:** de pie, se balancean y dan una vuelta.
- **Abrazo:** si Noa toca a Mora, Turrón corre a ella y se abrazan.
- **Escenas:** rascarse la espalda en el árbol, las abejas en la nariz de Turrón hasta que estornuda (nunca pican), siesta juntos y saludo.

## Lo que hacían lobitos y zorritos juntos

- **Pilla-pilla mixto:** desaparece. El de los dos lobitos sigue en su pantalla.
- **Escondite:** en la pantalla de los zorritos, con su lupa. Hasta el mundo 12 es cosa de los lobitos, en la suya. Cada pantalla usa sus escondites (tronco y montón de hojas, o cueva; más arbusto y árbol†). Construido: lobitos en la cueva, el arbusto y el pino; zorritos en el tronco, el montón de hojas y el arbusto.
- **Coro de la luna:** hay luna en el claro, lobitos y zorritos. Aúllan los de esa pantalla; en el claro solo se oyen aullidos lejanos.
- **Linterna:** sigue en el claro y las copas, y también en las pantallas de lobitos y zorritos para que un cachorro alumbrado abra un ojo†. Los animalitos de los ojos brillantes salen solo en el claro y las copas.
- **Noche:** cada uno duerme en su pantalla. Ulu sigue bajando a la rama del claro.

## Visita de un vecino

- Como mucho una por visita al bosque: un animal de otra pantalla (menos Ulu) entra por el sendero, juega unos 20 s con quien vive allí y se vuelve.
- Solo se mira, de día, y cuenta para «nunca dos cosas a la vez».
- Las escenas de cada pantalla respetan las reglas de [los turnos](bosque.md#turnos-nunca-dos-cosas-a-la-vez).
- En el claro no hay escenas nuevas entre ranas, tortugas y águila.

Construido†:

- Solo a las cuatro pantallas (en el claro no vive nadie), tras 14–24 s en una y con alguien allí que no pida. Quien visita tampoco pide nada.
- Entra andando desde fuera de la vista (unos 4 s), saluda, corre con los de allí (20 s en total) y se vuelve. Con mal tiempo corren menos; con movimiento tranquilo aparece a su lado, juega sin desplazarse y desaparece.
- No se toca: sin botón, bocadillo ni rótulo (un aviso para lectores de pantalla dice quién viene). Sale en las fotos.
- Lo que pide Noa hace que se vuelva; cambiar de pantalla o hacerse de noche la acaba. En cualquier caso no vuelve a haber otra en esa visita.

## Tortugas

- Dos en el estanque: una en la orilla (toma el sol y pasea despacio; ocupa el sitio que hoy tiene una rana, y las ranas se reparten los nenúfares) y otra en el agua (nada en círculos y a veces se zambulle dejando burbujas, con un chapoteo suave). No salen nunca.
- Al tocarlas se esconden en el caparazón: la de la orilla asoma al rato; la de agua se hunde y sale cerca de los juncos. Con botón accesible y sin límite; no cuentan para «nunca dos cosas a la vez».
- De noche (y con la estrella y el coro) duermen con «zzz»; con lluvia siguen igual; con nieve se esconden y asoma un ojo.
- Sin nombre, rótulo, tablero ni linterna. En las fotos salen en una pose fija si están en el encuadre.

## Águila

- Desde el mundo 5. De día, cruza el cielo del claro y de las copas cada 20–40 s† y a veces se posa en la punta de un pino.
- Al tocarla hace un rizo y deja caer una pluma que se va flotando. Los demás la saludan y Ulu la mira girando la cabeza. Nunca caza.

## Teclado, fotos, música y web

- Escape: de una pantalla o de las copas al claro, y del claro al jardín. Salidas, panal, tronco, aro, Melisa, tortugas y águila tienen su botón accesible.
- El marco hace fotos de las cuatro pantallas; `FotoCasa` admite las vistas `lobitos`, `zorritos`, `ciervos` y `osos`†.
- La música del bosque es la misma en todas. Sonidos nuevos por código: berrido de cervatillo, gruñido suave, zumbido, chapoteo y chillido del águila†.
- En la web, `?prueba=casa&bosque=1&pantalla=osos` abre una pantalla†.

## Lo que se guarda

`casa.bosque.animales` y `fiestas` admiten `castana`, `trebol`, `mora` y `turron`. Nada más: ni el tarrito, ni el aro, ni las visitas. Sigue siendo opcional y tolerante a campos ausentes.

## Fuera

- Que los gatitos o Noa entren en el bosque.
- Ciervos y osos en el escondite, la linterna o el vuelo de Ulu.
- El arte: los prompts están en [`docs/art/casa-mas-animales-v1.md`](../art/casa-mas-animales-v1.md).
