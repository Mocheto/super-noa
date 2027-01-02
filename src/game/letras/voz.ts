import { idiomaDeLetras } from "../../textos/zonas/letras.ts";
import { crearVoz } from "./crearVoz.ts";
import { elegirVoz } from "./elegirVoz.ts";

export const haySintesis = () => typeof window !== "undefined" && "speechSynthesis" in window;
export const vozDeLaTableta = () => haySintesis() ? elegirVoz(window.speechSynthesis.getVoices(), idiomaDeLetras()) : undefined;
/** Hay voces, pero ninguna del idioma puesto. Mientras no haya llegado ninguna, no se sabe. */
export const faltaVoz = () => haySintesis() && window.speechSynthesis.getVoices().length > 0 && !vozDeLaTableta();
/** Las voces llegan un poco después de abrir la página. Devuelve cómo dejar de mirar. */
export function alCambiarLasVoces(mirar: () => void) {
  if (!haySintesis()) return () => {};
  window.speechSynthesis.addEventListener("voiceschanged", mirar);
  return () => window.speechSynthesis.removeEventListener("voiceschanged", mirar);
}

/** La voz del juego, con lo que da el navegador. */
export const { callar, sonarAudio, leerEnVozAlta, sonandoAhora, alSonar, decir, decirTexto, preparar } = crearVoz({
  get sintesis() { return haySintesis() ? window.speechSynthesis : undefined; },
  frase: (texto) => new SpeechSynthesisUtterance(texto),
  audio: (origen) => new Audio(origen),
  ahora: () => performance.now(),
  idioma: idiomaDeLetras,
  voz: vozDeLaTableta,
});
