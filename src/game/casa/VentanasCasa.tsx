/** Las ventanas de la casa, sin estado: la llegada de los gatitos, quién está en casa y «¡BUENAS NOCHES!». */
import "../../textos/zonas/casa";
import type { CSSProperties } from "react";
import { cssAssetUrl } from "../comun/assets";
import { enCasaDe, MAX_EN_CASA, type CasaProgress } from "./casa";
import { favoritaDescubierta, HOJA_COMIDAS } from "./casaComida";
import { ANIMACIONES_GATO, COLUMNAS_GATO, FILAS_GATO } from "./casaGatoArte";
import { nombreDe, nombresJuntos } from "./casaNombres";
import { ConfetiVentana } from "./RegaloCasa";
import { Ventana } from "../interfaz/Ventana";
import { worldCatalog } from "../mapa/worldMapData";
import { t, tClave } from "../../textos/index.ts";
import { Boton } from "../../textos/Texto";

/** La llegada de uno o varios gatitos rescatados. */
export function VentanaLlegada({ llegan, onSeguir }: { llegan: readonly number[]; onSeguir: () => void }) {
  return <Ventana id="casa-llegada" titulo="casa.llegada.titulo.rotulo" celebracion onClose={onSeguir}
    botones={<Boton tipo="seguir" clave="casa.llegada.sigue.rotulo" data-gamepad-default onClick={onSeguir} />}>
    <ConfetiVentana />
    <div className={`ventana-dibujo casa-llegada-dibujo${llegan.length > MAX_EN_CASA ? " is-muchos" : ""}`}>{llegan.map((mundo) => <img key={mundo} src={worldCatalog.find((world) => world.id === mundo)?.catAsset} alt="" />)}</div>
    <p className="juntos">{llegan.length === 1 ? t("casa.llegada.uno.juntos", { nombre: nombreDe(llegan[0]) })
      : llegan.length > MAX_EN_CASA ? t("casa.llegada.muchos.juntos", { cuantos: llegan.length })
        : t("casa.llegada.varios.juntos", { nombres: nombresJuntos(llegan) })}</p>
  </Ventana>;
}

type PropsEnCasa = {
  casa: CasaProgress;
  /** Los gatitos en el orden en que se enseñan (los de casa primero, al abrirla). */
  orden: readonly number[];
  /** Cambia cada vez que se intenta meter a uno con la casa llena, para que las huellas se meneen. */
  llena: number;
  hojaDe: (mundo: number) => string | undefined;
  onCambiar: (mundo: number) => void;
  onCerrar: () => void;
};

/** «EN CASA»: las fichas de los gatitos rescatados, tocar para mandarlos de paseo o traerlos (cinco como mucho). */
export function VentanaEnCasa({ casa, orden, llena, hojaDe, onCambiar, onCerrar }: PropsEnCasa) {
  const enCasa = enCasaDe(casa);
  return <Ventana id="casa-en-casa" titulo="casa.enCasa.titulo.rotulo" className="casa-eligiendo" onClose={onCerrar}
    botones={<Boton tipo="seguir" clave="casa.enCasa.sigue.rotulo" data-gamepad-default onClick={onCerrar} />}>
    <p key={llena} className={`casa-huellas-en-casa${llena ? " is-llena" : ""}`} style={{ "--objetos": cssAssetUrl("./assets/sprites/casa-objetos-v1.webp") } as CSSProperties} role="img" aria-label={t("casa.enCasa.cuantos.oculto", { cuantos: enCasa.length, maximo: MAX_EN_CASA })}>
      {Array.from({ length: MAX_EN_CASA }, (_, indice) => <i key={indice} className={`casa-objeto is-huella${indice < enCasa.length ? "" : " is-vacia"}`} />)}
    </p>
    <div className="casa-fichas" style={{ "--comidas": cssAssetUrl(HOJA_COMIDAS) } as CSSProperties}>
      {orden.map((mundo) => {
        const dentro = enCasa.includes(mundo);
        const hoja = hojaDe(mundo);
        const favorita = favoritaDescubierta(casa, mundo);
        return <button key={mundo} type="button" className={`casa-ficha${dentro ? "" : " is-de-paseo"}`} aria-pressed={dentro}
          aria-label={t(dentro ? "casa.enCasa.ficha.dentro.oculto" : "casa.enCasa.ficha.paseo.oculto", { nombre: nombreDe(mundo) })} onClick={() => onCambiar(mundo)}>
          <span className="casa-ficha-dibujo" style={{ backgroundImage: hoja ? `url("${hoja}")` : undefined, backgroundSize: `${COLUMNAS_GATO * 100}% ${FILAS_GATO * 100}%`, backgroundPosition: `0 ${(ANIMACIONES_GATO.sentado.fila / (FILAS_GATO - 1)) * 100}%` }} />
          {favorita && <i className={`casa-comida casa-ficha-comida is-${favorita}`} role="img"
            aria-label={t("casa.comida.favorita.oculto", { comida: tClave(`casa.comida.${favorita}.oculto`) })} />}
          {!dentro && <i className="casa-mochila" aria-hidden="true" />}
          <span className="texto-noa pequeno">{nombreDe(mundo)}</span>
        </button>;
      })}
    </div>
    <p className="juntos">{t("casa.enCasa.frase.juntos", { maximo: MAX_EN_CASA })}</p>
  </Ventana>;
}

/** «¡BUENAS NOCHES!», con todos arropados y la lámpara apagada. */
export function VentanaBuenasNoches({ onCerrar }: { onCerrar: () => void }) {
  return <Ventana id="casa-buenas-noches" titulo="casa.dormir.fin.titulo.rotulo" onClose={onCerrar}
    botones={<Boton tipo="seguir" clave="casa.dormir.fin.sigue.rotulo" data-gamepad-default onClick={onCerrar} />}>
    <p className="juntos">{t("casa.dormir.fin.frase.juntos")}</p>
  </Ventana>;
}
