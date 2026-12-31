/** La fauna que solo se mira: las ranas y las tortugas del estanque y el águila. Las reglas son de `casaEstanque.ts` y `casaFauna.ts`; no se guarda nada. */
import { useEffect, useRef } from "react";
import { azar, instante, type SonarBosque } from "./bosqueEscenario.ts";
import type { Vista } from "./casaBosque.ts";
import type { Clima } from "../casa/casaClima.ts";
import { ANCHO_CLARO, ANCHO_COPAS, bichoVivo, estadoDeRana, estanqueNuevo, pasoEstanque, posicionBicho, tocarRana, ZONA_ESTANQUE, type Estanque } from "./casaEstanque.ts";
import { aguilaEnEscena, aguilaNueva, pasoAguila, pasoTortugas, plumaEnEscena, tocarAguila, tocarTortuga, tortugasEnEscena, tortugasNuevas, type IdTortuga } from "./casaFauna.ts";
import type { Temporizadores } from "../comun/temporizadores";
import { useEstadoRef } from "../comun/useEstadoRef.ts";

const SALPICA_MS = 800;
type Salpicadura = { x: number; y: number; desde: number };
type Opciones = {
  ahora: number; vista: Vista; noche: boolean; clima: Clima; reduceMotion: boolean;
  /** El águila solo vuela con su mundo acabado. */
  hayAguila: boolean;
  camara: { x: number; ancho: number };
  sonar: SonarBosque;
  temporizadores: Temporizadores;
};

export function useEstanqueBosque({ ahora, vista, noche, clima, reduceMotion, hayAguila, camara, sonar, temporizadores }: Opciones) {
  const [estanque, ponerEstanque, estanqueRef] = useEstadoRef<Estanque>(() => estanqueNuevo(performance.now(), Math.random));
  const [tortugas, ponerTortugas, tortugasRef] = useEstadoRef(() => tortugasNuevas(performance.now(), Math.random));
  const [aguila, ponerAguila, aguilaRef] = useEstadoRef(() => aguilaNueva(performance.now(), Math.random));
  const [salpicaduras, ponerSalpicaduras, salpicadurasRef] = useEstadoRef<readonly Salpicadura[]>([]);
  const vistaRef = useRef(vista);
  useEffect(() => { vistaRef.current = vista; }, [vista]);

  const ambiente = { noche, clima, quieto: reduceMotion };
  const salpicar = (en: { x: number; y: number }, desde: number) => ponerSalpicaduras([...salpicadurasRef.current.filter((s) => desde - s.desde < SALPICA_MS), { x: en.x, y: en.y, desde }]);

  const ranas = estanque.ranas.map((r) => ({ id: r.id, ...estadoDeRana(r, ahora) }));
  const enEscena = {
    ranas,
    bichos: estanque.bichos.filter((b) => ahora >= b.nace && bichoVivo(b, ahora)).map((b) => ({ ...posicionBicho(b, ahora), tipo: b.tipo })),
    salpicaduras: salpicaduras.filter((s) => ahora - s.desde < SALPICA_MS).map((s) => ({ x: s.x, y: s.y, p: (ahora - s.desde) / SALPICA_MS })),
    tortugas: vista === "claro" ? tortugasEnEscena(tortugas, ahora, { noche, clima }) : [],
  };
  const cielo = { aguila: aguilaEnEscena(aguila, ahora, reduceMotion), pluma: plumaEnEscena(aguila, ahora) };

  /** Tocar una rana: salta al agua (o, con hielo, da un saltito) y croa. */
  const tocarLaRana = (id: number) => {
    const momento = instante();
    const hecho = tocarRana(estanqueRef.current, id, momento, ambiente, azar);
    ponerEstanque(hecho.estanque);
    for (const v of hecho.eventos) {
      sonar(v.tipo === "chapuzon" ? "chapuzon" : "croac");
      if (v.tipo === "chapuzon") salpicar(v.en, momento);
    }
  };
  const tocarLaTortuga = (id: IdTortuga) => {
    ponerTortugas(tocarTortuga(tortugasRef.current, id, instante()));
    sonar(id === "agua" && clima !== "nieve" ? "chapoteo" : "pop");
  };
  /** Al águila se la saluda: contestan las ranas o los pajaritos. */
  const saludarAlAguila = () => {
    const momento = instante();
    ponerAguila(tocarAguila(aguilaRef.current, momento, reduceMotion));
    sonar("chillido");
    temporizadores.despues(500, () => sonar(vistaRef.current === "claro" ? "croac" : "pio"));
    if (vista === "claro") ponerEstanque({ ...estanqueRef.current, ranas: estanqueRef.current.ranas.map((r) => ({ ...r, croaHasta: momento + 1400 })) });
  };
  /** Los croares, saltos y bocados suenan; fuera de la vista, el croar llega de lejos. */
  const paso = (ms: number, momento: number) => {
    if (vista === "claro") {
      const enElAgua = pasoEstanque(estanqueRef.current, momento, ambiente, Math.random);
      ponerEstanque(enElAgua.estanque);
      const aLaVista = camara.x + camara.ancho > ZONA_ESTANQUE.desde + 60;
      for (const v of enElAgua.eventos) {
        if (v.tipo === "chapuzon") salpicar(v.en, momento);
        sonar(v.tipo === "croa" ? (aLaVista ? "croac" : "croacLejos") : v.tipo === "nam" ? "nam" : v.tipo === "hielo" ? "croac" : "chapuzon");
      }
      const nado = pasoTortugas(tortugasRef.current, ms, momento, ambiente, Math.random);
      ponerTortugas(nado.tortugas);
      if (nado.chapoteo && aLaVista) sonar("chapoteo");
    }
    // El águila, por el cielo del claro y de las copas.
    const enVista = vista === "claro" || vista === "copas" ? vista : null;
    const pasada = pasoAguila(aguilaRef.current, momento, { vista: enVista, ancho: enVista === "claro" ? ANCHO_CLARO : ANCHO_COPAS, noche, quieto: reduceMotion, presente: hayAguila }, Math.random);
    ponerAguila(pasada.aguila);
    if (pasada.sale) sonar("chillido");
  };
  return { enEscena, cielo, tocarLaRana, tocarLaTortuga, saludarAlAguila, paso };
}
