/** El visitante en el jardín: asomando por la valla o dentro, con su «TOC TOC», su saludo, «¡ÑAM!», su corazón y «¡ADIOS!». */
import "../textos/zonas/casa";
import { nombreDeAmigo } from "./casaNombres";
import { comidaFavoritaDe } from "./casaVisitante";
import { DibujoAmigo } from "./DibujoAmigo";
import { t } from "../textos/index.ts";
import { Texto } from "../textos/Texto";

export type Visita = { animal: string; fase: "llama" | "dentro" | "seva"; llamadas: number; comio?: boolean; corazon?: boolean };
export type ReaccionVisitante = { tipo: "saluda" | "come" | "favorita"; corazon: boolean; id: number };

type Props = {
  visita: Visita;
  reaccion: ReaccionVisitante | null;
  /** Noa lleva el plato: el visitante espera la comida. */
  espera: boolean;
  /** Sus pies, en px de la escena. */
  pies: { x: number; y: number };
};

export function VisitanteJardin({ visita, reaccion, espera, pies }: Props) {
  return <div className={`casa-visitante is-${visita.fase}${reaccion ? ` is-${reaccion.tipo}` : ""}${espera ? " is-espera" : ""}`} role="img" aria-label={t(visita.fase === "llama" ? "casa.visitante.llama.oculto" : "casa.visitante.dentro.oculto", { nombre: nombreDeAmigo(visita.animal) })}
    style={{ left: pies.x, top: pies.y, zIndex: 900 }}>
    <DibujoAmigo animal={visita.animal} size={200} className="casa-visitante-dibujo" />
    {visita.fase === "llama" && <span key={visita.llamadas} className="casa-toc texto-noa" aria-hidden="true"><Texto clave="casa.visitante.toc.rotulo" /></span>}
    {reaccion?.tipo === "saluda" && <span key={reaccion.id} className="casa-bocadillo casa-bocadillo-visitante" aria-hidden="true"><i className={`casa-comida-amigo is-${comidaFavoritaDe(visita.animal)}`} /></span>}
    {reaccion?.tipo === "favorita" && <span key={reaccion.id} className="casa-nam texto-noa" aria-hidden="true"><Texto clave="casa.comida.nam.rotulo" /></span>}
    {reaccion?.corazon && <span key={`c${reaccion.id}`} className="casa-corazon" aria-hidden="true" />}
    {visita.fase === "seva" && <span className="casa-toc texto-noa" aria-hidden="true"><Texto clave="casa.visitante.adios.rotulo" /></span>}
  </div>;
}
