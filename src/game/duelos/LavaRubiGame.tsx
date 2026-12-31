/**
 * «LAS PIEDRAS DE LAVA» (issue 740; reglas en `lavaRubi.ts`): el duelo de la Dragona Rubí en la 10-3. Se aprieta en
 * cualquier sitio (o la barra, ↑, → o el botón del mando) y se suelta para saltar. Lo pinta `lavaPintura.ts`.
 */
import "../../textos/zonas/minijuegos.lava";
import { useEffect, useRef, useState } from "react";
import { cargarImagen } from "../comun/cargaImagenes";
import { firstConnectedGamepad } from "../comun/gamepad";
import { dibujoDeNoa } from "../progreso/trajes";
import { t, type ClaveTexto } from "../../textos/index.ts";
import { Texto } from "../../textos/Texto";
import { animarLienzo, useAviso, useDuelo, type ModoDuelo, type PropsDueloConTraje } from "./duelo";
import { avanzar, completado, dice as queDice, empezarLava, meta, PIEDRAS_POR_RUBI, retoConseguido, type EstadoLava, type Suceso } from "./lavaRubi";
import { crearSonidoLava } from "./lavaRubiSonido";
import { DRAGONA, dondeNoa, escenaPara, pintar, type Arte } from "./lavaPintura";
import { MarcoDuelo } from "./MarcoDuelo";
import "./lavaRubi.css";

const RUTA = "./assets/sprites/";
const HOJA = `${RUTA}lava-dragona-v1.webp`;

type Vista = { piedras: number; total: number; ganado: boolean; reto: boolean };
type Aviso = { clave: ClaveTexto; uy: boolean };
const vistaDe = (estado: EstadoLava): Vista => ({ piedras: estado.en, total: meta(estado), ganado: completado(estado), reto: retoConseguido(estado) });
const ROTULOS: Partial<Record<Suceso, ClaveTexto>> = { cae: "minijuegos.lava.compas.uy.rotulo", travesura: "minijuegos.lava.compas.ojo.rotulo" };
const AYUDAS = { aprieta: "minijuegos.lava.compas.aprieta.rotulo", suelta: "minijuegos.lava.compas.suelta.rotulo", espera: "minijuegos.lava.compas.espera.rotulo" } as const;

/** Un rubí del marcador: se llena de abajo arriba con cada piedra. */
function Rubi({ piedras }: { piedras: number }) {
  const lleno = Math.max(0, Math.min(1, piedras / PIEDRAS_POR_RUBI)), arriba = 36 - lleno * 32;
  return <svg viewBox="0 0 40 40" strokeLinejoin="round">
    <path d="M10 4h20l8 11-18 21L2 15z" fill="#e6d3c4" />
    <svg y={arriba} height={40 - arriba} viewBox={`0 ${arriba} 40 ${40 - arriba}`}><path d="M10 4h20l8 11-18 21L2 15z" fill="#e8325a" /><path d="M10 4h20l-3 11H13z" fill="#ff8ba4" /></svg>
    <path d="M10 4h20l8 11-18 21L2 15zM2 15h36M13 15l7 21 7-21" fill="none" stroke="#2f1d33" strokeWidth="2.5" />
  </svg>;
}

const TEXTOS = {
  nombre: "minijuegos.lava.previa.nombre.rotulo", regla: "minijuegos.lava.previa.regla.juntos", bravo: "minijuegos.lava.resultado.bravo.juntos", reto: "minijuegos.lava.resultado.reto.juntos", salir: "minijuegos.lava.salir.juntos",
} as const;
const esTecla = ({ key }: KeyboardEvent) => key === " " || key === "ArrowUp" || key === "ArrowRight";

export function LavaRubiGame({ reduceMotion, traje, ...props }: PropsDueloConTraje) {
  const [vista, setVista] = useState<Vista | null>(null);
  const duelo = useDuelo({ ...props, ganado: Boolean(vista?.ganado), crearSonido: crearSonidoLava });
  const { jugando, sonar } = duelo;
  const [aviso, setAviso] = useAviso<Aviso>(1100);
  const [dice, setDice] = useState<ReturnType<typeof queDice>>(null);
  const estadoRef = useRef<EstadoLava | null>(null);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const arteRef = useRef<Arte | null>(null);
  const camaraRef = useRef(0);
  /** Quién está apretando: el dedo (con su número) o el teclado. */
  const dedoRef = useRef<number | null>(null);
  const teclaRef = useRef(false);
  const cancelaRef = useRef(false);

  useEffect(() => {
    arteRef.current = {
      vertical: cargarImagen("./assets/worlds/lava-fondo-v1.webp"), apaisado: cargarImagen("./assets/worlds/lava-fondo-apaisado-v1.webp"),
      dragona: cargarImagen(HOJA), piedra: cargarImagen(`${RUTA}lava-piedra-v1.webp`), piedraRubi: cargarImagen(`${RUTA}lava-piedra-rubi-v1.webp`), isla: cargarImagen(`${RUTA}lava-isla-v1.webp`),
      lava: cargarImagen(`${RUTA}lava-surface-v1.webp`), chorro: cargarImagen(`${RUTA}lava-jet-v1.webp`),
      hoja: cargarImagen(dibujoDeNoa(traje, "hoja").src), salto: cargarImagen(dibujoDeNoa(traje, "salto").src), victoria: cargarImagen(dibujoDeNoa(traje, "victoria").src),
    };
  }, [traje]);

  const empezar = (nuevo: ModoDuelo) => {
    duelo.empezar(nuevo);
    const estado = empezarLava(nuevo === "practica");
    estadoRef.current = estado;
    camaraRef.current = 0;
    setVista(vistaDe(estado)); setAviso(null); setDice(null);
  };
  const dejar = () => { duelo.dejar(); estadoRef.current = null; camaraRef.current = 0; setVista(null); setAviso(null); setDice(null); };

  // Avanza si se está jugando y pinta.
  useEffect(() => {
    // Tras una pausa la marca empieza de cero, y el botón con el que se cerró la ventana no cuenta hasta soltarlo.
    dedoRef.current = null; teclaRef.current = false; cancelaRef.current = true;
    let mandoListo = false;
    const deFondo = empezarLava(true, () => 0.5);
    return animarLienzo(lienzoRef, ({ lienzo, g, segundos, encajar }) => {
      const arte = arteRef.current;
      if (!arte) return;
      const escena = escenaPara(lienzo.clientWidth, lienzo.clientHeight);
      let estado = estadoRef.current;
      if (estado && jugando) {
        const boton = Boolean(firstConnectedGamepad()?.buttons[0]?.pressed);
        if (!boton) mandoListo = true;
        const { estado: siguiente, sucesos } = avanzar(estado, segundos, { aprieta: dedoRef.current !== null || teclaRef.current || (boton && mandoListo), cancela: cancelaRef.current });
        cancelaRef.current = false;
        estado = estadoRef.current = siguiente;
        for (const suceso of sucesos) {
          sonar(suceso);
          const clave = ROTULOS[suceso];
          if (clave) setAviso({ clave, uy: suceso === "cae" });
          if (suceso === "llega" || suceso === "final") setVista(vistaDe(estado));
        }
        setDice(queDice(estado));
      }
      const visto = estado ?? deFondo;
      camaraRef.current += (dondeNoa(visto).x - camaraRef.current) * Math.min(1, segundos * (visto.pompa ? 3 : 5));
      encajar(escena.ancho, escena.alto);
      pintar(g, escena, camaraRef.current, visto, arte, reduceMotion);
    });
  }, [jugando, reduceMotion, sonar, setAviso]);

  useEffect(() => {
    if (!jugando) return;
    const pulsar = (event: KeyboardEvent) => {
      // Con el foco en la pausa o en TERMINA, la barra pulsa ese botón.
      if (!esTecla(event) || (event.key === " " && event.target instanceof Element && event.target.closest("button"))) return;
      event.preventDefault();
      if (!event.repeat) teclaRef.current = true;
    };
    const soltar = (event: KeyboardEvent) => { if (esTecla(event)) teclaRef.current = false; };
    // Si la ventana pierde el foco no llega el «soltar»: se deja sin saltar.
    const perder = () => { if (teclaRef.current || dedoRef.current !== null) cancelaRef.current = true; teclaRef.current = false; dedoRef.current = null; };
    window.addEventListener("keydown", pulsar);
    window.addEventListener("keyup", soltar);
    window.addEventListener("blur", perder);
    return () => { window.removeEventListener("keydown", pulsar); window.removeEventListener("keyup", soltar); window.removeEventListener("blur", perder); };
  }, [jugando]);

  const rotulo = aviso?.clave ?? (dice ? AYUDAS[dice] : undefined);
  const dragona = (pose: number) => <span className="lava-retrato" style={{ backgroundImage: `url("${HOJA}")`, backgroundPositionX: `${pose * 100 / 3}%` }} aria-hidden="true" />;

  return <MarcoDuelo {...props} id="lava" boss="ruby-dragon" duelo={duelo} onEmpezar={empezar} onDejar={dejar} reto={Boolean(vista?.reto)}
    textos={TEXTOS} retrato={dragona(DRAGONA.mira)} premio={dragona(DRAGONA.risa)}>
    <div className="duelo-marco">
      <canvas ref={lienzoRef} role="img" aria-label={t("minijuegos.lava.escena.oculto", { n: vista?.piedras ?? 0, total: vista?.total ?? meta({ practica: false }) })}
        onContextMenu={(event) => event.preventDefault()}
        onPointerDown={(event) => {
          if (!jugando || event.button !== 0 || dedoRef.current !== null) return;
          event.preventDefault();
          event.currentTarget.setPointerCapture(event.pointerId);
          dedoRef.current = event.pointerId;
        }}
        onPointerUp={(event) => { if (event.pointerId === dedoRef.current) dedoRef.current = null; }}
        onPointerCancel={(event) => { if (event.pointerId === dedoRef.current) { dedoRef.current = null; cancelaRef.current = true; } }} />
      {vista && <span className="duelo-cuenta" aria-hidden="true">{Array.from({ length: vista.total / PIEDRAS_POR_RUBI }, (_, i) => <Rubi key={i} piedras={vista.piedras - i * PIEDRAS_POR_RUBI} />)}</span>}
      {rotulo && jugando && <span className={`duelo-rotulo${aviso?.uy ? " is-uy" : ""}`} role="status"><Texto clave={rotulo} /></span>}
    </div>
  </MarcoDuelo>;
}
