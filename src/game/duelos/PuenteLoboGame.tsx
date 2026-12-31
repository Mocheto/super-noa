/**
 * «EL PUENTE DEL GRAN LOBO» (issue 671; reglas en `puenteLobo.ts`): su duelo de la 3-3. Noa va a la tabla que se toca (o
 * con las flechas o el mando) y cruza cuando no pasan los lobitos en sus troncos. Lo pinta `puentePintura.ts`.
 */
import "../../textos/zonas/minijuegos.puente";
import { useCallback, useEffect, useRef, useState } from "react";
import { cargarImagen } from "../comun/cargaImagenes";
import { animarLienzo, useAviso, useDuelo, type ModoDuelo, type PropsDueloConTraje } from "./duelo";
import { firstConnectedGamepad } from "../comun/gamepad";
import { MarcoDuelo } from "./MarcoDuelo";
import { avanzar, completado, empezarPuente, meta, pista, retoConseguido, tablaCercana, type Casilla, type EstadoPuente, type Suceso } from "./puenteLobo";
import { crearSonidoPuente } from "./puenteLoboSonido";
import { aPuente, escenaPara, pintar, vistaPara, type Arte } from "./puentePintura";
import { dibujoDeNoa } from "../progreso/trajes";
import { t, type ClaveTexto } from "../../textos/index.ts";
import { Texto } from "../../textos/Texto";
import "./puenteLobo.css";

const RUTA = "./assets/sprites/";
const HOJA_LOBO = `${RUTA}puente-lobo-v1.webp`;
const RISA = 3;

type Vista = { faroles: number; total: number; ganado: boolean; reto: boolean };
type Aviso = { clave: ClaveTexto; uy: boolean };
type Dice = "espera" | "pasa" | null;
const vistaDe = (estado: EstadoPuente): Vista => ({ faroles: estado.faroles, total: meta(estado), ganado: completado(estado), reto: retoConseguido(estado) });
const ROTULOS: Partial<Record<Suceso, ClaveTexto>> = {
  cruza: "minijuegos.puente.compas.bien.rotulo", empuja: "minijuegos.puente.compas.uy.rotulo", farol: "minijuegos.puente.compas.ojo.rotulo",
};
const FLECHAS: Record<string, Casilla> = { ArrowUp: { fila: 1, columna: 0 }, ArrowDown: { fila: -1, columna: 0 }, ArrowLeft: { fila: 0, columna: -1 }, ArrowRight: { fila: 0, columna: 1 } };
/** Lo que se ve la marca del último toque, en segundos. */
const SEGUNDOS_MARCA = 0.6;

function flechaDelMando(): Casilla | null {
  const pad = firstConnectedGamepad();
  if (!pad) return null;
  const x = pad.axes[0] ?? 0, y = pad.axes[1] ?? 0, deLado = Math.abs(x) > Math.abs(y);
  if (pad.buttons[12]?.pressed || (!deLado && y < -0.5)) return FLECHAS.ArrowUp;
  if (pad.buttons[13]?.pressed || (!deLado && y > 0.5)) return FLECHAS.ArrowDown;
  if (pad.buttons[14]?.pressed || (deLado && x < -0.5)) return FLECHAS.ArrowLeft;
  return pad.buttons[15]?.pressed || (deLado && x > 0.5) ? FLECHAS.ArrowRight : null;
}

const TEXTOS = {
  nombre: "minijuegos.puente.previa.nombre.rotulo", regla: "minijuegos.puente.previa.regla.juntos", bravo: "minijuegos.puente.resultado.bravo.juntos", reto: "minijuegos.puente.resultado.reto.juntos", salir: "minijuegos.puente.salir.juntos",
} as const;

export function PuenteLoboGame({ reduceMotion, traje, ...props }: PropsDueloConTraje) {
  const [vista, setVista] = useState<Vista | null>(null);
  const duelo = useDuelo({ ...props, ganado: Boolean(vista?.ganado), crearSonido: crearSonidoPuente });
  const { jugando, sonar } = duelo;
  const [aviso, setAviso] = useAviso<Aviso>(1000);
  const [dice, setDice] = useState<Dice>(null);
  const estadoRef = useRef<EstadoPuente | null>(null);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const arteRef = useRef<Arte | null>(null);
  /** La fila por la que va la vista: sigue a Noa sin tirones (`vistaPara`). */
  const camaraRef = useRef(0);
  const tocadaRef = useRef<Casilla | null>(null);
  const marcaRef = useRef<{ casilla: Casilla; hasta: number } | null>(null);
  const teclaRef = useRef<{ flecha: Casilla; sostenida: boolean; dada: boolean } | null>(null);

  useEffect(() => {
    arteRef.current = {
      rio: cargarImagen("./assets/worlds/puente-rio-v1.webp"), lobo: cargarImagen(HOJA_LOBO), farol: cargarImagen(`${RUTA}puente-farol-v1.webp`), madriguera: cargarImagen(`${RUTA}puente-madriguera-v1.webp`),
      tabla: cargarImagen(`${RUTA}puente-tabla-v1.webp`), tablaPaso: cargarImagen(`${RUTA}puente-tabla-paso-v1.webp`), balsa: cargarImagen(`${RUTA}puente-balsa-v1.webp`),
      pino: cargarImagen(`${RUTA}puente-pino-v1.webp`), borde: cargarImagen(`${RUTA}puente-borde-v1.webp`),
      carbon: cargarImagen(`${RUTA}casa-bosque-carbon-v1.webp`), nube: cargarImagen(`${RUTA}casa-bosque-nube-v1.webp`), tronco: cargarImagen(`${RUTA}casa-bosque-tronco-v1.webp`),
      hoja: cargarImagen(dibujoDeNoa(traje, "hoja").src), victoria: cargarImagen(dibujoDeNoa(traje, "victoria").src),
    };
  }, [traje]);

  const soltarMandos = useCallback(() => { tocadaRef.current = null; teclaRef.current = null; }, []);
  useEffect(() => { if (!jugando) soltarMandos(); }, [jugando, soltarMandos]);

  const empezar = (nuevo: ModoDuelo) => {
    duelo.empezar(nuevo);
    const estado = empezarPuente(nuevo === "practica");
    estadoRef.current = estado;
    camaraRef.current = 0;
    marcaRef.current = null;
    setVista(vistaDe(estado)); setAviso(null); setDice(null);
  };
  const dejar = () => { duelo.dejar(); estadoRef.current = null; camaraRef.current = 0; marcaRef.current = null; setVista(null); setAviso(null); setDice(null); };

  // Avanza si se está jugando y pinta.
  useEffect(() => {
    // Detrás de la ventana previa se ve el puente en calma.
    const deFondo = empezarPuente(false, () => 0.3);
    return animarLienzo(lienzoRef, ({ lienzo, g, segundos, encajar }) => {
      const arte = arteRef.current;
      if (!arte) return;
      const escena = escenaPara(lienzo.clientWidth, lienzo.clientHeight);
      let estado = estadoRef.current;
      if (estado && jugando) {
        const { estado: siguiente, sucesos } = avanzar(estado, segundos, { ir: tocadaRef.current, flecha: teclaRef.current?.flecha ?? flechaDelMando() });
        tocadaRef.current = null;
        // Un toque de flecha es una tabla (también si llega mientras anda); sostenida, sigue andando.
        const tecla = teclaRef.current;
        if (tecla && estado.andado >= 1) teclaRef.current = tecla.sostenida ? { ...tecla, dada: true } : null;
        estado = estadoRef.current = siguiente;
        for (const suceso of sucesos) {
          sonar(suceso);
          const clave = ROTULOS[suceso];
          if (clave) setAviso({ clave, uy: suceso === "empuja" });
          if (suceso === "farol" || suceso === "final") setVista(vistaDe(estado));
        }
        setDice(pista(estado)?.dice ?? null);
      }
      const visto = estado ?? deFondo, marca = marcaRef.current;
      camaraRef.current += (vistaPara(escena, visto) - camaraRef.current) * (reduceMotion ? 1 : Math.min(1, segundos * 5));
      encajar(escena.ancho, escena.alto);
      pintar(g, escena, camaraRef.current, visto, arte, marca && marca.hasta > visto.tiempo ? { casilla: marca.casilla, claro: (marca.hasta - visto.tiempo) / SEGUNDOS_MARCA } : null, reduceMotion);
    });
  }, [jugando, reduceMotion, sonar, setAviso]);

  useEffect(() => {
    if (!jugando) return;
    const pulsar = (event: KeyboardEvent) => {
      const flecha = FLECHAS[event.key];
      if (!flecha) return;
      event.preventDefault();
      if (!event.repeat) teclaRef.current = { flecha, sostenida: true, dada: false };
    };
    // Al soltarla, si aún no ha dado ese paso, queda pendiente: así no se pierde un toque corto.
    const soltar = (event: KeyboardEvent) => {
      const tecla = teclaRef.current;
      if (tecla && tecla.flecha === FLECHAS[event.key]) teclaRef.current = tecla.dada ? null : { ...tecla, sostenida: false };
    };
    window.addEventListener("keydown", pulsar);
    window.addEventListener("keyup", soltar);
    window.addEventListener("blur", soltarMandos);
    return () => { window.removeEventListener("keydown", pulsar); window.removeEventListener("keyup", soltar); window.removeEventListener("blur", soltarMandos); };
  }, [jugando, soltarMandos]);

  const tocar = (lienzo: HTMLCanvasElement, x: number, y: number) => {
    const estado = estadoRef.current;
    if (!estado) return;
    const escena = escenaPara(lienzo.clientWidth, lienzo.clientHeight), caja = lienzo.getBoundingClientRect();
    const casilla = tablaCercana(estado.filas, aPuente(escena, camaraRef.current, (x - caja.left) / caja.width * escena.ancho, (y - caja.top) / caja.height * escena.alto));
    tocadaRef.current = casilla;
    marcaRef.current = { casilla, hasta: estado.tiempo + SEGUNDOS_MARCA };
  };

  const rotulo = aviso?.uy ? aviso.clave : dice ? (dice === "pasa" ? "minijuegos.puente.compas.pasa.rotulo" : "minijuegos.puente.compas.espera.rotulo") : aviso?.clave;
  const lobo = (pose: number) => <span className="puente-retrato" style={{ backgroundImage: `url("${HOJA_LOBO}")`, backgroundPositionX: `${pose * 100 / 3}%` }} aria-hidden="true" />;

  return <MarcoDuelo {...props} id="puente" boss="great-wolf" duelo={duelo} onEmpezar={empezar} onDejar={dejar} reto={Boolean(vista?.reto)}
    textos={TEXTOS} retrato={lobo(0)} premio={lobo(RISA)}>
    <div className="duelo-marco">
      <canvas ref={lienzoRef} role="img" aria-label={t("minijuegos.puente.escena.oculto", { n: vista?.faroles ?? 0, total: vista?.total ?? meta({ practica: false }) })}
        onPointerDown={(event) => { if (jugando && event.button === 0) { event.preventDefault(); tocar(event.currentTarget, event.clientX, event.clientY); } }} />
      {vista && <span className="duelo-cuenta" aria-hidden="true">{Array.from({ length: vista.total }, (_, i) => <i key={i} className={i < vista.faroles ? "is-si" : ""} />)}</span>}
      {rotulo && jugando && <span className={`duelo-rotulo${aviso?.uy || dice === "espera" ? " is-uy" : ""}`} role="status"><Texto clave={rotulo} /></span>}
    </div>
  </MarcoDuelo>;
}
