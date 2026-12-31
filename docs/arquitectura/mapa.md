# El mapa

- `src/game/mapa/WorldMap.tsx` y `src/game/mapa/worldMapData.ts`: mapa ilustrado, mecánicas, marcadores, caminos según el progreso, cuadros de resumen y coordenadas del mapa; cada mundo declara además los tres colores de acento de su marco (`acento`: base, oscuro y claro) y el marco caramelo de la partida los lee con `acentoMundo()` y `emblemaMundo()`.
- `src/game/mapa/EncargoMapa.tsx` y `encargoMapa.ts`: el amigo que asoma sobre su mundo con lo que busca (o su cara en el borde, si su mundo no se ve) y sus dos ventanas, la de pedir y la de dar las gracias, que se abre sola al volver con lo perdido. La pantalla que toca lleva el dibujo en su tarjeta (`LevelSelectCard`). Reglas, en `progreso/encargos.ts`.
