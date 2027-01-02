import { HABITACION_CASA as HABITACION } from "./casaHabitacion";

/** La lámpara de pie, para tocarla de noche (en px de la escena, alrededor de su luz y su pie). */
export const LAMPARA = { x: HABITACION.lampara.x - 50, y: HABITACION.lampara.y - 50, ancho: 100, alto: 250 };
export const enLaLampara = (punto: { x: number; y: number }) =>
  punto.x >= LAMPARA.x && punto.x <= LAMPARA.x + LAMPARA.ancho && punto.y >= LAMPARA.y && punto.y <= LAMPARA.y + LAMPARA.alto;
