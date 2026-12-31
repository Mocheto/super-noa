/** Lo que hay debajo de la escena del bosque: la bandeja de la comida y los juguetes, la de decorar el nido y lo que lleva el dedo. */
import "../../textos/zonas/casa";
import { useState, type MouseEvent as ReactMouseEvent, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { COMIDAS_BOSQUE, MAX_CESTA, type ComidaBosque, type Nido, type ParteNido, type Vista } from "./casaBosque.ts";
import { IconoAro, IconoComida, IconoCorona, IconoLinterna, IconoLupa, IconoMiel, IconoNido, IconoPalo, IconoPelota, IconoPluma } from "./casaBosqueDibujos.tsx";
import { VERSIONES } from "../casa/casaDecoracion.ts";
import { tieneVersion, type RegalosProgress } from "../progreso/regalos.ts";
import type { Temporizadores } from "../comun/temporizadores";
import { t, tClave } from "../../textos/index.ts";
import { BotonControl, Pictograma } from "../../textos/Texto";

export type Juguete = "palo" | "pluma" | "linterna" | "pelota" | "aro" | "corona";
export type Cogido = ComidaBosque | "miel" | Juguete;
export const esComida = (cosa: Cogido): cosa is ComidaBosque => (COMIDAS_BOSQUE as readonly string[]).includes(cosa);

const DIBUJOS: Record<Juguete, (lado?: number) => ReactNode> = {
  palo: (lado) => <IconoPalo lado={lado} />, pluma: (lado) => <IconoPluma lado={lado} />, linterna: (lado) => <IconoLinterna lado={lado} />,
  pelota: (lado) => <IconoPelota lado={lado} />, aro: (lado) => <IconoAro lado={lado} />, corona: (lado) => <IconoCorona lado={lado} />,
};
const LADO_EN_EL_DEDO: Partial<Record<Cogido, number>> = { miel: 72, corona: 72, linterna: 72 };

/** Lo cogido, siguiendo al dedo. */
export function Arrastrado({ cosa, x, y }: { cosa: Cogido; x: number; y: number }) {
  const lado = LADO_EN_EL_DEDO[cosa] ?? 64;
  return <span className="bosque-arrastrado" style={{ left: x, top: y }} aria-hidden="true">
    {cosa === "miel" ? <IconoMiel lado={lado} /> : esComida(cosa) ? <IconoComida comida={cosa} lado={lado} /> : DIBUJOS[cosa](lado)}
  </span>;
}

type PropsBandeja = {
  vista: Vista; noche: boolean; cesta: Readonly<Record<ComidaBosque, number>>;
  /** Se enseña la estrella de dormir. */
  estrella: boolean;
  cogido: Cogido | null;
  linternaFija: boolean;
  /** Los juguetes de esta pantalla, en su orden. */
  juguetes: readonly Juguete[];
  hayLupa: boolean;
  onCoger: (cosa: Cogido, event: ReactPointerEvent<HTMLButtonElement>) => void;
  onTeclado: (cosa: Cogido, event: ReactMouseEvent<HTMLButtonElement>) => void;
  onBuscar: () => void; onDormir: () => void; onDecorar: () => void; onFoto: () => void; onAlClaro: () => void; onSalir: () => void;
};
export function BandejaBosque({ vista, noche, cesta, estrella, cogido, linternaFija, juguetes, hayLupa, onCoger, onTeclado, onBuscar, onDormir, onDecorar, onFoto, onAlClaro, onSalir }: PropsBandeja) {
  const boton = (cosa: Juguete) => <button key={cosa} type="button" className={`casa-bandeja-objeto${cogido === cosa || (cosa === "linterna" && linternaFija) ? " is-cogido" : ""}`}
    aria-label={t(`casa.bosque.${cosa}.oculto`)} aria-pressed={cosa === "linterna" ? linternaFija : undefined} onPointerDown={(event) => onCoger(cosa, event)} onClick={(event) => onTeclado(cosa, event)}>{DIBUJOS[cosa]()}</button>;
  return <div className="casa-bandeja bosque-bandeja" role="toolbar" aria-label={t("casa.bosque.bandeja.oculto")}>
    <span className="casa-bandeja-modos">
      {estrella && <button type="button" className="boton-control casa-bandeja-modo casa-dormir" aria-label={t("casa.dormir.empezar.oculto")} onClick={onDormir}><Pictograma nombre="estrella" /></button>}
      {vista === "copas" && <BotonControl className="casa-bandeja-modo" pictograma="flor" etiqueta="casa.bosque.nido.boton.oculto" onClick={onDecorar} />}
      <BotonControl className="casa-bandeja-modo" pictograma="marco" etiqueta="casa.bosque.foto.oculto" onClick={onFoto} />
      {vista !== "claro" ? <button type="button" className="boton-control casa-bandeja-modo" aria-label={t(vista === "copas" ? "casa.bosque.bajar.oculto" : "casa.bosque.alClaro.oculto")} onClick={onAlClaro}><Pictograma nombre="vuelve" /></button>
        : <BotonControl className="casa-bandeja-modo" pictograma="inicio" etiqueta="casa.bosque.volver.oculto" onClick={onSalir} />}
    </span>
    {(vista !== "copas" ? COMIDAS_BOSQUE : (["bellota"] as const)).map((comida) => <button key={comida} type="button" className={`casa-bandeja-objeto bosque-cesta${cogido === comida ? " is-cogido" : ""}${cesta[comida] ? "" : " is-vacia"}`}
      aria-label={t("casa.bosque.cesta.oculto", { comida: tClave(`casa.bosque.comida.${comida}.oculto`), cuantas: cesta[comida] })} onPointerDown={(event) => onCoger(comida, event)} onClick={(event) => onTeclado(comida, event)}>
      <IconoComida comida={comida} apagada={!cesta[comida]} />
      <b className="bosque-cuantas" data-lleno={cesta[comida] >= MAX_CESTA}>{cesta[comida]}</b>
    </button>)}
    {noche && vista !== "ciervos" && vista !== "osos" ? boton("linterna")
      : hayLupa && <button type="button" className="casa-bandeja-objeto" aria-label={t("casa.bosque.escondite.lupa.oculto")} onClick={onBuscar}><IconoLupa /></button>}
    {juguetes.map(boton)}
  </div>;
}

type PropsNido = { nido: Nido; parte: ParteNido; onParte: (parte: ParteNido) => void; regalos?: RegalosProgress; temporizadores: Temporizadores; onPoner: (parte: ParteNido, version: Nido[ParteNido]) => void; onSalir: () => void };
/** Decorar el nido de Ulu: el lecho o el adorno, con las versiones ganadas. */
export function BandejaNido({ nido, parte, onParte, regalos, temporizadores, onPoner, onSalir }: PropsNido) {
  const [meneo, setMeneo] = useState<number | null>(null);
  const ganada = (version: Nido[ParteNido]) => !regalos || tieneVersion(regalos, parte === "lecho" ? "nidoLecho" : "nidoAdorno", version);
  const poner = (version: Nido[ParteNido]) => {
    if (!ganada(version)) { setMeneo(version); temporizadores.despues(500, () => setMeneo(null)); return; }
    if (nido[parte] !== version) onPoner(parte, version);
  };
  return <div className="casa-bandeja is-decorar bosque-nido-bandeja" role="toolbar" aria-label={t("casa.bosque.nido.bandeja.oculto")}>
    <span className="bosque-partes">
      <BotonControl className="casa-bandeja-modo" pictograma="vuelve" etiqueta="casa.bosque.nido.salir.oculto" onClick={onSalir} />
      {(["lecho", "adorno"] as const).map((cual) => <button key={cual} type="button" className={`casa-bandeja-objeto casa-version${parte === cual ? " is-puesta" : ""}`} aria-pressed={parte === cual}
        aria-label={tClave(`casa.bosque.nido.${cual}.oculto`)} onClick={() => onParte(cual)}><IconoNido nido={nido} parte={cual} /></button>)}
    </span>
    {VERSIONES.map((version) => {
      const falta = !ganada(version);
      return <button key={`${parte}-${version}`} type="button" className={`casa-bandeja-objeto casa-version${nido[parte] === version ? " is-puesta" : ""}${falta ? " is-por-ganar" : ""}${meneo === version ? " is-meneo" : ""}`}
        aria-pressed={nido[parte] === version} aria-label={t(falta ? "casa.bosque.nido.porGanar.oculto" : "casa.bosque.nido.version.oculto", { parte: tClave(`casa.bosque.nido.${parte}.oculto`), numero: version + 1 })}
        onClick={() => poner(version)}><IconoNido nido={{ ...nido, [parte]: version }} parte={parte} /></button>;
    })}
  </div>;
}
