/** Lo que solo se dibuja en la habitación: la alcoba de Noa, los muebles, sus zonas al decorar, la bañera, el armario y las luces de noche. */
import "../../textos/zonas/casa";
import { t, tClave } from "../../textos/index.ts";
import type { Decoracion, MuebleId } from "./casaDecoracion";
import { esMuebleMagico, MUEBLES_CASA, PARED_HASTA } from "./casaDecoracion";
import { HABITACION_CASA as HABITACION } from "./casaHabitacion";
import { LAMPARA } from "./casaLampara";
import { celdaDeMueble, MUEBLES_DE_LAMINA, ZONAS_DE_DECORAR } from "./casaMuestras";
import { ALCOBA, ESTANTERIA_NOA, LAMPARITA } from "./casaNoa";
import { CamaNoa } from "./NoaEnEscena";
import { EstrellasProyector } from "./PuestoCasa";

const VENTANA = HABITACION.ventanaNoche;

/** La alcoba de Noa, a la derecha, con su cama y sus cuentos (no se decora), y los muebles. */
export function FondoHabitacion({ fondoAlcoba, enCama, arropada, decoracion, onEstanteria }: {
  fondoAlcoba: string; enCama: boolean; arropada: boolean; decoracion: Decoracion; /** Leer un cuento, con el teclado. */ onEstanteria: (() => void) | null;
}) {
  return <>
    <img className="casa-alcoba" src={fondoAlcoba} alt="" draggable={false} style={{ left: ALCOBA.left, width: ALCOBA.width }} />
    <CamaNoa ocupada={enCama} arropada={arropada} />
    {onEstanteria && <button type="button" className="casa-estanteria-noa" aria-label={t("casa.noa.estanteria.oculto")}
      style={{ left: ESTANTERIA_NOA.izquierda, top: ESTANTERIA_NOA.arriba, width: ESTANTERIA_NOA.derecha - ESTANTERIA_NOA.izquierda, height: ESTANTERIA_NOA.abajo - ESTANTERIA_NOA.arriba }}
      onClick={(event) => { if (event.detail === 0) onEstanteria(); }} />}
    {/* Muebles, cada uno en la versión elegida, sobre la habitación vacía. */}
    {MUEBLES_DE_LAMINA.map((mueble) => {
      const dibujo = MUEBLES_CASA[mueble].dibujo!;
      return <i key={mueble} className={`casa-mueble${esMuebleMagico(mueble, decoracion[mueble]) ? " is-magica" : ""}`} aria-hidden="true"
        style={{ left: dibujo.x, top: dibujo.y, width: dibujo.ancho, height: dibujo.alto, ...celdaDeMueble(mueble, decoracion[mueble]) }} />;
    })}
  </>;
}

/** Al decorar, las zonas de los muebles para el teclado, y el destello del que se acaba de cambiar. */
export function ZonasDeDecorar({ decorando, elegido, destello, onElegir }: {
  decorando: boolean; elegido: MuebleId | null; destello: { mueble: MuebleId; id: number } | null; onElegir: (mueble: MuebleId) => void;
}) {
  return <>
    {decorando && <>
      <button type="button" className={`casa-mueble-zona is-pared${elegido === "pared" ? " is-elegido" : ""}`} style={{ left: -HABITACION.ampliacion, top: 0, width: HABITACION.ancho + HABITACION.ampliacion + HABITACION.ampliacionDerecha, height: PARED_HASTA }}
        aria-label={tClave("casa.decorar.mueble.pared.oculto")} onClick={(event) => { if (event.detail === 0) onElegir("pared"); }} />
      {ZONAS_DE_DECORAR.map(({ mueble, caja, trozo }) => <button key={`${mueble}-${trozo}`} type="button" className={`casa-mueble-zona${elegido === mueble ? " is-elegido" : ""}`}
        style={{ left: caja.x, top: caja.y, width: caja.ancho, height: caja.alto }} tabIndex={trozo ? -1 : undefined} aria-hidden={trozo ? true : undefined}
        aria-label={tClave(`casa.decorar.mueble.${mueble}.oculto`)} onClick={(event) => { if (event.detail === 0) onElegir(mueble); }} />)}
    </>}
    {destello && (() => {
      const caja = MUEBLES_CASA[destello.mueble].caja ?? { x: 0, y: 0, ancho: HABITACION.ancho, alto: PARED_HASTA };
      return <i key={`destello-${destello.id}`} className="casa-destello" aria-hidden="true" style={{ left: caja.x + caja.ancho / 2, top: caja.y + caja.alto / 2 }} />;
    })()}
  </>;
}

/** Brillan cuando se lleva a un gatito que puede usarlos. */
export function BaneraYArmario({ brillaBanera, brillaArmario }: { brillaBanera: boolean; brillaArmario: boolean }) {
  return <>
    {brillaBanera && <i className="casa-banera-brillo" aria-hidden="true"
      style={{ left: HABITACION.zonaBanera.izquierda - 8, top: HABITACION.zonaBanera.arriba - 55, width: HABITACION.zonaBanera.derecha - HABITACION.zonaBanera.izquierda + 16, height: HABITACION.zonaBanera.abajo - HABITACION.zonaBanera.arriba + 20 }} />}
    <img className={`casa-armario${brillaArmario ? " is-brilla" : ""}`} src={HABITACION.armario.imagen} alt="" draggable={false}
      style={{ left: HABITACION.armario.left, top: HABITACION.armario.top, width: HABITACION.armario.width, height: HABITACION.armario.height }} />
    <img className="casa-ventana-noche" src={VENTANA.imagen} alt="" draggable={false} style={{ left: VENTANA.left, top: VENTANA.top, width: VENTANA.width, height: VENTANA.height }} />
  </>;
}

/** De noche: la lámpara de pie, la lamparita y las estrellas del proyector. */
export function LucesHabitacion({ apagada, estrellas, onLampara }: { apagada: boolean; estrellas: boolean; onLampara: () => void }) {
  return <>
    {estrellas && <EstrellasProyector />}
    <button type="button" className={`casa-lampara${apagada ? " is-apagada" : ""}`} aria-pressed={!apagada}
      aria-label={t("casa.dormir.lampara.oculto")} style={{ left: LAMPARA.x, top: LAMPARA.y, width: LAMPARA.ancho, height: LAMPARA.alto }}
      onClick={(event) => { if (event.detail === 0) onLampara(); }} />
    {!apagada && <i className="casa-lamparita" aria-hidden="true" style={{ left: LAMPARITA.x, top: LAMPARITA.y }} />}
  </>;
}
