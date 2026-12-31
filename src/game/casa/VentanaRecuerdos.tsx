/** La estantería de cerca: diez huecos; al tocar un recuerdo se ve quién lo regaló. */
import "../../textos/zonas/encargos";
import { useState } from "react";
import { Ventana } from "../interfaz/Ventana";
import { DibujoAmigo } from "../progreso/DibujoAmigo";
import { DibujoEncargo } from "../progreso/DibujoEncargo";
import { encargoDe, ENCARGOS } from "../progreso/encargos";
import { recuerdosConCelda } from "./casaEstanteria";
import { t, tClave } from "../../textos/index.ts";
import { Boton } from "../../textos/Texto";
import "../progreso/encargos.css";

export function VentanaRecuerdos({ recuerdos, nuevo, onCerrar }: {
  recuerdos: readonly string[];
  /** Acaba de traer uno: se abre con el último elegido. */
  nuevo: boolean;
  onCerrar: () => void;
}) {
  const [elegido, setElegido] = useState<string | undefined>(nuevo ? recuerdos[recuerdos.length - 1] : undefined);
  const suyos = recuerdosConCelda(recuerdos);
  const amigo = encargoDe(elegido)?.amigo;
  return <Ventana id="casa-recuerdos" titulo="encargos.estanteria.titulo.rotulo" className="ventana-encargo" onClose={onCerrar}
    botones={<Boton tipo="seguir" clave="encargos.estanteria.vuelve.rotulo" data-gamepad-back onClick={onCerrar} />}>
    <div className="estanteria-baldas">
      {ENCARGOS.map((encargo, n) => suyos[n]
        ? <button key={encargo.id} type="button" className="estanteria-hueco" data-gamepad-default={elegido === suyos[n].id || undefined} aria-pressed={elegido === suyos[n].id} aria-label={tClave(`encargos.cosas.${suyos[n].id}.dueno.juntos`)}
          onClick={() => setElegido(suyos[n].id)}><DibujoEncargo id={suyos[n].id} /></button>
        : <span key={encargo.id} className="estanteria-hueco" role="img" aria-label={t("encargos.estanteria.hueco.oculto")} />)}
    </div>
    <div className="estanteria-quien">
      {amigo && <DibujoAmigo key={amigo} animal={amigo} size={200} />}
      <p className="juntos">{elegido ? tClave(`encargos.cosas.${elegido}.dueno.juntos`) : t(suyos.length ? "encargos.estanteria.elige.juntos" : "encargos.estanteria.vacia.juntos")}</p>
    </div>
  </Ventana>;
}
