/**
 * «LA NIEVE DE LA OSA BOREAL» (issue 680; reglas en `nieveOsa.ts`): su duelo de la 12-3. Se toca un muro y Noa corre a su
 * carril y lanza (o con las flechas y la barra, o el mando). Lo pinta `nievePintura.ts`.
 */
import "../../textos/zonas/minijuegos.nieve";
import { useEffect, useRef, useState } from "react";
import { cargarImagen } from "../comun/cargaImagenes";
import { animarLienzo, useAviso, useDuelo, type ModoDuelo, type PropsDueloConTraje } from "./duelo";
import { firstConnectedGamepad } from "../comun/gamepad";
import { MarcoDuelo } from "./MarcoDuelo";
import { avanzar, completado, empezarNieve, meta, pista, PIEZAS, retoConseguido, type EstadoNieve, type Orden, type Suceso } from "./nieveOsa";
import { crearSonidoNieve } from "./nieveOsaSonido";
import { carrilTocado, escenaPara, OSA, pintar, salpicaduraDe, SEGUNDOS_SALPICADURA, type Arte, type Salpicadura } from "./nievePintura";
import { dibujoDeNoa } from "../progreso/trajes";
import { t, type ClaveTexto } from "../../textos/index.ts";
import { Texto } from "../../textos/Texto";
import "./nieveOsa.css";

const RUTA = "./assets/sprites/";
const HOJA_OSA = `${RUTA}nieve-osa-v1.webp`;

type Vista = { aciertos: number; total: number; ganado: boolean; reto: boolean };
type Aviso = { clave: ClaveTexto; uy: boolean };
type Dice = "aparta" | "lanza" | null;
const vistaDe = (estado: EstadoNieve): Vista => ({ aciertos: estado.aciertos, total: meta(estado), ganado: completado(estado), reto: retoConseguido(estado) });
const ROTULOS: Partial<Record<Suceso, ClaveTexto>> = {
  acierta: "minijuegos.nieve.compas.bien.rotulo", bolazo: "minijuegos.nieve.compas.uy.rotulo", travesura: "minijuegos.nieve.compas.ojo.rotulo",
};

/** Un muñeco de nieve del marcador: cuerpo, tripa, cabeza y gorro con bufanda, según los aciertos. */
function Muneco({ piezas }: { piezas: number }) {
  const falta = (pieza: number) => piezas < pieza ? "is-falta" : undefined;
  return <svg viewBox="0 0 40 52" stroke="#2f1d33" strokeWidth="2.5" strokeLinejoin="round">
    <circle className={falta(1)} cx="20" cy="39" r="11.5" fill="#fff" />
    <circle className={falta(2)} cx="20" cy="26" r="9" fill="#fff" />
    <g className={falta(3)}><circle cx="20" cy="15" r="7.5" fill="#fff" /><path d="M17 14v1M23 14v1" /><path d="M20 17l5 1-5 1z" fill="#f08a35" strokeWidth="1" /></g>
    <g className={falta(4)}><path d="M12 10h16M15 10V3h10v7z" fill="#3d6fd0" /><path d="M13 21h14v3H13z" fill="#e0483e" /></g>
  </svg>;
}

/** Lo que pide el mando: ir a un lado o lanzar. */
function mandoAhora() {
  const pad = firstConnectedGamepad(), x = pad?.axes[0] ?? 0;
  return { lado: pad?.buttons[14]?.pressed || x < -0.5 ? -1 : pad?.buttons[15]?.pressed || x > 0.5 ? 1 : 0, boton: Boolean(pad?.buttons[0]?.pressed) };
}

const TEXTOS = {
  nombre: "minijuegos.nieve.previa.nombre.rotulo", regla: "minijuegos.nieve.previa.regla.juntos", bravo: "minijuegos.nieve.resultado.bravo.juntos", reto: "minijuegos.nieve.resultado.reto.juntos", salir: "minijuegos.nieve.salir.juntos",
} as const;

export function NieveOsaGame({ reduceMotion, traje, ...props }: PropsDueloConTraje) {
  const [vista, setVista] = useState<Vista | null>(null);
  const duelo = useDuelo({ ...props, ganado: Boolean(vista?.ganado), crearSonido: crearSonidoNieve });
  const { jugando, sonar } = duelo;
  const [aviso, setAviso] = useAviso<Aviso>(1000);
  const [dice, setDice] = useState<Dice>(null);
  const estadoRef = useRef<EstadoNieve | null>(null);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const arteRef = useRef<Arte | null>(null);
  const ordenRef = useRef<Orden>({});
  const salpicadurasRef = useRef<Salpicadura[]>([]);

  useEffect(() => {
    arteRef.current = {
      vertical: cargarImagen("./assets/worlds/nieve-fondo-v1.webp"), apaisado: cargarImagen("./assets/worlds/nieve-fondo-apaisado-v1.webp"),
      osa: cargarImagen(HOJA_OSA), amigos: cargarImagen(`${RUTA}nieve-amigos-v1.webp`), muro: cargarImagen(`${RUTA}nieve-muro-v1.webp`), bola: cargarImagen(`${RUTA}nieve-bola-v1.webp`), bolon: cargarImagen(`${RUTA}nieve-bolon-v1.webp`),
      hoja: cargarImagen(dibujoDeNoa(traje, "hoja").src), tira: cargarImagen(dibujoDeNoa(traje, "papel").src), victoria: cargarImagen(dibujoDeNoa(traje, "victoria").src),
    };
  }, [traje]);

  const empezar = (nuevo: ModoDuelo) => {
    duelo.empezar(nuevo);
    const estado = empezarNieve(nuevo === "practica");
    estadoRef.current = estado;
    salpicadurasRef.current = [];
    setVista(vistaDe(estado)); setAviso(null); setDice(null);
  };
  const dejar = () => { duelo.dejar(); estadoRef.current = null; salpicadurasRef.current = []; setVista(null); setAviso(null); setDice(null); };

  // Avanza si se está jugando y pinta.
  useEffect(() => {
    ordenRef.current = {};
    // El botón con el que se cerró la ventana no cuenta como lanzamiento.
    let mando = { lado: 0, boton: true };
    const deFondo = empezarNieve(true);
    return animarLienzo(lienzoRef, ({ lienzo, g, segundos, encajar }) => {
      const arte = arteRef.current;
      if (!arte) return;
      const escena = escenaPara(lienzo.clientWidth, lienzo.clientHeight);
      let estado = estadoRef.current;
      if (estado && jugando) {
        const nuevo = mandoAhora(), orden = ordenRef.current;
        if (nuevo.lado && nuevo.lado !== mando.lado) orden.ir = estado.destino + nuevo.lado;
        if (nuevo.boton && !mando.boton) orden.lanzar = true;
        mando = nuevo;
        ordenRef.current = {};
        const { bolas } = estado, { estado: siguiente, sucesos } = avanzar(estado, segundos, orden);
        estado = estadoRef.current = siguiente;
        const { tiempo } = estado;
        for (const bola of bolas) if (bola.llega <= tiempo) salpicadurasRef.current.push(salpicaduraDe(escena, bola, tiempo));
        for (const suceso of sucesos) {
          sonar(suceso);
          const clave = ROTULOS[suceso];
          if (clave) setAviso({ clave, uy: suceso === "bolazo" });
          if (suceso === "acierta" || suceso === "bolazo") setVista(vistaDe(estado));
        }
        salpicadurasRef.current = salpicadurasRef.current.filter((una) => tiempo - una.cuando < SEGUNDOS_SALPICADURA);
        setDice(pista(estado)?.dice ?? null);
      }
      encajar(escena.ancho, escena.alto);
      pintar(g, escena, estado ?? deFondo, arte, salpicadurasRef.current, reduceMotion);
    });
  }, [jugando, reduceMotion, sonar, setAviso]);

  useEffect(() => {
    if (!jugando) return;
    const pulsar = (event: KeyboardEvent) => {
      // Con el foco en la pausa o en TERMINA, la barra pulsa ese botón.
      if (event.key === " " && event.target instanceof Element && event.target.closest("button")) return;
      const lado = event.key === "ArrowLeft" ? -1 : event.key === "ArrowRight" ? 1 : 0;
      if (!lado && event.key !== " " && event.key !== "ArrowUp") return;
      event.preventDefault();
      if (event.repeat || !estadoRef.current) return;
      const orden = ordenRef.current;
      if (lado) orden.ir = (orden.ir ?? estadoRef.current.destino) + lado;
      else orden.lanzar = true;
    };
    window.addEventListener("keydown", pulsar);
    return () => window.removeEventListener("keydown", pulsar);
  }, [jugando]);

  const tocar = (lienzo: HTMLCanvasElement, x: number, y: number) => {
    const escena = escenaPara(lienzo.clientWidth, lienzo.clientHeight), caja = lienzo.getBoundingClientRect();
    ordenRef.current = { ir: carrilTocado(escena, (x - caja.left) / caja.width * escena.ancho, (y - caja.top) / caja.height * escena.alto), lanzar: true };
  };

  const rotulo = aviso?.uy ? aviso.clave : dice ? (dice === "lanza" ? "minijuegos.nieve.compas.lanza.rotulo" : "minijuegos.nieve.compas.aparta.rotulo") : aviso?.clave;
  const osa = (pose: number) => <span className="nieve-retrato" style={{ backgroundImage: `url("${HOJA_OSA}")`, backgroundPositionX: `${pose * 100 / 4}%` }} aria-hidden="true" />;

  return <MarcoDuelo {...props} id="nieve" boss="polar-bear" duelo={duelo} onEmpezar={empezar} onDejar={dejar} reto={Boolean(vista?.reto)}
    textos={TEXTOS} retrato={osa(OSA.asoma)} premio={osa(OSA.risa)}>
    <div className="duelo-marco">
      <canvas ref={lienzoRef} role="img" aria-label={t("minijuegos.nieve.escena.oculto", { n: vista?.aciertos ?? 0, total: vista?.total ?? meta({ practica: false }) })}
        onPointerDown={(event) => { if (jugando && event.button === 0) { event.preventDefault(); tocar(event.currentTarget, event.clientX, event.clientY); } }} />
      {vista && <span className="duelo-cuenta" aria-hidden="true">{Array.from({ length: vista.total / PIEZAS }, (_, i) => <Muneco key={i} piezas={vista.aciertos - i * PIEZAS} />)}</span>}
      {rotulo && jugando && <span className={`duelo-rotulo${aviso?.uy || dice === "aparta" ? " is-uy" : ""}`} role="status"><Texto clave={rotulo} /></span>}
    </div>
  </MarcoDuelo>;
}
