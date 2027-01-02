/**
 * Página de los sonidos de los cuentos (`sonidos.html`), para la persona adulta: escucharlos todos y decir cuáles cambiar.
 * No se enlaza desde el juego. Zona diferida `adultos.sonidos`.
 */
export const sonidos = {
  titulo: "Los sonidos de las letras",
  explicacion: "Toca una letra para oírla con la voz de esta tableta. Si suena bien, márcala. Si no, prueba a escribirla de otra forma o grábala tú.",
  idioma: "Idioma",
  idiomas: { es: "castellano", ca: "catalán", en: "inglés" },
  voz: "Voz de esta tableta: {nombre} ({idioma})",
  sinVoz: "Esta tableta no tiene ninguna voz en {idioma}. Se puede instalar en sus ajustes de texto a voz.",
  sinSintesis: "Este navegador no sabe leer en voz alta. Abre la página con Chrome o Safari.",
  avance: "{bien} bien, {cambiar} por cambiar, {quedan} sin marcar",
  grupos: {
    vocales: "Vocales",
    sonidos: "Cómo suenan las consonantes",
    nombres: "Cómo se llaman las consonantes",
    silabas: "Sílabas",
    palabras: "Palabras",
    guia: "Lo que guía a Noa en los juegos",
    cuentos: "Las historias, frase a frase",
  },
  oirTodas: "Oír seguidas",
  parar: "Parar",
  oir: "Oír {sonido}",
  bien: "Bien",
  cambiar: "Cambiar",
  escrito: "Se lo escribo así a la voz",
  grabar: "Grabar",
  pararDeGrabar: "Parar de grabar",
  elegir: "Elegir un audio",
  borrar: "Borrar mi audio",
  conAudio: "Suena tu audio",
  enviar: {
    titulo: "Cuando acabes",
    explicacion: "Descarga el archivo y súbelo al hilo del proyecto. Lleva lo que has marcado y tus audios. Si no has grabado nada, basta con copiar la lista y pegarla.",
    descargar: "Descargar el archivo",
    copiar: "Copiar la lista",
    copiada: "Lista copiada.",
  },
  lista: { bien: "{sonido}: bien", escrito: "{sonido}: escribir «{voz}»", audio: "{sonido}: usar mi audio", cambiar: "{sonido}: cambiar" },
  errores: {
    microfono: "No he podido usar el micrófono. Dale permiso en el navegador o elige un audio ya grabado.",
    guardar: "No cabe más en este navegador. Descarga el archivo ahora para no perder el último audio.",
    sonar: "Este sonido no ha podido sonar.",
    copiar: "No he podido copiar la lista. Descarga el archivo.",
    grande: "Ese audio es demasiado grande. Elige uno de unos segundos.",
  },
} as const;
