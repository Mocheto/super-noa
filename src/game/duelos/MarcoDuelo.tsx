import type { ReactNode } from "react";
import { t, type ClaveTexto } from "../../textos";
import { Boton, BotonControl, Texto } from "../../textos/Texto";
import { bossCatalog } from "./bosses";
import { Dialog } from "../interfaz/Dialog";
import type { Duelo, ModoDuelo, PropsDuelo } from "./duelo";
import { PantallaPrevia, ResultadoMinijuego } from "../minijuegos/minijuegoComun";
import type { BossId } from "../comun/types";
import { Ventana } from "../interfaz/Ventana";
import "./duelo.css";

type PropsVentanas = Pick<PropsDuelo, "levelCompleted" | "onAbandon" | "onWin" | "playSound" | "friendlyReplay"> & {
  /** Prefijo de sus clases y de los identificadores de sus ventanas. */
  id: string;
  boss: BossId;
  duelo: Duelo;
  textos: { nombre: ClaveTexto; regla: ClaveTexto; bravo: ClaveTexto; reto: ClaveTexto; salir: ClaveTexto };
  /** El guardián en la previa y lo que se ve al ganar. */
  retrato: ReactNode;
  premio: ReactNode;
  /** Ha conseguido además el reto del guardián. */
  reto: boolean;
  onEmpezar: (modo: ModoDuelo) => void;
};

type Props = PropsVentanas & {
  onDejar: () => void;
  /** El mando mueve los botones (y no el juego). Por defecto, siempre que no se esté jugando. */
  mandoEnBotones?: boolean;
  /** Botones propios del juego, junto a la pausa. */
  controles?: ReactNode;
  /** La escena, dentro de su marco. */
  children: ReactNode;
};

/** El armazón de un duelo de una escena (issue 697): la escena, la pausa, la previa, el resultado y la ventana de salir. */
export function MarcoDuelo({ mandoEnBotones, controles, children, onDejar, ...ventanas }: Props) {
  const { id, duelo, textos } = ventanas;
  const { modo, jugando, setMostrarSalir } = duelo;
  return <>
    <Dialog labelledBy={`${id}-titulo`} backdropClassName="boss-backdrop" className={`boss-battle duelo-juego ${id}-juego`} gamepad={mandoEnBotones ?? !jugando}>
      <h2 id={`${id}-titulo`} className="sr-only"><Texto clave={textos.nombre} /></h2>
      {children}
      {modo && <div className="duelo-controles">
        <BotonControl className="duelo-pausa" pictograma="pausa" etiqueta="partida.hud.pausa.oculto" onClick={() => setMostrarSalir(true)} />
        {modo === "practica" && <Boton clave="minijuegos.comun.duelo.termina.rotulo" onClick={onDejar} />}
        {controles}
      </div>}
    </Dialog>

    <VentanasDuelo {...ventanas} />
  </>;
}

/** Las ventanas de un duelo sin su marco (también para el que se juega dentro de la partida): la previa, el resultado y la de salir. */
export function VentanasDuelo({ id, boss, duelo, textos, retrato, premio, reto, levelCompleted, friendlyReplay = false, onEmpezar, onAbandon, onWin, playSound }: PropsVentanas) {
  const { modo, ganado, practicado, mostrarSalir, setMostrarSalir } = duelo;
  const salir = () => friendlyReplay && !modo ? onAbandon() : setMostrarSalir(true);
  return <>
    {!modo && !mostrarSalir && <PantallaPrevia id={`${id}-previa`} nombre={textos.nombre} guardian={retrato}
      regla={`${t(textos.regla)} ${bossCatalog[boss].challenge.label}`}
      practicaPrimero={!levelCompleted && !friendlyReplay && !practicado}
      onPracticar={() => onEmpezar("practica")} onJugar={() => onEmpezar("juego")} onSalir={salir} />}

    {ganado && !mostrarSalir && <ResultadoMinijuego id={`${id}-resultado`} titulo="minijuegos.comun.duelo.bravo.rotulo" gano onSalir={salir}
      dibujo={premio} frase={t(reto ? textos.reto : textos.bravo)}
      botones={<>
        {modo === "juego" && <Boton tipo="seguir" clave={friendlyReplay ? "minijuegos.comun.duelo.amigos.rotulo" : "minijuegos.comun.duelo.sigue.rotulo"} data-gamepad-default
          onClick={() => { playSound("goal"); onWin(reto); }} />}
        {modo === "practica" && <Boton tipo="jugar" clave="minijuegos.comun.previa.jugar.rotulo" data-gamepad-default onClick={() => onEmpezar("juego")} />}
        <Boton clave="minijuegos.comun.duelo.otraVez.rotulo" onClick={() => onEmpezar(modo ?? "juego")} />
      </>} />}

    {mostrarSalir && <Ventana id={`${id}-salir`} titulo={modo ? "partida.pausa.titulo.rotulo" : "minijuegos.comun.duelo.salir.rotulo"} onClose={() => setMostrarSalir(false)}
      botones={<>
        <Boton tipo="seguir" clave="minijuegos.comun.duelo.sigue.rotulo" data-gamepad-default data-gamepad-back onClick={() => setMostrarSalir(false)} />
        <Boton clave={friendlyReplay ? "minijuegos.comun.duelo.amigos.rotulo" : "minijuegos.comun.duelo.mapa.rotulo"} onClick={onAbandon} />
      </>}>
      <p className="juntos">{t(textos.salir)}</p>
    </Ventana>}
  </>;
}
