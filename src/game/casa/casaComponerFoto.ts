/** La foto que hace el marco de la bandeja: lo que se ve ahora, guardado como datos (`casaFotoArte.ts` la vuelve a pintar). */
import type { CasaProgress } from "./casa";
import type { FotoCasa } from "./casaFoto";
import { ANCHO_VERTICAL_CASA, ESCENA_CASA, limitarVista } from "./casaInteraccion";
import { celdaDeMacetero, jardinDe } from "./casaJardin";
import type { Noa, RopaNoa } from "./casaNoa";
import { ropaDe } from "./casaRopa";
import type { AspectoGatito } from "./GatitoEnEscena";

type Datos = {
  casa: CasaProgress;
  vista: { x: number; ancho: number; min: number; max: number };
  aspectos: readonly AspectoGatito[];
  variantes: readonly { mundo: number; sucio: boolean; mejorAmigo: boolean }[];
  decoracion: FotoCasa["decoracion"];
  noche: boolean;
  apagada: boolean;
  clima: NonNullable<FotoCasa["clima"]> | "sol";
  /** Noa, si está en la estancia. */
  noa: { noa: Noa; cuadro: number; ropa: RopaNoa; arropada: boolean } | null;
  puesto: FotoCasa["puesto"];
  /** El color del helado arcoíris de cada gatito. */
  arcoiris: Readonly<Record<number, number>>;
  enJardin: boolean;
  recuerdos: readonly string[] | undefined;
  visitante: NonNullable<FotoCasa["jardin"]>["visitante"];
};

export function componerFoto({ casa, vista, aspectos, variantes, decoracion, noche, apagada, clima, noa, puesto, arcoiris, enJardin, recuerdos, visitante }: Datos): FotoCasa {
  const margen = 80;
  // La foto guarda al menos una ventana 4:3 de la habitación, centrada en lo que se ve: en una pantalla estrecha no sale
  // solo un trozo de puerta (issue 332).
  const anchoFoto = Math.min(ESCENA_CASA.ancho, Math.max(vista.ancho, ANCHO_VERTICAL_CASA));
  // En el jardín la foto llega también hasta el portillo.
  const xFoto = limitarVista(vista.x + vista.ancho / 2 - anchoFoto / 2, anchoFoto, vista.min, vista.max);
  return {
    hecha: new Date().toISOString(),
    vista: { x: Math.round(xFoto), ancho: Math.round(anchoFoto) },
    decoracion,
    noche,
    apagada: noche && apagada,
    ...(clima !== "sol" ? { clima } : {}),
    gatitos: aspectos
      .filter(({ andante }) => andante.x >= xFoto - margen && andante.x <= xFoto + anchoFoto + margen)
      .map(({ mundo, andante, animacion, cuadro, mira, tapado }) => {
        const variante = variantes.find((v) => v.mundo === mundo);
        const ropa = ropaDe(casa, mundo);
        return { mundo, x: Math.round(andante.x), y: Math.round(andante.y), animacion, cuadro, mira, sucio: variante?.sucio ?? false, mejorAmigo: variante?.mejorAmigo ?? false, arropado: tapado,
          ...(!tapado && Object.keys(ropa).length ? { ropa } : {}), ...(!tapado && arcoiris[mundo] !== undefined ? { arcoiris: arcoiris[mundo] } : {}) };
      }),
    ...(noa && noa.noa.x >= xFoto - margen && noa.noa.x <= xFoto + anchoFoto + margen
      ? { noa: { x: Math.round(noa.noa.x), y: Math.round(noa.noa.y), cuadro: noa.cuadro, mira: noa.noa.mira, ropa: noa.ropa, ...(noa.arropada ? { arropada: true } : {}) } }
      : {}),
    ...(puesto ? { puesto } : {}),
    ...(!enJardin && recuerdos ? { recuerdos: [...recuerdos] } : {}),
    // En el jardín, la foto guarda cómo estaba cada macetero.
    ...(enJardin ? { jardin: { maceteros: jardinDe(casa).maceteros.map(celdaDeMacetero), ...(visitante ? { visitante } : {}) } } : {}),
  };
}
