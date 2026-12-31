/** La estantería de recuerdos en la habitación. El toque con el dedo lo recoge la casa; el botón es para el teclado. */
import "../../textos/zonas/encargos";
import { DibujoEncargo } from "../progreso/DibujoEncargo";
import { ENCARGOS } from "../progreso/encargos";
import { ALTO_BALDA, BALDAS, ESTANTERIA, LADO_RECUERDO, recuerdosConCelda, sitioDelRecuerdo } from "./casaEstanteria";
import { t } from "../../textos/index.ts";
import "../progreso/encargos.css";

export function EstanteriaCasa({ recuerdos, onAbrir }: { recuerdos: readonly string[]; onAbrir: (() => void) | null }) {
  const { left, top, width, height } = ESTANTERIA;
  return <button type="button" className="casa-estanteria" disabled={!onAbrir} style={{ left, top, width, height }}
    aria-label={t("encargos.estanteria.abrir.oculto", { n: recuerdos.length, total: ENCARGOS.length })}
    onClick={(event) => { if (event.detail === 0) onAbrir?.(); }}>
    {BALDAS.map((y) => <i key={y} className="casa-estanteria-balda" aria-hidden="true" style={{ top: y, height: ALTO_BALDA }} />)}
    {recuerdosConCelda(recuerdos).map(({ id }, n) => {
      const { x, y } = sitioDelRecuerdo(n);
      return <DibujoEncargo key={id} id={id} style={{ left: x, top: y, width: LADO_RECUERDO }} />;
    })}
  </button>;
}
