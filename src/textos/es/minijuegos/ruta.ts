/** Textos de `minijuegos.ruta`: «La ruta del tesoro», el duelo del Capitán Celeste (mapa «Capitán Celeste: la ruta del tesoro»). Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla). */
export const ruta = {
  previa: {
    nombre: { rotulo: "RUTA DEL TESORO" },
    regla: { juntos: "Dibuja con el dedo el camino de tu barco y él lo seguirá. Coge todas las monedas y ve al cofre: ¡hay tres tesoros! Rodea los nubarrones y, si ves una diana, lleva el barco a otro sitio." },
  },
  compas: {
    dibuja: { rotulo: "¡DIBUJA!" },
    bravo: { rotulo: "¡BRAVO!" },
    ojo: { rotulo: "¡OJO!" },
    uy: { rotulo: "¡UY!" },
  },
  fase: { cofre: { rotulo: "¡AL COFRE!" } },
  escena: { oculto: "El cielo de la flota. Monedas: {n} de {total}. Se dibuja el camino del barco con el dedo, o se lleva con las flechas." },
  resultado: {
    bravo: { juntos: "Los tres cofres son tuyos y el Capitán Celeste se quita el sombrero." },
    reto: { juntos: "¡Eres una gran capitana! Has conseguido el marco de nubes." },
  },
  salir: { juntos: "Podrás volver a navegar entre las nubes cuando quieras." },
};
