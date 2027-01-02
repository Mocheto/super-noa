import "../../textos/zonas/islas";
import { useEffect, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { cssAssetUrl } from "../comun/assets";
import { worldArtwork, worldCatalog } from "../mapa/worldMapData";
import { pantallaDeIslaAbierta } from "../niveles/islas";
import { getLevelObjectives } from "../niveles/levelObjectives";
import { nivelesCampana, nivelesIslas } from "../niveles/nivelesIndice";
import { lifetimeApples, type Progress } from "../progreso/progress";
import { getStickerSprite, type StickerDefinition } from "../progreso/stickers";
import { t } from "../../textos";
import { BotonControl, Pictograma, Texto } from "../../textos/Texto";
import { Emblema } from "./Emblema";
import { paginasDelAlbum } from "./paginasAlbum";
import "./albumPegatinas.css";

const nivelDe = new Map([...nivelesCampana, ...nivelesIslas].flatMap((level) => level.items.map((item) => [item.id, level] as const)));
/** Las islas, en el orden de su lámina (`isla-islas-v1`), que es el de sus mundos de pegatinas, del 19 al 23; la final trae la suya (`isla-final-v1`). */
const ISLAS = ["ratoncita", "dragoncita", "abeja", "pinguina", "final"] as const;

type Props = {
  progress: Progress;
  albumStickers: readonly StickerDefinition[];
  albumHints: string[];
  setAlbumHints: Dispatch<SetStateAction<string[]>>;
};

/** El álbum de pegatinas: una página por mundo o isla, que se pasa con el dedo, con las flechas o tocando su número. */
export function AlbumPegatinas({ progress, albumStickers, albumHints, setAlbumHints }: Props) {
  const paginas = paginasDelAlbum(albumStickers);
  const tiene = (id: string) => progress.stickers.includes(id);
  const abierta = (id: string) => {
    const level = nivelDe.get(id);
    return Boolean(level && (level.isla ? pantallaDeIslaAbierta(level.id, progress.levelStats) : getLevelObjectives(level, progress).available));
  };
  // Se abre por la primera página a la que le falta una pegatina que ya se puede buscar.
  const [pagina, setPagina] = useState(() => Math.max(0, paginas.findIndex(({ pegatinas }) => pegatinas.some(({ id }) => !tiene(id) && abierta(id)))));
  const tira = useRef<HTMLDivElement>(null);
  const primera = useRef(pagina);
  // Después de que la ventana se abra (`showModal`, en su propio efecto): antes, la tira no mide nada.
  useEffect(() => { if (tira.current) tira.current.scrollLeft = primera.current * tira.current.clientWidth; }, []);
  const irA = (destino: number) => {
    const quieto = window.matchMedia("(prefers-reduced-motion: reduce)").matches || document.querySelector(".reduce-motion") || Math.abs(destino - pagina) > 1;
    tira.current?.scrollTo({ left: destino * tira.current.clientWidth, behavior: quieto ? "instant" : "smooth" });
  };
  const halladas = albumStickers.filter(({ id }) => tiene(id)).length;
  const rotuloDe = (mundo: number) => mundo > 18 ? t(`islas.isla.${ISLAS[mundo - 19]}.rotulo`) : worldCatalog.find(({ id }) => id === mundo)?.shortName ?? "";

  return <>
    <div className="album-paginas">
      <BotonControl className="album-pasa es-antes" pictograma="jugar" etiqueta="coleccion.pegatinas.antes.oculto" disabled={pagina === 0} onClick={() => irA(pagina - 1)} />
      <div className="album-tira" ref={tira} onScroll={({ currentTarget: { scrollLeft, clientWidth } }) => setPagina(Math.round(scrollLeft / clientWidth))}>
        {paginas.map(({ mundo, pegatinas }, indice) => {
          const visitada = pegatinas.some(({ id }) => tiene(id) || abierta(id)), suyas = pegatinas.filter(({ id }) => tiene(id)).length;
          // Solo se dibujan la página que se ve y sus vecinas: las demás guardan su hueco.
          return <section className={`album-pagina${visitada ? "" : " is-cerrada"}`} key={mundo} inert={indice !== pagina} aria-label={visitada ? rotuloDe(mundo) : t("mapa.mundo.cerrado.rotulo")}>
            {Math.abs(indice - pagina) <= 1 && <>
              <header>
                {mundo === 23 ? <i className="album-isla es-final" style={{ backgroundImage: cssAssetUrl("./assets/sprites/isla-final-v1.webp") }} />
                  : mundo > 18 ? <i className="album-isla" style={{ backgroundImage: cssAssetUrl("./assets/sprites/isla-islas-v1.webp"), backgroundPosition: `${(mundo - 19) / 3 * 100}% 0%` }} />
                  : <img src={worldArtwork(mundo as Parameters<typeof worldArtwork>[0])} alt="" />}
                <h3 className="texto-noa">{visitada ? rotuloDe(mundo) : <Pictograma nombre="cerrado" />} <span aria-label={t("coleccion.pegatinas.progreso.oculto", { n: suyas, total: pegatinas.length })}><Pictograma nombre="pegatina" />{suyas}/{pegatinas.length}</span></h3>
              </header>
              <div className="sticker-grid">
                {pegatinas.map(({ id, name, hint }) => {
                  const hallada = tiene(id), sprite = getStickerSprite(id), pista = albumHints.includes(id);
                  return <article className={`sticker-card ${hallada ? "is-found" : "is-locked"}`} key={id}>
                    {sprite && <span className="sticker-sprite" role="img" aria-label={t(hallada ? "coleccion.pegatinas.encontrada.rotulo" : "coleccion.pegatinas.pendiente.oculto")} style={{ backgroundImage: cssAssetUrl(sprite.src), backgroundPosition: `${sprite.column * 50}% center` }} />}
                    <strong className="texto-noa pequeno">{hallada ? name : nivelDe.get(id)?.id}</strong>
                    {!hallada && (abierta(id)
                      ? <><button className="level-hint-toggle texto-noa" type="button" aria-expanded={pista} aria-controls={`album-hint-${id}`} onClick={() => setAlbumHints((antes) => pista ? antes.filter((otra) => otra !== id) : [...antes, id])}><Texto clave="coleccion.pegatinas.pista.rotulo" /></button>
                        <p className="album-sticker-hint" id={`album-hint-${id}`} hidden={!pista}>{hint}</p></>
                      : <span className="album-cerrada"><Texto clave="coleccion.pegatinas.abrirPantalla.rotulo" /><span className="sr-only">{t("coleccion.pegatinas.abrirPantalla.juntos")}</span></span>)}
                  </article>;
                })}
              </div>
            </>}
          </section>;
        })}
      </div>
      <BotonControl className="album-pasa es-despues" pictograma="jugar" etiqueta="coleccion.pegatinas.despues.oculto" disabled={pagina === paginas.length - 1} onClick={() => irA(pagina + 1)} />
    </div>
    <nav className="album-indice" aria-label={t("coleccion.pegatinas.indice.oculto")}>
      {paginas.map(({ mundo, pegatinas }, indice) => <button key={mundo} type="button" className={`texto-noa${pegatinas.every(({ id }) => tiene(id)) ? " is-llena" : ""}`} aria-current={indice === pagina ? "page" : undefined}
        aria-label={t("coleccion.pegatinas.pagina.oculto", { n: indice + 1 })} onClick={() => irA(indice)}>{mundo > 18 ? <Pictograma nombre="isla" /> : <Emblema world={mundo as Parameters<typeof worldArtwork>[0]} />}</button>)}
    </nav>
    <p className="album-progress texto-noa pequeno"><span aria-label={t("coleccion.pegatinas.progreso.oculto", { n: halladas, total: albumStickers.length })}><Texto clave="coleccion.pegatinas.progreso.rotulo" variables={{ n: halladas, total: albumStickers.length }} /></span> <span aria-label={t("coleccion.manzanas.oculto", { n: lifetimeApples(progress) })}><Texto clave="coleccion.manzanas.rotulo" variables={{ n: lifetimeApples(progress) }} /></span></p>
  </>;
}
