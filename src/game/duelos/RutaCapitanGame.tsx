/**
 * «LA RUTA DEL TESORO» (issue 750; reglas en `rutaCapitan.ts`): el duelo del Capitán Celeste en la 5-3. El camino se dibuja
 * con el dedo desde cualquier sitio y el barco lo sigue; con las flechas o el mando se lleva el timón. Lo pinta `rutaPintura.ts`.
 */
import "../../textos/zonas/minijuegos.ruta";
import { useEffect, useRef, useState, type PointerEvent } from "react";
import { cargarImagen } from "../comun/cargaImagenes";
import { firstConnectedGamepad } from "../comun/gamepad";
import { dibujoDeNoa } from "../progreso/trajes";
import { animarLienzo, useAviso, useDuelo, type ModoDuelo, type PropsDueloConTraje } from "./duelo";
import { MarcoDuelo } from "./MarcoDuelo";
import { avanzar, completado, descansa, empezarRuta, meta, pista, recogidas, retoConseguido, sigueElCamino, VIAJES, type EstadoRuta, type Orden, type Punto, type Suceso } from "./rutaCapitan";
import { crearSonidoRuta, MONEDAS } from "./rutaCapitanSonido";
import { CAPITAN, enCielo, escenaPara, mundoDe, pintar, SEGUNDOS_EFECTO, type Arte, type Efecto } from "./rutaPintura";
import { t, type ClaveTexto } from "../../textos/index.ts";
import { Texto } from "../../textos/Texto";
import "./rutaCapitan.css";

const RUTA = "./assets/sprites/";
const HOJA_CAPITAN = `${RUTA}ruta-capitan-v1.webp`;

type Vista = { viaje: number; cogidas: number; monedas: number; cofres: number; recogidas: number; total: number; ganado: boolean; reto: boolean };
type Aviso = { clave: ClaveTexto; uy: boolean };
const vistaDe = (estado: EstadoRuta): Vista => ({
  viaje: estado.viaje, cogidas: estado.monedas.filter(({ cogida }) => cogida).length, monedas: estado.monedas.length, cofres: estado.viaje + (descansa(estado) ? 1 : 0),
  recogidas: recogidas(estado), total: meta(estado), ganado: completado(estado), reto: retoConseguido(estado),
});
const AVISOS: Partial<Record<Suceso, Aviso>> = {
  abre: { clave: "minijuegos.ruta.fase.cofre.rotulo", uy: false }, tesoro: { clave: "minijuegos.ruta.compas.bravo.rotulo", uy: false },
  dispara: { clave: "minijuegos.ruta.compas.ojo.rotulo", uy: true }, choca: { clave: "minijuegos.ruta.compas.uy.rotulo", uy: true }, tocada: { clave: "minijuegos.ruta.compas.uy.rotulo", uy: true },
};

/** Un cofre del marcador, dorado cuando ya es suyo. */
const Cofre = ({ lleno }: { lleno: boolean }) => <svg viewBox="0 0 30 26" stroke="#2f1d33" strokeWidth="2.5" strokeLinejoin="round">
  <path d="M2 11q0-9 9-9h8q9 0 9 9v13H2z" fill={lleno ? "#ffd43b" : "#e6dccb"} /><path d="M2 12h26" /><rect x="12" y="9" width="6" height="7" rx="1.5" fill={lleno ? "#fff6e3" : "#cbbda8"} />
</svg>;

function mandoAhora(): Punto | null {
  const pad = firstConnectedGamepad();
  if (!pad) return null;
  const cruz = (menos: number, mas: number) => (pad.buttons[mas]?.pressed ? 1 : 0) - (pad.buttons[menos]?.pressed ? 1 : 0), eje = (n: number) => Math.abs(pad.axes[n] ?? 0) > 0.3 ? pad.axes[n] : 0;
  const x = cruz(14, 15) || eje(0), y = cruz(12, 13) || eje(1);
  return x || y ? { x, y } : null;
}
const TECLAS: Record<string, Punto> = { ArrowLeft: { x: -1, y: 0 }, ArrowRight: { x: 1, y: 0 }, ArrowUp: { x: 0, y: -1 }, ArrowDown: { x: 0, y: 1 } };

const TEXTOS = {
  nombre: "minijuegos.ruta.previa.nombre.rotulo", regla: "minijuegos.ruta.previa.regla.juntos", bravo: "minijuegos.ruta.resultado.bravo.juntos", reto: "minijuegos.ruta.resultado.reto.juntos", salir: "minijuegos.ruta.salir.juntos",
} as const;

export function RutaCapitanGame({ reduceMotion, traje, ...props }: PropsDueloConTraje) {
  const [vista, setVista] = useState<Vista | null>(null);
  const duelo = useDuelo({ ...props, ganado: Boolean(vista?.ganado), crearSonido: crearSonidoRuta });
  const { jugando, sonar } = duelo;
  const [aviso, setAviso] = useAviso<Aviso>(1000);
  const [ayuda, setAyuda] = useState(false);
  const estadoRef = useRef<EstadoRuta | null>(null);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const arteRef = useRef<Arte | null>(null);
  const ordenRef = useRef<Orden>({});
  const dedoRef = useRef<number | null>(null);
  const teclasRef = useRef(new Set<string>());
  const efectosRef = useRef<Efecto[]>([]);

  useEffect(() => {
    arteRef.current = {
      vertical: cargarImagen("./assets/worlds/ruta-fondo-v1.webp"), apaisado: cargarImagen("./assets/worlds/ruta-fondo-apaisado-v1.webp"),
      capitan: cargarImagen(HOJA_CAPITAN), barco: cargarImagen(`${RUTA}ruta-barco-capitan-v1.webp`), barquito: cargarImagen(`${RUTA}ruta-barquito-v1.webp`),
      cofre: cargarImagen(`${RUTA}ruta-cofre-v1.webp`), nube: cargarImagen(`${RUTA}nubarron-v1.webp`), bala: cargarImagen(`${RUTA}cannonball-v1.webp`),
      hoja: cargarImagen(dibujoDeNoa(traje, "hoja").src), victoria: cargarImagen(dibujoDeNoa(traje, "victoria").src),
    };
  }, [traje]);

  const poner = (estado: EstadoRuta | null) => {
    estadoRef.current = estado;
    efectosRef.current = [];
    setVista(estado && vistaDe(estado)); setAviso(null); setAyuda(false);
  };
  const empezar = (nuevo: ModoDuelo) => { duelo.empezar(nuevo); poner(empezarRuta(nuevo === "practica")); };
  const dejar = () => { duelo.dejar(); poner(null); };

  // Avanza si se está jugando y pinta.
  useEffect(() => {
    ordenRef.current = {};
    dedoRef.current = null;
    const deFondo = empezarRuta(false, () => 0);
    return animarLienzo(lienzoRef, ({ lienzo, g, segundos, encajar }) => {
      const arte = arteRef.current;
      if (!arte) return;
      const escena = escenaPara(lienzo.clientWidth, lienzo.clientHeight);
      let estado = estadoRef.current;
      if (estado && jugando) {
        const orden = ordenRef.current, pulsadas = [...teclasRef.current].map((tecla) => TECLAS[tecla]);
        ordenRef.current = {};
        orden.timon = pulsadas.length ? pulsadas.reduce((a, b) => ({ x: a.x + b.x, y: a.y + b.y })) : mandoAhora();
        const antes = estado, mundo = mundoDe(escena), { estado: siguiente, sucesos } = avanzar(antes, segundos, mundo, orden);
        estado = estadoRef.current = siguiente;
        const { tiempo, barco } = siguiente;
        for (const suceso of sucesos) {
          if (suceso === "moneda") sonar(MONEDAS[Math.min(MONEDAS.length, siguiente.monedas.filter(({ cogida }) => cogida).length) - 1]);
          else sonar(suceso);
          if (suceso === "moneda" || suceso === "choca" || suceso === "tocada") efectosRef.current.push({ ...barco, cual: suceso, cuando: tiempo });
          // El camino se ha borrado: hay que levantar el dedo y dibujar otro.
          if (suceso === "choca" || suceso === "tocada" || suceso === "tesoro" || suceso === "final") dedoRef.current = null;
          const nuevo = AVISOS[suceso];
          if (nuevo) setAviso(nuevo);
        }
        if (sucesos.includes("salpica")) for (const bala of antes.balas) if (bala.llega <= tiempo) efectosRef.current.push({ x: bala.x, y: bala.y, cual: "salpica", cuando: tiempo });
        if (sucesos.length || siguiente.viaje !== antes.viaje) setVista(vistaDe(siguiente));
        efectosRef.current = efectosRef.current.filter((uno) => tiempo - uno.cuando < SEGUNDOS_EFECTO);
        setAyuda(Boolean(pista(siguiente, mundo)));
      }
      encajar(escena.ancho, escena.alto);
      pintar(g, escena, estado ?? deFondo, arte, efectosRef.current, reduceMotion);
    });
  }, [jugando, reduceMotion, sonar, setAviso]);

  useEffect(() => {
    if (!jugando) return;
    const teclas = teclasRef.current;
    const pulsar = (event: KeyboardEvent) => { if (event.key in TECLAS) { event.preventDefault(); teclas.add(event.key); } };
    const soltar = (event: KeyboardEvent) => teclas.delete(event.key);
    const olvidar = () => teclas.clear();
    window.addEventListener("keydown", pulsar);
    window.addEventListener("keyup", soltar);
    window.addEventListener("blur", olvidar);
    return () => { olvidar(); window.removeEventListener("keydown", pulsar); window.removeEventListener("keyup", soltar); window.removeEventListener("blur", olvidar); };
  }, [jugando]);

  const punto = (event: PointerEvent<HTMLCanvasElement>) => {
    const lienzo = event.currentTarget, escena = escenaPara(lienzo.clientWidth, lienzo.clientHeight), caja = lienzo.getBoundingClientRect();
    return { mundo: mundoDe(escena), donde: enCielo(escena, (event.clientX - caja.left) / caja.width * escena.ancho, (event.clientY - caja.top) / caja.height * escena.alto) };
  };
  const coger = (event: PointerEvent<HTMLCanvasElement>) => {
    const estado = estadoRef.current;
    if (!jugando || !estado || event.button !== 0 || dedoRef.current !== null) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    dedoRef.current = event.pointerId;
    const { mundo, donde } = punto(event), orden = ordenRef.current;
    if (sigueElCamino(estado, mundo, donde)) orden.traza = [...orden.traza ?? [], donde];
    else { orden.nueva = true; orden.traza = [donde]; }
  };
  const mover = (event: PointerEvent<HTMLCanvasElement>) => {
    if (dedoRef.current !== event.pointerId) return;
    const orden = ordenRef.current;
    orden.traza = [...orden.traza ?? [], punto(event).donde];
  };
  const soltar = (event: PointerEvent<HTMLCanvasElement>) => { if (dedoRef.current === event.pointerId) dedoRef.current = null; };

  const rotulo = aviso?.clave ?? (ayuda ? "minijuegos.ruta.compas.dibuja.rotulo" : null);
  const capitan = (pose: number) => <span className="ruta-retrato" style={{ backgroundImage: `url("${HOJA_CAPITAN}")`, backgroundPositionX: `${pose * 100 / 3}%` }} aria-hidden="true" />;

  return <MarcoDuelo {...props} id="ruta" boss="sky-captain" duelo={duelo} onEmpezar={empezar} onDejar={dejar} reto={Boolean(vista?.reto)}
    textos={TEXTOS} retrato={capitan(CAPITAN.quieto)} premio={capitan(CAPITAN.saluda)}>
    <div className="duelo-marco">
      <canvas ref={lienzoRef} role="img" aria-label={t("minijuegos.ruta.escena.oculto", { n: vista?.recogidas ?? 0, total: vista?.total ?? meta({ practica: false }) })}
        onPointerDown={coger} onPointerMove={mover} onPointerUp={soltar} onPointerCancel={soltar} />
      {vista && <span className="duelo-cuenta ruta-cuenta" aria-hidden="true">
        <span>{VIAJES.slice(0, duelo.modo === "practica" ? 1 : VIAJES.length).map((_, i) => <Cofre key={i} lleno={i < vista.cofres} />)}</span>
        <span>{Array.from({ length: vista.monedas }, (_, i) => <i key={i} className={i < vista.cogidas ? "is-cogida" : undefined} />)}</span>
      </span>}
      {rotulo && jugando && <span className={`duelo-rotulo${aviso?.uy ? " is-uy" : ""}`} role="status"><Texto clave={rotulo} /></span>}
    </div>
  </MarcoDuelo>;
}
