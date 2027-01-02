import "../../textos/zonas/letras";
import { useEffect, useLayoutEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { t } from "../../textos/index.ts";
import { funciones } from "../comun/funciones";
import { Dibujo } from "./Dibujo";
import { Escrito } from "./Escrito";
import { dibujoDe, letrasDe, type PalabraId } from "./libros";
import { BotonControl } from "../../textos/Texto";
import type { SoundKind } from "../partida/GameCanvas";
import type { SonidoId } from "./sonidos";
import { juzgarLetra, trazoHecho, trazosDe, type Juicio, type Punto } from "./trazos";
import { alSonar, sonandoAhora } from "./voz";

type Props = {
  letra: string;
  /** La que sale al acabarla bien. */
  palabra: PalabraId;
  /** Con la letra debajo; sin ella, de memoria. */
  guia: boolean;
  /** La letra por cómo suena, y lo que dice la voz en cada trazo. */
  voz: SonidoId;
  frases: readonly SonidoId[];
  decirAlgo: (...ids: SonidoId[]) => void;
  /** Qué trazo toca ahora, para repetirlo; sin la letra debajo, ninguno. */
  onTrazo: (frase: SonidoId | null) => void;
  playSound: (kind: SoundKind) => void;
  onBien: () => void;
};

/** Lo que se espera con el dedo levantado antes de decir que falta algo: puede ir a por el trazo siguiente. */
const ESPERA_MS = 2200;
const NADA: Juicio = { como: "nada" };

const linea = (puntos: readonly Punto[]) => puntos.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" ");

/** Dibujar una letra, trazo a trazo: la voz dice el que toca y se enseña encima. El orden ayuda, no obliga.
 *  Se hace con el dedo a mano alzada, encima de la clara o de memoria, y saber si ha quedado bien. */
export function TrazarLetra({ letra, palabra, guia, voz, frases, decirAlgo, onTrazo, playSound, onBien }: Props) {
  const [trazos] = useState(() => trazosDe(letra));
  const [tinta, setTinta] = useState<readonly Punto[][]>([]);
  const [juicio, setJuicio] = useState(NADA);
  const [fallos, setFallos] = useState(0);
  /** Los trazos ya pintados: toca el primero que falte. */
  const [hechos, setHechos] = useState<readonly boolean[]>([]);
  // El dedo manda varios puntos por cada pintado: se cuenta aquí y se pinta lo último.
  const tintaRef = useRef<Punto[][]>([]);
  const dedo = useRef<number | null>(null);
  const [pintando, setPintando] = useState(false);
  const espera = useRef(0);
  useEffect(() => () => window.clearTimeout(espera.current), []);
  // Si de memoria no sale, aparece debajo.
  const seVe = guia || fallos > 0;

  /** Si al salirse lo demás valía, lo que se conserva al volver a empezar. */
  const vale = useRef<Punto[][]>([]);
  const leToca = trazos.findIndex((_, n) => !hechos[n]);
  const frase = seVe ? frases[leToca] ?? null : null;
  // Antes de que la voz pregunte: lo que toca va en lo que dice.
  useLayoutEffect(() => { onTrazo(frase); return () => onTrazo(null); }, [frase, onTrazo]);
  const sonando = useSyncExternalStore(alSonar, sonandoAhora);
  // La muestra empieza otra vez cuando la voz lo dice.
  const dicho = sonando && sonando.que === frase ? sonando.serie : 0;

  const pintar = (nueva: Punto[][]) => { tintaRef.current = nueva; setTinta(nueva); };
  const borrar = () => { window.clearTimeout(espera.current); dedo.current = null; setPintando(false); setJuicio(NADA); setHechos([]); pintar([]); decirAlgo(...(seVe ? [frases[0]] : [voz])); };
  const sitioDe = (event: PointerEvent<SVGSVGElement>): Punto | null => {
    const matriz = event.currentTarget.getScreenCTM();
    if (!matriz) return null;
    const { x, y } = new DOMPoint(event.clientX, event.clientY).matrixTransform(matriz.inverse());
    return [x, y];
  };
  const empezar = (event: PointerEvent<SVGSVGElement>) => {
    const sitio = sitioDe(event);
    if (!sitio) return;
    window.clearTimeout(espera.current);
    dedo.current = event.pointerId;
    setPintando(true);
    event.currentTarget.setPointerCapture(event.pointerId);
    // Lo que ha salido mal se queda a la vista hasta que vuelve a empezar.
    pintar([...(juicio.como === "fuera" ? vale.current : tintaRef.current), [sitio]]);
    if (juicio.como === "fuera") setJuicio(NADA);
  };
  const seguir = (event: PointerEvent<SVGSVGElement>) => {
    const sitio = dedo.current === event.pointerId ? sitioDe(event) : null;
    if (!sitio) return;
    const antes = tintaRef.current;
    pintar([...antes.slice(0, -1), [...antes[antes.length - 1], sitio]]);
  };
  const soltar = (event: PointerEvent<SVGSVGElement>) => {
    if (dedo.current !== event.pointerId) return;
    dedo.current = null;
    setPintando(false);
    const pintados = trazos.map((trazo) => trazoHecho(trazo, tintaRef.current));
    const nuevo = juzgarLetra(trazos, tintaRef.current, !seVe);
    if (nuevo.como === "bien") { setJuicio(nuevo); onBien(); return; }
    if (nuevo.como === "nada") return;
    const siguiente = pintados.indexOf(false);
    // Un trazo más: se dice el que viene sin esperar.
    if (seVe && nuevo.como === "falta" && siguiente >= 0 && pintados.some((hecho, n) => hecho && !hechos[n])) {
      setHechos(pintados);
      setJuicio(NADA);
      playSound("yarn");
      decirAlgo(frases[siguiente]);
      return;
    }
    espera.current = window.setTimeout(() => {
      setJuicio(nuevo);
      playSound(nuevo.como === "falta" ? "yarn" : "stomp");
      if (nuevo.como === "falta") {
        setHechos(pintados);
        decirAlgo("guia-falta", ...(seVe && siguiente >= 0 ? [frases[siguiente]] : []));
        return;
      }
      setFallos((antes) => antes + 1);
      // Si el fallo es solo el último trazo, lo demás no se repite.
      const sin = tintaRef.current.slice(0, -1);
      vale.current = seVe && juzgarLetra(trazos, sin).como === "falta" ? sin : [];
      const quedan = trazos.map((trazo) => trazoHecho(trazo, vale.current));
      setHechos(quedan);
      decirAlgo("guia-fuera", voz, frases[Math.max(0, quedan.indexOf(false))]);
    }, ESPERA_MS);
  };

  const ensena = seVe && juicio.como !== "bien" && leToca >= 0;
  const [primera, ...resto] = letrasDe(palabra);

  return <div className={`letras-lienzo${guia ? "" : " de-memoria"}`}>
    {/* De memoria, en pequeño y aparte: qué letra es, sin poder repasarla. */}
    {!guia && <svg className="letras-ejemplo" viewBox="-8 -4 116 128" aria-hidden="true">{trazos.map((puntos, n) => <polyline key={n} points={linea(puntos)} />)}</svg>}
    <svg className={`letras-trazar is-${juicio.como}`} viewBox="-8 -4 116 128" role="img" aria-label={t("letras.partida.lienzo.oculto", { letra: letra.toUpperCase() })}
      onPointerDown={empezar} onPointerMove={seguir} onPointerUp={soltar} onPointerCancel={soltar}>
      {seVe && trazos.map((puntos, n) => <polyline key={n} className="letras-guia" points={linea(puntos)} />)}
      {ensena && <polyline className="letras-toca" points={linea(trazos[leToca])} />}
      {juicio.como === "falta" && seVe && juicio.trozos.map((puntos, n) => <polyline key={n} className="letras-falta" points={linea(puntos)} />)}
      {/* Cómo se hace el trazo que toca, una y otra vez hasta que pone el dedo. */}
      {ensena && !pintando && <polyline key={`${leToca}-${dicho}`} className="letras-demo" pathLength={1} points={linea(trazos[leToca])} />}
      {ensena && !pintando && <circle className="letras-punto" cx={trazos[leToca][0][0]} cy={trazos[leToca][0][1]} r={6} />}
      <g className="letras-pintado">{tinta.map((puntos, n) => <polyline key={n} className="letras-tinta" points={linea(puntos)} />)}</g>
    </svg>
    {funciones.librosVivos && juicio.como === "bien" && <p className="letras-viva texto-noa" aria-hidden="true"><Dibujo nombre={dibujoDe(palabra)} /><span><b><Escrito texto={primera} /></b><Escrito texto={resto.join("")} /></span></p>}
    <BotonControl className="letras-borrar" pictograma="otra-vez" etiqueta="letras.partida.borrar.oculto" disabled={tinta.length === 0} onClick={borrar} />
  </div>;
}
