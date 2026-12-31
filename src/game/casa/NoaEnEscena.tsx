/** Noa en la escena de la casa, su cama y las páginas del cuento que lee. */
import "../../textos/zonas/casa";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { escalaEnSuelo, HABITACION_CASA } from "./casaHabitacion";
import { JARDIN, type Estancia } from "./casaJardin";
import { CAMA_NOA, CELDA_NOA, hojaDeNoa, paginaDelCuento, PIES_NOA, type Noa, type RopaNoa } from "./casaNoa";
import { t } from "../../textos/index.ts";
import { Pictograma } from "../../textos/Texto";
import type { Pictograma as NombrePictograma } from "../../textos/pictogramas.ts";

/** Escala de Noa: la de la profundidad, como los gatitos; en la cama, tal cual. */
export const escalaDeNoa = (noa: Noa, estancia: Estancia) =>
  noa.pose === "duerme" && !noa.destino ? 1 : escalaEnSuelo(estancia === "jardin" ? JARDIN : HABITACION_CASA, noa.y);

export function NoaEnEscena({ noa, ropa, cuadro, estancia, cogida, onSaludar, onArropar }: {
  noa: Noa; ropa: RopaNoa; cuadro: number; estancia: Estancia; cogida: boolean; onSaludar: () => void;
  /** Está en su cama esperando la mantita: el botón de teclado la arropa. */
  onArropar?: () => void;
}) {
  const duerme = cuadro === 13;
  // Cambiar de ropa hace «puf» (no al entrar en la casa).
  const [antes, setAntes] = useState({ ropa, veces: 0 });
  if (antes.ropa !== ropa) setAntes({ ropa, veces: antes.veces + 1 });
  return <div className={`casa-noa${cogida ? " is-cogida" : ""}${noa.tarea?.que === "bota" && !noa.destino ? " is-botando" : ""}${noa.pose === "salta" && noa.tarea?.que !== "bota" ? " is-salta" : ""}`}
    style={{ left: noa.x, top: noa.y - PIES_NOA, zIndex: cogida ? 1500 : duerme ? CAMA_NOA.z : Math.round(noa.y), "--escala": escalaDeNoa(noa, estancia) } as CSSProperties}>
    <b className="casa-noa-dibujo" style={{ backgroundImage: `url("${hojaDeNoa(duerme ? "pijama" : ropa)}")`, backgroundPosition: `${-cuadro * CELDA_NOA.ancho}px 0`,
      transform: (duerme ? -1 : noa.mira) < 0 ? "scaleX(-1)" : undefined }} />
    {antes.veces > 0 && <span key={antes.veces} className="casa-puf" aria-hidden="true" />}
    <button type="button" className="casa-noa-boton" aria-label={t(onArropar ? "casa.noa.arropa.oculto" : "casa.noa.saluda.oculto")}
      onClick={(event) => { if (event.detail === 0) (onArropar ?? onSaludar)(); }} />
  </div>;
}

/** La cama de Noa: hecha, o sin la manta mientras espera a que la arropen; arropada, la manta va por encima de ella. */
export function CamaNoa({ ocupada, arropada }: { ocupada: boolean; arropada: boolean }) {
  const estilo = { left: CAMA_NOA.left, top: CAMA_NOA.top, width: CAMA_NOA.width, height: CAMA_NOA.height, backgroundImage: `url("${CAMA_NOA.imagen}")` };
  return <>
    <i className={`casa-cama-noa${ocupada ? " is-deshecha" : ""}`} aria-hidden="true" style={{ ...estilo, zIndex: CAMA_NOA.z - 1 }} />
    {ocupada && arropada && <i className="casa-cama-noa is-manta" aria-hidden="true" style={{ ...estilo, zIndex: CAMA_NOA.z + 1 }} />}
  </>;
}

/** Los dibujos de las páginas, de dos en dos: sin texto ni voz. */
const PAGINAS: readonly (readonly [NombrePictograma, NombrePictograma])[] = [
  ["inicio", "gato"], ["flor", "vidas"], ["gato", "amigos"], ["marco", "reto"], ["estrella", "inicio"],
];

export function CuentoNoa({ noa, onPagina }: { noa: Noa; onPagina: () => void }) {
  // Lleva su propio reloj: con movimiento tranquilo las páginas también pasan.
  const [ahora, setAhora] = useState(() => performance.now());
  useEffect(() => {
    const reloj = window.setInterval(() => setAhora(performance.now()), 250);
    return () => window.clearInterval(reloj);
  }, []);
  const pagina = paginaDelCuento(noa, ahora);
  const sonarRef = useRef(onPagina);
  useEffect(() => { sonarRef.current = onPagina; });
  useEffect(() => sonarRef.current(), [pagina]);
  return <div className="casa-cuento" role="img" aria-label={t("casa.noa.cuento.oculto")} style={{ left: noa.x - 150, top: noa.y - 330 }}>
    <span key={pagina} className="casa-cuento-paginas">{PAGINAS[pagina].map((dibujo, lado) => <i key={lado}><Pictograma nombre={dibujo} /></i>)}</span>
  </div>;
}
