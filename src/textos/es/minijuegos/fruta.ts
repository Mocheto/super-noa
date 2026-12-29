/** Textos de `minijuegos.fruta`: «La fruta del Rey Zarzal», su duelo de clasificar fruta (mapa «Rey Zarzal: clasificar la fruta en sus cestas»). Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla). */
export const fruta = {
  previa: {
    nombre: { rotulo: "LA FRUTA" },
    regla: { juntos: "Lleva cada fruta a su cesta: arrástrala, o tócala y luego toca la cesta. ¡Ojo, que el Rey Zarzal cambia las cestas de sitio!" },
  },
  compas: {
    bien: { rotulo: "¡BIEN!" },
    casi: { rotulo: "¡CASI!" },
    ojo: { rotulo: "¡OJO!" },
  },
  practica: { termina: { rotulo: "TERMINA" } },
  manzana: { rotulo: "MANZANA", oculto: "Manzana" },
  pera: { rotulo: "PERA", oculto: "Pera" },
  naranja: { rotulo: "NARANJA", oculto: "Naranja" },
  cesta: { oculto: "Cesta de {fruta}: {n} de {total}" },
  resultado: {
    bravo: { rotulo: "{pictograma:bravo} ¡BRAVO, NOA!", juntos: "Toda la fruta está en su cesta y el Rey Zarzal se sienta a descansar." },
    reto: { juntos: "¡Qué bien ordenado! Has conseguido el marco de raíces." },
    sigue: { rotulo: "{pictograma:jugar} SIGUE" },
    otraVez: { rotulo: "{pictograma:otra-vez} OTRA VEZ" },
    mapa: { rotulo: "{pictograma:mapa} MAPA" },
    amigos: { rotulo: "{pictograma:amigos} AMIGOS" },
  },
  salir: {
    titulo: { rotulo: "{pictograma:mapa} ¿AL MAPA?" },
    juntos: { juntos: "Podrás volver a ordenar la fruta cuando quieras." },
    seguir: { rotulo: "{pictograma:jugar} SIGUE" },
  },
};
