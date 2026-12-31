/** El amigo que pide algo sobre el mapa y sus dos ventanas: «¿me ayudas?» y «¡gracias!». */
import "../../textos/zonas/encargos";
import type { MouseEvent } from "react";
import { Ventana } from "../interfaz/Ventana";
import { DibujoAmigo } from "../progreso/DibujoAmigo";
import { DibujoEncargo } from "../progreso/DibujoEncargo";
import { MANZANAS_ENCARGO, type EncargoDatos } from "../progreso/encargos";
import { t, tClave } from "../../textos";
import { Boton, Texto } from "../../textos/Texto";
import type { SitioDelAmigo } from "./encargoMapa";
import "../progreso/encargos.css";

export function AmigoDelMapa({ encargo, sitio, disabled, onAbrir, onIr }: {
  encargo: EncargoDatos;
  sitio: SitioDelAmigo;
  disabled: boolean;
  onAbrir: (event: MouseEvent<HTMLButtonElement>) => void;
  /** Lleva el mapa hasta él. */
  onIr: () => void;
}) {
  if (sitio.lejos !== null) return <button type="button" className="encargo-aviso" style={{ left: sitio.x, top: sitio.y }} disabled={disabled}
    aria-label={t("encargos.pide.lejos.oculto")} onClick={onIr}>
    <DibujoAmigo animal={encargo.amigo} size={160} />
    <i className="encargo-flecha" aria-hidden="true" style={{ rotate: `${sitio.lejos}rad` }} />
  </button>;
  return <button type="button" className="encargo-amigo" style={{ left: sitio.x, top: sitio.y }} disabled={disabled}
    aria-label={t("encargos.pide.abrir.oculto")} onClick={onAbrir}>
    <span className="encargo-globo"><DibujoEncargo id={encargo.id} /></span>
    <DibujoAmigo animal={encargo.amigo} size={200} />
  </button>;
}

export function VentanaPide({ encargo, onAyudar, onCerrar }: { encargo: EncargoDatos; onAyudar: () => void; onCerrar: () => void }) {
  return <Ventana id="encargo-pide" titulo="encargos.pide.titulo.rotulo" className="ventana-encargo" onClose={onCerrar} botones={<>
    <Boton tipo="seguir" clave="encargos.pide.ayudo.rotulo" data-gamepad-default onClick={onAyudar} />
    <Boton clave="encargos.pide.luego.rotulo" data-gamepad-back onClick={onCerrar} />
  </>}>
    <div className="encargo-duo"><DibujoAmigo animal={encargo.amigo} size={320} /><DibujoEncargo id={encargo.id} /></div>
    <div className="rotulo-con-frase">
      <p className="texto-noa"><Texto clave={`encargos.cosas.${encargo.id as "gorro"}.perdido.rotulo`} /></p>
      <p className="juntos">{tClave(`encargos.cosas.${encargo.id}.perdido.juntos`)}</p>
    </div>
  </Ventana>;
}

export function VentanaGracias({ encargo, nuevo, onVale, onCasa }: {
  encargo: EncargoDatos;
  /** Trae recuerdo: es la primera vez que se lo devuelve. */
  nuevo: boolean;
  onVale: () => void;
  onCasa?: () => void;
}) {
  return <Ventana id="encargo-gracias" titulo="encargos.gracias.titulo.rotulo" className="ventana-encargo" celebracion esperaMs={500} onClose={onVale} botones={<>
    {nuevo && onCasa && <Boton tipo="seguir" clave="encargos.gracias.casa.rotulo" data-gamepad-default onClick={onCasa} />}
    <Boton tipo={nuevo && onCasa ? "secundario" : "seguir"} clave="encargos.gracias.vale.rotulo" data-gamepad-back onClick={onVale} />
  </>}>
    <div className="encargo-duo is-contento"><DibujoAmigo animal={encargo.amigo} size={320} /><DibujoEncargo id={encargo.id} /></div>
    <p className="texto-noa encargo-manzanas" aria-label={t("encargos.gracias.manzanas.oculto", { n: MANZANAS_ENCARGO })}><Texto clave="encargos.gracias.manzanas.rotulo" variables={{ n: MANZANAS_ENCARGO }} /></p>
    <p className="juntos">{t(nuevo ? "encargos.gracias.recuerdo.juntos" : "encargos.gracias.otraVez.juntos")}</p>
  </Ventana>;
}
