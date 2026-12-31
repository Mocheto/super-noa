/** Los juegos de los lobitos y los zorritos: el palo, el montón de hojas y la pelota. */
import type { Andarines, EscenarioRef, Punto } from "./bosqueEscenario.ts";
import { ANIMALES, ESCENA_BOSQUE, SUELO_BOSQUE, type Andarin, type IdAnimalBosque } from "./casaBosque.ts";
import { acercar, masCercano, tieneGanas } from "./casaBosqueJuegos.ts";
import type { Andante } from "../casa/casaDeambular.ts";
import { limitesDe, nuevaBola, nuevoJuego, pasoJuego, quienJuega, type Juego } from "../casa/casaPelota.ts";
import { useEstadoRef } from "../comun/useEstadoRef.ts";

export type Palo = { de: Punto; a: Punto; id: IdAnimalBosque; fase: "va" | "vuelve" };
export type Hojas = { id: IdAnimalBosque; fase: "va" | "salta" };
export type PelotaBosque = { juego: Juego; id: IdAnimalBosque | null };

export function useCachorrosBosque(escenario: EscenarioRef) {
  const [palo, ponerPalo, paloRef] = useEstadoRef<Palo | null>(null);
  const [hojas, ponerHojas, hojasRef] = useEstadoRef<Hojas | null>(null);
  /** La pelota de los zorritos: la física y las fases son las de los gatitos (`casaPelota.ts`). */
  const [pelota, ponerPelota, pelotaRef] = useEstadoRef<PelotaBosque | null>(null);

  const lanzarPalo = (punto: Punto) => {
    if (paloRef.current) return;
    const { aqui, cerrarMenu, cortar, escondite, noche, posicion, sonar } = escenario.current!;
    cortar();
    const id = masCercano(aqui.filter((otro) => ANIMALES[otro].especie === "lobo" && escondite?.id !== otro), punto.x, posicion);
    if (!id || noche) return;
    const de = posicion(id);
    cerrarMenu();
    sonar("palo");
    ponerPalo({ id, de: { x: de.x, y: de.y }, a: { x: Math.max(320, Math.min(960, punto.x)), y: Math.max(500, Math.min(535, punto.y)) }, fase: "va" });
  };
  const saltarHojas = () => {
    const { aqui, cerrarMenu, cortar, escondite, noche, posicion, sonar } = escenario.current!;
    if (hojasRef.current || noche) return;
    cortar();
    const id = masCercano(aqui.filter((otro) => ANIMALES[otro].especie === "zorro" && paloRef.current?.id !== otro && escondite?.id !== otro), ESCENA_BOSQUE.hojas.x, posicion);
    if (!id) { sonar("hojas"); return; }
    cerrarMenu();
    ponerHojas({ id, fase: "va" });
  };
  /** Soltar la pelota: sale con el impulso del dedo y el zorrito con ganas de jugar (o el más cercano) va a por ella. */
  const lanzarPelota = (punto: Punto, dedo: { vx: number; vy: number }) => {
    const { bosque, camara, cerrarMenu, cortar, dibujos, noche, sonar, vista } = escenario.current!;
    if (vista !== "zorritos" || noche) return;
    cortar();
    cerrarMenu();
    const limites = limitesDe({ izquierda: 330, derecha: 950, fondo: SUELO_BOSQUE.arriba, delante: SUELO_BOSQUE.abajo }, camara);
    const bola = nuevaBola(punto, dedo, limites);
    const candidatos = dibujos.filter((d) => ANIMALES[d.id].especie === "zorro" && d.pose !== "dormir")
      .map((d) => ({ clave: d.id, pies: { x: d.x, y: d.y }, despierto: true, ganas: tieneGanas(bosque, d.id) }));
    const id = quienJuega(bola, candidatos);
    ponerPelota({ juego: nuevoJuego(bola, limites, id !== null, 24), id });
    sonar("palo");
  };

  /** Lleva al que está jugando; nada si no es él. */
  const llevar = (id: IdAnimalBosque, andarin: Andarin, ms: number, momento: number): Andarin | undefined => {
    const { cuidados, reduceMotion, sonar, temporizadores } = escenario.current!;
    const conPalo = paloRef.current;
    if (conPalo?.id === id) {
      const paso = acercar(andarin, conPalo.fase === "va" ? conPalo.a : conPalo.de, ms, reduceMotion);
      if (!paso.llega) return paso.andarin;
      if (conPalo.fase === "va") { ponerPalo({ ...conPalo, fase: "vuelve" }); sonar("palo"); return paso.andarin; }
      ponerPalo(null);
      cuidados.haJugado(id);
      return { ...paso.andarin, hasta: momento + 2500 };
    }
    const enHojas = hojasRef.current;
    if (enHojas?.id === id) {
      if (enHojas.fase === "salta") return andarin;
      const paso = acercar(andarin, { x: ESCENA_BOSQUE.hojas.x, y: ESCENA_BOSQUE.hojas.y - 6 }, ms, reduceMotion);
      if (paso.llega) {
        ponerHojas({ ...enHojas, fase: "salta" });
        sonar("hojas");
        temporizadores.despues(900, () => { ponerHojas(null); escenario.current!.cuidados.haJugado(id); });
      }
      return paso.andarin;
    }
    // Va tras la pelota: lo lleva `paso`.
    return pelotaRef.current?.id === id ? andarin : undefined;
  };
  /** La pelota: la mueve, y al zorrito que va a por ella, con las reglas de los gatitos. */
  const paso = (actuales: Andarines, ms: number, momento: number) => {
    const bola = pelotaRef.current;
    if (!bola) return;
    const { cuidados, sonar } = escenario.current!;
    const suyo = bola.id ? actuales[bola.id] : undefined;
    const andante: Andante | null = suyo ? { x: suyo.x, y: suyo.y, destino: null, pose: "sentarse", hasta: momento + 1500, desde: momento, mira: suyo.mira } : null;
    const hecho = pasoJuego(bola.juego, andante, ms, momento);
    if (hecho.acaba) {
      ponerPelota(null);
      if (bola.id && suyo) actuales[bola.id] = { ...suyo, destino: null, hasta: momento + 2000 };
      return;
    }
    ponerPelota({ juego: hecho.juego, id: bola.id });
    if (bola.id && hecho.gatito && suyo) actuales[bola.id] = { ...suyo, x: hecho.gatito.x, y: hecho.gatito.y, mira: hecho.gatito.mira, destino: null, hasta: momento + 1500 };
    if (hecho.boto) sonar("palo");
    if (hecho.atrapa && bola.id) { sonar("pop"); cuidados.haJugado(bola.id); }
  };
  const ocupado = () => Boolean(paloRef.current || hojasRef.current || pelotaRef.current);
  const dejar = () => { ponerPalo(null); ponerHojas(null); ponerPelota(null); };
  return { palo, hojas, pelota, lanzarPalo, saltarHojas, lanzarPelota, llevar, paso, ocupado, dejar };
}
