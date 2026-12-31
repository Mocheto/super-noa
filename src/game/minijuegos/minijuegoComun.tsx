import "../../textos/zonas/minijuegos.comun";
import type { ReactNode } from "react";
import { t, type ClaveTexto, type Variables } from "../../textos";
import { Boton, BotonControl } from "../../textos/Texto";
import { Ventana } from "../interfaz/Ventana";
import { ajustesRitmo } from "./pulsacionVacia";

type PantallaPreviaProps = {
  id: string;
  /** Nombre del juego, de una a tres palabras (`minijuegos.<juego>.previa.nombre.rotulo`). */
  nombre: ClaveTexto;
  nombreVariables?: Variables;
  /** Dibujo del guardián que propone el juego. */
  guardian: ReactNode;
  /** Regla del juego, para leer juntos. */
  regla: string;
  /** Ayuda de teclado y mando, y aviso sin sonido: texto para adultos. */
  ayudaAdultos?: string[];
  /** La primera vez se recomienda practicar: PRACTICA va en verde y JUEGA en crema. */
  practicaPrimero: boolean;
  /** Sin práctica (duelos por turnos), solo sale ¡A JUGAR! */
  onPracticar?: () => void;
  onJugar: () => void;
  onSalir: () => void;
};

/**
 * Pantalla previa común de los minijuegos y duelos (decisión «La guía en los minijuegos y duelos»): cinta con el nombre
 * del juego, el dibujo del guardián, la regla para leer juntos, PRACTICA y ¡A JUGAR!, y la ayuda para adultos al final.
 */
export function PantallaPrevia({ id, nombre, nombreVariables, guardian, regla, ayudaAdultos = [], practicaPrimero, onPracticar, onJugar, onSalir }: PantallaPreviaProps) {
  const practica = Boolean(onPracticar) && practicaPrimero;
  return <Ventana id={id} titulo={nombre} tituloVariables={nombreVariables} className="pantalla-previa" onClose={onSalir}
    botones={<>
      {/* Un único botón principal en todas las previas: ¡A JUGAR!, rojo (issue 334). La primera vez, el mando empieza en
          PRACTICA, pero los colores no cambian. */}
      {onPracticar && <Boton tipo="secundario" clave="minijuegos.comun.previa.practica.rotulo" data-gamepad-default={practica || undefined} onClick={onPracticar} />}
      <Boton tipo="jugar" clave="minijuegos.comun.previa.jugar.rotulo" data-gamepad-default={!practica || undefined} onClick={onJugar} />
    </>}>
    <BotonControl className="ventana-cerrar" pictograma="cerrar" etiqueta="minijuegos.comun.salir.mapa.oculto" data-gamepad-back onClick={onSalir} />
    <div className="ventana-dibujo previa-guardian">{guardian}</div>
    <p className="juntos">{regla}</p>
    {ayudaAdultos.map((ayuda) => <p className="texto-adultos" key={ayuda}>{ayuda}</p>)}
  </Ventana>;
}

type ResultadoMinijuegoProps = {
  id: string;
  /** ¡PERFECTO!, ¡MUY BIEN! o ¡CASI! */
  titulo: ClaveTexto;
  tituloVariables?: Variables;
  /** Informe para adultos al acabar la canción (solo con `?ritmoInforme`). */
  informe?: string;
  /** Dibujo central de cada juego (tarro con raya dorada, cesta, arcoíris…). */
  dibujo: ReactNode;
  /** Lo que regala el guardián o qué faltó, para leer juntos. */
  frase: string;
  botones: ReactNode;
  gano: boolean;
  onSalir: () => void;
};

/** Pantalla de resultado común de los minijuegos: la misma ventana que ¡MUY BIEN! y ¡CASI! de la partida. */
export function ResultadoMinijuego({ id, titulo, tituloVariables, dibujo, frase, botones, gano, onSalir, informe }: ResultadoMinijuegoProps) {
  return <Ventana id={id} titulo={titulo} tituloVariables={tituloVariables} celebracion={gano} esperaMs={500} onClose={onSalir} botones={botones}>
    <div className="ventana-dibujo">{dibujo}</div>
    <p className="juntos">{frase}</p>
    {informe && <p className="texto-adultos">{informe}</p>}
  </Ventana>;
}

/** Informe para adultos de una canción rítmica, solo si la dirección lleva `?ritmoInforme` (prototipo de la regla). */
export function informeRitmo(datos: { aciertos: number; total: number; vacias: number; raya: number; meta: number }): string | undefined {
  if (!ajustesRitmo.informe) return undefined;
  const redondo = (valor: number) => String(Math.round(valor * 100) / 100);
  return t("adultos.minijuegos.informe", { ...datos, raya: redondo(datos.raya), margen: redondo(ajustesRitmo.margen), rebote: redondo(ajustesRitmo.rebote), resta: redondo(ajustesRitmo.resta) });
}

/** Texto oculto común para el botón de salir cuando el juego se abre desde la colección. */
export const salirMinijuego = (amistoso: boolean) => t(amistoso ? "minijuegos.comun.salir.amigos.oculto" : "minijuegos.comun.salir.mapa.oculto");
