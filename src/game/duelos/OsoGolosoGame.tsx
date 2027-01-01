/** «El Oso Goloso» (reglas en `osoGoloso.ts`): el guardián de la isla de la abeja, al final de la B-3. Se juega con la partida de siempre, en su colmena. */
import "../../textos/zonas/minijuegos.oso";
import { useState } from "react";
import { GameCanvas } from "../partida/GameCanvas";
import type { DueloEnPartida } from "../partida/dueloEnPartida";
import { t } from "../../textos";
import { Boton, BotonControl } from "../../textos/Texto";
import { bossCatalog } from "./bosses";
import { useDuelo, type ModoDuelo, type PropsDueloConTraje } from "./duelo";
import { VentanasDuelo } from "./MarcoDuelo";
import { avanzarOso, colmenaDelOso, cosquillasDe, crearOso, PRACTICA, ROBOS_RETO, RONDAS } from "./osoGoloso";
import { drawAvisosOso, drawOsoGoloso } from "./osoGolosoPintura";
import { crearSonidoOso } from "./osoGolosoSonido";
import "./rataReina.css";

const RETRATO = bossCatalog["honey-bear"].assetPrefix, nada = () => {};
const TEXTOS = { nombre: "minijuegos.oso.titulo.rotulo", regla: "minijuegos.oso.regla.juntos", bravo: "minijuegos.oso.bravo.juntos", reto: "minijuegos.oso.reto.juntos", salir: "minijuegos.oso.salir.juntos" } as const;

export function OsoGolosoGame({ paused, muted, musicVolume, effectsVolume, reduceMotion, levelCompleted, traje, onAbandon, onWin, playSound, friendlyReplay }: PropsDueloConTraje) {
  const [hechas, setHechas] = useState(0);
  const [ganado, setGanado] = useState(false);
  const [reto, setReto] = useState(false);
  const duelo = useDuelo({ paused, muted, musicVolume, effectsVolume, ganado, crearSonido: crearSonidoOso });
  const { modo, jugando, sonar, setMostrarSalir } = duelo;

  /** Una partida nueva: `GameCanvas` la toma al montarse. */
  const montar = (practica: boolean): DueloEnPartida => {
    const oso = crearOso(practica);
    return {
      avanzar: ({ player, polen, delta, lanzar }) => {
        for (const suceso of polen ? avanzarOso(oso, player, polen, delta) : []) {
          sonar(suceso);
          if (suceso === "cosquillas") { setHechas(oso.cosquillas); lanzar(player.x + player.width / 2, player.y); }
          if (suceso === "gana") { setReto(!practica && oso.robos <= ROBOS_RETO); setGanado(true); }
        }
      },
      empujon: nada,
      dibujar: (context, vista, segundos) => drawOsoGoloso(context, oso, vista, segundos, reduceMotion),
      rotular: (context, vista, segundos) => drawAvisosOso(context, oso, vista, segundos),
    };
  };
  const [partida, setPartida] = useState(() => ({ vez: 0, enPartida: montar(true) }));
  const empezar = (nuevo: ModoDuelo) => {
    setPartida(({ vez }) => ({ vez: vez + 1, enPartida: montar(nuevo === "practica") }));
    setHechas(0); setGanado(false); setReto(false);
    duelo.empezar(nuevo);
  };

  return <section className="rata-juego" aria-label={t("minijuegos.oso.escena.oculto", { n: hechas, total: cosquillasDe(modo === "practica" ? PRACTICA : RONDAS) })}>
    <GameCanvas key={partida.vez} level={colmenaDelOso} traje={traje} duelo={partida.enPartida} running={jugando} reduceMotion={reduceMotion} playSound={playSound}
      onLoseLife={nada} onSnapshot={nada} onComplete={nada} onBossEncounter={nada} onSecretExit={nada} onWaterExit={nada}
      hud={<div className="hud-esquinas">
        <div className="hud-izquierda" />
        <div className="hud-centro">{modo === "practica" && <Boton className="boton-pequeno" clave="minijuegos.comun.duelo.termina.rotulo" onClick={duelo.dejar} />}</div>
        <div className="hud-derecha">{modo && <BotonControl className="hud-pausa" pictograma="pausa" etiqueta="partida.hud.pausa.oculto" onClick={() => setMostrarSalir(true)} />}</div>
      </div>} />
    {!paused && <VentanasDuelo id="oso" boss="honey-bear" duelo={duelo} textos={TEXTOS} reto={reto} levelCompleted={levelCompleted} friendlyReplay={friendlyReplay}
      retrato={<img className="rata-retrato" src={`${RETRATO}-0.webp`} alt="" />} premio={<img className="rata-retrato" src={`${RETRATO}-1.webp`} alt="" />}
      onEmpezar={empezar} onAbandon={onAbandon} onWin={onWin} playSound={playSound} />}
  </section>;
}
