# La madriguera de los conejos

Especificación del mapa [«La madriguera de los conejos» (#439)](https://github.com/Mocheto/super-noa/issues/439). Las decisiones y su porqué están en sus issues (#440, #441 y #442); aquí queda lo que hay que construir. El boceto está en la rama `proto/madriguera-440` (`prototypes/madriguera-boceto.html?variante=A`); sus dibujos son provisionales. El vocabulario está en `GLOSSARY.md`, sección «Casa de los gatitos».

## Los conejos

| Nombre | Color | Rasgos |
|---|---|---|
| Canela | marrón claro | orejas tiesas; el más inquieto |
| Algodón | blanco | una oreja caída; tranquilo y glotón |

Son dos mascotas de la casa, desde que la casa existe. No son visitantes ni amigos, no tienen necesidades por horas ni piden atención.

## Sitio y medidas

Recorrido **A, «Pozo central»**, en coordenadas de la escena del jardín (1280 × 540):

- **Ampliación:** 480 px a la izquierda del jardín (x de -480 a 0). La pared de la casa termina en una esquina y a su izquierda siguen el cielo, la valla y la hierba. La puerta queda en medio y nada de lo actual se mueve.
- **Arriba:** un montículo con un solo agujero (hacia x = -250) y la flecha hacia abajo encima. Los conejos andan a los lados.
- **Bajo tierra:** un corte de 720 × 540 (x de -480 a 240, por debajo del jardín), que cabe en la tableta vertical sin deslizar de lado. Un pozo central bajo el agujero con ramales a las tres cuevas (dormitorio arriba a la izquierda, despensa a la derecha, juegos abajo) y a dos sitios sin excavar.
- En la tableta vertical la vista (720 px) es más ancha que la ampliación y arriba asoma la puerta de la casa.
- Las cuevas se reconocen por su dibujo, sin depender de rótulos.

## Llegar, bajar y subir

- Se llega deslizando el jardín o con un botón de conejo en la bandeja del jardín (no en la de la habitación).
- Al tocar la flecha la vista se desliza hacia abajo; una flecha hacia arriba vuelve. Bajo tierra no se desliza.
- Al abrir la casa nunca se empieza bajo tierra.

## Bandeja

- Mirando la madriguera cambia, como al mirar la jaula: volver, marco de fotos y zanahoria, más la estrella a la hora de dormir.
- Bajo tierra, solo subir.

## Vida propia

- **Arriba:** saltitos, mordisquear la hierba, erguirse moviendo la nariz y lavarse las orejas. A veces uno baja o sube por el agujero.
- **Abajo:** van de cueva en cueva por los túneles. Al tocar una cueva va un conejo: en el dormitorio se acurruca, en la despensa mordisquea y en la de juegos salta.

## Zanahoria y caricias

- La zanahoria sale siempre de la bandeja, solo arriba, y se arrastra hasta un conejo. No se gasta; la despensa es decorado.
- El conejo la mordisquea, sale «¡ÑAM!» y un corazón, y el otro se acerca a mirar. Sin límite, sin «ahora no» y sin amistad que acumular.
- Arriba y abajo se acaricia tocando al conejo, sin menú: sale su nombre, cierra los ojos, mueve la nariz y sale un corazón. No se cogen ni se arrastran.

## Buscar a los conejos

- Lo empieza Noa tocando el agujero (para bajar a mirar está la flecha). Los conejos nunca se esconden solos.
- Se meten los dos y la vista baja sola.
- Seis escondites, dos por cueva; cada conejo elige al azar uno distinto. Las orejas asoman siempre.

| Cueva | Escondites |
|---|---|
| Dormitorio | montón de paja y mantita |
| Despensa | montón de zanahorias y cesta |
| Juegos | caja y pelota grande |

- Tocar un escondite ocupado: el conejo sale con «¡CUCU!». Uno vacío: se mueve un poco y nada más.
- A los 20 s sin encontrar a ninguno, una flecha señala un escondite ocupado.
- Con los dos encontrados saltan juntos, sale «¡BRAVO!» con corazones y siguen abajo.
- Si Noa sube o sale de la casa a medias, se acaba sin más. Sin tiempo límite ni marcador.

## Noche, hora de dormir y clima

- De noche (de 21 a 8 h, como en el resto de la casa) los conejos duermen en el dormitorio: no hay zanahoria ni juego. Noa puede bajar y, al tocarlos, sale un corazón y siguen dormidos.
- Arriba se oscurece como el jardín, con alguna luciérnaga en la ampliación. Abajo, luz cálida y tenue.
- La hora de dormir no cambia: los conejos no se arropan ni cuentan para «¡BUENAS NOCHES!».
- La lluvia y la nieve caen también sobre la pradera ampliada; el arcoíris no se mueve. Bajo tierra no se ve el clima, pero el rumor de la lluvia sigue.

## Resto de la casa

- Los gatitos, las mariposas y el visitante no entran en la ampliación. Los gatitos tampoco bajan.
- Con un gatito cogido la vista no pasa a la ampliación; al soltarlo se queda en el borde del jardín.
- Si llega el visitante con Noa en la madriguera, espera en su sitio del jardín.

## Fotos

Si la foto coge la ampliación salen el montículo y los dos conejos en una pose fija (de noche, sin conejos). No se guarda dónde estaba cada uno. Bajo tierra no hay fotos.

## Teclado y movimiento tranquilo

- El agujero, las flechas, los conejos, las cuevas y los escondites son botones. La zanahoria va al conejo más cercano. Escape bajo tierra sube; arriba sale de la casa, como ahora.
- Con movimiento tranquilo, bajar y subir es un fundido, no hay saltitos ni flecha botando y los corazones salen quietos. Las reglas no cambian.

## Progreso

No se guarda nada ni hace falta campo nuevo. Al volver los conejos aparecen arriba (de noche, dormidos).

## Fuera de alcance

Excavar los sitios libres o poner cosas nuevas en ellos, que los gatitos jueguen con los conejos y las necesidades por horas.

## Mejoras

Especificación del mapa [«Mejoras de la madriguera: cavar, comida, escenas, decorar y tesoros» (#555)](https://github.com/Mocheto/super-noa/issues/555). Las decisiones están en #556 a #561; el boceto, en la rama `boceto/madriguera-mejoras` (`prototypes/madriguera-mejoras-boceto.html?variante=A`). El arte, en [`docs/art/casa-madriguera-mejoras-v1.md`](../art/casa-madriguera-mejoras-v1.md); ya montado (`prototypes/tools/casa-madriguera-mejoras-recorte.py`). **Construido** (02-12-2026); lo que se quedó fuera, al final de la sección. Los conejos siguen sin necesidades, sin corazones y sin «ahora no».

### Turnos: nunca dos cosas a la vez

- Escenas, cavar y la fiesta de tesoros se esperan unos a otros. Nada automático empieza mientras Noa arrastra algo, hay un gesto en marcha (comer, acariciar) o hay una búsqueda.
- Lo que pide Noa (comida, tocar un conejo, cavar, cavar un tesoro, la lupa de «Buscar») corta la escena en curso. Lo automático que no ha podido salir espera.
- De noche duermen en el dormitorio: sin escenas, sin comida y sin tesoros.

### Cavar los sitios sin excavar

- Los dos sitios (`libre1` y `libre2`) se ven como tierra removida que brilla un poco. Noa lo toca y los dos conejos van y cavan unos 5 s (vuela tierra, «tum, tum») y se abre la cueva con «¡PLOP!». Sin pala. Solo bajo tierra.
- Una cueva cavada se queda cavada: no se tapa y no cuesta nada. Si Noa sube o sale a mitad, la cueva se termina de abrir sola.
- **Bodega de flores** (izquierda, `libre2`): tarros de flores y un banco. **Cuarto de juguetes** (derecha, `libre1`): pelotita, tambor y balancín.
- Al tocarlas, un conejo va y hace su gracia: en la bodega huele las flores y estornuda («¡achís!»); en el cuarto de juguetes salta sobre el balancín.
- Cuatro escondites más para «Buscar a los conejos» (tarro y banco; tambor y balancín): diez en total, y cada conejo elige uno distinto al azar.
- Las dos cuevas nuevas no se decoran.

### Comida y favoritas

- Cuatro comidas: zanahoria, lechuga, diente de león y trébol; sin límite y sin gastarse. Salen del botón de comida de la bandeja de la pradera, que abre un abanico con las cuatro; se arrastra una hasta un conejo. Solo arriba. Tocar la despensa sigue haciendo que un conejo mordisquee.
- Favoritas: Canela, el diente de león; Algodón, la lechuga. Con su favorita sale «¡ÑAM!» y queda descubierta. Zanahoria y trébol les gustan, sin más.
- Gracias: la zanahoria cruje, la lechuga se come hoja a hoja y el trébol, de un bocado; con el diente de león el conejo sopla las semillitas, que vuelan por la pradera.
- Con la favorita descubierta, cada 40–90 s, de día y arriba, el conejo enseña un bocadillo con ella; si Noa lo ignora, no pasa nada.
- Tripa llena: tras cinco comidas seguidas en dos minutos, el conejo se tumba panza arriba con cara feliz («¡UF!») unos 8 s; es un chiste, no un «ahora no».

### Escenas entre Canela y Algodón

| Escena | Qué pasa |
|---|---|
| Perseguirse | uno corre en círculos por la pradera, el otro detrás, y acaban saltando |
| Saltos de alegría | los dos saltan a la vez, girando en el aire |
| Lavarse las orejas | se sientan juntos y uno le lava las orejas al otro |
| Acurrucarse | arriba al sol o abajo en el dormitorio, con zetas |
| Tamborilear | uno golpea el suelo con la pata («tum, tum») y el otro contesta |

- Donde Noa mira, arriba o abajo. Cada 20–40 s, de unos 5 s, la primera a los 8 s de llegar. Siempre los dos: Canela empieza y Algodón se une más despacio. Solo para mirar, sin corazones.
- Con las cuevas nuevas cavadas, también: en la bodega, huelen las flores juntos y estornudan; en el cuarto de juguetes, tamborilean en el tambor o se suben a la vez al balancín.
- Sonido corto y bajito por código (pasitos, «tum, tum», «achís»); sin rótulos.

### Decorar las cuevas

- Tres partes: la **cama** del dormitorio, el **estante** de la despensa y el **juguete grande** de la cueva de juegos. Cinco versiones cada una, la primera la de siempre (cama: paja, hojas, musgo, plumas, flores; estante: tarros, miel y mermeladas, hierbas, nido con huevos, estrellas; juguete: pelota, caja, barril, tren, cometa).
- Bajo tierra, la bandeja suma el botón de la flor (junto a subir): las tres cuevas brillan, tocar una saca sus versiones en la bandeja y elegir una la cambia al momento. Arriba no se decora.
- Las versiones entran en los regalos de la casa como un mueble más (`cuevaCama`, `cuevaEstante`, `cuevaJuguete` en `PremioId`), con siluetas y lazo mientras falten; la primera de cada parte, de serie. Los regalos pasan de 60 a 72 y quien ya los tenía todos recibirá regalos nuevos.
- Al cambiar una parte, un conejo va a estrenarla (se acurruca, mordisquea o salta).

### Tesoros enterrados

- Cinco tesoros: semilla brillante, flor rara, piedra de colores, pluma de colores y moneda de oro.
- Siempre hay dos enterrados en la pradera de arriba; al encontrar uno, otro vuelve a estar enterrado a los 10 min (reloj real). Los enterrados no se guardan: al entrar ya hay dos. De noche no hay.
- Seis sitios posibles, a los dos lados del montículo, al azar. Pista: una grieta en la tierra con un destello de vez en cuando; los conejos pasan a olisquear y escarbar ese sitio.
- Se cava tocando la tierra tres veces; al tercero sale el tesoro con destello y «¡TESORO!». Los toques que no son no pasan nada.
- Se apunta en una colección de cinco y queda de adorno en la pradera para siempre, a un lado del montículo (la flor rara florece, la pluma se clava en la tierra…). Repetido: vuelve a salir sin cambiar nada.
- Al encontrar uno, los dos conejos saltan de alegría; con los cinco, fiesta de unos 5 s con confeti y «¡BRAVO!».
- Independiente de cavar las cuevas: los tesoros, arriba y en la pradera; las cuevas, abajo.

### Bandejas

- **Arriba:** volver, foto, comida (con su abanico) y dormir. **Abajo:** subir y la flor para decorar (con las versiones de la parte elegida). Sin botón de cofre.

### Lo que se guarda

Hasta ahora la madriguera no guardaba nada. Pasa a haber un campo opcional y tolerante, `casa.madriguera`:

```ts
madriguera?: {
  cavados?: ("libre1" | "libre2")[];                    // cuevas ya cavadas
  favoritas?: ("canela" | "algodon")[];                 // favoritas descubiertas
  decoracion?: { cama: number; estante: number; juguete: number }; // versión 0–4; si falta, la de siempre
  tesoros?: ("semilla" | "flor" | "piedra" | "pluma" | "moneda")[]; // colección
};
```

No se guardan las escenas, los tesoros enterrados ni la tripa llena. Las partidas anteriores tienen los dos sitios sin excavar, ninguna favorita, la decoración de siempre y la colección vacía.

### Fotos

Bajo tierra no hay fotos. Los adornos de los tesoros no salen en las fotos del jardín (no se guarda lo que había en cada foto).

### Lo que se quedó fuera

- La versión 0 de la cama, del estante y del juguete es «la de siempre»: no se dibuja nada encima (la paja y la mantita, la despensa y la pelota ya están en la cueva como escondites). Las versiones 1 a 4 se dibujan por debajo de los escondites.
- La lámina de estantes trajo seis y se descartó la segunda de tarros: la quinta versión es la de las estrellas.
- La tierra removida no tiene un destello dibujado: va por código.
