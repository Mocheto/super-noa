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
  manzana: { rotulo: "MANZANA", oculto: "Manzana" },
  pera: { rotulo: "PERA", oculto: "Pera" },
  naranja: { rotulo: "NARANJA", oculto: "Naranja" },
  cesta: { oculto: "Cesta de {fruta}: {n} de {total}" },
  resultado: {
    bravo: { juntos: "Toda la fruta está en su cesta y el Rey Zarzal se sienta a descansar." },
    reto: { juntos: "¡Qué bien ordenado! Has conseguido el marco de raíces." },
  },
  salir: { juntos: "Podrás volver a ordenar la fruta cuando quieras." },
};
