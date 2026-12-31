/**
 * El reloj de Noa en la casa: la pasea, la lleva a lo que le piden (acariciar, regar, saludar, leer), la mete en la
 * cama a la hora de dormir y la suma a los juegos de la pelota y la pluma. Las reglas son de `casaNoa.ts`.
 */
import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import type { CasaProgress } from "./casa";
import type { Punto } from "./casaDeambular";
import { HABITACION_CASA as HABITACION } from "./casaHabitacion";
import { BAJA_EN, BOTA_EN, BOTAR_MS, BOTES, JARDIN, puertaDe, type Estancia } from "./casaJardin";
import {
  alLadoDe, avanzarNoa, CUENTO_MS, deprisa, DUERME_EN, enSuCama, LEE_EN, libre, llevarNoa, mandarNoa, noaEn, nuevaNoa, pasear, posar, SENTADA_MS,
  VELOCIDAD_DEPRISA, type Noa, type SueltaNoa,
} from "./casaNoa";
import { plumaQuieta, type Pluma } from "./casaPluma";
import type { SonidoCasa } from "./casaSonido";
import type { Temporizadores } from "../comun/temporizadores";
import { PASO_ANIMACION_MS } from "./useArteCasa";
import type { JuegoEnMarcha } from "./useJuegoPelota";

const CARICIA_MS = 1400;
const REGAR_MS = 1600;
const SALUDO_MS = 2200;

const sueloDe = (estancia: Estancia) => (estancia === "jardin" ? JARDIN : HABITACION).suelo;
const dentro = (estancia: Estancia, { x, y }: Punto) => {
  const suelo = sueloDe(estancia);
  return { x: Math.max(suelo.izquierda, Math.min(suelo.derecha, x)), y: Math.max(suelo.fondo, Math.min(suelo.delante, y)) };
};

export function useNoa({
  casaRef, guardar, estancia, jardinAlEntrar, activa, noche, enLaCama, arropadaAlEntrar, cogida, reduceMotion, temporizadores, sonidoRef, pelotaRef, patear, plumaRef,
}: {
  casaRef: RefObject<CasaProgress>;
  guardar: (casa: CasaProgress) => void;
  /** La estancia que se ve. */
  estancia: Estancia;
  /** Al entrar en la casa, estaba en el jardín. */
  jardinAlEntrar: boolean;
  /** La casa está a la vista (no en la llegada ni en el bosque). */
  activa: boolean;
  noche: boolean;
  /** Es la hora de dormir: con pijama y a su cama. */
  enLaCama: boolean;
  /** Ya se había acostado a alguien esta noche antes de entrar. */
  arropadaAlEntrar: boolean;
  /** La lleva el dedo. */
  cogida: boolean;
  reduceMotion: boolean;
  temporizadores: Temporizadores;
  sonidoRef: RefObject<SonidoCasa | null>;
  pelotaRef: RefObject<JuegoEnMarcha | null>;
  patear: (hacia: 1 | -1) => void;
  plumaRef: RefObject<Pluma | null>;
}) {
  const [noa, setNoa] = useState<Noa>(() => {
    const ahora = performance.now();
    if (arropadaAlEntrar) return posar(nuevaNoa(DUERME_EN, ahora), "duerme", Infinity, ahora, { que: "cama" });
    const donde = jardinAlEntrar ? { x: 640, y: 505 } : { x: 470, y: 500 };
    return nuevaNoa(donde, ahora);
  });
  const noaRef = useRef(noa);
  const cambiar = useCallback((nueva: Noa) => { noaRef.current = nueva; setNoa(nueva); }, []);
  /** Lo que se hace al llegar a lo mandado; se pierde si le mandan otra cosa. */
  const alLlegarRef = useRef<(() => void) | null>(null);
  const [arropada, setArropada] = useState(arropadaAlEntrar);
  const arropadaRef = useRef(arropada);
  const enLaCamaRef = useRef(enLaCama);
  const estanciaRef = useRef(estancia);
  const cogidaRef = useRef(cogida);
  const avisosRef = useRef({ patear, guardar });
  useEffect(() => { enLaCamaRef.current = enLaCama; estanciaRef.current = estancia; cogidaRef.current = cogida; avisosRef.current = { patear, guardar }; });

  const enEstancia = useCallback((donde: Estancia) => {
    const antes = casaRef.current!;
    const despues = llevarNoa(antes, donde);
    if (despues !== antes) avisosRef.current.guardar(despues);
  }, [casaRef]);

  /** Antes de mandarle algo en la estancia que se ve: si estaba en la otra, entra por la puerta. */
  const traer = useCallback((ahora: number): Noa => {
    const donde = estanciaRef.current;
    if (noaEn(casaRef.current!) === donde) return noaRef.current;
    enEstancia(donde);
    return nuevaNoa(puertaDe(donde, HABITACION), ahora);
  }, [casaRef, enEstancia]);

  const encargar = useCallback((destino: Punto, orden: Parameters<typeof mandarNoa>[3], alLlegar: (() => void) | null = null) => {
    const ahora = performance.now();
    const desde = traer(ahora);
    alLlegarRef.current = alLlegar;
    cambiar(mandarNoa(desde, destino, ahora, { velocidad: deprisa(desde, destino), ...orden }));
  }, [cambiar, traer]);

  /** Va deprisa junto al gatito, se agacha y lo acaricia; `alLlegar` es cuando cuenta. */
  const acariciar = (mundo: number, gatito: Punto, alLlegar: () => void) => {
    const { punto, mira } = alLadoDe(gatito, sueloDe(estanciaRef.current).izquierda);
    encargar(punto, { pose: "acaricia", ms: CARICIA_MS, tarea: { que: "acariciar", mundo } }, () => {
      cambiar({ ...noaRef.current, mira });
      alLlegar();
    });
  };
  const regar = (macetero: number, alLlegar: () => void) => {
    const caja = JARDIN.maceteros[macetero];
    encargar({ x: caja.left - 20, y: caja.top + caja.height + 8 }, { pose: "riega", ms: REGAR_MS, tarea: { que: "regar", macetero } }, () => {
      cambiar({ ...noaRef.current, mira: 1 });
      alLlegar();
    });
  };
  const saludarA = (punto: Punto) => encargar(dentro("jardin", { x: punto.x - 140, y: punto.y + 10 }), { pose: "saluda", ms: SALUDO_MS, tarea: { que: "saludar" } }, () => {
    cambiar({ ...noaRef.current, mira: 1 });
    sonidoRef.current?.noa("hola");
  });
  /** La tocan: saluda. */
  const saludar = () => {
    const actual = noaRef.current;
    if (actual.pose === "duerme") return;
    const ahora = performance.now();
    alLlegarRef.current = null;
    cambiar(posar(actual, "saluda", SALUDO_MS, ahora, { que: "saludar" }));
    sonidoRef.current?.noa("hola");
  };
  const leer = (alEmpezar: () => void) => {
    if (enLaCamaRef.current) return;
    encargar(LEE_EN, { pose: "lee", ms: CUENTO_MS, tarea: { que: "cuento" } }, () => {
      cambiar({ ...noaRef.current, mira: -1 });
      alEmpezar();
    });
  };

  /** Soltada en (`pies`): hace lo de ese sitio. */
  const soltar = (donde: SueltaNoa, pies: Punto, alHacer: (donde: SueltaNoa) => void) => {
    const ahora = performance.now();
    const aqui = estanciaRef.current;
    alLlegarRef.current = null;
    const base = { ...noaRef.current, destino: null, tarea: null };
    if (donde === "puerta") {
      const otra: Estancia = aqui === "jardin" ? "habitacion" : "jardin";
      enEstancia(otra);
      cambiar(mandarNoa(nuevaNoa(puertaDe(otra, HABITACION), ahora), dentro(otra, { x: puertaDe(otra, HABITACION).x + 180, y: 490 }), ahora));
      return;
    }
    if (donde === "colchoneta") {
      cambiar(posar({ ...base, ...BOTA_EN }, "salta", BOTAR_MS, ahora, { que: "bota" }));
      const duracion = reduceMotion ? 400 : BOTAR_MS;
      Array.from({ length: BOTES }, (_, bote) => temporizadores.despues((duracion / BOTES) * (bote + 0.5), () => sonidoRef.current?.bote()));
      temporizadores.despues(duracion, () => {
        if (noaRef.current.tarea?.que === "bota") cambiar(mandarNoa(noaRef.current, BAJA_EN, performance.now()));
      });
      return;
    }
    if (donde === "cojin") {
      const { cojin } = HABITACION.sitios;
      cambiar(posar({ ...base, x: cojin.x, y: cojin.y - 8, mira: 1 }, "sentada", SENTADA_MS, ahora, { que: "cojin" }));
      alHacer(donde);
      return;
    }
    const suelo = dentro(aqui, pies);
    if (donde === "pecera" || donde === "ventana") {
      cambiar(posar({ ...base, ...suelo, mira: donde === "pecera" && suelo.x > -215 ? -1 : 1 }, "quieta", 5000, ahora, { que: "mirar" }));
      return;
    }
    cambiar(posar({ ...base, ...suelo }, "quieta", 1500, ahora));
    alHacer(donde);
  };

  /** La mantita sobre ella: arropada, si ya está en la cama. */
  const arropar = () => {
    if (!enLaCamaRef.current || arropadaRef.current || !enSuCama(noaRef.current)) return false;
    arropadaRef.current = true;
    setArropada(true);
    return true;
  };
  const estaArropada = useCallback(() => arropadaRef.current, []);

  // Si ya estaba acostada al entrar, está en la habitación.
  useEffect(() => { if (arropadaAlEntrar) enEstancia("habitacion"); }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Al empezar la hora de dormir va a la cama; al acabar, se levanta.
  const seAcostaba = useRef(enLaCama);
  useEffect(() => {
    if (seAcostaba.current === enLaCama) return;
    seAcostaba.current = enLaCama;
    const ahora = performance.now();
    alLlegarRef.current = null;
    if (enLaCama) {
      // Deja lo que hacía y va a la cama, en la habitación.
      enEstancia("habitacion");
      cambiar(posar(noaRef.current, "quieta", 0, ahora));
    } else {
      arropadaRef.current = false;
      setArropada(false);
      if (noaRef.current.pose === "duerme" || noaRef.current.tarea?.que === "cama") cambiar(posar({ ...noaRef.current, x: 1420, y: 505 }, "quieta", 2000, ahora));
    }
    sonidoRef.current?.noa("puf");
  }, [enLaCama, cambiar, enEstancia, sonidoRef]);

  useEffect(() => {
    if (!activa) return;
    let anterior = performance.now();
    /** El juego de pelota en el que ya ha dado su patada. */
    let pateada = false;
    const paso = window.setInterval(() => {
      const ahora = performance.now();
      const ms = reduceMotion ? 60_000 : ahora - anterior;
      anterior = ahora;
      if (cogidaRef.current) return;
      const aqui = estanciaRef.current;
      const juego = pelotaRef.current;
      const pluma = plumaRef.current;
      if (!juego) pateada = false;
      const visible = noaEn(casaRef.current!) === aqui;
      let actual = noaRef.current;

      // A la hora de dormir, en cuanto está libre, a su cama.
      if (enLaCamaRef.current) {
        if (actual.tarea?.que !== "cama" && libre(actual, ahora)) {
          // La cama está en la habitación: si se mira el jardín, se acuesta sin que se vea el camino.
          if (aqui === "habitacion") actual = traer(ahora);
          else enEstancia("habitacion");
          cambiar(aqui === "habitacion"
            ? mandarNoa(actual, DUERME_EN, ahora, { pose: "duerme", ms: Infinity, velocidad: VELOCIDAD_DEPRISA, tarea: { que: "cama" } })
            : posar({ ...actual, ...DUERME_EN }, "duerme", Infinity, ahora, { que: "cama" }));
          return;
        }
      } else if (visible && (juego || pluma) && (!actual.tarea || actual.tarea.que === "puerta") && actual.pose !== "duerme") {
        // Se suma a los juegos.
        const suelo = sueloDe(aqui);
        const bola = juego?.juego.bola;
        const objetivo = bola ?? pluma!;
        const lado = actual.x <= objetivo.x ? 1 : -1;
        const destino = dentro(aqui, { x: objetivo.x - lado * (bola ? 70 : 120), y: bola ? bola.y - 3 : suelo.delante - 12 });
        // De cerca va al trote y apura el sitio, y parada espera un poco: así se le ven varios pasos y no un tirón.
        const distancia = Math.hypot(destino.x - actual.x, destino.y - actual.y);
        const lejos = distancia > (actual.destino ? 8 : 40);
        if (actual.pose === "patada" || actual.pose === "salta") {
          if (!libre(actual, ahora)) return;
        }
        if (juego && !pateada && bola!.z < 60 && Math.abs(bola!.x - actual.x) < 110 && Math.abs(bola!.y - actual.y) < 60
          && ((juego.juego.fase === "empuja" && juego.juego.t > 120) || juego.juego.fase === "sola")) {
          pateada = true;
          alLlegarRef.current = null;
          cambiar(posar({ ...actual, mira: lado }, "patada", 500, ahora));
          avisosRef.current.patear(lado);
          sonidoRef.current?.noa("patada");
          return;
        }
        if (lejos) {
          // La misma carrera de paso en paso: sin volver a empezar las piernas ni pararse al alcanzarla.
          const desde = actual.destino ? actual.desde : ahora;
          cambiar({ ...avanzarNoa(mandarNoa(actual, destino, ahora, { velocidad: !bola ? 170 : distancia > 80 ? VELOCIDAD_DEPRISA : 120 }), ms, ahora).noa, destino, desde });
        } else if (pluma && plumaQuieta(pluma, ahora) && ahora - actual.desde > 900) {
          cambiar(posar({ ...actual, mira: lado }, "salta", 600, ahora));
          sonidoRef.current?.noa("salto");
        } else if (actual.destino) {
          cambiar(posar(actual, "quieta", 300, ahora));
        }
        return;
      }

      if (!visible) return;
      if (actual.destino) {
        const hecho = avanzarNoa(actual, ms, ahora);
        cambiar(hecho.noa);
        if (!hecho.llega) return;
        if (hecho.noa.tarea?.que === "puerta") {
          const otra: Estancia = aqui === "jardin" ? "habitacion" : "jardin";
          enEstancia(otra);
          cambiar(nuevaNoa(puertaDe(otra, HABITACION), ahora));
          return;
        }
        const alLlegar = alLlegarRef.current;
        alLlegarRef.current = null;
        alLlegar?.();
        return;
      }
      if (libre(actual, ahora)) cambiar(pasear(actual, sueloDe(aqui), puertaDe(aqui, HABITACION), Math.random, ahora, noche));
    }, PASO_ANIMACION_MS);
    return () => window.clearInterval(paso);
  }, [activa, reduceMotion, noche, casaRef, pelotaRef, plumaRef, sonidoRef, cambiar, traer, enEstancia]);

  return { noa, noaRef, arropada, estaArropada, acariciar, regar, saludarA, saludar, leer, soltar, arropar };
}
