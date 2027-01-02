/** Dibujos sin estado de la casa: caras de los botones, flechas de la madriguera y muestras de las versiones al decorar. */
import type { CSSProperties } from "react";
import { cssAssetUrl } from "../comun/assets";
import { cajasDe, JUEGOS_TUBOS, MADERA_DESDE, MUEBLES_CASA, TONOS_PARED, VERSIONES, type MuebleId, type Version } from "./casaDecoracion";
import { ARTE_JAULA, casitaDe } from "./casaHamstersArte";
import { CELDA_PARTE, FLECHA_BAJAR, FLECHA_SUBIR, HOJA_ZANAHORIA } from "./casaMadrigueraArte";
import { PECERA } from "./casaPecera";
import type { NecesidadId } from "./casa";
import type { ComidaConejo } from "./casaMadrigueraMejoras";
import type { Herramienta } from "./casaInteraccion";
import type { ParteCueva } from "./casaProgreso";
import { useDibujoDeColor } from "./useDibujoDeColor";

/** Cada comida y su dibujo: la zanahoria es la de siempre; las otras, de la hoja nueva. */
export const COMIDA_ICONO: Readonly<Record<ComidaConejo, string>> = { zanahoria: "is-zanahoria", lechuga: "is-lechuga", diente: "is-diente", trebol: "is-trebol" };

/** La cara de un conejo para el botón de la bandeja que lleva a la madriguera. */
export const CaraConejo = () => <i className="casa-cara-conejo" aria-hidden="true" style={{ backgroundImage: cssAssetUrl(HOJA_ZANAHORIA) }} />;
/** La flecha para bajar a la madriguera o subir; el dedo la toca en la escena y el botón es para el teclado. */
export const FlechaMadriguera = ({ sentido, etiqueta, onUsar }: { sentido: "bajar" | "subir"; etiqueta: string; onUsar: () => void }) => {
  const { x, y } = sentido === "bajar" ? FLECHA_BAJAR : FLECHA_SUBIR;
  return <button type="button" className={`casa-flecha-madriguera is-${sentido}`} style={{ left: x, top: y }} aria-label={etiqueta}
    onClick={(event) => { if (event.detail === 0) onUsar(); }}>
    <svg viewBox="0 0 40 40" aria-hidden="true"><path d="M13 4h14v16h9L20 37 4 20h9z" fill="#ffd76a" stroke="#2f1d33" strokeWidth="3" /></svg>
  </button>;
};
/** Cara de hámster (Perla asomada, la séptima pose de su hoja), para el botón que lleva a la jaula y la pista. */
export const CaraHamster = () => <i className="casa-cara-hamster" aria-hidden="true" style={{ backgroundImage: cssAssetUrl(ARTE_JAULA.hamsters.perla) }} />;

/** Necesidad que enseña cada objeto en el bocadillo. */
export const OBJETO_DE: Record<NecesidadId, Herramienta | "mano"> = { comer: "cuenco", mimos: "mano", bano: "esponja", jugar: "pelota" };

/** Los muebles que se dibujan de su lámina, encima de la habitación vacía. */
export const MUEBLES_DE_LAMINA = (Object.keys(MUEBLES_CASA) as MuebleId[]).filter((mueble) => MUEBLES_CASA[mueble].dibujo !== null);
/** Lo que brilla al decorar; los tubos van primero, por debajo de las partes que quedan dentro de su caja. */
export const ZONAS_DE_DECORAR = (Object.keys(MUEBLES_CASA) as MuebleId[])
  .sort((a, b) => Number(b === "tubos") - Number(a === "tubos"))
  .flatMap((mueble) => cajasDe(mueble).map((caja, trozo) => ({ mueble, caja, trozo })));
const LADO_MUESTRA = 48;
/** El trozo de la capa del adorno donde está el escondite (px del dibujo de la pecera), llevado a la muestra. */
const TROZO_ESCONDITE = { x: PECERA.castillo.x - 45, y: 99, lado: 92 };
const ESCONDITE_EN_MUESTRA: CSSProperties = {
  backgroundSize: `${PECERA.ancho * LADO_MUESTRA / TROZO_ESCONDITE.lado}px ${PECERA.alto * LADO_MUESTRA / TROZO_ESCONDITE.lado}px`,
  backgroundPosition: `${-TROZO_ESCONDITE.x * LADO_MUESTRA / TROZO_ESCONDITE.lado}px ${-TROZO_ESCONDITE.y * LADO_MUESTRA / TROZO_ESCONDITE.lado}px`,
};

/** Fondo de la celda de la versión `version` en la lámina del mueble (cinco celdas en fila). */
export function celdaDeMueble(mueble: MuebleId, version: Version): CSSProperties {
  const dibujo = MUEBLES_CASA[mueble].dibujo!;
  return { backgroundImage: `url("${dibujo.imagen}")`, backgroundSize: `${VERSIONES.length * 100}% 100%`, backgroundPosition: `${(version / (VERSIONES.length - 1)) * 100}% 0` };
}

/** Las tres partes que se decoran en la madriguera y el regalo de cada una. */
export const PARTE_DE_PREMIO = { cuevaCama: "cama", cuevaEstante: "estante", cuevaJuguete: "juguete" } as const;
export const PREMIO_DE_PARTE = { cama: "cuevaCama", estante: "cuevaEstante", juguete: "cuevaJuguete" } as const;
/** Una versión de la cama, el estante o el juguete de las cuevas, en un cuadrado de `lado` px. */
export function MuestraCueva({ parte, version, lado }: { parte: ParteCueva; version: number; lado: number }) {
  const celda = CELDA_PARTE[parte];
  const alto = (lado * celda.alto) / celda.ancho;
  return <span className="casa-muestra-cueva" aria-hidden="true" style={{ width: lado, height: alto, backgroundImage: cssAssetUrl(celda.hoja), backgroundSize: `${lado * 5}px ${alto}px`, backgroundPositionX: `${-lado * version}px` }} />;
}

/** Muestra de un dibujo de la pecera o la jaula en el color de una versión: una puerta del mueble o la jaula entera. */
function MuestraDeColor({ parte, version, entero = false }: { parte: "mueblePecera" | "baseJaula"; version: Version; entero?: boolean }) {
  const madera = parte === "mueblePecera";
  const url = useDibujoDeColor(madera ? PECERA.fondo : ARTE_JAULA.jaula, parte, version);
  // En la bandeja basta una puerta; en la tarjeta del regalo (`entero`), el mueble completo.
  const trozo = madera ? { x: 0, y: MADERA_DESDE, ancho: entero ? PECERA.ancho : PECERA.ancho / 2, alto: PECERA.alto - MADERA_DESDE } : null;
  if (!trozo) return <i className="casa-muestra" style={{ backgroundImage: `url("${url}")`, backgroundSize: "contain", backgroundPosition: "center" }} />;
  const escala = LADO_MUESTRA / trozo.ancho;
  return <i className="casa-muestra" style={{ width: LADO_MUESTRA, height: trozo.alto * escala, backgroundImage: `url("${url}")`, backgroundSize: `${PECERA.ancho * escala}px ${PECERA.alto * escala}px`, backgroundPosition: `${-trozo.x * escala}px ${-trozo.y * escala}px` }} />;
}

/** Muestra de una versión en la bandeja: el mueble en esa versión, las rayas de la pared o los colores. */
export function Muestra({ mueble, version, entero, falta }: { mueble: MuebleId; version: Version; entero?: boolean; falta?: boolean }) {
  // Por ganar, la silueta tiene que decir qué es: el tubo con su codo, la brocha de la pared o el mueble entero, y no un
  // cuadro de color igual para todo.
  if (falta && (mueble === "tubos" || mueble === "pared")) return <i className={`casa-muestra is-${mueble === "tubos" ? "tubo" : "brocha"}`} />;
  if (mueble === "mueblePecera" || mueble === "baseJaula") return <MuestraDeColor parte={mueble} version={version} entero={entero || falta} />;
  if (mueble === "tubos") {
    const { rojo, azul, amarillo } = JUEGOS_TUBOS[version];
    return <i className="casa-muestra is-pared" style={{ background: `linear-gradient(${rojo} 0 33.4%, ${azul} 0 66.7%, ${amarillo} 0)` }} />;
  }
  // Del adorno, su escondite; de la casita, entera.
  if (mueble === "adornoPecera") return <i className="casa-muestra" style={{ backgroundImage: cssAssetUrl(PECERA.adornos[version]), ...ESCONDITE_EN_MUESTRA }} />;
  if (mueble === "casita") {
    const { hoja, celdas, colocado } = casitaDe(version);
    return <i className="casa-muestra" style={{ backgroundImage: cssAssetUrl(hoja), backgroundSize: `${celdas * LADO_MUESTRA}px ${LADO_MUESTRA}px`, backgroundPosition: `${-colocado.celda * LADO_MUESTRA}px 0` }} />;
  }
  const dibujo = MUEBLES_CASA[mueble].dibujo;
  if (!dibujo) {
    const [claro, oscuro] = TONOS_PARED[version];
    return <i className="casa-muestra is-pared" style={{ background: `repeating-linear-gradient(90deg, ${claro} 0 8px, ${oscuro} 8px 16px)` }} />;
  }
  const escala = LADO_MUESTRA / Math.max(dibujo.ancho, dibujo.alto);
  return <i className="casa-muestra" style={{ width: dibujo.ancho * escala, height: dibujo.alto * escala, ...celdaDeMueble(mueble, version) }} />;
}
