// BOCETO (issue 757): la 6-1 con un tramo de ratoncita, en el motor de verdad. No forma parte del juego.
import { useCallback, useState } from "react";
import { createRoot } from "react-dom/client";
import "../../src/styles.css";
import "../../src/interfaz.css";
import "./boceto.css";
import { GameCanvas } from "../../src/game/partida/GameCanvas";
import { useEfectos } from "../../src/game/comun/useSonidoJuego";
import { nivelRatoncita } from "./nivel";

const nada = () => {};
const quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

function Boceto() {
  const [entera, setEntera] = useState(false);
  const [intento, setIntento] = useState(0);
  const [fin, setFin] = useState(false);
  const playSound = useEfectos({ muted: false, effectsVolume: 70 });
  const empezar = useCallback((toda: boolean) => { setEntera(toda); setFin(false); setIntento((n) => n + 1); }, []);
  return <main className="app-shell is-game">
    <nav className="boceto-barra">
      <button type="button" onClick={() => empezar(false)}>Desde el caldero</button>
      <button type="button" onClick={() => empezar(true)}>La pantalla entera</button>
      <span>{fin ? "¡Has llegado a la bandera!" : "Flechas y espacio, o los botones"}</span>
    </nav>
    <section className="play-screen">
      <GameCanvas key={intento} level={nivelRatoncita(entera)} running={!fin} onLoseLife={nada} onComplete={() => setFin(true)} onBossEncounter={nada}
        onSecretExit={nada} onWaterExit={nada} onSnapshot={nada} playSound={playSound} reduceMotion={quieto} />
    </section>
  </main>;
}
createRoot(document.getElementById("root")!).render(<Boceto />);
