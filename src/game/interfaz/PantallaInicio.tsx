import { cssAssetUrl } from "../comun/assets";
import type { NivelResumen } from "../niveles/nivelesIndice";
import { mapLandscape, worldArtwork, worldCatalog } from "../mapa/worldMapData";
import { t } from "../../textos";
import { BotonControl, Texto } from "../../textos/Texto";
import { SelectorIdioma } from "./SelectorIdioma";
import "./inicio.css";

type Props = {
  albumFound: number;
  albumTotal: number;
  knownBosses: number;
  jefesTotal: number;
  muted: boolean;
  /** Hay partida guardada (alguna pantalla desbloqueada) que contar debajo. */
  partidaEmpezada: boolean;
  secretUnlocked: boolean;
  saveError: boolean;
  completedLevels: number;
  campaignLevelCount: number;
  /** La siguiente pantalla por jugar; sin ella (todo hecho), no hay CONTINUAR. */
  porJugar?: NivelResumen;
  onSeguir: () => void;
  onMapa: () => void;
  onAyuda: () => void;
  onColeccion: (pestana: "stickers" | "bosses") => void;
  onSonido: () => void;
  onAjustes: () => void;
  /** Solo con el tablón encendido. */
  onTablon?: () => void;
  onCreditos: () => void;
};

/** Pantalla de inicio: título, el mapa, continuar por donde iba, álbum, jefes y cómo se juega, sonido y el menú para adultos. */
export function PantallaInicio({ albumFound, albumTotal, knownBosses, jefesTotal, muted, partidaEmpezada, secretUnlocked, saveError, completedLevels, campaignLevelCount,
  porJugar, onSeguir, onMapa, onAyuda, onColeccion, onSonido, onAjustes, onTablon, onCreditos }: Props) {
  const mundo = porJugar && !porJugar.isla ? worldCatalog.find(({ id }) => id === porJugar.world) : undefined;
  return (
    <section className="home-screen" aria-labelledby="game-title">
      <div className="inicio-arte" aria-hidden="true"><img src={"./assets/home-adventure-v3.webp"} alt="" /></div>
      <h1 id="game-title" className="inicio-titulo"><span><Texto clave="inicio.titulo.super.rotulo" /></span> <Texto clave="inicio.titulo.noa.rotulo" /></h1>
      <div className="inicio-botones">
        <div className="inicio-novedades"><p className="texto-noa pequeno"><Texto clave="inicio.mundosNuevos.rotulo" /></p><p className="juntos">{t("inicio.mundosNuevos.juntos")}</p></div>
        {/* El rojo es el que Noa pulsa por impulso: lleva al mapa, donde elige ella. Continuar va debajo y sin color. */}
        <button type="button" className="boton boton-jugar inicio-grande" data-gamepad-default onClick={onMapa}><i className="inicio-mapa" style={{ backgroundImage: cssAssetUrl(mapLandscape) }} /><span><span><Texto clave="inicio.mapa.rotulo" /></span></span></button>
        {porJugar && partidaEmpezada && <button type="button" className="boton inicio-continuar" onClick={onSeguir}
          aria-label={t("inicio.continuar.oculto", { mundo: mundo?.name ?? t("mapa.islas.oculto"), pantalla: porJugar.id })}>
          {mundo && <img src={worldArtwork(mundo.id)} alt="" />}
          <span><span><Texto clave="inicio.continuar.rotulo" /></span><small>{mundo ? <>{porJugar.id} {mundo.shortName}</> : <Texto clave="mapa.islas.rotulo" />}</small></span>
        </button>}
        <button type="button" className="baldosa" aria-label={t("inicio.album.oculto", { n: albumFound, total: albumTotal })} onClick={() => onColeccion("stickers")}><span className="texto-noa pictograma-doble"><Texto clave="inicio.album.rotulo" /></span><span className="baldosa-cuenta">{albumFound}/{albumTotal}</span></button>
        <button type="button" className="baldosa" aria-label={t("inicio.jefes.oculto", { n: knownBosses, total: jefesTotal })} onClick={() => onColeccion("bosses")}><span className="texto-noa pictograma-doble"><Texto clave="inicio.jefes.rotulo" /></span><span className="baldosa-cuenta">{knownBosses}/{jefesTotal}</span></button>
        <button type="button" className="baldosa" onClick={onAyuda}><span className="texto-noa pequeno pictograma-doble"><Texto clave="inicio.comoSeJuega.rotulo" /></span></button>
      </div>
      <BotonControl className="inicio-sonido" pictograma={muted ? "sin-sonido" : "sonido"} etiqueta={muted ? "partida.hud.sonido.oculto" : "partida.hud.silencio.oculto"} aria-pressed={!muted} onClick={onSonido} />
      <SelectorIdioma />
      <nav className="inicio-adultos" aria-label={t("inicio.opciones.oculto")}>
        {partidaEmpezada && !saveError && <span>{t(secretUnlocked ? "inicio.partidaGuardadaConSecreto" : "inicio.partidaGuardada", { hechas: completedLevels, total: campaignLevelCount })}</span>}
        <button type="button" onClick={onAjustes}>{t("adultos.app.ajustes")}</button>
        {onTablon && <button type="button" onClick={onTablon}>{t("adultos.app.tablon-mundial")}</button>}
        <button type="button" onClick={onCreditos}>{t("adultos.app.creditos")}</button>
      </nav>
    </section>
  );
}
