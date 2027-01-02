/** «La tortuga que es la isla» (reglas en `tortuga.ts`): la guardiana de la isla final, al final de la Z-5. Se juega con la partida de siempre, cambiando de animal. */
import "../../textos/zonas/minijuegos.tortuga";
import { useState } from "react";
import { GameCanvas } from "../partida/GameCanvas";
import type { DueloEnPartida } from "../partida/dueloEnPartida";
import { t } from "../../textos";
import { Boton, BotonControl } from "../../textos/Texto";
import { bossCatalog } from "./bosses";
import { useDuelo, type ModoDuelo, type PropsDueloConTraje } from "./duelo";
import { VentanasDuelo } from "./MarcoDuelo";
import { animalQuePide, avanzarTortuga, crearTortuga, EMPUJONES_RETO, molestiasDe, playaDeLaTortuga, PRACTICA, RONDAS } from "./tortuga";
import { drawAvisosTortuga, drawTortuga } from "./tortugaPintura";
import { crearSonidoTortuga } from "./tortugaSonido";
import "./rataReina.css";

const RETRATO = bossCatalog["island-turtle"].assetPrefix, nada = () => {};
const TEXTOS = { nombre: "minijuegos.tortuga.titulo.rotulo", regla: "minijuegos.tortuga.regla.juntos", bravo: "minijuegos.tortuga.bravo.juntos", reto: "minijuegos.tortuga.reto.juntos", salir: "minijuegos.tortuga.salir.juntos" } as const;

export function TortugaGame({ paused, muted, musicVolume, effectsVolume, reduceMotion, levelCompleted, traje, onAbandon, onWin, playSound, friendlyReplay }: PropsDueloConTraje) {
  const [hechas, setHechas] = useState(0);
  const [ganado, setGanado] = useState(false);
  const [reto, setReto] = useState(false);
  const duelo = useDuelo({ paused, muted, musicVolume, effectsVolume, ganado, crearSonido: crearSonidoTortuga });
  const { modo, jugando, sonar, setMostrarSalir } = duelo;

  /** Una partida nueva: `GameCanvas` la toma al montarse. */
  const montar = (practica: boolean): DueloEnPartida => {
    const tortuga = crearTortuga(practica);
    return {
      avanzar: (mundo) => {
        for (const suceso of avanzarTortuga(tortuga, mundo)) {
          sonar(suceso);
          if (suceso === "quita") { setHechas(tortuga.hechas); mundo.lanzar(mundo.player.x + mundo.player.width / 2, mundo.player.y); }
          if (suceso === "gana") { setReto(!practica && tortuga.empujones <= EMPUJONES_RETO); setGanado(true); }
        }
      },
      empujon: () => { tortuga.empujones += 1; sonar("pincha"); },
      dibujar: (context, vista, segundos) => drawTortuga(context, tortuga, vista, segundos, reduceMotion),
      rotular: (context, vista, segundos) => drawAvisosTortuga(context, tortuga, vista, segundos, reduceMotion),
      pide: () => animalQuePide(tortuga),
    };
  };
  const [partida, setPartida] = useState(() => ({ vez: 0, enPartida: montar(true) }));
  const empezar = (nuevo: ModoDuelo) => {
    setPartida(({ vez }) => ({ vez: vez + 1, enPartida: montar(nuevo === "practica") }));
    setHechas(0); setGanado(false); setReto(false);
    duelo.empezar(nuevo);
  };

  return <section className="rata-juego" aria-label={t("minijuegos.tortuga.escena.oculto", { n: hechas, total: molestiasDe(modo === "practica" ? PRACTICA : RONDAS) })}>
    <GameCanvas key={partida.vez} level={playaDeLaTortuga} traje={traje} duelo={partida.enPartida} running={jugando} reduceMotion={reduceMotion} playSound={playSound}
      onLoseLife={nada} onSnapshot={nada} onComplete={nada} onBossEncounter={nada} onSecretExit={nada} onWaterExit={nada}
      hud={<div className="hud-esquinas">
        <div className="hud-izquierda" />
        <div className="hud-centro">{modo === "practica" && <Boton className="boton-pequeno" clave="minijuegos.comun.duelo.termina.rotulo" onClick={duelo.dejar} />}</div>
        <div className="hud-derecha">{modo && <BotonControl className="hud-pausa" pictograma="pausa" etiqueta="partida.hud.pausa.oculto" onClick={() => setMostrarSalir(true)} />}</div>
      </div>} />
    {!paused && <VentanasDuelo id="tortuga" boss="island-turtle" duelo={duelo} textos={TEXTOS} reto={reto} levelCompleted={levelCompleted} friendlyReplay={friendlyReplay}
      retrato={<img className="rata-retrato" src={`${RETRATO}-0.webp`} alt="" />} premio={<img className="rata-retrato" src={`${RETRATO}-1.webp`} alt="" />}
      onEmpezar={empezar} onAbandon={onAbandon} onWin={onWin} playSound={playSound} />}
  </section>;
}
