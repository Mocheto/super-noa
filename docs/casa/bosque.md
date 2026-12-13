# El bosque de la casa

Especificación del mapa [«El bosque de la casa: lobitos, zorritos y el búho de las copas» (#519)](https://github.com/Mocheto/super-noa/issues/519). Las decisiones y su porqué están en sus issues (#521, #522, #523, #524 y #525); aquí queda lo que hay que construir. El boceto está en la rama `boceto/bosque` (`prototypes/bosque-boceto.html?variante=A`); sus dibujos son provisionales. El vocabulario está en `GLOSSARY.md`, sección «Casa de los gatitos».

La ampliación con ciervos, osos, tortugas y águila, que reparte a los animales en pantallas y deja el claro de centro, está en [`mas-animales.md`](mas-animales.md) (sin construir).

Desde el 13-12-2026 el claro es el centro y los lobitos y los zorritos viven en sus propias pantallas: lo que cambia está en [más animales](mas-animales.md).

## Los animales del bosque

| Nombre | Id | Especie | Color | Favorita | Juego | Llega al completar |
|---|---|---|---|---|---|---|
| Nube | `nube` | lobito | gris claro | piña | palo | mundo 3 |
| Carbón | `carbon` | lobito | gris oscuro | bellota | palo | mundo 3 |
| Chispa | `chispa` | zorrito | naranja | seta | montón de hojas | mundo 12 |
| Mandarina | `mandarina` | zorrito | naranja oscuro | bellota | montón de hojas | mundo 12 |
| Ulu | `ulu` | autillo (búho) | marrón | bellota | pluma | mundo 4 |

- Son mascotas propias del bosque: no son el lobo amigo del mundo 3, ni visitantes, ni cuentan para los corazones de la pestaña Amigos.
- Son cachorros en pixel art del estilo y del tamaño de los gatitos. Hay una hoja de animaciones por especie y los de cada pareja se distinguen por la paleta. No llevan ropa ni complementos.
- La hoja de Ulu tiene estas animaciones: dormido, despertando, girando la cabeza, ululando, comiendo y aleteando.
- Los gatitos no entran en el bosque ni en las copas.

## Sitio y medidas

Variante **A, «Portillo y claro»**:

- **Ampliación del jardín:** 360 px a la derecha (x de 1280 a 1640). La pared y la valla siguen y, en medio (hacia x = 1460), hay un portillo de madera entre dos pinos con un sendero de tierra. Nada de lo actual se mueve y la madriguera sigue a la izquierda.
- **Claro:** una estancia nueva, `bosque`, de 1280 × 540 que se desliza como el jardín.
  - Guarida de piedra de los lobitos a la izquierda (x ≈ 300).
  - Tronco hueco caído de los zorritos a la derecha (x ≈ 990).
  - El roble de Ulu en medio (x = 640), con la flecha hacia arriba al lado.
  - Un botón con la casa, a la izquierda, para volver al jardín.
- **Copas:** un corte de 720 × 540 por encima del claro (y de -540 a 0), centrado en el roble, que cabe en la tableta vertical sin deslizar de lado. Lleva el nido en la horquilla del tronco, una rama larga abajo para la ardilla, pajaritos entre el follaje y la flecha hacia abajo.

## Portillo y llegadas

- Antes de completar el mundo 3, el portillo está cerrado con hiedra: no se toca y no hay anuncios.
- Al completar el mundo 3, el portillo brilla. Al tocarlo se pasa al claro con un fundido y Nube y Carbón llegan con la ventana común de las llegadas.
- Hasta el mundo 12, el tronco de los zorritos está vacío; al completarlo llegan Chispa y Mandarina.
- Ulu llega al completar el mundo 4, la primera vez que se sube a las copas. Antes, la flecha hacia arriba ya se ve y el nido está vacío.
- Una partida que ya tenga varios de esos mundos completados recibe a todos los que tocan en su primera visita.

## Anuncios en el jardín

- Con el portillo abierto y el jardín a la vista, cada 40 a 90 s pasa una de estas cosas: el lobo asoma entre los pinos unos 3 s (con fundido), se oye un aullido («AUUU») o se oye un ululato («UH-UH»). De noche hay más ululatos.
- Al tocar al lobo que asoma, se esconde y nada más.
- Si un animal del bosque **pide** y Noa está en el jardín, sobre el portillo sale un bocadillo pequeño con su cara. Al tocarlo se entra en el bosque y la vista va hasta él. En la habitación no sale nada.

## Cuidados

- Necesidades **comer, mimos y jugar** con el motor de `casa.ts` y los mismos números que los gatitos:
  - pide a las 6, 8 y 10 h;
  - «se nota» a la mitad;
  - las horas no cuentan de 21 a 8 h y no pasan de 48 h.
- Corazones: dos al día como mucho y mejor amigo con cinco. Sin baño ni huellas.
- Al tocar a un animal sin mover el dedo sale el menú con ACARICIA. No se cogen ni se arrastran.
- **Comer:** se arrastra una cosa de la cesta hasta el animal.
  - Con hambre, cualquier comida da su corazón y gasta una de la cesta.
  - La favorita da además «¡ÑAM!» y queda descubierta.
  - Sin hambre dice «ahora no» y no se gasta.
- **Jugar:**
  - **Lobitos, el palo:** se arrastra desde la bandeja y se lanza; el lobito lo trae en la boca y lo deja a los pies.
  - **Zorritos, el montón de hojas o la pelota:** se toca el montón de hojas secas y el zorrito salta de cabeza dentro y sale con hojas encima; o se arrastra la pelota de la bandeja y se suelta con el impulso del dedo: bota y rueda, y el zorrito con ganas de jugar corre, se agazapa, salta, la sujeta y la empuja, como los gatitos (la física y las fases son las de `casaPelota.ts`). Cada vez que la atrapa cuenta como un juego. De noche no sale. Los lobitos siguen con el palo.
  - **Ulu, la pluma:** se arrastra delante de él y la sigue girando la cabeza. Una vuelta entera hace que gire la cabeza del todo, ulule y aletee.
  - En los tres juegos hacen falta varias veces para que cuente, como los lanzamientos de la pelota.
- **Al comer** mastica unos 2 s con la comida delante, migas y «¡ÑAM!» si es su favorita, y después se pone contento con su corazón. Soltar comida (o acercar la pluma) a Ulu dormido lo despierta.
- **Ulu de día** duerme con zetas. Al tocarlo abre los ojos y se despereza, y se queda despierto unos 30 s para que se le cuide. Luego se vuelve a dormir.

## Recoger y la cesta

| Cosa | Sitios en el claro | En las copas |
|---|---|---|
| Bellota | dos, bajo el roble | uno, en una rama |
| Seta | una junto a la cueva y otra junto al tronco | — |
| Piña | dos, bajo el pino de la derecha | — |

- Se tocan y saltan en arco a la cesta de la bandeja, con un sonidito.
- Cada sitio vuelve a tener su cosa 3 minutos después de recogerla, con el reloj real, y crece con una pequeña animación. Al entrar está listo todo lo que ya tocaba. Los sitios no se guardan.
- La cesta tiene tres contadores, con 5 de cada cosa como mucho. Con 5 de una cosa, esa cosa deja de salir en el claro y en las copas hasta que se gasta alguna. La cesta se guarda.
- Si de una cosa no queda nada, sale apagada con un 0. Al tocarla brillan los sitios donde la hay y, si ninguno está listo, el más cercano a volver a salir enseña un brotecito.
- De noche se puede recoger igual, y las cosas brillan un poco.

## El nido de Ulu

- Tiene dos partes con cinco versiones cada una:
  - **lecho:** ramitas, paja, musgo, plumas u hojas de otoño;
  - **adorno:** flores, bayas, cintas, piñitas o estrellitas.
- Se decora como la pecera y la jaula: con la flor de la bandeja de las copas, el nido brilla y la bandeja enseña las versiones. Al cambiar algo, Ulu lo estrena acomodándose.
- Las versiones entran en los regalos de la casa como un mueble más, con siluetas y lazo mientras falten. La primera de cada parte viene de serie.

## Avellana y los pajaritos

- **Avellana, la ardilla traviesa:**
  - Mientras Noa está en las copas, como mucho una vez por visita, cruza la rama y se lleva una cosa de la cesta.
  - Si se la toca antes de que se esconda, dice «¡PILLADA!» y la devuelve.
  - Si no se la pilla, a los 20 s deja lo robado en la rama para recogerlo, así que no hay castigo.
  - Con la cesta vacía no roba. No se cuida ni se guarda.
- **Pajaritos:** tres que revolotean entre el follaje de día. Al tocar uno se va volando con un pío y vuelve al rato. De noche no salen.

## Bandeja y tablero

- **Bandeja del claro:** bellota, seta y piña (la cesta con sus contadores), palo, pelota (si hay zorritos y es de día), estrella de dormir (desde las 19 h), marco de fotos y vuelta al jardín.
- **Bandeja de las copas:** bellota, pluma, la flor para decorar el nido, marco y bajar.
- No hay cuenco, pelota, escoba, regadera ni caña.
- **Tablero de fichas:** en el claro y en las copas muestra a los animales del bosque en lugar de los gatitos. Cada ficha lleva su cara, lo que pide y sus corazones. Al tocarla, la vista va hasta él; la de Ulu sube a las copas.

## Noche y clima

- **La estrella** del bosque hace de noche en toda la casa sin que Noa salga del bosque. Los gatitos van a su cama y los animales del bosque a su guarida: los lobitos acurrucados en la cueva y los zorritos dentro del tronco.
- Ulu se despierta solo a la hora de dormir de la casa: ojos brillantes y algún ululato.
- Los animales del bosque no se arropan ni cuentan para «¡BUENAS NOCHES!».
- **De noche, en el claro:**
  - siete luciérnagas por código, luna y estrellas;
  - una luz cálida y suave en la cueva y el tronco;
  - sin farolillos.
- **Coro de la luna:** tocar la luna hace un coro de aullidos de 3 s. Los lobitos y los zorritos se despiertan, aúllan y se vuelven a dormir, todas las veces que Noa quiera.
- **Clima:** el mismo del día que la casa (`casaClima.ts`).
  - La lluvia y la nieve caen en el claro y en las copas, y el arcoíris sale en el cielo del claro.
  - Con lluvia o nieve, los lobitos y los zorritos pasean más cerca de su guarida y Ulu se esponja.

## Fotos

- El marco hace fotos del claro y de las copas.
- `FotoCasa` guarda, de forma opcional y tolerante:
  - la estancia `bosque` y la vista `claro` o `copas`;
  - cada animal con su pose;
  - el nido, el clima y si es de noche.
- `casaFotoArte.ts` vuelve a dibujarlas, con la ardilla y los pajaritos en una pose fija si están en la vista.
- Van con las doce últimas fotos de la casa y se ven en la pestaña FOTOS.

## Música y sonidos

- El bosque tiene una pista propia, tranquila y generada por código, por el mismo bus y con el volumen de la música. De día lleva pajaritos de fondo; de noche, grillos y algún ulular. Calla al salir del bosque.
- Sonidos cortos por código, en `casaSonido.ts`:
  - aullido de cachorro, gañido de zorrito y ululato;
  - chillido de la ardilla;
  - «pop» al recoger y crujido de hojas.

## Teclado y resto de la casa

- Escape baja de las copas al claro y del claro vuelve al jardín. Las flechas deslizan la vista.
- Los animales, el nido, la ardilla, la luna y los sitios para recoger tienen su botón accesible.
- Mientras Noa está en el bosque, los gatitos siguen en su estancia y sus necesidades corren igual. Si llama un visitante, su aviso tocable sale en el borde, y los regalos se siguen abriendo en la habitación.
- En la web:
  - `?prueba=casa&bosque=1` abre el claro, y `&copas=1`, las copas;
  - `casaHora` y `casaClima` funcionan también en el bosque.

## Lo que se guarda

Campo opcional `casa.bosque` del progreso (formato `version: 2`, tolerante a campos ausentes):

```ts
bosque?: {
  animales?: Partial<Record<"nube" | "carbon" | "chispa" | "mandarina" | "ulu", {
    necesidades: { comer: number; mimos: number; jugar: number };
    corazones: number; corazonesHoy: number; dia: string; lanzamientos: number;
    favoritaDescubierta: boolean;
  }>>;
  cesta?: { bellota: number; seta: number; pina: number }; // 0–5 cada una
  nido?: { lecho: number; adorno: number };                  // versión 0–4; si falta, la 0
};
```

No se guardan los sitios para recoger, Avellana, los pajaritos ni los anuncios.

## Fuera de este mapa

- Que los gatitos entren en el bosque o en las copas.
- Baño y huellas de barro para los animales del bosque.
- Seguir el rastro de un zorrito escondido.
- El estanque con ranas: [Idea: estanque con ranas en el bosque](https://github.com/Mocheto/super-noa/issues/520).

## Mejoras

Especificación del mapa [«Mejoras del bosque: vida, vuelo de Ulu, trucos, escondite y linterna» (#539)](https://github.com/Mocheto/super-noa/issues/539). Las decisiones están en #540 a #545; el boceto, en la rama `boceto/bosque-mejoras` (`prototypes/bosque-mejoras-boceto.html?variante=A`). El arte, en [`docs/art/casa-bosque-mejoras-v1.md`](../art/casa-bosque-mejoras-v1.md); con el arte ya montado (`prototypes/tools/casa-bosque-mejoras-recorte.py`). **Construidas** (30-11-2026).

### Turnos: nunca dos cosas a la vez

- Escenas, escondite, vuelo de Ulu, bajada a la rama y fiesta se esperan unos a otros. Avellana tampoco empieza con Ulu volando.
- Nada automático empieza con el menú de un animal abierto ni mientras Noa arrastra algo.
- Lo que pide Noa (tocar a un animal, la lupa, la linterna) corta la escena en curso. Lo automático que no ha podido salir espera.
- Los anuncios del jardín no cambian.

### Escenas entre los animales

| Escena | Quién | Qué pasa |
|---|---|---|
| Pilla-pilla | los lobitos; a veces un lobito y un zorrito | uno corre detrás del otro, ida y vuelta, y saltan al pillarse |
| Mariposa (de día y sin lluvia ni nieve) | un zorrito | la persigue y salta a por ella |
| Coro pequeño | los lobitos | uno aúlla y el otro contesta |
| Siesta juntos | una pareja | se acurrucan y salen zetas |
| Saludo | los despiertos, al entrar Noa | corren hacia delante y dan saltitos |

- El saludo al entrar, la primera escena a los 8 s y después cada 20–40 s; unos 5 s cada una.
- Normalmente por parejas de especie. Antes del mundo 12 solo están los lobitos.
- Quien pide (comer, mimos o jugar) no entra: se queda quieto con su bocadillo.
- Solo se miran: ni corazones ni premio. Cada una tiene un sonido corto y bajito, sin rótulo.
- De noche no hay escenas (sigue el coro de la luna). Con lluvia o nieve, cerca de las guaridas.
- Poses actuales; la mariposa, por código como la del jardín.

### El vuelo de Ulu

- Tocar a Ulu despierto saca el menú con ACARICIA y un botón con un ala. Dormido no sale: al tocarlo se despierta como ahora (30 s).
- Vuela una vuelta amplia por las copas de unos 6 s, los pajaritos se apartan y vuelve al nido ululando. Sin límite y sin corazones.
- De noche, a veces baja solo a una rama baja del roble, en el claro, unos 30 s (a esa hora los cachorros duermen). De día no baja. Subir a las copas la termina.
- En la rama se le acaricia y se le da de comer como en el nido; la pluma sigue siendo de las copas.
- La primera vez de cada visita que Noa está en las copas de noche, da una vuelta de saludo.
- Con lluvia o nieve vuela igual. Suenan un aleteo suave y el ululato. Con movimiento tranquilo, fundido de salida y vuelta en lugar del recorrido. Una foto durante el vuelo lo guarda volando.
- Hoja de perfil con cuatro cuadros de aleteo y uno de planeo.

### Trucos y mejor amigo

- Lobitos, **la pata**; zorritos, **la voltereta**; Ulu, **cabeza loca** (gira la cabeza a un lado y a otro y ulula).
- Se aprende con **2 corazones**, con una tarjeta pequeña «¡SABE UN TRUCO!».
- Botón de estrella en el menú, junto a ACARICIA (Ulu: caricia, ala y estrella). Antes de aprenderlo no sale; dormido tampoco. Sin límite y sin corazones.
- Si los dos de una especie lo saben, una de cada tres veces el otro lo copia a la vez.
- Con **5 corazones**, fiesta una vez por animal: unos 6 s de confeti, los despiertos saltan, aúllan o ululan y tarjeta «¡MEJOR AMIGO!».
- El mejor amigo lleva siempre un pañuelo de su color (por código) y su truco sale con estrellitas, además de la corona de su ficha.
- La fiesta espera a que su animal esté despierto: la de un lobito o un zorrito no empieza de noche.
- Con corazones ya ganados: con 2 o más saben el truco desde el principio; con 5 reciben la fiesta en la primera visita.
- Arte: la pata, dibujo nuevo (Carbón, con la paleta); la voltereta, girando el dibujo actual.

### El escondite

- Una vez por visita, de día y con Noa en el claro, un zorrito se esconde solo (risita y «¿DONDE ESTA?»). Además, la **lupa** de la bandeja del claro, sin límite.
- Antes del mundo 12 se esconde un lobito.
- Sitios: arbusto, detrás del roble, montón de hojas, tronco y cueva.
- Siempre asoma la cola o las orejas, el escondite se mueve de vez en cuando y hay un rastro corto de huellas (más marcado en la nieve).
- Un sitio vacío cruje, sin decir que no. A los 20 s, flecha de pista como en «Buscar a los conejos».
- Al encontrarlo salta fuera con «¡TE PILLE!» y cuenta como jugar.
- Si nadie lo busca, al minuto sale solo, para que no se queden esperando las demás cosas.
- De noche no hay escondite. Salir del bosque o subir a las copas lo acaba sin más.

### La linterna

- De noche, en la bandeja del claro y en la de las copas, en el hueco de la lupa.
- Se arrastra a la escena y alumbra por donde pasa el dedo; cerca del borde la vista se desliza. Al soltar vuelve a la bandeja y se apaga.
- Mientras alumbra, el bosque se oscurece bastante más, pero las siluetas se ven siempre.
- Brillan parejas de ojos: **erizo, rana, ratoncito, Avellana dormida** (en las copas) y **familia de luciérnagas**; tres o cuatro cada noche, en sitios distintos.
- Con medio segundo de luz sale, saluda con su sonido y su rótulo («¡UN ERIZO!»); con todos los de la noche, «¡BRAVO!». No se cuidan ni dan corazones.
- Un cachorro dormido alumbrado abre un ojo, mueve la cola y sigue; a Ulu despierto le brillan los ojos y ulula.
- Los vistos quedan en una fila de cinco siluetas, a la vista con la linterna en la mano, y se llena de una noche a otra.
- Con el teclado, el botón la deja encendida: la luz se mueve con las flechas y Escape la guarda.

### Lo que se guarda de las mejoras

Dos campos opcionales más en `casa.bosque`:

```ts
fiestas?: ("nube" | "carbon" | "chispa" | "mandarina" | "ulu")[]; // fiestas de mejor amigo ya celebradas
linterna?: ("erizo" | "rana" | "raton" | "ardilla" | "luciernagas")[]; // animalitos ya vistos
```

El truco aprendido se deduce de los corazones. No se guardan las escenas, el vuelo ni el escondite.

## Estanque

Especificación del mapa [«Idea: estanque con ranas en el bosque» (#520)](https://github.com/Mocheto/super-noa/issues/520). Las decisiones están en #549 a #552 y el arte, en [`docs/art/casa-estanque-v1.md`](../art/casa-estanque-v1.md), ya montado (`prototypes/tools/casa-estanque-recorte.py`). **Construido** (02-12-2026); lo que se quedó fuera, abajo.

### Dónde está

- Dentro del bosque, al fondo a la derecha del claro, pasados los pinos. Sin ampliar el jardín: siguen siendo tres estancias.
- **El claro se alarga unos 400 px a la derecha** (de 1280 a unos 1680) y se llega deslizando; sin flecha ni botón nuevo. Lo que hoy vale 1280 (escena, lienzo, deslizamiento, paseos, clima, fotos y el ancho de la vista) pasa a depender del ancho del claro. Las copas siguen en 1280 × 540 y 720 de vista.
- Está desde que se abre el bosque (mundo 3), sin desbloqueo propio.
- El estanque es de unos 260 px de ancho: una orilla de piedras a la izquierda, juncos a la derecha y cuatro nenúfares. Los sitios de recoger, los paseos y las guaridas no cambian.

### Las ranas

- **Tres, reactivas.** Del mismo dibujo con otros tonos de verde y una con manchas (por código). No piden nada, no tienen corazones ni ficha, no se cuidan y no se guarda nada de ellas; no cuentan para «nunca dos cosas a la vez».
- Una por sitio: cada una está en un nenúfar (la orilla es de una tortuga, ver [Más animales](mas-animales.md#tortugas)).
- **Solas:** parpadean, croan cada 10–25 s (una cada vez, con su sonido) y a veces saltan a un nenúfar libre. Con movimiento tranquilo solo croan.
- **Al tocarlas:** saltan al agua con salpicadura y «croac», y a los pocos segundos vuelven a salir en un nenúfar; pueden saltar de uno a otro. Sin límite. Botón accesible por rana.
- **Moscas y luciérnagas:** de día, dos o tres moscas sobre el estanque cada 20–40 s; de noche, tres luciérnagas junto a él, además de las del claro. Si pasa una cerca de una rana, ésta saca la lengua y se la come con un «¡ñam!» corto, sin rótulo. Pasa solo: Noa no da de comer ni hace nada, y no se gasta nada de la cesta.
- **Si el estanque no se ve**, de vez en cuando suena un «croac» bajito desde la derecha, para invitar a deslizar; con el estanque a la vista suena normal.
- La rana que se descubre con la linterna sale en el estanque, entre los juncos, y no en el suelo del claro. El erizo, el ratoncito y las luciérnagas no cambian.
- Sin aviso en el jardín, sin rótulos y sin tablero. En las fotos del claro salen, en una pose fija, si el estanque está en el encuadre.

### Noche y clima

| Cuándo | El agua | Las ranas |
|---|---|---|
| De noche | refleja la luna y unas estrellas, con brillo suave | siguen despiertas y croan más (cada 6–15 s) |
| Lluvia | ondas con cada gota; los nenúfares se mecen | croan más; sin moscas y sin saltos solos |
| Nieve | fina capa de hielo clara y brillante, con copos sobre los nenúfares | quietas y croan menos; al tocar una, saltito corto sobre el hielo con «croac», sin salpicadura, y vuelve a su sitio |
| Arcoíris | refleja el arcoíris | saltan algo más |

Todo esto va por código sobre el fondo. Los sonidos (croares, salpicadura, «¡ñam!») van por código en `casaSonido.ts`.

### Arte

- Fondo nuevo de la parte alargada del claro (estanque, juncos y nenúfares, sin ranas ni moscas) y hoja de rana con cinco cuadros (sentada, croando, agachada, en el aire y con la lengua). Prompts en [`docs/art/casa-estanque-v1.md`](../art/casa-estanque-v1.md).
- Mientras falten, el estanque se monta provisional por código y se usa la rana sentada de los animalitos de la linterna.

### Lo que se quedó fuera

- Las ranas son la misma con tres tonos de verde (la hoja se tiñe por código), sin manchas dibujadas.
- Con lluvia los nenúfares no se mecen (van en el fondo): solo se ven las ondas.

### Lo que se guarda

Nada. La rana de la linterna se sigue apuntando en `casa.bosque.linterna` como hasta ahora.
