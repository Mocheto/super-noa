import { Component, useState, type ReactNode } from "react";
import { Boton } from "../../textos/Texto";
import { t } from "../../textos";
import { Ventana } from "./Ventana";

/** ¿Contesta el sitio del juego? Sin red, recargar cambiaría esta ventana por la de error del navegador. */
const hayConexion = () => fetch(window.location.href, { cache: "no-store" }).then((respuesta) => respuesta.ok, () => false);

function VentanaFallo() {
  const [estado, setEstado] = useState<"quieta" | "probando" | "sin-red">("quieta");
  const otraVez = async () => {
    setEstado("probando");
    if (await hayConexion()) window.location.reload();
    else setEstado("sin-red");
  };
  return <main className="app-shell"><Ventana id="fallo-title" titulo="ventanas.fallo.titulo.rotulo"
    botones={<Boton tipo="seguir" clave="ventanas.fallo.otraVez.rotulo" data-gamepad-default disabled={estado === "probando"} onClick={() => { void otraVez(); }} />}>
    <p className="juntos" role="status">{t(estado === "sin-red" ? "ventanas.fallo.sinRed.juntos" : "ventanas.fallo.titulo.juntos")}</p>
  </Ventana></main>;
}

/**
 * Recoge cualquier fallo al dibujar el juego (issue 694), sobre todo un trozo que no se descarga (un corte de red, o
 * una versión nueva publicada con el juego abierto), y ofrece volver a cargarlo en lugar de dejar la página en blanco.
 */
export class Recuperacion extends Component<{ children: ReactNode }, { fallo: boolean }> {
  state = { fallo: false };
  static getDerivedStateFromError() { return { fallo: true }; }
  render() { return this.state.fallo ? <VentanaFallo /> : this.props.children; }
}
