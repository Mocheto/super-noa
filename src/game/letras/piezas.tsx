import { createContext, useContext, useState, useSyncExternalStore, type CSSProperties } from "react";
import { catalogoDe, sonidoDePalabra } from "./catalogo";
import type { Jugada } from "./reglas";
import type { Opcion, Ronda } from "./rondas";
import type { PalabraId, SonidoId } from "./sonidos";
import { alSonar, decirTexto, sonandoAhora } from "./voz";

/** El catálogo del idioma del libro abierto. */
export const CatalogoDelLibro = createContext(catalogoDe("es"));
export const useCatalogo = () => useContext(CatalogoDelLibro);
export const useSonando = () => useSyncExternalStore(alSonar, sonandoAhora);

export type PropsRonda<T extends Ronda["tipo"]> = {
  ronda: Extract<Ronda, { tipo: T }>;
  /** Hace sonar un toque y, si con él se acaba la ronda, pasa a la siguiente. */
  onJugada: (jugada: Omit<Jugada<unknown>, "estado">) => void;
  /** Se ha quedado parado: brilla la buena. */
  brilla: boolean;
};

export function useNombreDe() {
  const { escrita, rotuloDeLetra } = useCatalogo();
  return (opcion: Opcion) => "palabra" in opcion ? escrita(opcion.palabra) : "silaba" in opcion ? opcion.silaba.toUpperCase() : opcion.minuscula ? opcion.letra : rotuloDeLetra(opcion.letra);
}

/** Una palabra con sus sílabas en dos colores, que se encienden una tras otra mientras la voz la dice. */
export function Silabas({ palabra }: { palabra: PalabraId }) {
  const { silabasDe } = useCatalogo();
  const suena = useSonando()?.que === sonidoDePalabra(palabra);
  return <>{silabasDe(palabra).map((silaba, n) => <span key={n} className={`letras-silaba${n % 2 ? " es-par" : ""}${suena ? " is-sonando" : ""}`} style={{ "--n": n } as CSSProperties}>{silaba}</span>)}</>;
}

/** Una frase escrita, palabra a palabra: al tocar una se oye, y se enciende la que suena. */
export function FraseEscrita({ frase, minuscula }: { frase: SonidoId; /** Como en un libro de papel, con sus tildes. */ minuscula?: boolean }) {
  const { textoDe } = useCatalogo();
  const de = (hoja: "rotulo" | "voz") => textoDe(frase)[hoja].split(" ");
  const voces = de("voz");
  const sonando = useSonando();
  const [tocada, setTocada] = useState(0);
  // La palabra que se oye: la tocada o, al decir la frase entera, por la que va.
  const encendida = sonando?.que === frase ? sonando.palabra : sonando?.que === voces[tocada] ? tocada : -1;
  return <p className="letras-frase texto-noa">{de(minuscula ? "voz" : "rotulo").map((palabra, n) => <button key={n} type="button" className={n === encendida ? "is-encendida" : undefined} onClick={() => { setTocada(n); void decirTexto(voces[n]); }}>{palabra}</button>)}</p>;
}
