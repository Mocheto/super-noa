# Noa en la casa

Especificación del mapa [«Más animales y Noa dentro de la casa de los gatitos» (#583)](https://github.com/Mocheto/super-noa/issues/583). Las decisiones están en #586 y #592. **Construido** (#608). El boceto está en la rama `boceto/mas-animales` (`prototypes/casa-mas-animales-boceto.html?p=noa&cama=3`), con dibujos de relleno.

Las medidas y los detalles marcados con † se fijan aquí y se pueden cambiar al construir.

## Quién es

- Una más en la casa, desde la primera visita: en la habitación y el jardín, pasando por la puerta del corazón. No va al bosque ni a la madriguera.
- Deambula sola y despacio, y se la coge y se la lleva como a un gatito.
- Sin modo, necesidades, corazones ni premios. No sale en el tablero†.
- Mide unos 190 px delante y escala con la profundidad como los gatitos†.

## Qué hace

- **Caricias:** al tocar el botón de caricia de un gatito, Noa va deprisa (1,5 s como mucho), se agacha y lo acaricia; el gatito espera quieto y cuenta cuando llega. Tocar a otro por el camino cambia el destino; si duerme, se despierta. Conejos y animales del bosque, como siempre.
- **Visitante:** con uno dentro del jardín, va a saludarlo.
- **Regar:** al llevar la regadera a un macetero, camina hasta él y lo riega ella.
- **Pelota y pluma:** la niña las maneja como hoy; si Noa está en la estancia se suma (corre, devuelve la pelota con una patada suave, salta tras la pluma). El gatito cuenta su juego como hoy.
- El resto de los cuidados sigue con la bandeja.

## Al soltarla

| Dónde | Qué hace |
|---|---|
| Cojín | se sienta y un gatito se le sube |
| Colchoneta | bota |
| Pecera o ventana | mira |
| Estantería de su alcoba | coge un libro y lee un cuento |
| Cualquier otro sitio | se queda de pie y sigue |

**El cuento:** unos 15 s; los gatitos despiertos van a escuchar, pasan páginas con dibujos, sin texto ni voz. Se repite cuando se quiera. La balda de la pared sigue siendo adorno.

## La alcoba

- La habitación se amplía 360 px a la derecha (x de 1280 a 1640†) y se llega deslizando. Allí van la cama de Noa (x ≈ 1420†), una estantería con libros y una lamparita.
- Gatitos y Noa andan por ella: el suelo llega hasta x ≈ 1600†. Nada de lo actual se mueve.
- No se decora. La lamparita se apaga con la lámpara de la habitación†.
- Las fotos aceptan la ampliación, como la de la izquierda.

## Ropa y sueño

- El traje de viaje elegido en el mapa; no se cambia desde la casa.
- Un único pijama, que se pone al empezar la hora de dormir con un «puf»; por la mañana vuelve el traje.
- En la hora de dormir va a su cama, se la arropa con la mantita como a un gatito y el último gatito de casa se acurruca a sus pies. «¡BUENAS NOCHES!» sale cuando están arropados los gatitos y Noa.

## Fotos y guardado

- Sale en las fotos donde y como esté; las fotos antiguas quedan sin ella. `FotoCasa` la guarda, opcional, con posición, pose y traje†.
- Solo se guarda en qué estancia está: campo opcional `casa.noaEnJardin`†; si falta, en la habitación.

## Arte

Con cada traje y con el pijama: quieta, andando, agachada acariciando, saludando, botando, dando una patada, sentada, leyendo y regando. Dormida, solo en pijama. Las hojas de la campaña sirven para parte de las poses; cuáles se redibujan, en [los prompts](../art/casa-mas-animales-v1.md).
