/**
 * «EL TIOVIVO DEL CONDE VAMPIRO» (issue 649; reglas en `tiovivoConde.ts`): su duelo de la 6-3. El tiovivo gira y Noa salta
 * lo que llega tocando la pantalla (o con la barra, la flecha de arriba o el mando). Lo pinta `tiovivoPintura.ts`.
 */
import "../../textos/zonas/minijuegos.tiovivo";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { cargarImagen } from "../comun/cargaImagenes";
import { animarLienzo, useAviso, useDuelo, type ModoDuelo, type PropsDueloConTraje } from "./duelo";
import { firstConnectedGamepad } from "../comun/gamepad";
import { MarcoDuelo } from "./MarcoDuelo";
import { avanzar, completado, empezarTiovivo, hayPista, meta, retoConseguido, SALTOS_POR_LUNA, type EstadoTiovivo, type Suceso } from "./tiovivoConde";
import { crearSonidoTiovivo } from "./tiovivoCondeSonido";
import { CONDE, escenaPara, pintar, type Arte } from "./tiovivoPintura";
import { dibujoDeNoa } from "../progreso/trajes";
import { t, type ClaveTexto } from "../../textos/index.ts";
import { Boton, Texto } from "../../textos/Texto";
import "./tiovivoConde.css";

const HOJA_CONDE = "./assets/sprites/tiovivo-conde-v1.webp";

type Vista = { saltos: number; total: number; ganado: boolean; reto: boolean };
type Aviso = { clave: ClaveTexto; uy: boolean; cuando: number };
const vistaDe = (estado: EstadoTiovivo): Vista => ({ saltos: estado.saltos, total: meta(estado), ganado: completado(estado), reto: retoConseguido(estado) });
const ROTULOS: Partial<Record<Suceso, ClaveTexto>> = {
  pasa: "minijuegos.tiovivo.compas.bien.rotulo", choca: "minijuegos.tiovivo.compas.uy.rotulo", travesura: "minijuegos.tiovivo.compas.ojo.rotulo",
};

const TEXTOS = {
  nombre: "minijuegos.tiovivo.previa.nombre.rotulo", regla: "minijuegos.tiovivo.previa.regla.juntos", bravo: "minijuegos.tiovivo.resultado.bravo.juntos", reto: "minijuegos.tiovivo.resultado.reto.juntos", salir: "minijuegos.tiovivo.salir.juntos",
} as const;

export function TiovivoCondeGame({ reduceMotion, traje, ...props }: PropsDueloConTraje) {
  const [vista, setVista] = useState<Vista | null>(null);
  const duelo = useDuelo({ ...props, ganado: Boolean(vista?.ganado), crearSonido: crearSonidoTiovivo });
  const { jugando, sonar } = duelo;
  const [aviso, setAviso] = useAviso<Aviso>(1000);
  const [pista, setPista] = useState(false);
  const estadoRef = useRef<EstadoTiovivo | null>(null);
  const lienzoRef = useRef<HTMLCanvasElement>(null);
  const arteRef = useRef<Arte | null>(null);
  const saltarRef = useRef(false);
  const mandoRef = useRef(false);
  /** El gesto del Conde y hasta cuándo dura, en el reloj de la partida. */
  const gestoRef = useRef<{ pose: number; hasta: number }>({ pose: CONDE.quieto, hasta: 0 });

  useEffect(() => {
    arteRef.current = {
      vertical: cargarImagen("./assets/worlds/tiovivo-fondo-v1.webp"), apaisado: cargarImagen("./assets/worlds/tiovivo-fondo-apaisado-v1.webp"),
      conde: cargarImagen(HOJA_CONDE), techo: cargarImagen("./assets/sprites/tiovivo-techo-v1.webp"), tarima: cargarImagen("./assets/sprites/tiovivo-tarima-v1.webp"),
      montura: cargarImagen("./assets/sprites/tiovivo-montura-v1.webp"), cosas: cargarImagen("./assets/sprites/tiovivo-cosas-v1.webp"),
      hoja: cargarImagen(dibujoDeNoa(traje, "hoja").src), salto: cargarImagen(dibujoDeNoa(traje, "salto").src), victoria: cargarImagen(dibujoDeNoa(traje, "victoria").src),
    };
  }, [traje]);

  const empezar = (nuevo: ModoDuelo) => {
    duelo.empezar(nuevo);
    const estado = empezarTiovivo(nuevo === "practica");
    estadoRef.current = estado;
    gestoRef.current = { pose: CONDE.quieto, hasta: 0 };
    setVista(vistaDe(estado)); setAviso(null); setPista(false);
  };
  const dejar = () => { duelo.dejar(); estadoRef.current = null; setVista(null); setAviso(null); setPista(false); };

  // Avanza si se está jugando y pinta.
  useEffect(() => {
    saltarRef.current = false;
    // El botón con el que se cerró la ventana no cuenta como salto.
    mandoRef.current = true;
    const deFondo: EstadoTiovivo = { ...empezarTiovivo(true), cosas: [] };
    return animarLienzo(lienzoRef, ({ lienzo, g, segundos, encajar }) => {
      const arte = arteRef.current;
      if (!arte) return;
      const escena = escenaPara(lienzo.clientWidth, lienzo.clientHeight);
      let estado = estadoRef.current;
      if (estado && jugando) {
        const boton = Boolean(firstConnectedGamepad()?.buttons[0]?.pressed);
        const saltar = saltarRef.current || (boton && !mandoRef.current);
        mandoRef.current = boton;
        saltarRef.current = false;
        const { estado: siguiente, sucesos } = avanzar(estado, segundos, saltar);
        estado = estadoRef.current = siguiente;
        for (const suceso of sucesos) {
          sonar(suceso);
          if (suceso === "pasa") gestoRef.current = { pose: CONDE.bien, hasta: estado.tiempo + 0.7 };
          if (suceso === "travesura") gestoRef.current = { pose: CONDE.travesura, hasta: estado.tiempo + 1.6 };
          const clave = ROTULOS[suceso];
          if (clave) setAviso({ clave, uy: suceso === "choca", cuando: estado.tiempo });
          if (suceso !== "salta") setVista(vistaDe(estado));
        }
        setPista(hayPista(estado));
      }
      encajar(escena.ancho, escena.alto);
      const gesto = gestoRef.current;
      pintar(g, escena, estado ?? deFondo, arte, estado && estado.tiempo < gesto.hasta ? gesto.pose : CONDE.quieto, reduceMotion);
    });
  }, [jugando, reduceMotion, sonar, setAviso]);

  useEffect(() => {
    if (!jugando) return;
    const pulsar = (event: KeyboardEvent) => {
      // Con el foco en la pausa o en TERMINA, la barra pulsa ese botón.
      const enOtroBoton = event.key === " " && event.target instanceof Element && event.target.closest("button:not(.tiovivo-salta)");
      if ((event.key !== " " && event.key !== "ArrowUp") || enOtroBoton) return;
      event.preventDefault();
      if (!event.repeat) saltarRef.current = true;
    };
    window.addEventListener("keydown", pulsar);
    return () => window.removeEventListener("keydown", pulsar);
  }, [jugando]);

  const rotulo = pista ? "minijuegos.tiovivo.compas.salta.rotulo" : aviso?.clave;
  const conde = (pose: number) => <span className="tiovivo-retrato" style={{ backgroundImage: `url("${HOJA_CONDE}")`, backgroundPositionX: `${pose * 100 / 3}%` }} aria-hidden="true" />;

  return <MarcoDuelo {...props} id="tiovivo" boss="vampire-count" duelo={duelo} onEmpezar={empezar} onDejar={dejar} reto={Boolean(vista?.reto)}
    controles={<Boton tipo="jugar" className="tiovivo-salta" clave="minijuegos.tiovivo.controles.salta.rotulo"
          onPointerDown={(event) => { if (event.button === 0) saltarRef.current = true; }}
          onClick={(event) => { if (event.detail === 0) saltarRef.current = true; }} />}
    textos={TEXTOS} retrato={conde(CONDE.quieto)} premio={conde(CONDE.risa)}>
    <div className="duelo-marco">
      <canvas ref={lienzoRef} role="img" aria-label={t("minijuegos.tiovivo.escena.oculto", { n: vista?.saltos ?? 0, total: vista?.total ?? meta({ practica: false }) })}
        onPointerDown={(event) => { if (jugando && event.button === 0) { event.preventDefault(); saltarRef.current = true; } }} />
      {vista && <span className="duelo-cuenta" aria-hidden="true">{Array.from({ length: vista.total / SALTOS_POR_LUNA }, (_, i) =>
        <i key={i} style={{ "--llena": Math.max(0, Math.min(SALTOS_POR_LUNA, vista.saltos - i * SALTOS_POR_LUNA)) } as CSSProperties} />)}</span>}
      {rotulo && jugando && <span className={`duelo-rotulo${!pista && aviso?.uy ? " is-uy" : ""}`} role="status"><Texto clave={rotulo} /></span>}
    </div>
  </MarcoDuelo>;
}
