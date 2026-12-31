/** En plena partida: ya tiene lo que buscaba. Puede llevárselo a su amigo o seguir jugando; cuenta igual. */
import "../../textos/zonas/encargos";
import { Ventana } from "../interfaz/Ventana";
import { DibujoEncargo } from "../progreso/DibujoEncargo";
import { tClave } from "../../textos";
import { Boton } from "../../textos/Texto";
import "../progreso/encargos.css";

export function VentanaEncargoHallado({ id, onDar, onSeguir }: { id: string; onDar: () => void; onSeguir: () => void }) {
  return <Ventana id="encargo-hallado" titulo="encargos.hallado.titulo.rotulo" className="ventana-encargo" celebracion esperaMs={500} onClose={onSeguir} botones={<>
    <Boton tipo="seguir" clave="encargos.hallado.darselo.rotulo" data-gamepad-default onClick={onDar} />
    <Boton clave="encargos.hallado.seguir.rotulo" data-gamepad-back onClick={onSeguir} />
  </>}>
    <div className="encargo-duo is-contento"><DibujoEncargo id={id} /></div>
    <p className="juntos">{tClave(`encargos.cosas.${id}.dueno.juntos`)}</p>
  </Ventana>;
}
