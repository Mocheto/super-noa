import "../../textos/zonas/casa";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { avanzarCepillado, BOCA, cepilladoNuevo, DIENTES_POR_FILA, diente, frotarCepillo, ponerPasta, TANDAS, type Bichito, type Cepillado, type Punto } from "./casaCepillado";
import { hojaPintada } from "./casaGatoArte";
import type { SonidoCepillado } from "./casaSonido";
import { useTemporizadores } from "../comun/useTemporizadores";
import { t } from "../../textos/index.ts";

type Props = {
  nombre: string;
  /** Gatito (su mundo): la boca es la misma para todos, con sus colores. */
  mundo: number;
  reduceMotion: boolean;
  /** Se llama cuando ya se ha visto la sonrisa limpia. */
  onTerminar: () => void;
  onSonido?: (sonido: SonidoCepillado) => void;
};

const SONRISA_MS = 2200;
/** Láminas (docs/art/cepillado-v1.md, de `prototypes/tools/casa-cepillado-recorte.py`) y sus celdas en píxeles. */
const CARA = { src: "./assets/sprites/casa-cepillado-cara-v1.webp", ancho: 626, alto: 606, columnas: 2, filas: 1 };
const DIENTES = { src: "./assets/sprites/casa-cepillado-dientes-v1.webp", ancho: 96, alto: 128, columnas: 4, filas: 2 };
const BICHITOS = { src: "./assets/sprites/casa-cepillado-bichitos-v1.webp", ancho: 160, alto: 160, columnas: 4, filas: 4 };
const GORDO = { src: "./assets/sprites/casa-cepillado-gordo-v1.webp", ancho: 256, alto: 256, columnas: 4, filas: 1 };
const UTENSILIOS = { src: "./assets/sprites/casa-cepillado-utensilios-v1.webp", ancho: 192, alto: 192, columnas: 3, filas: 1 };
/** La espuma y los brillos son los del baño: cuatro filas de cuatro celdas. */
const EFECTOS = { src: "./assets/sprites/casa-bano-efectos-v1.webp", ancho: 128, alto: 128, columnas: 4, filas: 4 };
type Lamina = typeof CARA;

/** Una celda de una lámina, en el sitio y con el tamaño dados (en el espacio de la boca). */
function Celda({ lamina, col, fila = 0, x, y, ancho, alto, espejo, className }: { lamina: Lamina; col: number; fila?: number; x: number; y: number; ancho: number; alto: number; espejo?: boolean; className?: string }) {
  return <g className={className} transform={espejo ? `translate(${2 * x + ancho} 0) scale(-1 1)` : undefined}>
    <svg x={x} y={y} width={ancho} height={alto} viewBox={`${col * lamina.ancho} ${fila * lamina.alto} ${lamina.ancho} ${lamina.alto}`} overflow="hidden">
      <image href={lamina.src} width={lamina.ancho * lamina.columnas} height={lamina.alto * lamina.filas} />
    </svg>
  </g>;
}

/** Lo que se ve irse: las burbujas revientan donde estaba; el que corre sale por un lado. */
type Adios = { id: number; x: number; y: number; gordo: boolean; corre: boolean; fila: number };

const LADO_BICHITO = 128;
const LADO_GORDO = 230;

/** El cuerpo del bichito queda en (x, y): en su celda está un poco por debajo del centro. */
function Bicho({ x, y, gordo, fila, pose, espejo }: Punto & { gordo: boolean; fila: number; pose: number; espejo?: boolean }) {
  return gordo
    ? <Celda lamina={GORDO} col={pose} x={x - LADO_GORDO / 2} y={y - LADO_GORDO * 0.62} ancho={LADO_GORDO} alto={LADO_GORDO} espejo={espejo} />
    : <Celda lamina={BICHITOS} col={pose} fila={fila} x={x - LADO_BICHITO / 2} y={y - LADO_BICHITO * 0.58} ancho={LADO_BICHITO} alto={LADO_BICHITO} espejo={espejo} />;
}

/** Qué pose toca: las cosquillas mandan; el gordo anda hacia donde va y los pequeños saltan o guiñan de vez en cuando. */
function poseDe(bichito: Bichito, tranquilo: boolean) {
  if (bichito.gordo) return bichito.cosquillas > 0 ? 2 : Math.cos(bichito.paseo * 1.1) > 0 ? 1 : 0;
  if (bichito.salto) return 2;
  if (bichito.cosquillas > 0) return 3;
  return !tranquilo && bichito.espera % 1500 < 220 ? 1 : 0;
}

const colorDe = (bichito: Bichito) => bichito.id % BICHITOS.filas;

/**
 * El cepillado: la boca del gatito en grande (una para todos, teñida con sus colores),
 * el tubo de pasta y los bichitos. Se toca el tubo (o se arrastra a la boca, como los utensilios del baño) y se frota
 * con el dedo, que lleva el cepillo; frotar sin haber tocado el tubo también pone la pasta. Con teclado, Intro la pone y, al mantenerlo, cepilla al primer bichito.
 */
export function CepilladoGatito({ nombre, mundo, reduceMotion, onTerminar, onSonido }: Props) {
  const [estado, setEstado] = useState<Cepillado>(() => cepilladoNuevo(Math.random));
  const [cepillo, setCepillo] = useState<Punto | null>(null);
  const [adioses, setAdioses] = useState<Adios[]>([]);
  const estadoRef = useRef(estado);
  const bocaRef = useRef<SVGSVGElement>(null);
  const tecladoRef = useRef(false);
  const avisosRef = useRef({ onTerminar, onSonido });
  useEffect(() => { avisosRef.current = { onTerminar, onSonido }; });
  const temporizadores = useTemporizadores();
  const [cara, setCara] = useState<string>();
  useEffect(() => {
    let vivo = true;
    void hojaPintada(CARA.src, mundo, { sucio: false, mejorAmigo: false }).then((url) => { if (vivo) setCara(url); });
    return () => { vivo = false; };
  }, [mundo]);
  const opciones = () => ({ tranquilo: reduceMotion, azar: Math.random });
  const poner = (siguiente: Cepillado) => { estadoRef.current = siguiente; setEstado(siguiente); };

  const pasta = () => {
    if (estadoRef.current.fase !== "pasta") return;
    poner(ponerPasta(estadoRef.current));
    avisosRef.current.onSonido?.("pasta");
  };

  const frotar = (punto: Punto) => {
    const { estado: siguiente, respuesta, bichito } = frotarCepillo(estadoRef.current, punto, performance.now(), opciones());
    if (siguiente !== estadoRef.current) poner(siguiente);
    if (respuesta === "nada" || !bichito) return;
    const seVa = respuesta === "seVa" || respuesta === "terminado";
    if (respuesta === "frota" || respuesta === "salta") avisosRef.current.onSonido?.(respuesta);
    else avisosRef.current.onSonido?.(bichito.gordo ? "gordoSeVa" : "seVa");
    if (respuesta === "terminado") avisosRef.current.onSonido?.("sonrisa");
    if (seVa) {
      const adios = { id: bichito.id, x: bichito.x, y: bichito.y, gordo: bichito.gordo, corre: bichito.gordo || Math.random() < 0.4, fila: colorDe(bichito) };
      setAdioses((actuales) => [...actuales, adios]);
      temporizadores.despues(1100, () => setAdioses((actuales) => actuales.filter((otro) => otro.id !== adios.id)));
    }
    if (respuesta === "terminado") temporizadores.despues(SONRISA_MS, () => avisosRef.current.onTerminar());
  };

  // Un solo reloj: saltos, paseo del gordo, tandas y, con el teclado apretado, el cepillo sobre el primer bichito.
  const frotarRef = useRef(frotar);
  useEffect(() => { frotarRef.current = frotar; });
  useEffect(() => {
    let cuadro = 0;
    let antes = performance.now();
    const paso = (ahora: number) => {
      const ms = Math.min(50, ahora - antes);
      antes = ahora;
      const { estado: siguiente, saltos } = avanzarCepillado(estadoRef.current, ms, { tranquilo: reduceMotion, azar: Math.random });
      if (siguiente !== estadoRef.current) { estadoRef.current = siguiente; setEstado(siguiente); }
      if (saltos) avisosRef.current.onSonido?.("salta");
      const primero = siguiente.bichitos[0];
      if (tecladoRef.current && primero) {
        const punto = { x: primero.x + (Math.floor(ahora / 120) % 2 ? 14 : -14), y: primero.y };
        setCepillo(punto);
        frotarRef.current(punto);
      }
      cuadro = requestAnimationFrame(paso);
    };
    cuadro = requestAnimationFrame(paso);
    return () => cancelAnimationFrame(cuadro);
  }, [reduceMotion]);

  const enBoca = (event: ReactPointerEvent): Punto | null => {
    const matriz = bocaRef.current?.getScreenCTM()?.inverse();
    if (!matriz) return null;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matriz);
    return { x, y };
  };
  const mover = (event: ReactPointerEvent<SVGSVGElement>) => {
    if (!event.buttons) return;
    const punto = enBoca(event);
    if (!punto) return;
    setCepillo(punto);
    frotar(punto);
  };
  /** La pasta se pone al apoyar el dedo, y se suelta la captura para que el mismo gesto siga cepillando en la boca. */
  const cogerTubo = (event: ReactPointerEvent<HTMLButtonElement>) => {
    const tocado = event.target as Element; // con el dedo, la captura es del dibujo tocado, no del botón
    if (tocado.hasPointerCapture(event.pointerId)) tocado.releasePointerCapture(event.pointerId);
    pasta();
  };
  const tecla = (event: ReactKeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (estadoRef.current.fase === "pasta") { if (!event.repeat) pasta(); } else tecladoRef.current = true;
  };
  const soltarTecla = () => { tecladoRef.current = false; setCepillo(null); };

  const fin = estado.fase === "fin";
  const limpia = (fila: number) => fin || estado.tanda > fila;

  return <div className="casa-cepillado">
    <span className="casa-cepillado-tandas" aria-hidden="true">{Array.from({ length: TANDAS }, (_, i) => <i key={i} className={i < estado.tanda ? "is-hecha" : ""} />)}</span>
    <svg ref={bocaRef} className="casa-cepillado-boca" viewBox={`0 0 ${BOCA.ancho} ${BOCA.alto}`} role="button" tabIndex={0} aria-label={t("casa.bano.cepillado.boca.oculto", { nombre })}
      onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); pasta(); const punto = enBoca(event); if (punto && !fin) setCepillo(punto); }}
      onPointerMove={mover} onPointerUp={() => setCepillo(null)} onPointerCancel={() => setCepillo(null)} onKeyDown={tecla} onKeyUp={soltarTecla} onBlur={soltarTecla}>
      {cara && <Celda lamina={{ ...CARA, src: cara }} col={fin ? 1 : 0} x={0} y={0} ancho={BOCA.ancho} alto={BOCA.alto} />}
      {([0, 1] as const).flatMap((fila) => Array.from({ length: DIENTES_POR_FILA }, (_, hueco) => {
        const { x, y, colmillo } = diente(fila, hueco);
        const ancho = fila === 0 ? 62 : 54;
        const alto = ancho * DIENTES.alto / DIENTES.ancho;
        return <Celda key={`${fila}-${hueco}`} lamina={DIENTES} col={fila * 2 + (colmillo ? 1 : 0)} fila={limpia(fila) ? 0 : 1} x={x - ancho / 2} y={fila === 0 ? y : y - alto} ancho={ancho} alto={alto} />;
      }))}
      {estado.bichitos.map((b) => <Bicho key={b.id} x={b.x} y={b.y} gordo={b.gordo} fila={colorDe(b)} pose={poseDe(b, reduceMotion)} />)}
      {adioses.map((adios) => adios.corre && !reduceMotion
        ? <g key={adios.id} className={`casa-cepillado-corre${adios.x < 380 ? " a-la-izquierda" : ""}`}><Bicho x={adios.x} y={adios.y} gordo={adios.gordo} fila={adios.fila} pose={adios.gordo ? 3 : 2} espejo={adios.x < 380} /></g>
        : <g key={adios.id} className="casa-cepillado-burbujas">
          {[[0, 0, 3], [-44, -20, 1], [40, -34, 2], [-22, 36, 0], [36, 28, 1]].map(([dx, dy, tam]) => <Celda key={`${dx}${dy}`} lamina={EFECTOS} col={tam} x={adios.x + dx - 40} y={adios.y + dy - 40} ancho={80} alto={80} />)}
        </g>)}
      {fin && [[200, 440], [520, 430], [270, 640], [440, 650], [560, 610]].map(([x, y]) => <Celda key={x} className="casa-cepillado-brillo" lamina={EFECTOS} col={2} fila={3} x={x - 60} y={y - 60} ancho={120} alto={120} />)}
      {cepillo && !fin && <g pointerEvents="none"><Celda lamina={UTENSILIOS} col={1} x={cepillo.x - 50} y={cepillo.y - 130} ancho={240} alto={240} /></g>}
    </svg>
    <div className="casa-bano-bandeja">
      <button type="button" className={`casa-bano-boton${estado.fase === "pasta" ? " is-toca" : " is-cogido"}`} aria-label={t("casa.bano.cepillado.pasta.oculto")} onPointerDown={cogerTubo} onClick={pasta} disabled={estado.fase !== "pasta"}>
        <svg viewBox="0 0 100 100" width="64" height="64" aria-hidden="true"><Celda lamina={UTENSILIOS} col={2} x={0} y={0} ancho={100} alto={100} /></svg>
      </button>
    </div>
  </div>;
}
