/**
 * Los visitantes de la casa (mapa «Visitas de los amigos a la casa»): un amigo llama a la puerta una vez por visita,
 * vuelve a llamar cada 10 s, entra en el jardín, se le saluda y se le da de comer, y se despide. Las reglas y las
 * transiciones son de `casaVisitante.ts`; aquí van sus relojes.
 */
import { useEffect, useRef, useState, type MouseEvent as ReactMouseEvent, type RefObject } from "react";
import type { CasaProgress } from "./casa";
import { relojCasa, type AjustesCasa } from "./casaInteraccion";
import type { SonidoCasa } from "./casaSonido";
import {
  abrirAlVisitante, apuntarVisita, cuerpoDelVisitante, darDeComerAlVisitante, elegirVisitante, esperaDeVisita, haComido, llamar, LLAMA_A_LOS_MS,
  OLER_TRAS_ENTRAR_MS, otraLlamada, pasaElRato, TOC_CADA_MS, tocaVisita, TOQUE_VISITANTE, VISITANTE_ASOMA, VISITANTE_SITIO, type Visita,
} from "./casaVisitante";
import { friendCatalog, type FriendFood } from "../progreso/friends";
import type { Temporizadores } from "../comun/temporizadores";
import { useEfimero } from "../comun/useTemporizadores";

export function useVisitante({
  temporizadores, sonidoRef, casaRef, guardar, ajustes, levelStats, activo, enJardin, noche, reduceMotion, onAmistad, cerrarPlato, alEntrar,
}: {
  temporizadores: Temporizadores;
  sonidoRef: RefObject<SonidoCasa | null>;
  casaRef: RefObject<CasaProgress>;
  guardar: (casa: CasaProgress) => void;
  ajustes: AjustesCasa;
  levelStats: Parameters<typeof elegirVisitante>[1];
  /** La casa está a la vista (no en la llegada). */
  activo: boolean;
  enJardin: boolean;
  noche: boolean;
  reduceMotion: boolean;
  onAmistad?: (animal: string) => void;
  /** Cierra el abanico de comidas del plato. */
  cerrarPlato: () => void;
  /** Ya ha entrado en el jardín: los gatitos de allí van a olerlo. */
  alEntrar: () => void;
}) {
  /** El visitante de hoy: llamando a la puerta o ya en el jardín. */
  const [visita, setVisita] = useState<Visita | null>(null);
  /** Reacción del visitante: saludo (bocadillo con su comida favorita) o comida (con su favorita, «¡ÑAM!» y corazón). */
  const [reaccion, ponerReaccion] = useEfimero<{ tipo: "saluda" | "come" | "favorita"; corazon: boolean }>(temporizadores);
  const visitaPensadaRef = useRef(false);
  const avisosRef = useRef({ alEntrar, cerrarPlato });
  useEffect(() => { avisosRef.current = { alEntrar, cerrarPlato }; });

  // Una vez por visita a la casa, a los pocos segundos: si toca, un amigo llama a la puerta (y queda apuntado hoy).
  useEffect(() => {
    if (!activo || visitaPensadaRef.current) return;
    const espera = window.setTimeout(() => {
      // Solo se piensa una vez por visita a la casa (apuntado al vencer la espera, para que el modo estricto no la pierda).
      if (visitaPensadaRef.current) return;
      visitaPensadaRef.current = true;
      const actual = casaRef.current;
      const reloj = relojCasa(ajustes);
      const forzada = ajustes.visita && friendCatalog.some((amigo) => amigo.kind === ajustes.visita) ? ajustes.visita : null;
      if (!forzada && !tocaVisita(actual, reloj)) return;
      const animal = forzada ?? elegirVisitante(actual, levelStats);
      if (!animal) return;
      guardar(apuntarVisita(actual, animal, reloj));
      sonidoRef.current?.toc();
      setVisita(llamar(animal));
    }, LLAMA_A_LOS_MS);
    return () => window.clearTimeout(espera);
  }, [activo]); // eslint-disable-line react-hooks/exhaustive-deps
  // Mientras espera, vuelve a llamar cada 10 s.
  const llamando = visita?.fase === "llama";
  useEffect(() => {
    if (!llamando) return;
    const reloj = window.setInterval(() => {
      sonidoRef.current?.toc();
      setVisita(otraLlamada);
    }, TOC_CADA_MS);
    return () => window.clearInterval(reloj);
  }, [llamando, sonidoRef]);
  // Cuando ha entrado en el jardín, los gatitos de allí se acercan a olerlo y luego siguen a lo suyo.
  const dentro = enJardin && visita?.fase === "dentro";
  useEffect(() => {
    if (!dentro || noche) return;
    const espera = window.setTimeout(() => avisosRef.current.alEntrar(), reduceMotion ? 0 : OLER_TRAS_ENTRAR_MS);
    return () => window.clearTimeout(espera);
  }, [dentro]); // eslint-disable-line react-hooks/exhaustive-deps
  // Si nadie le abre o no come, a los 3 minutos se va (y vuelve otro día); 20 s después de comer, se despide.
  // Al despedirse dice adiós, vuelve andando a la valla y se va.
  useEffect(() => {
    if (!visita) return;
    const seva = visita.fase === "seva";
    const reloj = window.setTimeout(() => {
      setVisita(pasaElRato);
      if (seva) avisosRef.current.cerrarPlato();
    }, esperaDeVisita(visita));
    return () => window.clearTimeout(reloj);
  }, [visita?.animal, visita?.fase, visita?.comio]); // eslint-disable-line react-hooks/exhaustive-deps

  /** Dónde está en el jardín: asomando por la valla mientras llama, o dentro. */
  const pies = visita?.fase === "dentro" ? VISITANTE_SITIO : VISITANTE_ASOMA;
  const sobreVisitante = (punto: { x: number; y: number }) => {
    if (!visita || !enJardin) return false;
    const cuerpo = cuerpoDelVisitante(pies);
    return Math.hypot(punto.x - cuerpo.x, punto.y - cuerpo.y) <= TOQUE_VISITANTE;
  };
  /** Abrirle la puerta: si llamaba, entra en el jardín. */
  const abrir = () => setVisita((actual) => actual && abrirAlVisitante(actual));
  /** Tocar al visitante: si llamaba desde la valla, entra; dentro, saluda con un saltito y enseña su comida favorita. */
  const tocarVisitante = () => {
    if (visita?.fase === "llama") { setVisita(abrirAlVisitante(visita)); return; }
    if (visita?.fase !== "dentro") return;
    ponerReaccion({ tipo: "saluda", corazon: false }, 2200);
  };
  /** Darle una comida del plato: siempre se la come; con su favorita, «¡ÑAM!» y su corazón (uno por visita). */
  const darleDeComer = (comida: FriendFood) => {
    cerrarPlato();
    if (!visita || visita.fase !== "dentro") return;
    const resultado = darDeComerAlVisitante(visita.animal, comida, Boolean(visita.corazon));
    if (resultado.corazon) onAmistad?.(visita.animal);
    if (resultado.favorita) sonidoRef.current?.golpeBano("campanita");
    else sonidoRef.current?.bote();
    setVisita(haComido(visita, resultado.corazon));
    ponerReaccion({ tipo: resultado.favorita ? "favorita" : "come", corazon: resultado.corazon }, 2200);
  };
  const platoConTeclado = (event: ReactMouseEvent<HTMLButtonElement>) => {
    if (event.detail !== 0) return;
    darleDeComer(event.currentTarget.dataset.comida as FriendFood);
  };

  return { visita, reaccion, llamando, pies, sobreVisitante, abrir, tocarVisitante, darleDeComer, platoConTeclado };
}
