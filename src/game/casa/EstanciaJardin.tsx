/**
 * Lo que solo se dibuja en el jardín: la madriguera en corte y el portillo del bosque (al fondo), y el puesto, la
 * colchoneta, los maceteros, el visitante, las luciérnagas y las mariposas. Se descarga aparte de la casa.
 */
import "../../textos/zonas/casa";
import type { CSSProperties, MouseEvent, ReactNode } from "react";
import { t, tClave } from "../../textos/index.ts";
import { Texto } from "../../textos/Texto";
import type { IdAnimalBosque } from "../bosque/casaBosque.ts";
import { AMPLIACION_PORTILLO, PORTILLO } from "../bosque/casaBosqueArte.ts";
import { RetratoAnimal } from "../bosque/casaBosqueDibujos.tsx";
import type { useBosqueEnCasa } from "../bosque/useBosqueEnCasa";
import type { CasaProgress } from "./casa";
import { ESCENA_CASA } from "./casaInteraccion";
import { BOTAR_MS, BOTES, celdaDeMacetero, CELDAS_MACETEROS, JARDIN, jardinDe, luciernagasDelJardin } from "./casaJardin";
import { FONDO_CORTE, FONDO_PRADERA } from "./casaMadrigueraArte";
import { FlechaMadriguera } from "./casaMuestras";
import { PuestoJardin } from "./PuestoCasa";
import { usePortillo } from "./useClimaCasa";
import type { useJardin } from "./useJardin";
import { VisitanteJardin, type ReaccionVisitante, type Visita } from "./VisitanteJardin";

type PropsFondo = {
  /** La casa está abierta (no en la llegada). */
  interactivo: boolean;
  bajoTierra: boolean;
  acostando: boolean;
  portilloAbierto: boolean;
  /** Noa está en el bosque. */
  enBosque: boolean;
  /** Un lobo que asoma, un aullido o un ululato. */
  anuncio: ReturnType<typeof useBosqueEnCasa>["anuncio"];
  /** El animal del bosque que pide algo. */
  pide: IdAnimalBosque | null;
  onMirarMadriguera: (abajo: boolean) => void;
  onEntrarAlBosque: (irA?: IdAnimalBosque | null) => void;
};

export function FondoJardin({ interactivo, bajoTierra, acostando, portilloAbierto, enBosque, anuncio, pide, onMirarMadriguera, onEntrarAlBosque }: PropsFondo) {
  const portilloRef = usePortillo({ enJardin: true, abierto: portilloAbierto, asoma: anuncio?.tipo === "lobo" ? 1 : 0, enBosque });
  return <>
    {[FONDO_PRADERA, FONDO_CORTE].map((zona) => <img key={zona.imagen} className="casa-madriguera" src={zona.imagen} alt="" draggable={false}
      style={{ left: zona.x, top: zona.y, width: zona.ancho, height: zona.alto }} />)}
    {interactivo && !bajoTierra && <FlechaMadriguera sentido="bajar" etiqueta={t("casa.madriguera.bajar.oculto")} onUsar={() => onMirarMadriguera(true)} />}
    {bajoTierra && <FlechaMadriguera sentido="subir" etiqueta={t("casa.madriguera.subir.oculto")} onUsar={() => onMirarMadriguera(false)} />}
    <canvas ref={portilloRef} className="casa-portillo" width={AMPLIACION_PORTILLO} height={ESCENA_CASA.alto} aria-hidden="true" style={{ left: ESCENA_CASA.ancho }} />
    {interactivo && !acostando && !bajoTierra && <button type="button" className={`casa-portillo-zona${portilloAbierto ? " is-abierto" : ""}`} disabled={!portilloAbierto}
      aria-label={t(portilloAbierto ? "casa.bosque.portillo.oculto" : "casa.bosque.cerrado.oculto")}
      style={{ left: PORTILLO.zona.izquierda, top: PORTILLO.zona.arriba, width: PORTILLO.zona.derecha - PORTILLO.zona.izquierda, height: PORTILLO.zona.abajo - PORTILLO.zona.arriba }}
      onClick={(event) => { if (event.detail === 0) onEntrarAlBosque(); }} />}
    {anuncio && !bajoTierra && <span key={anuncio.id} className="casa-anuncio texto-noa" aria-hidden={anuncio.tipo !== "lobo"} aria-label={anuncio.tipo === "lobo" ? t("casa.bosque.lobo.oculto") : undefined}
      style={{ left: PORTILLO.x, top: PORTILLO.zona.arriba - 40, display: anuncio.tipo === "lobo" ? "none" : undefined }}>
      <Texto clave={anuncio.tipo === "buho" ? "casa.bosque.ulular.rotulo" : "casa.bosque.aullido.rotulo"} /></span>}
    {pide && !acostando && !bajoTierra && <button type="button" className="casa-aviso-bosque" aria-label={t("casa.bosque.aviso.oculto", { nombre: tClave(`casa.bosque.animal.${pide}.rotulo`) })}
      style={{ left: PORTILLO.x, top: PORTILLO.zona.arriba - 10 }} onPointerDown={(event) => event.stopPropagation()} onClick={() => onEntrarAlBosque(pide)}>
      <RetratoAnimal id={pide} lado={72} /></button>}
  </>;
}

type Jardin = ReturnType<typeof useJardin>;
type PropsSuelo = {
  casa: CasaProgress;
  ahora: number;
  noche: boolean;
  reduceMotion: boolean;
  /** Con un gatito cogido, la colchoneta brilla. */
  brilla: boolean;
  botando: boolean;
  /** Noa lleva la regadera: brillan los maceteros. */
  riega: boolean;
  riego: Jardin["riego"];
  visita: Visita | null;
  reaccion: ReaccionVisitante | null;
  llevaPlato: boolean;
  piesVisitante: { x: number; y: number };
  mariposas: ReturnType<Jardin["mariposasEn"]>;
  onMariposa: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Abre el puesto de manzanas; sin él, no hay puesto. */
  onPuesto: (() => void) | null;
  /** Lo que haya en el suelo por delante del puesto. */
  children?: ReactNode;
};

export function SueloJardin({ casa, ahora, noche, reduceMotion, brilla, botando, riega, riego, visita, reaccion, llevaPlato, piesVisitante, mariposas, onMariposa, onPuesto, children }: PropsSuelo) {
  return <>
    {onPuesto && <PuestoJardin onAbrir={onPuesto} />}
    {children}
    <img className={`casa-colchoneta${brilla ? " is-brilla" : ""}${botando ? " is-bota" : ""}`} src={JARDIN.colchoneta.imagen} alt="" draggable={false}
      style={{ left: JARDIN.colchoneta.left, top: JARDIN.colchoneta.top, width: JARDIN.colchoneta.width, height: JARDIN.colchoneta.height, "--bote": `${BOTAR_MS / BOTES}ms` } as CSSProperties} />
    {jardinDe(casa).maceteros.map((macetero, indice) => {
      const caja = JARDIN.maceteros[indice];
      return <i key={indice} role="img" aria-label={tClave(`casa.jardin.macetero.${macetero.etapa}.oculto`)}
        className={`casa-macetero${riega ? " is-brilla" : ""}`}
        style={{ left: caja.left, top: caja.top, width: caja.width, height: caja.height, backgroundPositionX: `${(celdaDeMacetero(macetero) / (CELDAS_MACETEROS - 1)) * 100}%` }}>
        {riego?.indice === indice && <i key={riego.id} className="casa-riego" aria-hidden="true" />}
      </i>;
    })}
    {riego && riego.efecto !== "espera" && <i key={`destello-${riego.id}`} className="casa-destello" aria-hidden="true"
      style={{ left: JARDIN.maceteros[riego.indice].left + JARDIN.maceteros[riego.indice].width / 2, top: JARDIN.maceteros[riego.indice].top + 30 }} />}
    {/* El visitante: en el jardín, asomando por la valla o dentro; en la habitación, su bocadillo sobre la puerta. */}
    {visita && <VisitanteJardin visita={visita} reaccion={reaccion} espera={llevaPlato} pies={piesVisitante} />}
    {/* De noche en el jardín, luciérnagas por encima de la capa de noche. */}
    {noche && luciernagasDelJardin((indice) => reduceMotion ? indice * 7000 : ahora).map(({ x, y }, indice) =>
      <i key={indice} className="casa-luciernaga" aria-hidden="true" style={{ left: x, top: y, animationDelay: `${-indice * 0.37}s` }} />)}
    {mariposas.map((mariposa, indice) => <button key={indice} type="button" aria-label={t("casa.jardin.mariposa.oculto")}
      className={`casa-mariposa${mariposa.quieta ? " is-posada" : ""}${indice % 2 ? " is-otra" : ""}`} style={{ left: mariposa.x, top: mariposa.y }}
      data-indice={indice} onClick={onMariposa} />)}
  </>;
}
