/** «El dragón resfriado» (reglas en `dragonResfriado.ts`): el guardián de la isla de la dragoncita, al final de la D-3. Se juega con la partida de siempre, en su cueva. */
import "../../textos/zonas/minijuegos.dragon";
import { useState } from "react";
import { GameCanvas } from "../partida/GameCanvas";
import type { DueloEnPartida } from "../partida/dueloEnPartida";
import { t } from "../../textos";
import { Boton, BotonControl } from "../../textos/Texto";
import { bossCatalog } from "./bosses";
import { useDuelo, type ModoDuelo, type PropsDueloConTraje } from "./duelo";
import { VentanasDuelo } from "./MarcoDuelo";
import { avanzarDragon, BOCADOS, crearDragon, cuevaDelDragon, PILLADAS_RETO, PRACTICA, puntaDeBoca } from "./dragonResfriado";
import { drawAvisosDragon, drawDragonResfriado } from "./dragonResfriadoPintura";
import { crearSonidoDragon } from "./dragonResfriadoSonido";
import "./rataReina.css";

const RETRATO = bossCatalog["cold-dragon"].assetPrefix, nada = () => {};
const TEXTOS = { nombre: "minijuegos.dragon.titulo.rotulo", regla: "minijuegos.dragon.regla.juntos", bravo: "minijuegos.dragon.bravo.juntos", reto: "minijuegos.dragon.reto.juntos", salir: "minijuegos.dragon.salir.juntos" } as const;

export function DragonResfriadoGame({ paused, muted, musicVolume, effectsVolume, reduceMotion, levelCompleted, traje, onAbandon, onWin, playSound, friendlyReplay }: PropsDueloConTraje) {
  const [comidos, setComidos] = useState(0);
  const [ganado, setGanado] = useState(false);
  const [reto, setReto] = useState(false);
  const duelo = useDuelo({ paused, muted, musicVolume, effectsVolume, ganado, crearSonido: crearSonidoDragon });
  const { modo, jugando, sonar, setMostrarSalir } = duelo;

  /** Una partida nueva: `GameCanvas` la toma al montarse. */
  const montar = (practica: boolean): DueloEnPartida => {
    const dragon = crearDragon(practica);
    let pilladas = 0;
    return {
      avanzar: ({ player, volcan, delta, lanzar }) => {
        for (const suceso of volcan ? avanzarDragon(dragon, player, volcan, delta) : []) {
          sonar(suceso);
          if (suceso === "pillada") pilladas += 1;
          if (suceso === "traga") { setComidos(dragon.comidos); lanzar(puntaDeBoca(dragon).x, dragon.boca); }
          if (suceso === "gana") { setReto(!practica && pilladas <= PILLADAS_RETO); setGanado(true); }
        }
      },
      empujon: nada,
      dibujar: (context, vista, segundos) => drawDragonResfriado(context, dragon, vista, segundos, reduceMotion),
      rotular: (context, vista, segundos) => drawAvisosDragon(context, dragon, vista, segundos),
    };
  };
  const [partida, setPartida] = useState(() => ({ vez: 0, enPartida: montar(true) }));
  const empezar = (nuevo: ModoDuelo) => {
    setPartida(({ vez }) => ({ vez: vez + 1, enPartida: montar(nuevo === "practica") }));
    setComidos(0); setGanado(false); setReto(false);
    duelo.empezar(nuevo);
  };

  return <section className="rata-juego" aria-label={t("minijuegos.dragon.escena.oculto", { n: comidos, total: modo === "practica" ? PRACTICA.length : BOCADOS.length })}>
    <GameCanvas key={partida.vez} level={cuevaDelDragon} traje={traje} duelo={partida.enPartida} running={jugando} reduceMotion={reduceMotion} playSound={playSound}
      onLoseLife={nada} onSnapshot={nada} onComplete={nada} onBossEncounter={nada} onSecretExit={nada} onWaterExit={nada}
      hud={<div className="hud-esquinas">
        <div className="hud-izquierda" />
        <div className="hud-centro">{modo === "practica" && <Boton className="boton-pequeno" clave="minijuegos.comun.duelo.termina.rotulo" onClick={duelo.dejar} />}</div>
        <div className="hud-derecha">{modo && <BotonControl className="hud-pausa" pictograma="pausa" etiqueta="partida.hud.pausa.oculto" onClick={() => setMostrarSalir(true)} />}</div>
      </div>} />
    {!paused && <VentanasDuelo id="dragon" boss="cold-dragon" duelo={duelo} textos={TEXTOS} reto={reto} levelCompleted={levelCompleted} friendlyReplay={friendlyReplay}
      retrato={<img className="rata-retrato" src={`${RETRATO}-0.webp`} alt="" />} premio={<img className="rata-retrato" src={`${RETRATO}-1.webp`} alt="" />}
      onEmpezar={empezar} onAbandon={onAbandon} onWin={onWin} playSound={playSound} />}
  </section>;
}
