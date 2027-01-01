/** «Pilla a la rata en el queso» (reglas en `rataReina.ts`): el duelo de la Rata Reina en la R-3. Se juega con la partida de siempre, montada sobre el queso gigante. */
import "../../textos/zonas/minijuegos.rata";
import { useState } from "react";
import { GameCanvas } from "../partida/GameCanvas";
import type { DueloEnPartida } from "../partida/dueloEnPartida";
import { t, type ClaveTexto } from "../../textos";
import { Boton, BotonControl, Texto } from "../../textos/Texto";
import { bossCatalog } from "./bosses";
import { useAviso, useDuelo, type ModoDuelo, type PropsDueloConTraje } from "./duelo";
import { VentanasDuelo } from "./MarcoDuelo";
import { avanzarRata, crearRata, EMPUJONES_RETO, escondites, llevarErizo, PARTES, PRACTICA, quesoDeLaReina } from "./rataReina";
import { drawReinaRata } from "./rataReinaPintura";
import { crearSonidoRata } from "./rataReinaSonido";
import "./rataReina.css";

const RETRATO = bossCatalog["rat-queen"].assetPrefix, nada = () => {};
const TEXTOS = { nombre: "minijuegos.rata.titulo.rotulo", regla: "minijuegos.rata.regla.juntos", bravo: "minijuegos.rata.bravo.juntos", reto: "minijuegos.rata.reto.juntos", salir: "minijuegos.rata.salir.juntos" } as const;

export function RataReinaGame({ paused, muted, musicVolume, effectsVolume, reduceMotion, levelCompleted, traje, onAbandon, onWin, playSound, friendlyReplay }: PropsDueloConTraje) {
  const [pillada, setPillada] = useState(0);
  const [ganado, setGanado] = useState(false);
  const [reto, setReto] = useState(false);
  const [aviso, setAviso] = useAviso<ClaveTexto>(1300);
  const duelo = useDuelo({ paused, muted, musicVolume, effectsVolume, ganado, crearSonido: crearSonidoRata });
  const { modo, jugando, sonar, setMostrarSalir } = duelo;

  /** Una partida nueva: `GameCanvas` la toma al montarse. */
  const montar = (practica: boolean): DueloEnPartida => {
    const rata = crearRata(escondites[0], practica ? PRACTICA : PARTES), { quesos } = quesoDeLaReina.isla!;
    let empujones = 0;
    return {
      avanzar: ({ player, enemies, roer, comido, delta, lanzar }) => {
        const suceso = avanzarRata(rata, player, quesos, escondites, roer, comido, delta);
        for (const erizo of enemies) llevarErizo(rata, erizo, player.x);
        if (suceso === "pillada") {
          sonar("pillada"); setPillada(rata.pillada); setAviso("minijuegos.rata.aviso.pillada.rotulo");
          lanzar(quesos[rata.celda].x + 24, quesos[rata.celda].y + 10);
        } else if (suceso === "huye") {
          sonar("huye");
          if (rata.huidas) setAviso("minijuegos.rata.aviso.huye.rotulo");
        } else if (suceso === "gana") { sonar("gana"); setReto(!practica && empujones <= EMPUJONES_RETO); setGanado(true); }
      },
      empujon: () => { empujones += 1; sonar("empujon"); },
      dibujar: (context, zona, segundos) => drawReinaRata(context, quesos, rata, zona, segundos),
    };
  };
  const [partida, setPartida] = useState(() => ({ vez: 0, enPartida: montar(true) }));
  const empezar = (nuevo: ModoDuelo) => {
    setPartida(({ vez }) => ({ vez: vez + 1, enPartida: montar(nuevo === "practica") }));
    setPillada(0); setGanado(false); setReto(false); setAviso(null);
    duelo.empezar(nuevo);
  };

  return <section className="rata-juego" aria-label={t("minijuegos.rata.escena.oculto", { n: pillada, total: modo === "practica" ? PRACTICA.length : PARTES.length })}>
    <GameCanvas key={partida.vez} level={quesoDeLaReina} traje={traje} duelo={partida.enPartida} running={jugando} reduceMotion={reduceMotion} playSound={playSound}
      onLoseLife={nada} onSnapshot={nada} onComplete={nada} onBossEncounter={nada} onSecretExit={nada} onWaterExit={nada}
      hud={<div className="hud-esquinas">
        <div className="hud-izquierda" />
        <div className="hud-centro">{modo === "practica" && <Boton className="boton-pequeno" clave="minijuegos.comun.duelo.termina.rotulo" onClick={duelo.dejar} />}</div>
        <div className="hud-derecha">{modo && <BotonControl className="hud-pausa" pictograma="pausa" etiqueta="partida.hud.pausa.oculto" onClick={() => setMostrarSalir(true)} />}</div>
      </div>} />
    {aviso && jugando && <span className="rata-rotulo" role="status"><Texto clave={aviso} /></span>}
    {!paused && <VentanasDuelo id="rata" boss="rat-queen" duelo={duelo} textos={TEXTOS} reto={reto} levelCompleted={levelCompleted} friendlyReplay={friendlyReplay}
      retrato={<img className="rata-retrato" src={`${RETRATO}-0.webp`} alt="" aria-hidden="true" />} premio={<img className="rata-retrato" src={`${RETRATO}-1.webp`} alt="" aria-hidden="true" />}
      onEmpezar={empezar} onAbandon={onAbandon} onWin={onWin} playSound={playSound} />}
  </section>;
}
