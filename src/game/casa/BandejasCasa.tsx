/**
 * Las bandejas de la casa, sin estado: decorar, la hora de dormir, la jaula de hámsters, la madriguera y la de cuidar
 * (cuenco con su abanico, objetos, caña de pluma, plato del visitante, regadera y cesta del puesto). La casa decide cuál se ve y les pasa
 * lo que tienen que enseñar y qué hacer con cada botón.
 */
import "../../textos/zonas/casa";
import type { CSSProperties, MouseEvent as ReactMouseEvent, PointerEvent as ReactPointerEvent } from "react";
import { cssAssetUrl } from "../comun/assets";
import { COMIDAS, type Comida } from "./casaComida";
import { VERSIONES, type Decoracion, type MuebleId, type Version } from "./casaDecoracion";
import { ARTE_JAULA } from "./casaHamstersArte";
import type { Herramienta } from "./casaInteraccion";
import { COMIDAS_CONEJO, decoracionDe, VERSIONES_CUEVA, type ComidaConejo } from "./casaMadrigueraMejoras";
import { Muestra, MuestraCueva, PREMIO_DE_PARTE } from "./casaMuestras";
import { IconoCanaPluma } from "./casaPlumaArte";
import { PARTES_CUEVA, type ParteCueva } from "./casaProgreso";
import { COMIDAS_AMIGOS } from "./casaVisitante";
import { COMIDA_ICONO } from "./casaMuestras";
import { DibujoEspecial } from "./PuestoCasa";
import type { FriendFood } from "../progreso/friends";
import type { Especial } from "../progreso/puesto";
import { tieneVersion, type RegalosProgress } from "../progreso/regalos";
import type { ModoCasa } from "./TableroGatitos";
import { t, tClave } from "../../textos/index.ts";
import { BotonControl } from "../../textos/Texto";

type AlPulsar = (event: ReactPointerEvent<HTMLButtonElement>) => void;
type AlTeclado = (event: ReactMouseEvent<HTMLButtonElement>) => void;

type PropsDecorar = {
  elegido: MuebleId | null;
  decoracion: Decoracion;
  regalos: RegalosProgress | undefined;
  /** La versión por ganar que se menea al tocarla. */
  meneo: { mueble: MuebleId; version: Version; id: number } | null;
  onCuidar: () => void;
  onMenear: (mueble: MuebleId, version: Version) => void;
  onVersion: (mueble: MuebleId, version: Version, momento: number) => void;
};

/** Decorar: volver a cuidar y las cinco versiones del mueble elegido (las que faltan por ganar, en silueta con lazo). */
export function BandejaDecorar({ elegido, decoracion, regalos, meneo, onCuidar, onMenear, onVersion }: PropsDecorar) {
  return <div className="casa-bandeja is-decorar" aria-label={t("casa.decorar.bandeja.oculto")} role="toolbar">
    <BotonControl className="casa-bandeja-modo" pictograma="vuelve" etiqueta="casa.decorar.cuidar.oculto" onClick={onCuidar} />
    {elegido && VERSIONES.map((version) => {
      // Por ganar: su silueta con un lazo; al tocarla solo se menea.
      const falta = regalos ? !tieneVersion(regalos, elegido, version) : false;
      const seMenea = meneo?.mueble === elegido && meneo.version === version;
      return <button key={seMenea ? `${version}-${meneo.id}` : version} type="button" className={`casa-bandeja-objeto casa-version${decoracion[elegido] === version ? " is-puesta" : ""}${falta ? " is-por-ganar" : ""}${seMenea ? " is-meneo" : ""}`}
        aria-label={t(falta ? "casa.decorar.porGanar.oculto" : "casa.decorar.version.oculto", { mueble: tClave(`casa.decorar.mueble.${elegido}.oculto`), numero: version + 1 })} aria-pressed={decoracion[elegido] === version}
        onClick={(event) => { if (falta) onMenear(elegido, version); else onVersion(elegido, version, event.timeStamp); }}>
        <Muestra mueble={elegido} version={version} falta={falta} />
      </button>;
    })}
  </div>;
}

type PropsDormir = {
  llevaMantita: boolean;
  lamparaApagada: boolean;
  onSalir: () => void;
  onFoto: () => void;
  onCogerMantita: AlPulsar;
  /** Con el teclado, la mantita va al primer gatito sin arropar. */
  onArroparSiguiente: () => void;
  onLampara: () => void;
};

/** La hora de dormir: salir, foto, la mantita para arrastrar y la lámpara (en apaisado la bandeja tapa la de la habitación). */
export function BandejaDormir({ llevaMantita, lamparaApagada, onSalir, onFoto, onCogerMantita, onArroparSiguiente, onLampara }: PropsDormir) {
  return <div className="casa-bandeja" aria-label={t("casa.dormir.bandeja.oculto")} role="toolbar">
    <span className="casa-bandeja-modos">
      <BotonControl className="casa-bandeja-modo" pictograma="vuelve" etiqueta="casa.dormir.salir.oculto" onClick={onSalir} />
      <BotonControl className="casa-bandeja-modo" pictograma="marco" etiqueta="casa.foto.boton.oculto" onClick={onFoto} />
    </span>
    <button type="button" className={`casa-bandeja-objeto${llevaMantita ? " is-cogido" : ""}`} aria-label={t("casa.dormir.mantita.oculto")}
      onPointerDown={onCogerMantita} onClick={(event) => { if (event.detail === 0) onArroparSiguiente(); }}>
      <i className="casa-objeto is-mantita" />
    </button>
    <button type="button" className="casa-bandeja-objeto" aria-label={t("casa.dormir.lampara.oculto")} aria-pressed={!lamparaApagada} onClick={onLampara}>
      <i className={`casa-objeto is-lampara${lamparaApagada ? " is-apagada" : ""}`} />
    </button>
  </div>;
}

type PropsJaula = { onVolver: () => void; onDecorar: () => void; onFoto: () => void; onRellenar: (que: "comida" | "agua") => void };

/** Mirando la jaula de hámsters: volver con los gatitos, decorar, foto, el saco de semillas y la jarra. */
export function BandejaJaula({ onVolver, onDecorar, onFoto, onRellenar }: PropsJaula) {
  return <div className="casa-bandeja" aria-label={t("casa.hamsters.bandeja.oculto")} role="toolbar">
    <span className="casa-bandeja-modos">
      <BotonControl className="casa-bandeja-modo" pictograma="vuelve" etiqueta="casa.hamsters.volver.oculto" onClick={onVolver} />
      <BotonControl className="casa-bandeja-modo" pictograma="flor" etiqueta="casa.decorar.boton.oculto" onClick={onDecorar} />
      <BotonControl className="casa-bandeja-modo" pictograma="marco" etiqueta="casa.foto.boton.oculto" onClick={onFoto} />
    </span>
    <button type="button" className="casa-bandeja-objeto casa-bandeja-hamster" aria-label={t("casa.hamsters.comida.oculto")} onClick={() => onRellenar("comida")}>
      <i className="casa-boton-jaula is-comida" style={{ backgroundImage: cssAssetUrl(ARTE_JAULA.bandeja) }} />
    </button>
    <button type="button" className="casa-bandeja-objeto casa-bandeja-hamster" aria-label={t("casa.hamsters.agua.oculto")} onClick={() => onRellenar("agua")}>
      <i className="casa-boton-jaula is-agua" style={{ backgroundImage: cssAssetUrl(ARTE_JAULA.bandeja) }} />
    </button>
  </div>;
}

type PropsMadriguera = {
  bajoTierra: boolean;
  /** De noche los conejos duermen: no hay comida. */
  noche: boolean;
  horaDeDormir: boolean;
  decorandoCuevas: boolean;
  parteCueva: ParteCueva;
  decoracionCuevas: ReturnType<typeof decoracionDe>;
  regalos: RegalosProgress | undefined;
  abanicoConejos: boolean;
  /** La comida de los conejos que lleva el dedo. */
  comidaCogida: ComidaConejo | undefined;
  onSubir: () => void;
  onVolver: () => void;
  onFoto: () => void;
  onDormir: () => void;
  onDecorarCuevas: () => void;
  onParte: (parte: ParteCueva) => void;
  onVersionCueva: (version: (typeof VERSIONES_CUEVA)[number]) => void;
  onAbanico: () => void;
  onCogerComida: (comida: ComidaConejo, event: ReactPointerEvent<HTMLButtonElement>) => void;
  onComidaConTeclado: (comida: ComidaConejo) => void;
};

/** Mirando la madriguera: arriba, volver, foto, dormir y la comida de los conejos; abajo, subir y decorar las cuevas. */
export function BandejaMadriguera(props: PropsMadriguera) {
  const { bajoTierra, noche, horaDeDormir, decorandoCuevas, parteCueva, decoracionCuevas, regalos, abanicoConejos, comidaCogida } = props;
  return <div className="casa-bandeja" aria-label={t("casa.madriguera.bandeja.oculto")} role="toolbar">
    <span className="casa-bandeja-modos is-madriguera">
      {bajoTierra
        ? <BotonControl className="casa-bandeja-modo" pictograma="vuelve" etiqueta="casa.madriguera.subir.oculto" onClick={props.onSubir} />
        : <>
          <BotonControl className="casa-bandeja-modo" pictograma="vuelve" etiqueta="casa.madriguera.volver.oculto" onClick={props.onVolver} />
          <BotonControl className="casa-bandeja-modo" pictograma="marco" etiqueta="casa.foto.boton.oculto" onClick={props.onFoto} />
          {horaDeDormir && <BotonControl className="casa-bandeja-modo casa-dormir" pictograma="estrella" etiqueta="casa.dormir.empezar.oculto" onClick={props.onDormir} />}
        </>}
      {bajoTierra && <BotonControl className="casa-bandeja-modo" pictograma="flor" etiqueta={decorandoCuevas ? "casa.madriguera.decorar.salir.oculto" : "casa.madriguera.decorar.boton.oculto"} onClick={props.onDecorarCuevas} />}
    </span>
    {/* Decorar las cuevas: las tres partes y las cinco versiones de la elegida (las que falta ganar, en silueta). */}
    {bajoTierra && decorandoCuevas && <>
      <span className="casa-partes-cueva" role="group" aria-label={t("casa.madriguera.decorar.bandeja.oculto")}>
        {PARTES_CUEVA.map((parte) => <button key={parte} type="button" className={`casa-bandeja-objeto casa-version${parteCueva === parte ? " is-puesta" : ""}`} aria-pressed={parteCueva === parte}
          aria-label={tClave(`casa.madriguera.decorar.parte.${parte}.oculto`)} onClick={() => props.onParte(parte)}><MuestraCueva parte={parte} version={decoracionCuevas[parte]} lado={52} /></button>)}
      </span>
      {VERSIONES_CUEVA.map((version) => {
        const falta = regalos ? !tieneVersion(regalos, PREMIO_DE_PARTE[parteCueva], version) : false;
        const nombre = tClave(`casa.madriguera.decorar.parte.${parteCueva}.oculto`);
        return <button key={`${parteCueva}-${version}`} type="button" className={`casa-bandeja-objeto casa-version${decoracionCuevas[parteCueva] === version ? " is-puesta" : ""}${falta ? " is-por-ganar" : ""}`}
          aria-pressed={decoracionCuevas[parteCueva] === version} aria-label={t(falta ? "casa.madriguera.decorar.porGanar.oculto" : "casa.madriguera.decorar.version.oculto", { parte: nombre, numero: version + 1 })}
          onClick={() => { if (!falta && decoracionCuevas[parteCueva] !== version) props.onVersionCueva(version); }}><MuestraCueva parte={parteCueva} version={version} lado={56} /></button>;
      })}
    </>}
    {/* La comida de los conejos, solo arriba y de día: de noche duermen. Al tocarla se abre el abanico de las cuatro. */}
    {!bajoTierra && !noche && <span className="casa-cuenco-sitio">
      {abanicoConejos && <span className="casa-abanico is-plato" role="group" aria-label={t("casa.madriguera.comida.abanico.oculto")}>
        {COMIDAS_CONEJO.map((comida, orden) => <button key={comida} type="button" className={`casa-abanico-comida${comidaCogida === comida ? " is-cogido" : ""}`}
          style={{ "--orden": orden } as CSSProperties} aria-label={tClave(`casa.madriguera.comida.${comida}.oculto`)}
          onPointerDown={(event) => props.onCogerComida(comida, event)}
          onClick={(event) => { if (event.detail === 0) props.onComidaConTeclado(comida); }}>
          <i className={`casa-comida-conejo ${COMIDA_ICONO[comida]}`} />
        </button>)}
      </span>}
      <button type="button" className={`casa-bandeja-objeto${abanicoConejos ? " is-abierto" : ""}`} aria-expanded={abanicoConejos} aria-label={t("casa.madriguera.comida.boton.oculto")}
        onClick={props.onAbanico}><i className="casa-objeto is-zanahoria" /></button>
    </span>}
  </div>;
}

/** Lo que lleva el dedo desde la bandeja de cuidar, para marcar su botón. */
type Llevado = { herramienta: string; comida?: Comida; comidaAmigo?: FriendFood; especial?: Especial } | null;

type PropsCuidar = {
  brilla: boolean;
  /** En apaisado, los modos van en la bandeja (en vertical, en su fila encima del tablero). */
  modos: readonly ModoCasa[] | null;
  enJardin: boolean;
  /** Hay un visitante dentro del jardín: el plato sustituye a la pelota. */
  visitaDentro: boolean;
  herramientas: readonly Herramienta[];
  llevado: Llevado;
  abanico: boolean;
  abanicoAmigos: boolean;
  onElegir: () => void;
  onAbanico: () => void;
  onAbanicoAmigos: () => void;
  coger: (herramienta: Herramienta | "pluma" | "regadera" | "plato", comida?: Comida, comidaAmigo?: FriendFood) => AlPulsar;
  usarConTeclado: (herramienta: Herramienta, comida?: Comida) => void;
  plumaConTeclado: () => void;
  platoConTeclado: AlTeclado;
  regarConTeclado: AlTeclado;
  /** La cesta del puesto de manzanas: las comidas especiales que quedan. Vacía, no sale. */
  cesta: readonly { especial: Especial; quedan: number }[];
  abanicoCesta: boolean;
  onCesta: () => void;
  onCogerEspecial: (especial: Especial) => AlPulsar;
  onEspecialConTeclado: (especial: Especial) => void;
};

/** Cuidar: cuenco con su abanico de comidas, los objetos, la caña de pluma y, en el jardín, el plato del visitante y la regadera. */
export function BandejaCuidar(props: PropsCuidar) {
  const { brilla, modos, enJardin, visitaDentro, herramientas, llevado, abanico, abanicoAmigos, coger } = props;
  return <div className={`casa-bandeja${brilla ? " is-brilla" : ""}`} aria-label={t("casa.bandeja.oculto")} role="toolbar">
    {modos && <span className="casa-bandeja-modos">
      {modos.map((modo) => <button key={modo.id} type="button" className={`boton-control casa-bandeja-modo${modo.id === "dormir" ? " casa-dormir" : ""}`} aria-label={t(modo.etiqueta)} onClick={modo.usar}>{modo.dibujo}</button>)}
      <BotonControl className="casa-bandeja-modo" pictograma="gato" etiqueta="casa.enCasa.boton.oculto" onClick={props.onElegir} />
    </span>}
    {herramientas.filter((herramienta) => !enJardin || (herramienta !== "escoba" && !(herramienta === "pelota" && visitaDentro))).map((herramienta) => herramienta === "cuenco"
      // El cuenco: al tocarlo se abre encima el abanico de las cuatro comidas, y se arrastra la elegida.
      ? <span key={herramienta} className="casa-cuenco-sitio">
        {abanico && <span className="casa-abanico" role="group" aria-label={t("casa.comida.abanico.oculto")}>
          {COMIDAS.map((comida, orden) => <button key={comida} type="button" className={`casa-abanico-comida${llevado?.comida === comida ? " is-cogido" : ""}`}
            style={{ "--orden": orden } as CSSProperties} aria-label={tClave(`casa.comida.${comida}.oculto`)}
            onPointerDown={coger("cuenco", comida)} onClick={(event) => { if (event.detail === 0) props.usarConTeclado("cuenco", comida); }}>
            <i className={`casa-comida is-${comida}`} />
          </button>)}
        </span>}
        <button type="button" className={`casa-bandeja-objeto${abanico ? " is-abierto" : ""}`} aria-expanded={abanico}
          aria-label={tClave("casa.objeto.cuenco.oculto")} onClick={props.onAbanico}>
          <i className="casa-objeto is-cuenco" />
        </button>
      </span>
      : <button key={herramienta} type="button" className={`casa-bandeja-objeto${llevado?.herramienta === herramienta ? " is-cogido" : ""}`}
        aria-label={tClave(`casa.objeto.${herramienta}.oculto`)} onPointerDown={coger(herramienta)} onClick={(event) => { if (event.detail === 0) props.usarConTeclado(herramienta); }}>
        <i className={`casa-objeto is-${herramienta}`} />
      </button>)}
    {/* La caña de pluma: se arrastra y los gatitos con ganas de jugar la persiguen. */}
    <button type="button" className={`casa-bandeja-objeto${llevado?.herramienta === "pluma" ? " is-cogido" : ""}`}
      aria-label={tClave("casa.objeto.pluma.oculto")} onPointerDown={coger("pluma")} onClick={(event) => { if (event.detail === 0) props.plumaConTeclado(); }}>
      <IconoCanaPluma />
    </button>
    {/* Con un visitante en el jardín, el plato (en lugar de la pelota, para que quepa): al tocarlo salen sus tres comidas para arrastrar una. */}
    {enJardin && visitaDentro && <span className="casa-cuenco-sitio">
      {abanicoAmigos && <span className="casa-abanico is-plato" role="group" aria-label={t("casa.visitante.plato.abanico.oculto")}>
        {COMIDAS_AMIGOS.map((comida, orden) => <button key={comida} type="button" className={`casa-abanico-comida${llevado?.comidaAmigo === comida ? " is-cogido" : ""}`}
          style={{ "--orden": orden } as CSSProperties} aria-label={tClave(`casa.visitante.comida.${comida}.oculto`)} data-comida={comida}
          onPointerDown={coger("plato", undefined, comida)} onClick={props.platoConTeclado}>
          <i className={`casa-comida-amigo is-${comida}`} />
        </button>)}
      </span>}
      <button type="button" className={`casa-bandeja-objeto casa-plato${abanicoAmigos ? " is-abierto" : ""}`} aria-expanded={abanicoAmigos}
        aria-label={tClave("casa.visitante.plato.oculto")} onClick={props.onAbanicoAmigos}>
        <i className="casa-comida-amigo is-apple" />
      </button>
    </span>}
    {/* En el jardín, la regadera para los maceteros. */}
    {enJardin && <button type="button" className={`casa-bandeja-objeto${llevado?.herramienta === "regadera" ? " is-cogido" : ""}`}
      aria-label={tClave("casa.objeto.regadera.oculto")} onPointerDown={coger("regadera")} onClick={props.regarConTeclado}>
      <i className="casa-objeto is-regadera" />
    </button>}
    {/* La cesta del puesto: al tocarla salen las comidas especiales compradas, para arrastrar una. */}
    {props.cesta.length > 0 && <span className="casa-cuenco-sitio">
      {props.abanicoCesta && <span className="casa-abanico is-plato" role="group" aria-label={t("casa.puesto.cesta.abanico.oculto")}>
        {props.cesta.map(({ especial, quedan }, orden) => <button key={especial} type="button" className={`casa-abanico-comida${llevado?.especial === especial ? " is-cogido" : ""}`}
          style={{ "--orden": orden } as CSSProperties} aria-label={t("casa.puesto.cesta.dar.oculto", { nombre: tClave(`casa.puesto.${especial}.juntos`), cuantas: quedan })}
          onPointerDown={props.onCogerEspecial(especial)} onClick={(event) => { if (event.detail === 0) props.onEspecialConTeclado(especial); }}>
          <DibujoEspecial especial={especial} /><b className="casa-cuantas texto-noa">{quedan}</b>
        </button>)}
      </span>}
      <button type="button" className={`casa-bandeja-objeto casa-cesta${props.abanicoCesta ? " is-abierto" : ""}`} aria-expanded={props.abanicoCesta}
        aria-label={t("casa.puesto.cesta.oculto")} onClick={props.onCesta}>
        <DibujoEspecial especial={props.cesta[0].especial} />
        <b className="casa-cuantas texto-noa">{props.cesta.reduce((suma, { quedan }) => suma + quedan, 0)}</b>
      </button>
    </span>}
  </div>;
}
