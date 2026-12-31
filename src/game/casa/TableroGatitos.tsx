/** El tablero de la casa en vertical: la fila de modos (dormir, decorar, foto, hámsters o conejos) y una ficha por gatito en casa. */
import "../../textos/zonas/casa";
import type { CSSProperties, ReactNode } from "react";
import { cssAssetUrl } from "../comun/assets";
import { bocadilloDe, CORAZONES_MEJOR_AMIGO, enCasaDe, esMejorAmigo, type CasaProgress } from "./casa";
import { favoritaDescubierta, HOJA_COMIDAS } from "./casaComida";
import { conComplemento } from "./casaComplementos";
import { ANIMACIONES_GATO, COLUMNAS_GATO, CUADRO_GATO, FILAS_GATO, modeloDibujado } from "./casaGatoArte";
import { estanciaDe, type Estancia } from "./casaJardin";
import { OBJETO_DE } from "./casaMuestras";
import { nombreDe, nombreDeAmigo } from "./casaNombres";
import { ropaDe } from "./casaRopa";
import { piezasEnCuadro } from "./casaVestidorArte";
import { DibujoAmigo } from "../progreso/DibujoAmigo";
import { PiezaAccesorio } from "./PiezaAccesorio";
import { t, type ClaveTexto } from "../../textos/index.ts";
import { Pictograma, Texto } from "../../textos/Texto";

/** Un botón de modo: en vertical va en la fila de encima del tablero, con rótulo; en apaisado, en la bandeja. */
export type ModoCasa = { id: string; etiqueta: ClaveTexto; rotulo: ClaveTexto; dibujo: ReactNode; usar: () => void };

type Props = {
  casa: CasaProgress;
  estancia: Estancia;
  acostando: boolean;
  hojaDe: (mundo: number) => string | undefined;
  /** Los modos de la fila; vacía (decorando, a la hora de dormir…) guarda su sitio para que la casa no salte. */
  modos: readonly ModoCasa[];
  /** El animal que llama a la puerta, si llama: su ficha ocupa el sitio de la de EN CASA. */
  visita: string | null;
  onFicha: (mundo: number) => void;
  onVisita: () => void;
  onElegir: () => void;
};

export function TableroGatitos({ casa, estancia, acostando, hojaDe, modos, visita, onFicha, onVisita, onElegir }: Props) {
  return <>
    {/* La fila guarda su sitio aunque esté vacía (decorando, a la hora de dormir…), para que la casa no salte. */}
    <div className="casa-modos" style={{ "--objetos": cssAssetUrl("./assets/sprites/casa-objetos-v1.webp") } as CSSProperties}>
      {modos.map((modo) => <button key={modo.id} type="button" className={`casa-modo${modo.id === "dormir" ? " casa-dormir" : ""}`} aria-label={t(modo.etiqueta)} onClick={modo.usar}>
        {modo.dibujo}<span className="texto-noa pequeno" aria-hidden="true"><Texto clave={modo.rotulo} /></span>
      </button>)}
    </div>
    {/* En vertical, el tablero de los gatitos en casa (de las dos estancias) llena el hueco de encima de la habitación. */}
    <nav className="casa-tablero" aria-label={t("casa.tablero.oculto")}
      style={{ "--caricia": cssAssetUrl("./assets/sprites/casa-caricia-v1.webp"), "--corazon": cssAssetUrl("./assets/sprites/ui-heart-v1.webp"), "--objetos": cssAssetUrl("./assets/sprites/casa-objetos-v1.webp"), "--banera-icono": cssAssetUrl("./assets/sprites/casa-banera-atras-v1.webp"), "--comidas": cssAssetUrl(HOJA_COMIDAS) } as CSSProperties}>
      {enCasaDe(casa).map((mundo) => {
        const gatito = casa.gatitos[mundo];
        if (!gatito) return null;
        const aqui = estanciaDe(casa, mundo) === estancia;
        const pide = acostando ? null : bocadilloDe(gatito);
        const favorita = pide === "comer" ? favoritaDescubierta(casa, mundo) : undefined;
        const hoja = hojaDe(mundo);
        const piezas = piezasEnCuadro(conComplemento(ropaDe(casa, mundo), mundo), "sentado", 0, modeloDibujado(mundo));
        const pintar = ({ tipo, pieza, caja }: (typeof piezas)[number]) => <PiezaAccesorio key={tipo} tipo={tipo} pieza={pieza} caja={caja} />;
        return <button key={mundo} type="button" className={`casa-tablero-ficha${aqui ? "" : " is-otra"}`} onClick={() => onFicha(mundo)}
          aria-label={t(aqui ? "casa.tablero.ficha.aqui.oculto" : "casa.tablero.ficha.otra.oculto", { nombre: nombreDe(mundo), corazones: gatito.corazones })}>
          <span className="casa-tablero-cara" aria-hidden="true">
            <span className="casa-tablero-gato">
              {piezas.filter((pieza) => pieza.detras).map(pintar)}
              <b className="casa-gatito-cuerpo" style={{ backgroundImage: hoja ? `url("${hoja}")` : undefined, backgroundSize: `${COLUMNAS_GATO * CUADRO_GATO}px ${FILAS_GATO * CUADRO_GATO}px`, backgroundPosition: `0 ${-ANIMACIONES_GATO.sentado.fila * CUADRO_GATO}px` }} />
              {piezas.filter((pieza) => !pieza.detras).map(pintar)}
            </span>
          </span>
          {pide && <span className="casa-tablero-pide" role="img" aria-label={t("casa.tablero.ficha.pide.oculto")}>
            {favorita ? <i className={`casa-comida is-${favorita}`} /> : <i className={`casa-objeto is-${OBJETO_DE[pide]}`} />}
          </span>}
          {!aqui && <span className="casa-tablero-puerta" aria-hidden="true"><Pictograma nombre="sala" /></span>}
          <span className="texto-noa pequeno casa-tablero-nombre" aria-hidden="true">{nombreDe(mundo)}</span>
          <span className="casa-tablero-corazones" aria-hidden="true">
            {esMejorAmigo(gatito) ? <Pictograma nombre="reto" /> : Array.from({ length: CORAZONES_MEJOR_AMIGO }, (_, indice) => <i key={indice} className={indice < gatito.corazones ? "is-lleno" : ""} />)}
          </span>
        </button>;
      })}
      {/* Mientras llama un visitante, su ficha ocupa el sitio de la de EN CASA: al tocarla se le abre la puerta. */}
      {visita ? <button type="button" className="casa-tablero-ficha is-visita" aria-label={t("casa.visitante.llama.oculto", { nombre: nombreDeAmigo(visita) })}
        onClick={onVisita}>
        <DibujoAmigo animal={visita} size={110} />
        <span className="texto-noa pequeno" aria-hidden="true"><Texto clave="casa.visitante.toc.rotulo" /></span>
      </button> : <button type="button" className="casa-tablero-ficha is-en-casa" aria-label={t("casa.enCasa.boton.oculto")}
        onClick={onElegir}>
        <i className="casa-objeto is-huella" aria-hidden="true" /><b className="casa-tablero-mas" aria-hidden="true" />
      </button>}
    </nav>
  </>;
}
