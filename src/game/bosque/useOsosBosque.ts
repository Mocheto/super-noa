/** La pantalla de los osos: el tronco que rueda, el abrazo de Turrón a Mora y la miel de Melisa. */
import { useRef, useState, type PointerEvent as ReactPointerEvent } from "react";
import { instante, type Andarines, type EscenarioRef } from "./bosqueEscenario.ts";
import { ANIMALES, darMiel, ESCENA_BOSQUE, rodar, RODAR_MS, type Andarin, type IdAnimalBosque } from "./casaBosque.ts";
import { acercar, quienVaAJugar } from "./casaBosqueJuegos.ts";
import { useEstadoRef } from "../comun/useEstadoRef.ts";

/** Lo que tarda en irse el tarrito de miel cuando un oso dice «ahora no». */
const ADIOS_TARRITO_MS = 2500;

export type Tronco = { x: number; de: number; a: number; rueda: number; id: IdAnimalBosque | null; fase: "quieto" | "va" | "rueda"; desde: number };

export function useOsosBosque(escenario: EscenarioRef) {
  /** El tronco rodante y el oso que va a subirse. */
  const [tronco, ponerTronco, troncoRef] = useEstadoRef<Tronco>({ x: ESCENA_BOSQUE.tronco.x, de: 0, a: 0, rueda: 0, id: null, fase: "quieto", desde: 0 });
  /** Turrón corriendo a abrazar a Mora. */
  const [abrazo, ponerAbrazo, abrazoRef] = useEstadoRef(false);
  /** El tarrito que ha dejado Melisa (no se guarda) y hasta cuándo saluda y baila. */
  const [hayTarrito, setHayTarrito] = useState(false);
  const adiosTarritoRef = useRef<unknown>(null);
  const [melisa, setMelisa] = useState<{ desde: number; hasta: number; pose: 2 | 3 }>({ desde: 0, hasta: 0, pose: 2 });

  /** Empujar el tronco: rueda y el oso con ganas de jugar (o, si no, el más cercano) se sube. */
  const empujarTronco = (dir: 1 | -1) => {
    const { aqui, bosque, cerrarMenu, cortar, noche, posicion, sonar, vista } = escenario.current!;
    const actual = troncoRef.current;
    if (vista !== "osos" || actual.fase !== "quieto") return;
    cortar();
    cerrarMenu();
    ponerAbrazo(false);
    const id = quienVaAJugar(bosque, noche ? [] : aqui.filter((otro) => ANIMALES[otro].especie === "oso"), actual.x, posicion);
    sonar("palo");
    ponerTronco({ x: actual.x, de: actual.x, a: rodar(actual.x, dir), rueda: actual.rueda, id, fase: id ? "va" : "rueda", desde: instante() });
  };
  /** El dedo sobre el tronco: hacia donde se arrastre; un toque, hacia el lado con más sitio. */
  const tocarTronco = (event: ReactPointerEvent<HTMLButtonElement>) => {
    event.stopPropagation();
    if (event.button !== 0) return;
    const desde = event.clientX;
    window.addEventListener("pointerup", (suelta) => {
      const dx = suelta.clientX - desde;
      empujarTronco(Math.abs(dx) > 20 ? (dx > 0 ? 1 : -1) : troncoRef.current.x > ESCENA_BOSQUE.roble ? -1 : 1);
    }, { once: true });
  };
  /** Si Noa toca a Mora, Turrón corre a abrazarla. */
  const abrazar = () => { if (escenario.current!.aqui.includes("turron") && !troncoRef.current.id) ponerAbrazo(true); };

  /** Tocar el panal: Melisa saluda y deja un tarrito (uno cada vez). */
  const tocarPanal = () => {
    const { cerrarMenu, noche, sonar, temporizadores } = escenario.current!;
    cerrarMenu();
    sonar("zumbido");
    if (noche || hayTarrito) return;
    setMelisa({ desde: instante(), hasta: instante() + 1600, pose: 3 });
    temporizadores.despues(700, () => { setHayTarrito(true); sonar("campanita"); });
  };
  const tocarMelisa = () => {
    const { cerrarMenu, sonar } = escenario.current!;
    cerrarMenu();
    sonar("zumbido");
    setMelisa({ desde: instante(), hasta: instante() + 2500, pose: 2 });
  };
  /** Tras un «ahora no», el tarrito se va solo; el panal deja otro. */
  const retirarTarrito = () => {
    const { temporizadores } = escenario.current!;
    temporizadores.cancelar(adiosTarritoRef.current);
    adiosTarritoRef.current = temporizadores.despues(ADIOS_TARRITO_MS, () => setHayTarrito(false));
  };
  /** La miel: sin hambre, «ahora no» y el tarrito se va a los pocos segundos. */
  const darTarrito = (id: IdAnimalBosque) => {
    const { bosqueRef, cortar, cuidados, hora, temporizadores } = escenario.current!;
    cortar();
    const resultado = darMiel(bosqueRef.current, id, hora());
    if (resultado.respuesta !== "gracias") { cuidados.aplicar(id, resultado, "comer"); retirarTarrito(); return; }
    temporizadores.cancelar(adiosTarritoRef.current);
    setHayTarrito(false);
    cuidados.masticar(id, "miel", resultado);
  };

  /** Lleva al que va al tronco, al que lo monta o a Turrón; nada si no es ninguno. */
  const llevar = (id: IdAnimalBosque, andarin: Andarin, actuales: Andarines, ms: number, momento: number): Andarin | undefined => {
    const { cuidados, reduceMotion, sonar } = escenario.current!;
    const actual = troncoRef.current;
    if (actual.id === id && actual.fase !== "quieto") {
      if (actual.fase === "rueda") return { ...andarin, x: actual.x, destino: null, hasta: momento + 2500 };
      const paso = acercar(andarin, { x: actual.x, y: andarin.y }, ms, reduceMotion);
      if (!paso.llega) return paso.andarin;
      ponerTronco({ ...actual, fase: "rueda", desde: momento });
      sonar("pasitos");
      return { ...paso.andarin, mira: actual.a > actual.de ? 1 : -1 };
    }
    const mora = actuales.mora;
    if (id !== "turron" || !abrazoRef.current || !mora) return undefined;
    const paso = acercar(andarin, { x: mora.x + (andarin.x < mora.x ? -70 : 70), y: mora.y + 3 }, ms, reduceMotion);
    if (!paso.llega) return paso.andarin;
    ponerAbrazo(false);
    cuidados.reaccionar("turron", { pose: "jugar", abrazo: true }, 1800);
    cuidados.reaccionar("mora", { pose: "jugar", abrazo: true }, 1800);
    sonar("grunido");
    return { ...paso.andarin, hasta: momento + 3000 };
  };
  /** El tronco que rueda; al parar, el oso baja y cuenta como jugar. */
  const paso = (actuales: Andarines, momento: number) => {
    const rodando = troncoRef.current;
    if (rodando.fase !== "rueda") return;
    const { cuidados, reduceMotion } = escenario.current!;
    const p = reduceMotion ? 1 : Math.min(1, (momento - rodando.desde) / RODAR_MS);
    const x = rodando.de + (rodando.a - rodando.de) * p;
    ponerTronco(p < 1 ? { ...rodando, x, rueda: (x - rodando.de) * 0.8 } : { ...rodando, x, rueda: 0, id: null, fase: "quieto" });
    const oso = rodando.id ? actuales[rodando.id] : undefined;
    if (!rodando.id || !oso) return;
    actuales[rodando.id] = { ...oso, x, hasta: momento + 2500 };
    if (p >= 1) cuidados.haJugado(rodando.id);
  };
  const ocupado = () => troncoRef.current.fase !== "quieto" || abrazoRef.current;
  const dejar = () => { ponerTronco({ ...troncoRef.current, fase: "quieto", id: null }); ponerAbrazo(false); };
  return { tronco, abrazo, hayTarrito, melisa, empujarTronco, tocarTronco, abrazar, tocarPanal, tocarMelisa, retirarTarrito, darTarrito, llevar, paso, ocupado, dejar };
}
