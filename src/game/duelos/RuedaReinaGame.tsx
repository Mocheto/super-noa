/**
 * «LA RUEDA DE LA REINA ARCOÍRIS» (issue 730; reglas en `ruedaReina.ts`): su duelo de la S-1. La rueda se gira con el dedo,
 * tocando el color que se quiere arriba, o con las flechas o el mando. Lo pinta `ruedaPintura.ts`.
 */
import "../../textos/zonas/minijuegos.rueda";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { cargarImagen } from "../comun/cargaImagenes";
import { animarLienzo, useAviso, useDuelo, type ModoDuelo, type PropsDueloConTraje } from "./duelo";
import { firstConnectedGamepad } from "../comun/gamepad";
import { MarcoDuelo } from "./MarcoDuelo";
import { aciertos, ARCOIRIS, avanzar, completado, empezarRueda, meta, pista, retoConseguido, type ColorId, type EstadoRueda, type Orden, type Suceso } from "./ruedaReina";
import { crearSonidoRueda } from "./ruedaReinaSonido";
import { anguloEn, COLOR, enLaRueda, escenaPara, gajosDe, gajoTocado, pintar, REINA, SEGUNDOS_EFECTO, type Arte, type Efecto } from "./ruedaPintura";
import { dibujoDeNoa } from "../progreso/trajes";
import { t, type ClaveTexto } from "../../textos/index.ts";
import { Texto } from "../../textos/Texto";
import "./ruedaReina.css";

const RUTA = "./assets/sprites/";
const HOJA_REINA = `${RUTA}rueda-reina-v1.webp`;
/** Lo que hay que mover el dedo, en radianes, para que sea girar y no tocar. */
const ARRASTRE = 0.12;

type Vista = { ronda: number; pintadas: ColorId[]; aciertos: number; total: number; ganado: boolean; reto: boolean };
type Aviso = { clave: ClaveTexto; uy: boolean };
/** El dedo que lleva la rueda: su último ángulo, lo que ha girado y desde dónde. */
type Dedo = { id: number; angulo: number; girado: number; giro: number; ronda: number; arrastra: boolean };
const vistaDe = (estado: EstadoRueda): Vista => ({ ronda: estado.ronda, pintadas: estado.pintadas, aciertos: aciertos(estado), total: meta(estado), ganado: completado(estado), reto: retoConseguido(estado) });
const ROTULOS: Partial<Record<Suceso, ClaveTexto>> = {
  acierta: "minijuegos.rueda.compas.bien.rotulo", falla: "minijuegos.rueda.compas.uy.rotulo", sopla: "minijuegos.rueda.compas.ojo.rotulo", arcoiris: "minijuegos.rueda.compas.bravo.rotulo",
};

/** Un arcoíris del marcador, con las franjas que lleva pintadas. */
function Arco({ franjas, pintadas }: { franjas: readonly ColorId[]; pintadas: readonly ColorId[] }) {
  const grueso = 17 / franjas.length;
  return <svg viewBox="0 0 52 28" fill="none">
    <path d="M2 27a24 24 0 0 1 48 0H31a5 5 0 0 0-10 0z" fill="#e6dccb" stroke="#2f1d33" strokeWidth="2.5" strokeLinejoin="round" />
    {franjas.map((color, i) => { const r = 22.5 - grueso * (i + 0.5); return pintadas.includes(color) && <path key={color} d={`M${26 - r} 26a${r} ${r} 0 0 1 ${2 * r} 0`} stroke={COLOR[color]} strokeWidth={grueso + 0.4} />; })}
  </svg>;
}

/** Hacia dónde gira el mando: a la derecha, como las agujas del reloj. */
function mandoAhora() {
  const pad = firstConnectedGamepad(), x = pad?.axes[0] ?? 0;
  return pad?.buttons[14]?.pressed || x < -0.5 ? 1 : pad?.buttons[15]?.pressed || x > 0.5 ? -1 : 0;
}

const TEXTOS = {
  nombre: "minijuegos.rueda.previa.nombre.rotulo", regla: "minijuegos.rueda.previa.regla.juntos", bravo: "minijuegos.rueda.resultado.bravo.juntos", reto: "minijuegos.rueda.resultado.reto.juntos", salir: "minijuegos.rueda.salir.juntos",
} as const;

export function RuedaReinaGame({ reduceMotion, traje, ...props }: PropsDueloConTraje) {
  const [vista, setVista] = useState<Vista | null>(null);
  const duelo = useDuelo({ ...props, ganado: Boolean(vista?.ganado), crearSonido: crearSonidoRueda });
  const { jugando, sonar } = duelo;
  const [aviso, setAviso] = useAviso<Aviso>(1000);
  const [ayuda, setAyuda] = useState(false);
  const estadoRef = useRef<EstadoRueda | null>(null);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const arteRef = useRef<Arte | null>(null);
  const ordenRef = useRef<Orden>({});
  const dedoRef = useRef<Dedo | null>(null);
  const efectosRef = useRef<Efecto[]>([]);

  useEffect(() => {
    arteRef.current = {
      vertical: cargarImagen("./assets/worlds/rueda-fondo-v1.webp"), apaisado: cargarImagen("./assets/worlds/rueda-fondo-apaisado-v1.webp"),
      reina: cargarImagen(HOJA_REINA), nube: cargarImagen(`${RUTA}rueda-nube-v1.webp`), nubecita: cargarImagen(`${RUTA}rueda-nubecita-v1.webp`), aro: cargarImagen(`${RUTA}rueda-aro-v1.webp`), pie: cargarImagen(`${RUTA}rueda-pie-v1.webp`),
      hoja: cargarImagen(dibujoDeNoa(traje, "hoja").src), victoria: cargarImagen(dibujoDeNoa(traje, "victoria").src),
    };
  }, [traje]);

  const poner = (estado: EstadoRueda | null) => {
    estadoRef.current = estado;
    efectosRef.current = [];
    setVista(estado && vistaDe(estado)); setAviso(null); setAyuda(false);
  };
  const empezar = (nuevo: ModoDuelo) => { duelo.empezar(nuevo); poner(empezarRueda(nuevo === "practica")); };
  const dejar = () => { duelo.dejar(); poner(null); };

  // Avanza si se está jugando y pinta.
  useEffect(() => {
    // Lo que se tuviera cogido al parar se suelta al volver.
    ordenRef.current = { llevar: null };
    dedoRef.current = null;
    let mando = 0;
    const deFondo = empezarRueda(true);
    return animarLienzo(lienzoRef, ({ lienzo, g, segundos, encajar }) => {
      const arte = arteRef.current;
      if (!arte) return;
      const escena = escenaPara(lienzo.clientWidth, lienzo.clientHeight);
      let estado = estadoRef.current;
      if (estado && jugando) {
        const nuevo = mandoAhora(), orden = ordenRef.current;
        if (nuevo && nuevo !== mando) orden.girar = (orden.girar ?? 0) + nuevo;
        mando = nuevo;
        ordenRef.current = {};
        const { estado: siguiente, sucesos, caidas } = avanzar(estado, segundos, orden);
        estado = estadoRef.current = siguiente;
        const { tiempo } = estado;
        for (const caida of caidas) { efectosRef.current.push({ ...caida, cuando: tiempo }); if (caida.bien) sonar(caida.color); }
        for (const suceso of sucesos) {
          if (suceso !== "acierta") sonar(suceso);
          const clave = ROTULOS[suceso];
          if (clave) setAviso({ clave, uy: suceso === "falla" || suceso === "sopla" });
        }
        if (caidas.length || siguiente.pintadas.length === 0) setVista((antes) => antes && antes.ronda === siguiente.ronda && antes.aciertos === aciertos(siguiente) && antes.reto === retoConseguido(siguiente) ? antes : vistaDe(siguiente));
        efectosRef.current = efectosRef.current.filter((uno) => tiempo - uno.cuando < SEGUNDOS_EFECTO);
        setAyuda(Boolean(pista(estado)?.lado));
      }
      encajar(escena.ancho, escena.alto);
      pintar(g, escena, estado ?? deFondo, arte, efectosRef.current, reduceMotion);
    });
  }, [jugando, reduceMotion, sonar, setAviso]);

  useEffect(() => {
    if (!jugando) return;
    const pulsar = (event: KeyboardEvent) => {
      const lado = event.key === "ArrowLeft" ? 1 : event.key === "ArrowRight" ? -1 : 0;
      if (!lado) return;
      event.preventDefault();
      if (!event.repeat) ordenRef.current.girar = (ordenRef.current.girar ?? 0) + lado;
    };
    window.addEventListener("keydown", pulsar);
    return () => window.removeEventListener("keydown", pulsar);
  }, [jugando]);

  const punto = (event: PointerEvent<HTMLCanvasElement>) => {
    const lienzo = event.currentTarget, escena = escenaPara(lienzo.clientWidth, lienzo.clientHeight), caja = lienzo.getBoundingClientRect();
    return { escena, x: (event.clientX - caja.left) / caja.width * escena.ancho, y: (event.clientY - caja.top) / caja.height * escena.alto };
  };
  const coger = (event: PointerEvent<HTMLCanvasElement>) => {
    const estado = estadoRef.current;
    if (!jugando || !estado || event.button !== 0 || dedoRef.current) return;
    event.preventDefault();
    const { escena, x, y } = punto(event);
    // Fuera de la rueda, un toque la gira hacia ese lado.
    if (!enLaRueda(escena, x, y)) { ordenRef.current.girar = (ordenRef.current.girar ?? 0) + (x < escena.rueda.x ? 1 : -1); return; }
    event.currentTarget.setPointerCapture(event.pointerId);
    dedoRef.current = { id: event.pointerId, angulo: anguloEn(escena, x, y), girado: 0, giro: estado.giro, ronda: estado.ronda, arrastra: false };
  };
  const mover = (event: PointerEvent<HTMLCanvasElement>) => {
    const dedo = dedoRef.current, estado = estadoRef.current;
    if (!dedo || !estado || dedo.id !== event.pointerId) return;
    // La rueda del arcoíris siguiente es otra: hay que volver a cogerla.
    if (dedo.ronda !== estado.ronda) { dedoRef.current = null; return; }
    const { escena, x, y } = punto(event), angulo = anguloEn(escena, x, y), paso = angulo - dedo.angulo;
    dedo.girado += Math.atan2(Math.sin(paso), Math.cos(paso));
    dedo.angulo = angulo;
    if (!dedo.arrastra && Math.abs(dedo.girado) > ARRASTRE) { dedo.arrastra = true; dedo.giro = estado.giro; dedo.girado = 0; }
    if (dedo.arrastra) ordenRef.current.llevar = dedo.giro + gajosDe(estado, dedo.girado);
  };
  const soltar = (event: PointerEvent<HTMLCanvasElement>) => {
    const dedo = dedoRef.current, estado = estadoRef.current;
    if (!dedo || dedo.id !== event.pointerId) return;
    dedoRef.current = null;
    if (!estado || dedo.ronda !== estado.ronda) return;
    if (dedo.arrastra) ordenRef.current.llevar = null;
    else if (event.type === "pointerup") ordenRef.current.traer = gajoTocado(estado, dedo.angulo);
  };

  const rotulo = aviso?.uy ? aviso.clave : ayuda ? "minijuegos.rueda.compas.gira.rotulo" : aviso?.clave;
  const reina = (pose: number) => <span className="rueda-retrato" style={{ backgroundImage: `url("${HOJA_REINA}")`, backgroundPositionX: `${pose * 100 / 3}%` }} aria-hidden="true" />;

  return <MarcoDuelo {...props} id="rueda" boss="rainbow-queen" duelo={duelo} onEmpezar={empezar} onDejar={dejar} reto={Boolean(vista?.reto)}
    textos={TEXTOS} retrato={reina(REINA.quieta)} premio={reina(REINA.risa)}>
    <div className="duelo-marco">
      <canvas ref={lienzoRef} role="img" aria-label={t("minijuegos.rueda.escena.oculto", { n: vista?.aciertos ?? 0, total: vista?.total ?? meta({ practica: false }) })}
        onPointerDown={coger} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar} />
      {vista && <span className="duelo-cuenta" aria-hidden="true">{ARCOIRIS.slice(0, duelo.modo === "practica" ? 1 : ARCOIRIS.length).map((franjas, i) => <Arco key={i} franjas={franjas} pintadas={i < vista.ronda ? franjas : i === vista.ronda ? vista.pintadas : []} />)}</span>}
      {rotulo && jugando && <span className={`duelo-rotulo${aviso?.uy ? " is-uy" : ""}`} role="status"><Texto clave={rotulo} /></span>}
    </div>
  </MarcoDuelo>;
}
