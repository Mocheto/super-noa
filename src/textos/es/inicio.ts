/**
 * Textos de la pantalla de inicio y de la ventana de ayuda.
 * Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla).
 * Cualquier otra hoja es texto para adultos.
 */
export const inicio = {
  /** Cada idioma, escrito en el suyo: igual en todos los catálogos. */
  idioma: { elige: { oculto: "Idioma: {idioma}. Toca para cambiarlo" }, nombres: { es: "Castellano", ca: "Català", en: "English" } },
  titulo: { super: { rotulo: "SUPER" }, noa: { rotulo: "NOA" } },
  mundosNuevos: { rotulo: "{pictograma:pegatina} MUNDOS NUEVOS", juntos: "El Taller de las Pociones y las cuatro islas de los animales." },
  continuar: { rotulo: "{pictograma:jugar} CONTINUAR", oculto: "Continuar: {mundo}, pantalla {pantalla}" },
  mapa: { rotulo: "{pictograma:mapa} MAPA" },
  comoSeJuega: { rotulo: "{pictograma:ayuda} ¿COMO SE JUEGA?" },
  partidaGuardada: "Partida guardada · {hechas}/{total}",
  partidaGuardadaConSecreto: "Partida guardada · {hechas}/{total} + secreto",
  opciones: { oculto: "Opciones" },
  album: { rotulo: "{pictograma:album} ALBUM", oculto: "Álbum: {n} de {total} pegatinas" },
  jefes: { rotulo: "{pictograma:reto} JEFES", oculto: "Jefes amigos: {n} de {total}" },
  /** En la ayuda cada tarjeta lleva ya su icono grande, así que sus rótulos no repiten el pictograma. */
  ayuda: {
    titulo: { rotulo: "{pictograma:ayuda} ¿COMO SE JUEGA?" },
    camina: { rotulo: "CAMINA", juntos: "Mantén pulsada una flecha." },
    dobleSalto: { rotulo: "DOBLE SALTO", juntos: "Toca SALTA y, en el aire, otra vez." },
    caja: { rotulo: "ABRE LA CAJA", juntos: "Salta y golpéala desde abajo." },
    movil: { juntos: "En el móvil, mantén una flecha con un dedo y toca SALTA con otro." },
    lana: { rotulo: "LANZA LANA", juntos: "Cuando Noa tenga orejas de gato, toca LANA." },
    manzana: { rotulo: "MANZANA", juntos: "La manzana salva a Noa de un golpe." },
    reto: { rotulo: "RETO", juntos: "Cada guardián te propone un juego. Mira cómo se juega y juega tres veces." },
    arriba: { rotulo: "MIRA ARRIBA", juntos: "Las pegatinas se esconden en los caminos altos." },
    teclado: "Con teclado: A/D o flechas para caminar, espacio para saltar y X/K para lanzar lana. Con mando, usa la cruceta o palanca, A para saltar o elegir y B para volver. En el agua, SALTA da una brazada hacia arriba; al soltarlo, Noa baja despacito y puede caminar por la arena. ¡Los erizos pinchan!",
    lista: { rotulo: "{pictograma:jugar} ¡LISTA!" },
    cerrar: { oculto: "Cerrar" },
  },
} as const;
