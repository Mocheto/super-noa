import { lazy, StrictMode, Suspense } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { Recuperacion } from "./game/interfaz/Recuperacion";
import { apuntarError, vigilarErrores } from "./game/interfaz/registroErrores";
import { clavesSinHojaEnSilencio } from "./textos";
import "./styles.css";
import "./interfaz.css";

/** Solo en desarrollo: `?prueba=interfaz` muestra los cimientos de la interfaz en lugar del juego. */
const MuestraInterfaz = import.meta.env.DEV && new URLSearchParams(window.location.search).get("prueba") === "interfaz"
  ? lazy(() => import("./game/interfaz/MuestraInterfaz").then((modulo) => ({ default: modulo.MuestraInterfaz })))
  : null;

// En producción, una clave sin hoja (por ejemplo, de una zona diferida que no se importó) deja un hueco en lugar de romper la pantalla.
if (import.meta.env.PROD) clavesSinHojaEnSilencio();

vigilarErrores();
// Lo que recoge `Recuperacion` no llega a la ventana: se apunta aquí, y se sigue viendo en la consola.
const alRecogerlo = (error: unknown) => { apuntarError(error); console.error(error); };
createRoot(document.getElementById("root")!, { onCaughtError: alRecogerlo }).render(
  <StrictMode>
    {MuestraInterfaz ? <Suspense><MuestraInterfaz /></Suspense> : <Recuperacion><App /></Recuperacion>}
  </StrictMode>,
);
