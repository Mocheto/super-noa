import type { Catalogo } from "../../index.ts";

export const suelo = {
  mando: {
    arriba: { rotulo: "▲", oculto: "Mou cap amunt" },
    abajo: { rotulo: "▼", oculto: "Mou cap avall" },
    izquierda: { rotulo: "◀", oculto: "Mou a l'esquerra" },
    derecha: { rotulo: "▶", oculto: "Mou a la dreta" },
  },
  truco: {
    azul: { rotulo: "{pictograma:camina} TREPITJA EL BLAU" },
    tiembla: { rotulo: "SI TREMOLA, SALTA!" },
    ola: { rotulo: "ESPERA A LA ROCA" },
    hunde: { rotulo: "TREPITGES I S'ENFONSA" },
    recuerda: { rotulo: "RECORDA EL CAMI" },
    todo: { rotulo: "{pictograma:estrella} TU POTS!" },
  },
  azules: { oculto: "Lloses blaves apagades: {n} de {total}" },
  quema: { oculto: "Ui, lava! La Noa torna a la roca." },
  ceniza: { oculto: "Aquí hi havia lava. La Noa salta enrere." },
} as const satisfies Catalogo["minijuegos"]["suelo"];
