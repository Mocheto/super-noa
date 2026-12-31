/** El arte de la casa que se pinta por código: las hojas de cada gatito, la pared elegida y el reloj de las animaciones. */
import { useEffect, useState } from "react";
import type { CasaProgress } from "./casa";
import { fondoConPared } from "./casaDecoracionArte";
import { arropadoDe } from "./casaDormirArte";
import { hojaDeGatito, hojaDePelota, variantesDe } from "./casaGatoArte";
import type { Version } from "./casaProgreso";

/** Cada cuánto avanza un cuadro de la hoja del gato (y el bucle de los gatitos). */
export const PASO_ANIMACION_MS = 100;

/**
 * Las hojas pintadas de cada gatito de la casa (también los de paseo, para la ventana de quién está en casa): la de
 * siempre, la de jugar a la pelota y la del arropado, con su barro y su lazo. Mientras se pintan, `undefined`.
 */
export function useArteGatitos(casa: CasaProgress) {
  const [hojas, setHojas] = useState<Record<string, string>>({});
  const [hojasPelota, setHojasPelota] = useState<Record<string, string>>({});
  // Pose «arropado» de cada gatito, con su paleta y la mantita del color de su collar.
  const [poseArropado, setPoseArropado] = useState<Record<string, string>>({});
  const variantes = variantesDe(casa);
  const claveVariantes = variantes.map((v) => `${v.mundo}-${v.sucio}-${v.mejorAmigo}`).join(",");
  const claveHojas = variantes.map((v) => `${v.mundo}-${v.sucio}-${v.lazo}`).join(",");
  useEffect(() => {
    let vivo = true;
    for (const clave of claveVariantes.split(",").filter(Boolean)) {
      const [mundo, sucio, mejorAmigo] = clave.split("-");
      void arropadoDe(Number(mundo), { sucio: sucio === "true", mejorAmigo: mejorAmigo === "true" })
        .then((url) => { if (vivo) setPoseArropado((actuales) => actuales[clave] === url ? actuales : { ...actuales, [clave]: url }); });
    }
    return () => { vivo = false; };
  }, [claveVariantes]);
  useEffect(() => {
    let vivo = true;
    for (const clave of claveHojas.split(",").filter(Boolean)) {
      const [mundo, sucio, lazo] = clave.split("-");
      void hojaDeGatito(Number(mundo), { sucio: sucio === "true", mejorAmigo: lazo === "true" })
        .then((url) => { if (vivo) setHojas((actuales) => actuales[clave] === url ? actuales : { ...actuales, [clave]: url }); });
      void hojaDePelota(Number(mundo), { sucio: sucio === "true", mejorAmigo: lazo === "true" })
        .then((url) => { if (vivo) setHojasPelota((actuales) => actuales[clave] === url ? actuales : { ...actuales, [clave]: url }); });
    }
    return () => { vivo = false; };
  }, [claveHojas]);
  const varianteDe = (mundo: number) => variantes.find((v) => v.mundo === mundo);
  const arropadoHoja = (mundo: number) => {
    const variante = varianteDe(mundo);
    return variante && poseArropado[`${variante.mundo}-${variante.sucio}-${variante.mejorAmigo}`];
  };
  const hojaDe = (mundo: number) => {
    const variante = varianteDe(mundo);
    return variante && hojas[`${variante.mundo}-${variante.sucio}-${variante.lazo}`];
  };
  const hojaPelotaDe = (mundo: number) => {
    const variante = varianteDe(mundo);
    return variante && hojasPelota[`${variante.mundo}-${variante.sucio}-${variante.lazo}`];
  };
  return { variantes, hojaDe, hojaPelotaDe, arropadoHoja };
}

/** La hoja sin barro del gatito que se está bañando (`mundo`), para cuando queda aclarado. */
export function useHojaLimpia(casa: CasaProgress, mundo: number | null) {
  const [hoja, setHoja] = useState<{ mundo: number; url: string }>();
  const lazo = variantesDe(casa).find((v) => v.mundo === mundo)?.lazo ?? false;
  useEffect(() => {
    if (mundo === null) return;
    let vivo = true;
    void hojaDeGatito(mundo, { sucio: false, mejorAmigo: lazo }).then((url) => { if (vivo) setHoja({ mundo, url }); });
    return () => { vivo = false; };
  }, [mundo, lazo]);
  return hoja && hoja.mundo === mundo ? hoja.url : undefined;
}

/** El fondo de la habitación con la pared del tono elegido (pintado por código); mientras se pinta, el de siempre. */
export function useFondoPared(fondo: string, pared: Version) {
  const [pintado, setPintado] = useState(fondo);
  useEffect(() => {
    let vivo = true;
    void fondoConPared(fondo, pared).then((url) => { if (vivo) setPintado(url); });
    return () => { vivo = false; };
  }, [fondo, pared]);
  return pintado;
}

/** El reloj de las animaciones de la hoja del gato; con movimiento reducido se queda quieto. */
export function useRelojAnimacion(reduceMotion: boolean) {
  const [ahora, setAhora] = useState(() => performance.now());
  useEffect(() => {
    if (reduceMotion) return;
    const reloj = window.setInterval(() => setAhora(performance.now()), PASO_ANIMACION_MS);
    return () => window.clearInterval(reloj);
  }, [reduceMotion]);
  return ahora;
}
