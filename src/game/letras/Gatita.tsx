import { useSyncExternalStore, type CSSProperties } from "react";
import { cssAssetUrl } from "../comun/assets";
import { alSonar, sonandoAhora } from "./voz";

/** La gatita que acompaña: mueve la boca mientras suena la voz, se alegra al acertar y salta cuando hay algo que brilla. Pensando, quieta. */
export function Gatita({ contenta, brilla }: { contenta: boolean; brilla: boolean }) {
  const suena = useSyncExternalStore(alSonar, sonandoAhora)?.que;
  const hace = contenta ? " is-contenta" : suena === "guia-brilla" || (brilla && !suena) ? " is-senalando" : suena ? " is-hablando" : "";
  return <span className={`letras-gatita${hace}`} style={{ "--gatita": cssAssetUrl("./assets/sprites/gato-casa-vestidor-v1.webp") } as CSSProperties} aria-hidden="true" />;
}
