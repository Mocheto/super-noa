/** El reloj de la casa (si es de noche, si es hora de dormir, la fecha) y la hora de dormir: lámpara y «¡BUENAS NOCHES!». */
import { useEffect, useRef, useState } from "react";
import { esDeNoche, type CasaProgress } from "./casa";
import { puedeDormir, todosArropados } from "./casaDormir";
import { relojCasa, type AjustesCasa } from "./casaInteraccion";

/** Cada cuánto pasa el tiempo de la casa. */
const TIEMPO_CADA_MS = 60_000;

/** Si la pestaña se ve; con ella oculta, el reloj de la casa se para. */
export function usePestanaVisible() {
  const [visible, setVisible] = useState(() => typeof document === "undefined" || document.visibilityState !== "hidden");
  useEffect(() => {
    const cambiar = () => setVisible(document.visibilityState !== "hidden");
    document.addEventListener("visibilitychange", cambiar);
    return () => document.removeEventListener("visibilitychange", cambiar);
  }, []);
  return visible;
}

/**
 * El tiempo sigue pasando con la casa abierta (`activo`): cada minuto `alPasar` pone la casa al día y se mira si se ha
 * hecho de noche, si es hora de dormir y qué fecha es; por la mañana avisa `alAmanecer`. Con la pestaña oculta se para,
 * para que una casa olvidada no guarde sola cada minuto encima de lo jugado en otra pestaña; al volver, pasa enseguida.
 */
export function useRelojCasa({ ajustes, activo, pestanaVisible, alPasar, alAmanecer }: {
  ajustes: AjustesCasa;
  activo: boolean;
  pestanaVisible: boolean;
  alPasar: () => void;
  alAmanecer: () => void;
}) {
  const [nocheReloj, setNocheReloj] = useState(() => esDeNoche(relojCasa(ajustes)));
  const [horaDeDormir, setHoraDeDormir] = useState(() => puedeDormir(relojCasa(ajustes)));
  const [fechaCasa, setFechaCasa] = useState(() => relojCasa(ajustes));
  const avisosRef = useRef({ alPasar, alAmanecer });
  useEffect(() => { avisosRef.current = { alPasar, alAmanecer }; });
  const estuvoOcultaRef = useRef(false);
  useEffect(() => {
    if (!pestanaVisible) estuvoOcultaRef.current = true;
    if (!activo || !pestanaVisible) return;
    const pasarElTiempo = () => {
      avisosRef.current.alPasar();
      setNocheReloj(esDeNoche(relojCasa(ajustes)));
      setHoraDeDormir(puedeDormir(relojCasa(ajustes)));
      // Por la mañana la lámpara vuelve a estar encendida para la noche siguiente.
      if (!puedeDormir(relojCasa(ajustes))) avisosRef.current.alAmanecer();
      setFechaCasa(relojCasa(ajustes));
    };
    if (estuvoOcultaRef.current) {
      estuvoOcultaRef.current = false;
      pasarElTiempo();
    }
    const reloj = window.setInterval(pasarElTiempo, TIEMPO_CADA_MS);
    return () => window.clearInterval(reloj);
  }, [ajustes, activo, pestanaVisible]);
  return { nocheReloj, horaDeDormir, fechaCasa };
}

/**
 * La hora de dormir: desde las 19 h la bandeja enseña la estrella; al pulsarla, la habitación se pone de noche, los
 * gatitos van a dormir y la bandeja da la mantita. La lámpara se apaga tocándola. Con todos los de casa y Noa arropados y la
 * lámpara apagada sale, una vez, «¡BUENAS NOCHES!» (`ventana`; `vista` cuando ya salió).
 */
export function useHoraDeDormir({ ajustes, casaRef, nocheReloj, noaArropada }: { ajustes: AjustesCasa; casaRef: { readonly current: CasaProgress }; nocheReloj: boolean; noaArropada: () => boolean }) {
  const [acostando, setAcostando] = useState(false);
  const [lamparaApagada, setLamparaApagada] = useState(false);
  const [buenasNoches, setBuenasNoches] = useState<"no" | "ventana" | "vista">("no");

  const comprobarBuenasNoches = (actual: CasaProgress, apagada: boolean) => {
    if (acostando && apagada && buenasNoches === "no" && todosArropados(actual, relojCasa(ajustes)) && noaArropada()) setBuenasNoches("ventana");
  };
  const cambiarLampara = () => {
    const apagada = !lamparaApagada;
    setLamparaApagada(apagada);
    comprobarBuenasNoches(casaRef.current, apagada);
  };
  /** Un gatito recién arropado: quizá ya están todos. */
  const alArropar = (actual: CasaProgress) => comprobarBuenasNoches(actual, lamparaApagada);
  /**
   * Salir de la hora de dormir. Si por el reloj sigue siendo de noche, la lámpara se queda como estaba (apagada tras
   * «¡BUENAS NOCHES!») y la ventana no vuelve a salir esta vez; de día, la lámpara vuelve a estar encendida.
   */
  const terminar = () => {
    setAcostando(false);
    if (!nocheReloj) setLamparaApagada(false);
    setBuenasNoches((actual) => actual === "no" ? "no" : "vista");
  };
  return {
    acostando, empezar: () => setAcostando(true), terminar, lamparaApagada, cambiarLampara, encenderLampara: () => setLamparaApagada(false),
    alArropar, buenasNoches, cerrarBuenasNoches: () => setBuenasNoches("vista"),
  };
}
