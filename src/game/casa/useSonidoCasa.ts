import { useCallback, useEffect, useRef } from "react";
import { crearNana, volumenNana, type Nana } from "./casaNana";
import { crearSonidoCasa, type SonidoCasa } from "./casaSonido";
import { esDeNoche } from "./casa";

type Entrada = {
  muted: boolean;
  /** Volúmenes del juego (0–100). */
  effectsVolume: number;
  musicVolume: number;
  bano: boolean;
  buenasNoches: boolean;
  enBosque: boolean;
  noche: boolean;
  lluvia: boolean;
};

/**
 * El sonido de la casa y su nana de fondo: se crean al entrar, siguen el silencio y los volúmenes del juego y se cierran
 * al salir. La nana empieza con el primer toque (`despertar`), sigue la noche y la lluvia y baja en el baño, tras
 * «¡BUENAS NOCHES!» y en el bosque.
 */
export function useSonidoCasa({ muted, effectsVolume, musicVolume, bano, buenasNoches, enBosque, noche, lluvia }: Entrada) {
  const sonidoRef = useRef<SonidoCasa | null>(null);
  const nanaRef = useRef<Nana | null>(null);
  useEffect(() => {
    const sonido = crearSonidoCasa({ silencio: muted, volumen: effectsVolume / 100 });
    sonidoRef.current = sonido;
    return () => { sonido.cerrar(); sonidoRef.current = null; };
    // Solo al montar: los cambios de volumen van por `ajustar`.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => { sonidoRef.current?.ajustar({ silencio: muted, volumen: effectsVolume / 100 }); }, [muted, effectsVolume]);
  useEffect(() => {
    const nana = crearNana({ silencio: muted, volumen: musicVolume / 100, noche: esDeNoche(new Date()), lluvia });
    nanaRef.current = nana;
    return () => { nana.cerrar(); nanaRef.current = null; };
    // Solo al montar: los cambios van por `ajustar`.
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    nanaRef.current?.ajustar({ silencio: muted, volumen: volumenNana(musicVolume, { bano, buenasNoches, enBosque }), noche, lluvia: lluvia && !enBosque });
  }, [muted, musicVolume, noche, bano, buenasNoches, lluvia, enBosque]);
  /** El primer toque en la casa despierta el audio y empieza la nana. */
  const despertar = () => { sonidoRef.current?.despertar(); nanaRef.current?.empezar(); };
  // Estables: la madriguera y la pecera los usan en sus propios efectos.
  /** Sonidos de la pasta y de los bichitos al cepillar los dientes. */
  const sonarCepillado = useCallback((sonido: Parameters<SonidoCasa["cepillado"]>[0]) => sonidoRef.current?.cepillado(sonido), []);
  /** Sonidos de la madriguera: bajar y subir, zanahoria, caricia, juegos y los de «Buscar a los conejos». */
  const sonarConejos = useCallback((sonido: Parameters<SonidoCasa["conejos"]>[0]) => sonidoRef.current?.conejos(sonido), []);
  /** Sonidos de la pecera: burbujas, ñam, chapoteo, el globo y la luz. */
  const sonarPecera = useCallback((sonido: Parameters<SonidoCasa["pecera"]>[0]) => sonidoRef.current?.pecera(sonido), []);
  return { sonidoRef, despertar, sonarCepillado, sonarConejos, sonarPecera };
}
