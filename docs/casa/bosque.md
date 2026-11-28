# El bosque de la casa

Especificación del mapa [«El bosque de la casa: lobitos, zorritos y el búho de las copas» (#519)](https://github.com/Mocheto/super-noa/issues/519). Las decisiones y su porqué están en sus issues (#521, #522, #523, #524 y #525); aquí queda lo que hay que construir. El boceto está en la rama `boceto/bosque` (`prototypes/bosque-boceto.html?variante=A`); sus dibujos son provisionales. El vocabulario está en `GLOSSARY.md`, sección «Casa de los gatitos».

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
  - **Zorritos, el montón de hojas:** se toca el montón de hojas secas; el zorrito salta de cabeza dentro y sale con hojas encima.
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

- **Bandeja del claro:** bellota, seta y piña (la cesta con sus contadores), palo, estrella de dormir (desde las 19 h), marco de fotos y vuelta al jardín.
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
