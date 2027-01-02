import "../../textos/zonas/letras";
import type { CSSProperties } from "react";
import { t, tClave } from "../../textos/index.ts";
import { Pictograma, Texto } from "../../textos/Texto";
import { Dibujo } from "./Dibujo";
import { juegosDe, type JuegoId, type Libro } from "./libros";

/** El sitio de la parada `n` en un camino que va y vuelve, de arriba abajo, y hacia dónde sigue. */
function parada(n: number, columnas: number, ultima: boolean) {
  const fila = Math.floor(n / columnas), vuelta = fila % 2 === 1, puesto = n % columnas;
  const columna = vuelta ? columnas - puesto : puesto + 1;
  return { fila: fila + 1, columna, sigue: ultima ? "" : puesto === columnas - 1 ? "abajo" : vuelta ? "izquierda" : "derecha" };
}

type Props = { libro: Libro; siguiente: JuegoId; hecho: (juego: JuegoId) => boolean; dibujoDe: (juego: JuegoId) => string; onJugar: (juego: JuegoId) => void };

/** Los juegos de un libro, como paradas de un camino con Noa en la que toca. Todas abiertas: orienta, no cierra el paso. */
export function CaminoDelLibro({ libro, siguiente, hecho, dibujoDe, onJugar }: Props) {
  const juegos = juegosDe(libro);
  return <div className="letras-camino">
    {juegos.map((cual, n) => {
      // En vertical, de tres en tres; en apaisado, de seis en seis.
      const de3 = parada(n, 3, n === juegos.length - 1), de6 = parada(n, 6, n === juegos.length - 1);
      const ya = hecho(cual);
      return <button key={cual} type="button" data-gamepad-default={cual === siguiente || undefined} data-sigue3={de3.sigue} data-sigue6={de6.sigue}
        className={`letras-parada texto-noa${cual === "cuento" ? " is-cuento" : ""}${ya ? " is-hecha" : ""}${cual === siguiente ? " is-siguiente" : ""}`}
        style={{ "--fila3": de3.fila, "--columna3": de3.columna, "--fila6": de6.fila, "--columna6": de6.columna } as CSSProperties}
        aria-label={tClave(`letras.juegos.${ya ? "hecho" : "jugar"}.oculto`, { juego: tClave(`letras.juegos.${cual}.rotulo`) })} onClick={() => onJugar(cual)}>
        <span className="letras-tramo" aria-hidden="true" />
        <span className="letras-parada-dibujo" aria-hidden="true"><Dibujo nombre={cual === "inicial" ? t("letras.sonidos.vocal-a.rotulo") : dibujoDe(cual)} />
          {ya && <span className="letras-parada-estrella"><Pictograma nombre="estrella" /></span>}
          {cual === siguiente && <span className="letras-parada-noa"><Dibujo nombre="noa" /></span>}
        </span>
        <span className="letras-parada-nombre"><Texto clave={`letras.juegos.${cual}.rotulo`} /></span>
      </button>;
    })}
  </div>;
}
