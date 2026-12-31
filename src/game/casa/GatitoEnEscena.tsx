/** Un gatito de la casa dibujado en la escena: su cuadro de la hoja (o el arropado, o el de jugar), sus accesorios y sus bocadillos. */
import "../../textos/zonas/casa";
import type { CSSProperties } from "react";
import type { NecesidadId, RespuestaCuidado } from "./casa";
import type { Comida } from "./casaComida";
import { conComplemento } from "./casaComplementos";
import type { Andante } from "./casaDeambular";
import { CUADROS_ARROPADO } from "./casaDormirArte";
import { COLUMNAS_GATO, CUADRO_GATO, FILAS_GATO, FILAS_PELOTA, modeloDibujado, type AnimacionGato } from "./casaGatoArte";
import { BOTAR_MS, BOTES } from "./casaJardin";
import { OBJETO_DE } from "./casaMuestras";
import { nombreDe } from "./casaNombres";
import type { FaseJuego } from "./casaPelota";
import type { Ropa } from "./casaRopa";
import { piezasEnCuadro } from "./casaVestidorArte";
import { PiezaAccesorio } from "./PiezaAccesorio";
import { t } from "../../textos/index.ts";
import { Texto } from "../../textos/Texto";

/** Fila de los pies dentro del cuadro de 160 × 160 de la hoja del gato. */
export const PIES_GATITO = 152;

/** Cómo se ve un gatito en este momento; lo calcula la casa en cada cuadro. */
export type AspectoGatito = {
  mundo: number;
  indice: number;
  enBrazos: boolean;
  andante: Andante;
  llegando: boolean;
  pide: NecesidadId | null;
  respuesta: { tipo: RespuestaCuidado; corazon: boolean; favorita?: boolean } | undefined;
  jugando: FaseJuego | null;
  tapado: boolean;
  dormido: boolean;
  animacion: AnimacionGato;
  fila: number;
  cuadro: number;
  hoja: string | undefined;
  mira: Andante["mira"];
  escala: number;
  deJuego: Parameters<typeof piezasEnCuadro>[4];
  hojaJuego: string | undefined;
};

type Props = {
  aspecto: AspectoGatito;
  ropa: Ropa;
  /** Su comida favorita, si ya se ha descubierto: sale en su bocadillo de hambre. */
  favorita: Comida | null | undefined;
  /** La hoja del arropado con su mantita (mientras se pinta, la de dormir). */
  arropado: string | undefined;
  botando: boolean;
  /** Sale del escondite del mueble: salta desde el hueco (`hueco`, en px de la escena). */
  delEscondite: boolean;
  hueco: { x: number; y: number };
  conMenu: boolean;
  saluda: boolean;
  /** Su bocadillo: grande, pequeño o ninguno (fuera de la vista, con menú…), y si va hacia la izquierda junto al borde. */
  bocadillo: "grande" | "pequeno" | null;
  bocadilloIzquierda: boolean;
  /** Delante de lo que le tocaría por su profundidad: encima de Noa o en su cama. */
  z?: number;
  /** Con la galleta estrella: da volteretas y brilla. */
  voltea?: boolean;
  brilla?: boolean;
};

export function GatitoEnEscena({ aspecto, ropa, favorita, arropado, botando, delEscondite, hueco, conMenu, saluda, bocadillo, bocadilloIzquierda, z, voltea = false, brilla = false }: Props) {
  const { mundo, enBrazos, andante, llegando, pide, respuesta, jugando, tapado, dormido, animacion, fila, cuadro, hoja, mira, escala, deJuego, hojaJuego } = aspecto;
  // Arropado: su pose propia (cabeza fuera, mantita de su color); mientras se pinta, la de dormir.
  const conArropado = tapado ? arropado : undefined;
  const dibujo = conArropado
    ? { backgroundImage: `url("${conArropado}")`, backgroundSize: `${CUADROS_ARROPADO * CUADRO_GATO}px ${CUADRO_GATO}px`, backgroundPosition: `${-(cuadro % CUADROS_ARROPADO) * CUADRO_GATO}px 0` }
    : deJuego ? { backgroundImage: `url("${hojaJuego}")`, backgroundSize: `${COLUMNAS_GATO * CUADRO_GATO}px ${FILAS_PELOTA.length * CUADRO_GATO}px`, backgroundPosition: `${-deJuego.cuadro * CUADRO_GATO}px ${-FILAS_PELOTA.indexOf(deJuego.hoja) * CUADRO_GATO}px` }
    : { backgroundImage: hoja ? `url("${hoja}")` : undefined, backgroundSize: `${COLUMNAS_GATO * CUADRO_GATO}px ${FILAS_GATO * CUADRO_GATO}px`, backgroundPosition: `${-cuadro * CUADRO_GATO}px ${-fila * CUADRO_GATO}px` };
  // Sus accesorios, en su sitio en este cuadro (alas y capa detrás de él); arropado, no se ven.
  const piezas = tapado ? [] : piezasEnCuadro(conComplemento(ropa, mundo), animacion, cuadro, modeloDibujado(mundo), deJuego);
  const pintar = ({ tipo, pieza, caja }: (typeof piezas)[number]) => <PiezaAccesorio key={tipo} tipo={tipo} pieza={pieza} caja={caja} />;
  return <div role="img" aria-label={t("casa.gatito.oculto", { nombre: nombreDe(mundo) })}
    className={`casa-gatito${enBrazos ? " is-cogido" : ""}${llegando ? " is-llegando" : ""}${respuesta && !jugando ? ` is-${respuesta.tipo}` : ""}${jugando === "salta" ? " is-salta-pelota" : ""}${respuesta?.favorita ? " is-favorita" : ""}${dormido ? " is-dormido" : ""}${botando ? " is-botando" : ""}${animacion === "andar" ? " is-andando" : ""}${ropa.alas ? " con-alas" : ""}${delEscondite ? " is-del-escondite" : ""}${conMenu ? " is-con-menu" : ""}${saluda && !dormido ? " is-saluda" : ""}${voltea ? " is-voltereta" : ""}`}
    style={{ left: andante.x, top: andante.y - PIES_GATITO, zIndex: enBrazos ? 1500 : z ?? Math.round(andante.y), "--escala": escala, "--bote": `${BOTAR_MS / BOTES}ms`,
      ...(delEscondite ? { "--dx": `${hueco.x - andante.x}px`, "--dy": `${hueco.y - andante.y}px` } : {}) } as CSSProperties}>
    <span className="casa-gatito-dibujo" style={{ transform: mira < 0 ? "scaleX(-1)" : undefined }}>
      {piezas.filter((pieza) => pieza.detras).map(pintar)}<b className="casa-gatito-cuerpo" style={dibujo} />{piezas.filter((pieza) => !pieza.detras).map(pintar)}
    </span>
    {pide && bocadillo && !respuesta && !jugando && !dormido &&
      <span className={`casa-bocadillo${bocadillo === "grande" ? "" : " is-pequeno"}${bocadilloIzquierda ? " is-izquierda" : ""}`} aria-hidden="true">{pide === "comer" && favorita
        ? <i className={`casa-comida is-${favorita}`} /> : <i className={`casa-objeto is-${OBJETO_DE[pide]}`} />}</span>}
    {respuesta?.favorita && <span className="casa-nam texto-noa" aria-hidden="true"><Texto clave="casa.comida.nam.rotulo" /></span>}
    {brilla && <span className="casa-chispas" aria-hidden="true"><i /><i /><i /><i /></span>}
    {respuesta?.corazon && <span className="casa-corazon" aria-hidden="true" />}
  </div>;
}
