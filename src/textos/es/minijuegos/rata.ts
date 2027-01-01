/** Textos de `minijuegos.rata`: «Pilla a la rata», el duelo de la Rata Reina en la isla de la ratoncita. Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla). */
export const rata = {
  titulo: { rotulo: "PILLA A LA RATA" },
  regla: { juntos: "La Rata Reina se mete en un trozo del queso gigante. Sube por las cucharas, roe hasta llegar y cómete su escondite para pillarla. El queso vuelve a crecer. Si viene el erizo por el pasillo, métete en un hueco." },
  aviso: {
    pillada: { rotulo: "{pictograma:estrella} ¡PILLADA!" },
    huye: { rotulo: "¡SE ESCAPA!" },
  },
  escena: { oculto: "El queso gigante de la Rata Reina. Pillada {n} de {total} veces." },
  bravo: { juntos: "Has pillado a la Rata Reina en todos sus escondites y te invita a merendar queso." },
  reto: { juntos: "¡Casi no te ha tocado el erizo! Has conseguido el marco de queso." },
  salir: { juntos: "Podrás volver a jugar con la Rata Reina cuando quieras." },
};
