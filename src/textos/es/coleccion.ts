/**
 * Textos de la colección: álbum de pegatinas, jefes amigos y postales (la interfaz, no los datos de cada pieza).
 * Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla).
 * Cualquier otra hoja es texto para adultos.
 */
export const coleccion = {
  cerrar: { oculto: "Cerrar" },
  grupo: { oculto: "Ver colección" },
  titulo: {
    pegatinas: { rotulo: "{pictograma:album} ALBUM" },
    jefes: { rotulo: "{pictograma:reto} JEFES" },
    postales: { rotulo: "{pictograma:postal} POSTALES" },
    fotos: { rotulo: "{pictograma:marco} FOTOS" },
  },
  pestana: {
    pegatinas: { rotulo: "{pictograma:pegatina} PEGATINAS" },
    jefes: { rotulo: "{pictograma:reto} JEFES" },
    postales: { rotulo: "{pictograma:postal} POSTALES" },
    fotos: { rotulo: "{pictograma:marco} FOTOS" },
  },
  fotos: {
    intro: { juntos: "Las fotos que has hecho en la casa de los gatitos. Toca una para verla grande." },
    vacio: { juntos: "Aún no hay fotos. En la casa de los gatitos, toca el marco para hacer una." },
    foto: { oculto: "Foto {numero} de la casa de los gatitos" },
    volver: { oculto: "Volver a las fotos" },
  },
  seguir: { rotulo: "{pictograma:jugar} SEGUIR" },
  pegatinas: {
    introSinSecreto: { juntos: "Hay una pegatina escondida en el camino alto de cada pantalla." },
    introConSecreto: { juntos: "Hay una pegatina por pantalla y tres insignias en el reino secreto." },
    encontrada: { rotulo: "{pictograma:si} ¡SI!" },
    pendiente: { oculto: "Por encontrar" },
    pista: { rotulo: "{pictograma:pista} PISTA" },
    antes: { oculto: "Página anterior" },
    despues: { oculto: "Página siguiente" },
    indice: { oculto: "Páginas del álbum" },
    pagina: { oculto: "Ir a la página {n}" },
    abrirPantalla: { rotulo: "{pictograma:cerrado}", juntos: "Abre esta pantalla para ver su pista." },
    progreso: { rotulo: "{pictograma:pegatina} {n}/{total}", oculto: "{n} de {total} pegatinas" },
  },
  manzanas: { rotulo: "{pictograma:manzana} {n} EN TOTAL", oculto: "{n} manzanas en toda la aventura" },
  jefes: {
    intro: { juntos: "Gana el juego de cada guardián y será tu amigo. Luego podéis jugar otra vez." },
    misterioso: { rotulo: "{pictograma:por-descubrir}" },
    isla: { rotulo: "ISLAS" },
    porDescubrir: { rotulo: "{pictograma:por-descubrir}", oculto: "Amigo por descubrir" },
    marco: { rotulo: "{pictograma:marco} ¡MARCO!" },
    retoPendiente: { rotulo: "{pictograma:reto} RETO" },
    jugarOtraVez: { rotulo: "{pictograma:otra-vez} JUGAR" },
    conocer: { juntos: "Gana su juego para conocerlo." },
    progreso: { rotulo: "{pictograma:reto} {n}/{total}", oculto: "{n} de {total} amigos" },
  },
  postales: {
    intro: { juntos: "Termina un mundo entero y guarda una postal con su gatito." },
    gatito: { oculto: "{gato}, el gatito amigo de {mundo}" },
    medallas: { rotulo: "{pictograma:estrella} {n}", oculto: "{n} medallas de aventura" },
    porDescubrir: { rotulo: "{pictograma:por-descubrir}", oculto: "Postal por descubrir" },
    progreso: { rotulo: "{pictograma:postal} {n}/{total}", oculto: "{n} de {total} postales guardadas" },
  },
} as const;
