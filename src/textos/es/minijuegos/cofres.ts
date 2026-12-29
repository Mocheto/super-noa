/** Textos de `minijuegos.cofres`: «Los cofres de Don Aleta», su duelo de buceo (mapa «Don Aleta: bucear a por cofres»). Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla). */
export const cofres = {
  previa: {
    nombre: { rotulo: "LOS COFRES" },
    regla: { juntos: "Toca el agua y nada hacia tu dedo. Coge un cofre y súbelo al barco. ¡Cuidado con los bichos del mar! Si chocas, se te cae el cofre." },
  },
  compas: {
    sube: { rotulo: "¡SUBE!" },
    bien: { rotulo: "¡BIEN!" },
    uy: { rotulo: "¡UY!" },
    ojo: { rotulo: "¡OJO!" },
  },
  practica: { termina: { rotulo: "TERMINA" } },
  escena: { oculto: "El mar. Cofres en el barco: {n} de {total}. Se nada tocando el agua o con las flechas." },
  resultado: {
    bravo: { rotulo: "{pictograma:bravo} ¡BRAVO, NOA!", juntos: "Todos los cofres están en el barco y Don Aleta te hace una reverencia." },
    reto: { juntos: "¡Qué bien buceas! Has conseguido el marco de conchas." },
    sigue: { rotulo: "{pictograma:jugar} SIGUE" },
    otraVez: { rotulo: "{pictograma:otra-vez} OTRA VEZ" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    amigos: { rotulo: "{pictograma:amigos} AMIGOS" },
  },
  salir: {
    titulo: { rotulo: "{pictograma:mapa} ¿AL MAPA?" },
    juntos: { juntos: "Podrás volver a bucear cuando quieras." },
    seguir: { rotulo: "{pictograma:jugar} SIGUE" },
  },
};
