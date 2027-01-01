/**
 * Textos del mapa de las islas y de sus pantallas. El nombre de cada isla sale de su identificador (`islas.isla.<id>`).
 * Hojas reservadas: `rotulo` (texto para Noa), `juntos` (para leer juntos) y `oculto` (lector de pantalla).
 */
export const islas = {
  titulo: { rotulo: "ISLAS", oculto: "Mapa de las islas de las transformaciones" },
  volver: { rotulo: "{pictograma:camina} MAPA" },
  isla: {
    ratoncita: { rotulo: "RATONCITA", oculto: "Isla de la ratoncita: {n} de {total} pantallas completadas" },
    dragoncita: { rotulo: "DRAGONCITA", oculto: "Isla de la dragoncita: {n} de {total} pantallas completadas" },
    abeja: { rotulo: "ABEJA", oculto: "Isla de la abeja: {n} de {total} pantallas completadas" },
    pinguina: { rotulo: "PINGUINA", oculto: "Isla de la pingüina: {n} de {total} pantallas completadas" },
  },
  cerrada: { oculto: "Isla en la bruma: todavía cerrada" },
  ventana: {
    cerrada: { rotulo: "{pictograma:cerrado} CERRADA" },
    cerrar: { oculto: "Cerrar" },
    gana: { rotulo: "GANA EN {mundo}", juntos: "Gana la primera pantalla de ese mundo y la bruma se irá." },
    pronto: { rotulo: "PRONTO", juntos: "Esta isla todavía se está haciendo." },
    jugar: { oculto: "Jugar {titulo}" },
  },
  letrero: {
    escondete: { rotulo: "ESCONDETE" },
    roe: { rotulo: "ROE" },
    roeYEscondete: { rotulo: "ROE Y ESCONDETE" },
    sube: { rotulo: "SUBE" },
    salta: { rotulo: "SALTA" },
    sopla: { rotulo: "SOPLA" },
    enciende: { rotulo: "SUBE Y SOPLA" },
    espera: { rotulo: "ESPERA" },
    llama: { rotulo: "SOPLA LEJOS" },
    polen: { rotulo: "COGE POLEN" },
    lleva: { rotulo: "A SU FLOR" },
    vuelve: { rotulo: "VUELVE POR POLEN" },
    tirate: { rotulo: "TIRATE AL AGUA" },
    pulsa: { rotulo: "MANTEN Y SUBE" },
    hondo: { rotulo: "MAS HONDO, MAS ALTO" },
    rompe: { rotulo: "ROMPE EL HIELO" },
    cae: { rotulo: "DEJATE CAER" },
    debajo: { rotulo: "PASA POR DEBAJO" },
    vuela: { rotulo: "MANTEN Y VUELA" },
  },
} as const;
