import { lazy, Suspense, type Dispatch, type SetStateAction } from "react";
import type { BossDefinition } from "../duelos/bosses";
import { AlbumPegatinas } from "./AlbumPegatinas";
import { Dialog } from "./Dialog";
import { funciones } from "../comun/funciones";
import type { NivelResumen } from "../niveles/nivelesIndice";
import type { Progress } from "../progreso/progress";
import type { StickerDefinition } from "../progreso/stickers";
import { worldArtwork, worldCatalog } from "../mapa/worldMapData";
import { puntos, sinPictogramas, t } from "../../textos";
import { Boton, BotonControl, PalabraConDibujo, Texto } from "../../textos/Texto";

/** Las fotos de la casa van en su propio trozo; se adelantan desde el mapa (`ventanasDiferidas.ts`). */
export const cargarFotosCasa = () => import("../casa/FotosCasa");
const FotosCasa = lazy(() => cargarFotosCasa().then((module) => ({ default: module.FotosCasa })));

export type CollectionTab = "stickers" | "bosses" | "memories" | "photos";
export type JefeDelAlbum = { level: NivelResumen; index: number; boss: BossDefinition };
export type RecuerdoDeMundo = { complete: number; total: number; stickers: number; stickerTotal: number; flawless: number; bossFriend: boolean; remembered: boolean };

type Props = {
  progress: Progress;
  collectionTab: CollectionTab;
  albumStickers: readonly StickerDefinition[];
  albumHints: string[];
  setAlbumHints: Dispatch<SetStateAction<string[]>>;
  bossLevels: readonly JefeDelAlbum[];
  knownBosses: number;
  worldProgress: Record<number, RecuerdoDeMundo>;
  onTab: (pestana: CollectionTab) => void;
  onReplayBoss: (index: number) => void;
  onClose: () => void;
};

/** El álbum: pegatinas con sus pistas, jefes con su revancha, postales de los mundos y fotos de la casa. */
export function VentanaAlbum({ progress, collectionTab, albumStickers, albumHints, setAlbumHints, bossLevels, knownBosses, worldProgress, onTab, onReplayBoss, onClose }: Props) {
  return (
    <Dialog labelledBy="album-title" className={`game-modal album-modal ventana-coleccion${collectionTab === "stickers" ? " con-paginas" : ""}`} onClose={onClose}>
      <BotonControl className="ventana-cerrar" pictograma="cerrar" etiqueta="coleccion.cerrar.oculto" data-gamepad-back onClick={onClose} />
      <h2 id="album-title" className="ventana-cinta texto-noa titulo pictograma-doble"><Texto clave={collectionTab === "stickers" ? "coleccion.titulo.pegatinas.rotulo" : collectionTab === "bosses" ? "coleccion.titulo.jefes.rotulo" : collectionTab === "photos" ? "coleccion.titulo.fotos.rotulo" : "coleccion.titulo.postales.rotulo"} /></h2>
      <div className="collection-tabs" aria-label={t("coleccion.grupo.oculto")}>
        <button className={`pestana texto-noa ${collectionTab === "stickers" ? "is-active" : ""}`} type="button" aria-pressed={collectionTab === "stickers"} aria-label={sinPictogramas(t("coleccion.pestana.pegatinas.rotulo"))} onClick={() => onTab("stickers")}><PalabraConDibujo clave="coleccion.pestana.pegatinas.rotulo" /></button>
        <button className={`pestana texto-noa ${collectionTab === "bosses" ? "is-active" : ""}`} type="button" aria-pressed={collectionTab === "bosses"} aria-label={sinPictogramas(t("coleccion.pestana.jefes.rotulo"))} onClick={() => onTab("bosses")}><PalabraConDibujo clave="coleccion.pestana.jefes.rotulo" /></button>
        <button className={`pestana texto-noa ${collectionTab === "memories" ? "is-active" : ""}`} type="button" aria-pressed={collectionTab === "memories"} aria-label={sinPictogramas(t("coleccion.pestana.postales.rotulo"))} onClick={() => onTab("memories")}><PalabraConDibujo clave="coleccion.pestana.postales.rotulo" /></button>
        {funciones.casa && progress.casa && <button className={`pestana texto-noa ${collectionTab === "photos" ? "is-active" : ""}`} type="button" aria-pressed={collectionTab === "photos"} aria-label={sinPictogramas(t("coleccion.pestana.fotos.rotulo"))} onClick={() => onTab("photos")}><PalabraConDibujo clave="coleccion.pestana.fotos.rotulo" /></button>}
      </div>
      {collectionTab === "photos" ? <Suspense fallback={<p className="lazy-loading" role="status"><Texto clave="partida.hud.cargando.rotulo" /></p>}><FotosCasa fotos={progress.casa?.fotos ?? []} /></Suspense> : collectionTab === "stickers" ? <>
        <p className="juntos">{t(progress.secretUnlocked ? "coleccion.pegatinas.introConSecreto.juntos" : "coleccion.pegatinas.introSinSecreto.juntos")}</p>
        <AlbumPegatinas progress={progress} albumStickers={albumStickers} albumHints={albumHints} setAlbumHints={setAlbumHints} />
      </> : collectionTab === "bosses" ? <>
        <p className="juntos">{t("coleccion.jefes.intro.juntos")}</p>
        <div className="boss-friends-grid">
          {bossLevels.map(({ level, index, boss }) => {
            const known = Boolean(progress.levelStats[level.id]?.completed);
            const challengeDone = Boolean(progress.bossChallenges[level.boss ?? ""]);
            return (
              <article className={`boss-friend-card ${known ? "is-friend" : "is-mystery"} ${challengeDone ? "has-challenge-frame" : ""}`} key={level.id}>
                <span className="boss-friend-world">{level.isla ? <Texto clave="coleccion.jefes.isla.rotulo" /> : level.world === 7 ? (progress.secretUnlocked ? <Texto clave="mapa.mundo.secreto.rotulo" /> : <Texto clave="coleccion.jefes.misterioso.rotulo" />) : level.world === 8 ? <Texto clave="mapa.mundo.agua.rotulo" /> : <Texto clave="mapa.mundo.numero.rotulo" variables={{ n: level.world }} />}</span>
                <div className="boss-friend-portrait" aria-hidden="true">
                  {known ? boss.assetAtlas
                    ? <span className={`boss-friend-atlas ${level.boss === "santa-claus" ? "boss-friend-atlas-santa" : ""}`} style={{ backgroundImage: `url("${boss.assetAtlas}")` }} />
                    : <img src={`${boss.assetPrefix}-0.webp`} alt="" />
                    : <span className="boss-mystery-shape">?</span>}
                </div>
                <strong className="texto-noa pequeno" aria-label={known ? undefined : t("coleccion.jefes.porDescubrir.oculto")}>{known ? boss.name : <Texto clave="coleccion.jefes.porDescubrir.rotulo" />}</strong>
                {known ? <>{challengeDone ? <small className="challenge-frame-label"><Texto clave="coleccion.jefes.marco.rotulo" /></small> : <small><Texto clave="coleccion.jefes.retoPendiente.rotulo" /> {boss.challenge.label}</small>}<Boton tipo="seguir" className="boton-pequeno" clave="coleccion.jefes.jugarOtraVez.rotulo" onClick={() => onReplayBoss(index)} /></> : <small className="juntos">{t("coleccion.jefes.conocer.juntos")}</small>}
              </article>
            );
          })}
        </div>
        <p className="album-progress texto-noa pequeno" aria-label={t("coleccion.jefes.progreso.oculto", { n: knownBosses, total: bossLevels.length })}><Texto clave="coleccion.jefes.progreso.rotulo" variables={{ n: knownBosses, total: bossLevels.length }} /></p>
      </> : <>
        <p className="juntos">{t("coleccion.postales.intro.juntos")}</p>
        <div className="memory-grid">
          {worldCatalog.map((world) => {
            const memory = worldProgress[world.id];
            return (
              <article className={`memory-card world-${world.id} ${memory.remembered ? "is-remembered" : "is-locked"}`} key={world.id}>
                <img className="memory-world-art" src={worldArtwork(world.id)} alt="" aria-hidden="true" />
                <div className="memory-content">
                  <span>{world.id === 7 ? <Texto clave="mapa.mundo.secreto.rotulo" /> : world.id === 8 ? <Texto clave="mapa.mundo.agua.rotulo" /> : <Texto clave="mapa.mundo.numero.rotulo" variables={{ n: world.id }} />}</span>
                  {memory.remembered ? <><img className="memory-cat" src={world.catAsset} alt={t("coleccion.postales.gatito.oculto", { gato: world.cat, mundo: world.name })} /><strong>{world.cat}</strong><small>{world.name}</small><em aria-label={t("coleccion.postales.medallas.oculto", { n: memory.complete + memory.stickers + memory.flawless })}><Texto clave="coleccion.postales.medallas.rotulo" variables={{ n: memory.complete + memory.stickers + memory.flawless }} /></em></> : <><b className="memory-lock">?</b><strong aria-label={t("coleccion.postales.porDescubrir.oculto")}><Texto clave="coleccion.postales.porDescubrir.rotulo" /></strong><small aria-label={t("mapa.mundo.progreso.oculto", { n: memory.complete, total: memory.total })}><Texto clave="mapa.mundo.progreso.rotulo" variables={{ puntos: puntos(memory.complete, memory.total) }} /></small></>}
                </div>
              </article>
            );
          })}
        </div>
        <p className="album-progress texto-noa pequeno" aria-label={t("coleccion.postales.progreso.oculto", { n: Object.values(worldProgress).filter((world) => world.remembered).length, total: worldCatalog.length })}><Texto clave="coleccion.postales.progreso.rotulo" variables={{ n: Object.values(worldProgress).filter((world) => world.remembered).length, total: worldCatalog.length }} /></p>
      </>}
      <Boton tipo="seguir" className="coleccion-seguir" clave="coleccion.seguir.rotulo" onClick={onClose} />
    </Dialog>
  );
}
