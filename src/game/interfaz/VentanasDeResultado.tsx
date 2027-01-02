import { t } from "../../textos";
import { Boton, Texto } from "../../textos/Texto";
import { llegadasPorVer } from "../casa/casaRescate";
import { funciones } from "../comun/funciones";
import type { GameSnapshot, Level } from "../comun/types";
import { worldCatalog } from "../mapa/worldMapData";
import { MUNDO_DE_ISLA, type NivelResumen } from "../niveles/nivelesIndice";
import { VIDAS } from "../partida/partidaEstado";
import type { Progress } from "../progreso/progress";
import { GameAssetIcon } from "./GameAssetIcon";
import { Medalla, Ventana } from "./Ventana";

type PropsCompletada = {
  level: NivelResumen | Level;
  marcador: GameSnapshot;
  progress: Progress;
  sinCaer: boolean;
  invitacionFiesta: boolean;
  regaloNuevo: boolean;
  /** En una isla, si después de esta pantalla viene otra de la misma. */
  haySiguienteDeIsla: boolean;
  onSiguiente: () => void;
  onFiesta: () => void;
  onCasa: () => void;
  onMapa: () => void;
};

/** Pantalla terminada: trofeo o gatito, medallas, lo que se ha ganado y a dónde seguir. */
export function VentanaCompletada({ level, marcador, progress, sinCaer, invitacionFiesta, regaloNuevo, haySiguienteDeIsla, onSiguiente, onFiesta, onCasa, onMapa }: PropsCompletada) {
  const enIsla = Boolean(level.isla);
  return (
    <Ventana id="complete-title" titulo="ventanas.completada.titulo.rotulo" celebracion esperaMs={500} onClose={onMapa}
      botones={<>
        {invitacionFiesta && <Boton tipo="seguir" clave="ventanas.completada.fiesta.rotulo" data-gamepad-default onClick={onFiesta} />}
        {!invitacionFiesta && level.world !== 7 && (!enIsla || haySiguienteDeIsla) && <Boton tipo="seguir" clave="ventanas.completada.siguiente.rotulo" data-gamepad-default onClick={onSiguiente} />}
        {funciones.casa && (regaloNuevo || llegadasPorVer(progress.casa, progress.levelStats).includes(level.world)) && <Boton clave="ventanas.completada.casa.rotulo" onClick={onCasa} />}
        <Boton tipo={level.world === 7 || (enIsla && !haySiguienteDeIsla) ? "seguir" : "secundario"} clave="ventanas.completada.mapa.rotulo" data-gamepad-back onClick={onMapa} />
      </>}>
      <div className="ventana-dibujo">{level.boss ? <img className="completion-trophy" src="./assets/sprites/completion-trophy-v1.webp" alt={t("ventanas.completada.trofeo.oculto")} /> : <img className="completion-cat" src={(level.isla ? `./assets/sprites/world-cat-${MUNDO_DE_ISLA[level.isla.id]}-v1.webp` : worldCatalog.find((world) => world.id === level.world)?.catAsset) ?? "./assets/sprites/completion-cat-v1.webp"} alt={t("ventanas.completada.gatito.oculto")} />}</div>
      <div className="medallas" role="group" aria-label={t("ventanas.completada.medallas.oculto")}>
        <Medalla clave="ventanas.completada.meta.rotulo" conseguida />
        {level.items.some(({ kind }) => kind === "sticker") && <Medalla clave="ventanas.completada.pegatina.rotulo" conseguida={marcador.stickers.length > 0 || progress.stickers.includes(level.items.find((item) => item.kind === "sticker")?.id ?? "")} />}
        <Medalla clave="ventanas.completada.sinCaer.rotulo" conseguida={sinCaer} />
      </div>
      {marcador.stickers.length > 0 && <div className="rotulo-con-frase"><p className="texto-noa"><Texto clave="ventanas.completada.insignia.rotulo" /></p><p className="juntos">{t("ventanas.completada.insignia.juntos", { n: marcador.stickers.length })}</p></div>}
      <p className="juntos">{t("ventanas.completada.manzanas.juntos", { n: marcador.apples })} {t(level.world === 7 ? "ventanas.completada.reina.juntos" : level.boss ? "ventanas.completada.guardian.juntos" : enIsla ? "ventanas.completada.isla.juntos" : "ventanas.completada.siguienteAventura.juntos")}</p>
      {regaloNuevo && <div className="rotulo-con-frase aviso-regalo"><i className="dibujo-regalo" aria-hidden="true" /><p className="texto-noa"><Texto clave="ventanas.completada.regalo.rotulo" /></p><p className="juntos">{t("ventanas.completada.regalo.juntos")}</p></div>}
      {invitacionFiesta && <p className="juntos">{t("ventanas.completada.fiesta.juntos")}</p>}
      {!invitacionFiesta && level.world !== 7 && level.route?.nextLabel && <p className="juntos">{level.route.nextLabel}</p>}
    </Ventana>
  );
}

/** Se han acabado las vidas: otra vez o al mapa. */
export function VentanaOtraOportunidad({ onOtraVez, onMapa }: { onOtraVez: () => void; onMapa: () => void }) {
  return (
    <Ventana id="gameover-title" titulo="ventanas.otraOportunidad.titulo.rotulo" esperaMs={500} onClose={onMapa}
      botones={<>
        <Boton tipo="seguir" clave="ventanas.otraOportunidad.otraVez.rotulo" data-gamepad-default onClick={onOtraVez} />
        <Boton clave="ventanas.otraOportunidad.mapa.rotulo" data-gamepad-back onClick={onMapa} />
      </>}>
      <div className="ventana-dibujo corazones" aria-hidden="true">{Array.from({ length: VIDAS }, (_, vida) => <GameAssetIcon key={vida} kind="heart" />)}</div>
      <p className="juntos">{t("ventanas.otraOportunidad.vidas.juntos")}</p>
    </Ventana>
  );
}

/** El final de la aventura. */
export function VentanaFinal({ onMapa, onInicio }: { onMapa: () => void; onInicio: () => void }) {
  return (
    <Ventana id="finished-title" titulo="ventanas.final.titulo.rotulo" className="finale" celebracion esperaMs={500} onClose={onMapa}
      botones={<>
        <Boton tipo="seguir" clave="ventanas.final.mapa.rotulo" data-gamepad-default onClick={onMapa} />
        <Boton clave="ventanas.final.inicio.rotulo" data-gamepad-back onClick={onInicio} />
      </>}>
      <div className="ventana-dibujo cat-party" aria-hidden="true">
        <img src="./assets/sprites/world-cat-1-v1.webp" alt="" />
        <GameAssetIcon kind="apple" />
        <img src="./assets/sprites/world-cat-2-v1.webp" alt="" />
        <img className="party-yarn" src={"./assets/sprites/yarn-ball-v1.webp"} alt="" />
        <img src="./assets/sprites/world-cat-6-v1.webp" alt="" />
      </div>
      <p className="juntos">{t("ventanas.final.amigos.juntos")}</p>
    </Ventana>
  );
}
