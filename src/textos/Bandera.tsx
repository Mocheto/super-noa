import type { ReactElement } from "react";
import type { Idioma } from "./index.ts";

/** Dibujadas, porque Windows no pinta los emoji de banderas y la senyera no tiene uno propio. */
const DIBUJOS: Readonly<Record<Idioma, ReactElement>> = {
  es: <><path fill="#c8202f" d="M0 0h30v20H0z" /><path fill="#ffc82e" d="M0 5h30v10H0z" /></>,
  ca: <><path fill="#ffc82e" d="M0 0h30v20H0z" /><path stroke="#c8202f" strokeWidth="2.22" d="M0 3.33h30M0 7.78h30M0 12.22h30M0 16.67h30" /></>,
  en: <><path fill="#23407f" d="M0 0h30v20H0z" /><path stroke="#fff" strokeWidth="4" d="m0 0 30 20M30 0 0 20" /><path stroke="#c8202f" strokeWidth="1.6" d="m0 0 30 20M30 0 0 20" /><path stroke="#fff" strokeWidth="6.6" d="M15 0v20M0 10h30" /><path stroke="#c8202f" strokeWidth="4" d="M15 0v20M0 10h30" /></>,
};

/** La banderita de un idioma. Es decorativa: el nombre va siempre al lado. */
export const Bandera = ({ idioma }: { idioma: Idioma }) => <svg className="bandera" viewBox="0 0 30 20" aria-hidden="true">{DIBUJOS[idioma]}</svg>;
