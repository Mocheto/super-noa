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
  escena: { oculto: "El mar. Cofres en el barco: {n} de {total}. Se nada tocando el agua o con las flechas." },
  resultado: {
    bravo: { juntos: "Todos los cofres están en el barco y Don Aleta da saltos de alegría." },
    reto: { juntos: "¡Qué bien buceas! Has conseguido el marco de conchas." },
  },
  salir: { juntos: "Podrás volver a bucear cuando quieras." },
};
