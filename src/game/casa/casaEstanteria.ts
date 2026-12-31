/** La estantería de recuerdos de los amigos, en la pared entre la puerta y la ventana, por encima del mueble de estantería. Solo medidas, en px de la escena. */
import { COLUMNAS_ENCARGOS, ENCARGOS } from "../progreso/encargos.ts";

export const ESTANTERIA = { left: 300, top: 12, width: 290, height: 120 } as const;
/** Lado de cada recuerdo, y lo que baja cada balda. */
export const LADO_RECUERDO = 44;
export const BALDAS = [46, 106] as const;
export const ALTO_BALDA = 14;

/** Dónde va el recuerdo número `n` (por orden de llegada), dentro de la estantería: apoyado en su balda. */
export const sitioDelRecuerdo = (n: number) => ({
  x: 13 + (n % COLUMNAS_ENCARGOS) * 55, y: BALDAS[Math.floor(n / COLUMNAS_ENCARGOS)] - LADO_RECUERDO + 3,
});
/** Los recuerdos que se conocen, cada uno con su celda en la lámina. */
export const recuerdosConCelda = (recuerdos: readonly string[]) => recuerdos
  .map((id) => ({ id, celda: ENCARGOS.findIndex((encargo) => encargo.id === id) })).filter(({ celda }) => celda >= 0).slice(0, ENCARGOS.length);

export const enLaEstanteria = ({ x, y }: { x: number; y: number }) =>
  x >= ESTANTERIA.left && x <= ESTANTERIA.left + ESTANTERIA.width && y >= ESTANTERIA.top - 10 && y <= ESTANTERIA.top + ESTANTERIA.height + 10;
