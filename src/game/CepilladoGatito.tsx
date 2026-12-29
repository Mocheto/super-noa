import "../textos/zonas/casa";
import { useEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type PointerEvent as ReactPointerEvent } from "react";
import { avanzarCepillado, BOCA, cepilladoNuevo, DIENTES_POR_FILA, diente, frotarCepillo, ponerPasta, RADIO_BICHITO, RADIO_GORDO, TANDAS, type Bichito, type Cepillado, type Punto } from "./casaCepillado";
import { PALETAS_GATITOS } from "./casaGatoArte";
import type { SonidoCepillado } from "./casaSonido";
import { useTemporizadores } from "./useTemporizadores";
import { t } from "../textos/index.ts";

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
const COLORES_BICHITO = ["#9BC53D", "#B98CF0", "#6FD6D0", "#F59BC0"];
const CONTORNO = "#2f1d33";
const rgb = (color: readonly number[]) => `rgb(${color.join(" ")})`;

/** Lo que se ve irse: las burbujas revientan donde estaba; el que corre sale por un lado. */
type Adios = { id: number; x: number; y: number; gordo: boolean; corre: boolean; color: string };

function DibujoBichito({ x, y, radio, color }: Punto & { radio: number; color: string }) {
  const lados = [-1, 1];
  return <g transform={`translate(${x} ${y})`} stroke={CONTORNO} strokeWidth="6">
    {lados.map((l) => <g key={l}>
      <path d={`M${l * radio * 0.4} ${-radio * 0.7}L${l * radio * 0.7} ${-radio * 1.25}`} />
      <circle cx={l * radio * 0.7} cy={-radio * 1.25} r={radio * 0.12} fill={color} />
      <circle cx={l * radio * 0.45} cy={radio * 0.95} r={radio * 0.2} fill={color} />
    </g>)}
    <circle r={radio} fill={color} />
    {lados.map((l) => <g key={l}>
      <circle cx={l * radio * 0.34} cy={-radio * 0.15} r={radio * 0.24} fill="#fff" strokeWidth="3" />
      <circle cx={l * radio * 0.3} cy={-radio * 0.12} r={radio * 0.11} fill={CONTORNO} stroke="none" />
      <path d={`M${l * radio * 0.62} ${-radio * 0.56}L${l * radio * 0.14} ${-radio * 0.38}`} />
    </g>)}
    <path d={`M${-radio * 0.34} ${radio * 0.3}Q0 ${radio * 0.72} ${radio * 0.34} ${radio * 0.3}`} fill="none" />
  </g>;
}

/**
 * El cepillado, con dibujos provisionales (se montan en «Montar el arte del cepillado»): la boca del gatito en grande,
 * el tubo de pasta y los bichitos. Se toca el tubo y se frota con el dedo, que lleva el cepillo; con teclado, Intro pone
 * la pasta y, al mantenerlo, cepilla al primer bichito.
 */
export function CepilladoGatito({ nombre, mundo, reduceMotion, onTerminar, onSonido }: Props) {
  const [estado, setEstado] = useState<Cepillado>(cepilladoNuevo);
  const [cepillo, setCepillo] = useState<Punto | null>(null);
  const [adioses, setAdioses] = useState<Adios[]>([]);
  const estadoRef = useRef(estado);
  const bocaRef = useRef<SVGSVGElement>(null);
  const tecladoRef = useRef(false);
  const avisosRef = useRef({ onTerminar, onSonido });
  useEffect(() => { avisosRef.current = { onTerminar, onSonido }; });
  const temporizadores = useTemporizadores();
  const opciones = () => ({ tranquilo: reduceMotion, azar: Math.random });
  const poner = (siguiente: Cepillado) => { estadoRef.current = siguiente; setEstado(siguiente); };

  const pasta = () => {
    if (estadoRef.current.fase !== "pasta") return;
    poner(ponerPasta(estadoRef.current, opciones()));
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
      const adios = { id: bichito.id, x: bichito.x, y: bichito.y, gordo: bichito.gordo, corre: bichito.gordo || Math.random() < 0.4, color: colorDe(bichito) };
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
  const tecla = (event: ReactKeyboardEvent) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    if (estadoRef.current.fase === "pasta") { if (!event.repeat) pasta(); } else tecladoRef.current = true;
  };
  const soltarTecla = () => { tecladoRef.current = false; setCepillo(null); };

  const paleta = PALETAS_GATITOS[mundo] ?? PALETAS_GATITOS[1];
  const pelo = rgb(paleta.pelo);
  const fin = estado.fase === "fin";
  const limpia = (fila: number) => fin || estado.tanda > fila;

  return <div className="casa-cepillado">
    <span className="casa-cepillado-tandas" aria-hidden="true">{Array.from({ length: TANDAS }, (_, i) => <i key={i} className={i < estado.tanda ? "is-hecha" : ""} />)}</span>
    <svg ref={bocaRef} className="casa-cepillado-boca" viewBox={`0 0 ${BOCA.ancho} ${BOCA.alto}`} role="button" tabIndex={0} aria-label={t("casa.bano.cepillado.boca.oculto", { nombre })}
      onPointerDown={(event) => { event.currentTarget.setPointerCapture(event.pointerId); const punto = enBoca(event); if (punto && estado.fase === "frotar") setCepillo(punto); }}
      onPointerMove={mover} onPointerUp={() => setCepillo(null)} onPointerCancel={() => setCepillo(null)} onKeyDown={tecla} onKeyUp={soltarTecla} onBlur={soltarTecla}>
      <g stroke={CONTORNO} strokeWidth="6" strokeLinejoin="round">
        <path d="M40 250L60 0L260 90Z" fill={pelo} />
        <path d="M720 250L700 0L500 90Z" fill={pelo} />
        <ellipse cx="380" cy="340" rx="372" ry="296" fill={pelo} />
        {fin
          ? [200, 560].map((x) => <path key={x} d={`M${x - 34} 136Q${x} 80 ${x + 34} 136`} fill="none" strokeWidth="12" strokeLinecap="round" />)
          : [200, 560].map((x) => <g key={x}><circle cx={x} cy="122" r="38" fill="#fff" /><circle cx={x} cy="126" r="22" fill={rgb(paleta.ojos)} stroke="none" /><circle cx={x} cy="126" r="11" fill={CONTORNO} stroke="none" /></g>)}
        <path d="M352 150H408L380 180Z" fill={rgb(paleta.orejas)} />
        <rect x="108" y="196" width="544" height="394" rx="130" fill="#7a2b45" strokeWidth="10" />
        <path d="M128 250Q380 150 632 250" fill="none" stroke="#e9869e" strokeWidth="36" strokeLinecap="round" />
        <path d="M180 560Q380 640 580 560" fill="none" stroke="#e9869e" strokeWidth="36" strokeLinecap="round" />
        <ellipse cx="380" cy="530" rx="150" ry="52" fill="#f4718f" stroke="none" />
        {([0, 1] as const).flatMap((fila) => Array.from({ length: DIENTES_POR_FILA }, (_, hueco) => {
          const { x, y, colmillo } = diente(fila, hueco);
          const sentido = fila === 0 ? 1 : -1;
          const base = y - sentido * 30;
          const punta = base + sentido * (colmillo ? 100 : 70);
          return <path key={`${fila}-${hueco}`} d={colmillo
            ? `M${x - 31} ${base}Q${x - 22} ${punta} ${x} ${punta}Q${x + 22} ${punta} ${x + 31} ${base}Z`
            : `M${x - 31} ${base}V${punta - sentido * 16}Q${x - 31} ${punta} ${x} ${punta}Q${x + 31} ${punta} ${x + 31} ${punta - sentido * 16}V${base}Z`} fill={limpia(fila) ? "#fff" : "#f6ebb8"} strokeWidth="4" />;
        }))}
      </g>
      {estado.bichitos.map((b) => <DibujoBichito key={b.id} x={b.x} y={b.y} radio={(b.gordo ? RADIO_GORDO : RADIO_BICHITO) * (1 - b.frotado * 0.3)} color={colorDe(b)} />)}
      {adioses.map((adios) => adios.corre && !reduceMotion
        ? <g key={adios.id} className={`casa-cepillado-corre${adios.x < 380 ? " a-la-izquierda" : ""}`}><DibujoBichito x={adios.x} y={adios.y} radio={(adios.gordo ? RADIO_GORDO : RADIO_BICHITO) * 0.7} color={adios.color} /></g>
        : <g key={adios.id} className="casa-cepillado-burbujas" fill="#e8fbff" stroke="#6fb8d6" strokeWidth="4">
          {[[0, 0, 30], [-44, -20, 18], [40, -34, 22], [-22, 36, 14], [36, 28, 16]].map(([dx, dy, r]) => <circle key={`${dx}${dy}`} cx={adios.x + dx} cy={adios.y + dy} r={r} />)}
        </g>)}
      {fin && [[170, 270], [520, 250], [240, 510], [450, 520], [590, 500]].map(([x, y]) => <path key={x} className="casa-cepillado-brillo" d={`M${x} ${y - 34}L${x + 8} ${y - 8}L${x + 34} ${y}L${x + 8} ${y + 8}L${x} ${y + 34}L${x - 8} ${y + 8}L${x - 34} ${y}L${x - 8} ${y - 8}Z`} fill="#fff6b0" stroke="#e0a92e" strokeWidth="3" />)}
      {cepillo && !fin && <g transform={`translate(${cepillo.x} ${cepillo.y}) rotate(20)`} stroke={CONTORNO} strokeWidth="5" pointerEvents="none">
        <rect x="30" y="4" width="170" height="30" rx="15" fill="#3d8be0" />
        <rect x="-52" y="6" width="104" height="24" rx="10" fill="#3d8be0" />
        {[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={-48 + i * 16} y="-28" width="13" height="34" rx="5" fill="#fff" strokeWidth="3" />)}
        <rect x="-46" y="-44" width="92" height="20" rx="10" fill="#7fe0d0" strokeWidth="4" />
      </g>}
    </svg>
    <div className="casa-bano-bandeja">
      <button type="button" className={`casa-bano-boton${estado.fase === "pasta" ? " is-toca" : " is-cogido"}`} aria-label={t("casa.bano.cepillado.pasta.oculto")} onClick={pasta} disabled={estado.fase !== "pasta"}>
        <svg viewBox="-50 -50 100 100" width="56" height="56" aria-hidden="true" stroke={CONTORNO} strokeWidth="4">
          <g transform="rotate(-35)"><path d="M-36 -20L20 -14V14L-36 20Z" fill="#f2646e" /><rect x="20" y="-8" width="12" height="16" fill="#fff" /><circle cx="40" r="7" fill="#7fe0d0" /></g>
        </svg>
      </button>
    </div>
  </div>;
}

function colorDe(bichito: Bichito) {
  return bichito.gordo ? "#f5a623" : COLORES_BICHITO[bichito.id % COLORES_BICHITO.length];
}
