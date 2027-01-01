/** «La foca de la pelota» (reglas en `focaPelota.ts`): la guardiana de la isla de la pingüina, al final de la H-3. Se juega con la partida de siempre, en su charca. */
import "../../textos/zonas/minijuegos.foca";
import { useState } from "react";
import { GameCanvas } from "../partida/GameCanvas";
import type { DueloEnPartida } from "../partida/dueloEnPartida";
import { t } from "../../textos";
import { Boton, BotonControl } from "../../textos/Texto";
import { bossCatalog } from "./bosses";
import { useDuelo, type ModoDuelo, type PropsDueloConTraje } from "./duelo";
import { VentanasDuelo } from "./MarcoDuelo";
import { avanzarFoca, cabezazosDe, CAIDAS_RETO, charcaDeLaFoca, crearFoca, pinchar, PRACTICA, RONDAS } from "./focaPelota";
import { drawAvisosFoca, drawFoca } from "./focaPelotaPintura";
import { crearSonidoFoca } from "./focaPelotaSonido";
import "./rataReina.css";

const RETRATO = bossCatalog["ball-seal"].assetPrefix, nada = () => {};
const TEXTOS = { nombre: "minijuegos.foca.titulo.rotulo", regla: "minijuegos.foca.regla.juntos", bravo: "minijuegos.foca.bravo.juntos", reto: "minijuegos.foca.reto.juntos", salir: "minijuegos.foca.salir.juntos" } as const;

export function FocaPelotaGame({ paused, muted, musicVolume, effectsVolume, reduceMotion, levelCompleted, traje, onAbandon, onWin, playSound, friendlyReplay }: PropsDueloConTraje) {
  const [hechas, setHechas] = useState(0);
  const [ganado, setGanado] = useState(false);
  const [reto, setReto] = useState(false);
  const duelo = useDuelo({ paused, muted, musicVolume, effectsVolume, ganado, crearSonido: crearSonidoFoca });
  const { modo, jugando, sonar, setMostrarSalir } = duelo;

  /** Una partida nueva: `GameCanvas` la toma al montarse. */
  const montar = (practica: boolean): DueloEnPartida => {
    const foca = crearFoca(practica);
    return {
      avanzar: ({ player, enemies, mar, delta, lanzar }) => {
        for (const suceso of mar ? avanzarFoca(foca, player, mar, delta, enemies) : []) {
          sonar(suceso);
          if (suceso === "cabezazo") { setHechas(foca.cabezazos); lanzar(player.x + player.width / 2, player.y); }
          if (suceso === "gana") { setReto(!practica && foca.caidas <= CAIDAS_RETO); setGanado(true); }
        }
      },
      empujon: () => { pinchar(foca); sonar("pincha"); },
      dibujar: (context, vista, segundos) => drawFoca(context, foca, vista, segundos, reduceMotion),
      rotular: (context, vista, segundos) => drawAvisosFoca(context, foca, vista, segundos, reduceMotion),
    };
  };
  const [partida, setPartida] = useState(() => ({ vez: 0, enPartida: montar(true) }));
  const empezar = (nuevo: ModoDuelo) => {
    setPartida(({ vez }) => ({ vez: vez + 1, enPartida: montar(nuevo === "practica") }));
    setHechas(0); setGanado(false); setReto(false);
    duelo.empezar(nuevo);
  };

  return <section className="rata-juego" aria-label={t("minijuegos.foca.escena.oculto", { n: hechas, total: cabezazosDe(modo === "practica" ? PRACTICA : RONDAS) })}>
    <GameCanvas key={partida.vez} level={charcaDeLaFoca} traje={traje} duelo={partida.enPartida} running={jugando} reduceMotion={reduceMotion} playSound={playSound}
      onLoseLife={nada} onSnapshot={nada} onComplete={nada} onBossEncounter={nada} onSecretExit={nada} onWaterExit={nada}
      hud={<div className="hud-esquinas">
        <div className="hud-izquierda" />
        <div className="hud-centro">{modo === "practica" && <Boton className="boton-pequeno" clave="minijuegos.comun.duelo.termina.rotulo" onClick={duelo.dejar} />}</div>
        <div className="hud-derecha">{modo && <BotonControl className="hud-pausa" pictograma="pausa" etiqueta="partida.hud.pausa.oculto" onClick={() => setMostrarSalir(true)} />}</div>
      </div>} />
    {!paused && <VentanasDuelo id="foca" boss="ball-seal" duelo={duelo} textos={TEXTOS} reto={reto} levelCompleted={levelCompleted} friendlyReplay={friendlyReplay}
      retrato={<img className="rata-retrato" src={`${RETRATO}-0.webp`} alt="" />} premio={<img className="rata-retrato" src={`${RETRATO}-1.webp`} alt="" />}
      onEmpezar={empezar} onAbandon={onAbandon} onWin={onWin} playSound={playSound} />}
  </section>;
}
