import { useEffect, useRef, useState } from "react";
import { t } from "../../textos";
import { Bandera } from "../../textos/Bandera";
import { cambiarIdioma, IDIOMAS_A_LA_VISTA, useIdioma } from "../../textos/idioma";

/** Desplegable con el idioma de todo el juego: la bandera y el nombre de cada uno, escrito en su propio idioma. */
export function SelectorIdioma() {
  const idioma = useIdioma();
  const [abierto, setAbierto] = useState(false);
  const caja = useRef<HTMLDivElement>(null);
  const boton = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!abierto) return;
    const fuera = (evento: PointerEvent) => { if (!caja.current?.contains(evento.target as Node)) setAbierto(false); };
    const escape = (evento: KeyboardEvent) => { if (evento.key === "Escape") { setAbierto(false); boton.current?.focus(); } };
    document.addEventListener("pointerdown", fuera);
    document.addEventListener("keydown", escape);
    return () => { document.removeEventListener("pointerdown", fuera); document.removeEventListener("keydown", escape); };
  }, [abierto]);
  return <div ref={caja} className="inicio-idioma">
    <button ref={boton} type="button" aria-expanded={abierto} aria-label={t("inicio.idioma.elige.oculto", { idioma: t(`inicio.idioma.nombres.${idioma}`) })} onClick={() => setAbierto((antes) => !antes)}>
      <Bandera idioma={idioma} />{t(`inicio.idioma.nombres.${idioma}`)}<span className="inicio-idioma-flecha" aria-hidden="true" />
    </button>
    {abierto && <div className="inicio-idioma-lista">
      {IDIOMAS_A_LA_VISTA.map((uno) => <button key={uno} type="button" lang={uno} aria-pressed={uno === idioma} onClick={() => { setAbierto(false); boton.current?.focus(); void cambiarIdioma(uno); }}>
        <Bandera idioma={uno} />{t(`inicio.idioma.nombres.${uno}`)}
      </button>)}
    </div>}
  </div>;
}
