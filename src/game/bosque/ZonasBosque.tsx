/** Todo lo que se puede tocar dentro de la escena del bosque, en su orden de siempre: el teclado lo recorre así. */
import "../../textos/zonas/casa";
import { DEJADO_EN, type AnimalDibujo } from "./casaBosqueArte.ts";
import { ANIMALES, ARROYO, ESCENA_BOSQUE, llegadasBosque, MARGARITAS, MARGARITAS_PIE, salidaAbierta, sitiosALaVista, vistaDe, type BosqueProgress, type IdAnimalBosque, type Recogidos, type SitioBosque, type Vista } from "./casaBosque.ts";
import { RetratoAnimal } from "./casaBosqueDibujos.tsx";
import { sitiosDe, type Escondite, type IdSitio } from "./casaBosqueMejoras.ts";
import { SITIOS_ARROYO } from "./casaPrado.ts";
import { nombreDe, Zona } from "./BosquePiezas";
import type { useAvellana } from "./useAvellana.ts";
import type { useCiervosBosque } from "./useCiervosBosque.ts";
import type { useEstanqueBosque } from "./useEstanqueBosque.ts";
import type { useOsosBosque } from "./useOsosBosque.ts";
import { t, tClave } from "../../textos/index.ts";
import { Texto } from "../../textos/Texto";

/** Las salidas por los huecos del fondo, dentro de la escena (`dx`: para que se vean con la vista centrada). */
const SENDEROS = [{ vista: "ciervos", cara: "castana", hueco: 0, dx: 80 }, { vista: "osos", cara: "mora", hueco: 1, dx: -80 }] as const;

type Niveles = Parameters<typeof salidaAbierta>[1];
type Props = {
  bosque: BosqueProgress; levelStats: Niveles; vista: Vista; noche: boolean; anchoEscena: number;
  dibujos: readonly AnimalDibujo[];
  /** Ulu, si se le puede tocar en el nido o en la rama baja. */
  uluEnNido: AnimalDibujo | null; uluAbajo: AnimalDibujo | null;
  pajaritos: readonly { i: number; x: number; y: number }[];
  recogidos: Recogidos; reloj: number; escondite: Escondite | null;
  estanque: ReturnType<typeof useEstanqueBosque>; avellana: ReturnType<typeof useAvellana>; ciervos: ReturnType<typeof useCiervosBosque>; osos: ReturnType<typeof useOsosBosque>;
  onVista: (vista: Vista) => void; onSalir: () => void; onLuna: () => void; onAguila: () => void; onRana: (id: number) => void; onTortuga: (id: Parameters<ReturnType<typeof useEstanqueBosque>["tocarLaTortuga"]>[0]) => void;
  onAnimal: (id: IdAnimalBosque) => void; onHojas: () => void; onMirar: (sitio: IdSitio) => void; onNido: () => void; onPajarito: (i: number) => void; onRecoger: (sitio: SitioBosque) => void;
};

export function ZonasBosque({ bosque, levelStats, vista, noche, anchoEscena, dibujos, uluEnNido, uluAbajo, pajaritos, recogidos, reloj, escondite, estanque, avellana, ciervos, osos,
  onVista, onSalir, onLuna, onAguila, onRana, onTortuga, onAnimal, onHojas, onMirar, onNido, onPajarito, onRecoger }: Props) {
  const { aguila } = estanque.cielo;
  const deCachorros = vista === "lobitos" || vista === "zorritos";
  const animal = (id: IdAnimalBosque) => t("casa.bosque.animal.oculto", { nombre: nombreDe(id) });
  return <>
    {vista === "claro" && <>
      <Zona etiqueta={t("casa.bosque.subir.oculto")} x={ESCENA_BOSQUE.flechaSubir.x} y={ESCENA_BOSQUE.flechaSubir.y} ancho={96} alto={96} onUsar={() => onVista("copas")} clase="bosque-flecha is-subir" />
      <Zona etiqueta={t("casa.bosque.volver.oculto")} x={ESCENA_BOSQUE.volver.x} y={ESCENA_BOSQUE.volver.y} ancho={90} alto={90} onUsar={onSalir} clase="bosque-casita" />
      {noche && <Zona etiqueta={t("casa.bosque.luna.oculto")} x={ESCENA_BOSQUE.luna.x} y={ESCENA_BOSQUE.luna.y} ancho={120} alto={120} onUsar={onLuna} />}
      {estanque.enEscena.ranas.filter((r) => !r.agua).map((r) => <Zona key={`rana-${r.id}`} etiqueta={t("casa.bosque.rana.oculto")} x={r.x} y={r.y - 22} ancho={64} alto={58} onUsar={() => onRana(r.id)} />)}
    </>}
    {estanque.enEscena.tortugas.filter((d) => !d.hundida).map((d) => <Zona key={`tortuga-${d.id}`} etiqueta={t(`casa.bosque.tortuga.${d.id}.oculto`)} x={d.x} y={d.y - 26} ancho={84} alto={56} onUsar={() => onTortuga(d.id)} />)}
    {(vista === "claro" || vista === "copas") && aguila && aguila.x > 0 && aguila.x < anchoEscena &&
      <Zona etiqueta={t("casa.bosque.aguila.oculto")} x={aguila.x} y={aguila.y - 46} ancho={150} alto={100} onUsar={onAguila} />}
    {vista === "claro" && SENDEROS.map((sendero) => {
      const abierto = salidaAbierta(bosque, levelStats, sendero.vista);
      return <button key={sendero.vista} type="button" className={`bosque-sendero${abierto ? "" : " is-tapado"}${llegadasBosque(bosque, levelStats, sendero.vista).length ? " bosque-brilla" : ""}`}
        style={{ left: ESCENA_BOSQUE.huecos[sendero.hueco].x + sendero.dx, top: ESCENA_BOSQUE.huecos[sendero.hueco].y - 8 }} disabled={!abierto}
        aria-label={t(`casa.bosque.salida.${sendero.vista}.${abierto ? "ir" : "tapada"}.oculto`)} onClick={() => onVista(sendero.vista)}>
        {abierto && <><RetratoAnimal id={sendero.cara} lado={56} /><span className="texto-noa pequeno" aria-hidden="true"><Texto clave={`casa.bosque.salida.${sendero.vista}.rotulo`} /></span></>}
      </button>;
    })}
    {vista === "osos" && <>
      <Zona etiqueta={t("casa.bosque.panal.oculto")} x={ESCENA_BOSQUE.panal.x} y={ESCENA_BOSQUE.panal.y} ancho={110} alto={130} onUsar={osos.tocarPanal} />
      {!noche && <Zona etiqueta={t("casa.bosque.melisa.oculto")} x={ESCENA_BOSQUE.melisa.x} y={ESCENA_BOSQUE.melisa.y} ancho={130} alto={140} onUsar={osos.tocarMelisa} />}
      <button type="button" className="bosque-zona" aria-label={t("casa.bosque.tronco.oculto")} style={{ left: osos.tronco.x - 115, top: ESCENA_BOSQUE.tronco.y - 74, width: 230, height: 80 }}
        onPointerDown={osos.tocarTronco} onClick={(event) => { if (event.detail === 0) osos.empujarTronco(osos.tronco.x > ESCENA_BOSQUE.roble ? -1 : 1); }} />
    </>}
    {noche && deCachorros && <Zona etiqueta={t("casa.bosque.luna.oculto")} x={ESCENA_BOSQUE.lunaPantalla.x} y={ESCENA_BOSQUE.lunaPantalla.y} ancho={120} alto={120} onUsar={onLuna} />}
    {vista === "zorritos" && <Zona etiqueta={t("casa.bosque.hojas.oculto")} x={ESCENA_BOSQUE.hojas.x} y={ESCENA_BOSQUE.hojas.y - 20} ancho={150} alto={90} onUsar={() => escondite ? onMirar("hojas") : onHojas()} />}
    {deCachorros && escondite && vistaDe(escondite.id) === vista && sitiosDe(vista === "lobitos" ? "lobo" : "zorro").map((s) =>
      <Zona key={s.id} etiqueta={t("casa.bosque.escondite.sitio.oculto", { sitio: tClave(`casa.bosque.escondite.${s.id}.oculto`) })} x={s.x} y={s.y - 36} ancho={s.id === "roble" ? 100 : 130} alto={100} onUsar={() => onMirar(s.id)} />)}
    {vista === "ciervos" && SITIOS_ARROYO.map((sitio) => <Zona key={sitio} etiqueta={t(`casa.bosque.arroyo.${sitio}.oculto`)} x={ARROYO[sitio]} y={ARROYO.y} ancho={140} alto={66} onUsar={() => ciervos.tocarArroyo(sitio)} />)}
    {dibujos.map((d) => <Zona key={d.id} etiqueta={animal(d.id)} x={d.x - 10} y={d.y - 48} ancho={120} alto={110} onUsar={() => onAnimal(d.id)} onDedo={ANIMALES[d.id].especie === "ciervo" ? ciervos.tirar : undefined} />)}
    {vista === "ciervos" && MARGARITAS.map((x, i) => <Zona key={x} etiqueta={t("casa.bosque.margarita.oculto", { numero: i + 1 })} x={x} y={MARGARITAS_PIE - 40} ancho={70} alto={80} onUsar={() => ciervos.tocarMargarita(i)} />)}
    {uluAbajo && <Zona etiqueta={animal("ulu")} x={uluAbajo.x} y={uluAbajo.y - 70} ancho={130} alto={130} onUsar={() => onAnimal("ulu")} />}
    {vista === "copas" && <>
      <Zona etiqueta={t("casa.bosque.bajar.oculto")} x={ESCENA_BOSQUE.flechaBajar.x} y={ESCENA_BOSQUE.flechaBajar.y} ancho={96} alto={90} onUsar={() => onVista("claro")} clase="bosque-flecha is-bajar" />
      <Zona etiqueta={t("casa.bosque.nido.oculto")} x={ESCENA_BOSQUE.nido.x} y={ESCENA_BOSQUE.nido.y + 36} ancho={230} alto={70} onUsar={onNido} />
      {uluEnNido && <Zona etiqueta={animal("ulu")} x={uluEnNido.x} y={uluEnNido.y - 70} ancho={130} alto={130} onUsar={() => onAnimal("ulu")} />}
      {!noche && pajaritos.map((p) => <Zona key={p.i} etiqueta={t("casa.bosque.pajarito.oculto")} x={p.x} y={p.y} ancho={70} alto={60} onUsar={() => onPajarito(p.i)} />)}
      {avellana.ardilla && <Zona etiqueta={t("casa.bosque.ardilla.oculto")} x={avellana.ardilla.x} y={ESCENA_BOSQUE.rama.y - 40} ancho={110} alto={100} onUsar={avellana.tocar} />}
      {avellana.dejado && <Zona etiqueta={t("casa.bosque.dejado.oculto")} x={DEJADO_EN.x} y={DEJADO_EN.y} ancho={80} alto={80} onUsar={avellana.recogerDejado} clase="bosque-brilla" />}
    </>}
    {sitiosALaVista(recogidos, bosque, vista, reloj).map((s) =>
      <Zona key={s.id} etiqueta={t("casa.bosque.recoger.oculto", { comida: tClave(`casa.bosque.comida.${s.comida}.oculto`) })} x={s.x} y={s.y} ancho={74} alto={66} onUsar={() => onRecoger(s)} />)}
  </>;
}
