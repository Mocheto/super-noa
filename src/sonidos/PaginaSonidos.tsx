import "../textos/zonas/adultos.sonidos";
import "../textos/zonas/letras";
import { useEffect, useRef, useState } from "react";
import { gruposDeSonidos, sonidosDe, todosLosSonidos, type GrupoDeSonidos, type SonidoId } from "../game/letras/sonidos";
import { idiomaDeLetras, IDIOMAS_A_LA_VISTA, ponerIdiomaDeLetras, type Idioma } from "../textos/zonas/letras";
import { alCambiarLasVoces, callar, decir, haySintesis, leerEnVozAlta, sonarAudio, vozDeLaTableta } from "../game/letras/voz";
import { catalogoDe } from "../game/letras/catalogo";
import { t, type ClaveTexto } from "../textos";
import { claveNotas, contarNotas, leerNotas, TAMANO_MAXIMO, type Nota, type Notas } from "./notas";

// Sin `progreso/storage.ts` a propósito: compartirlo con el juego lo metería en el trozo de los textos, que va justo de tamaño.
const guardadas = (idioma: Idioma) => { try { return window.localStorage.getItem(claveNotas(idioma)); } catch { return null; } };
const guardar = (notas: Notas, idioma: Idioma) => { try { window.localStorage.setItem(claveNotas(idioma), JSON.stringify(notas)); return true; } catch { return false; } };
const rotuloDe = (id: SonidoId) => catalogoDe(idiomaDeLetras()).textoDe(id).rotulo;
const vozDe = (id: SonidoId) => catalogoDe(idiomaDeLetras()).textoDe(id).voz;
const comoTexto = (audio: Blob) => new Promise<string>((resolver, fallar) => {
  const lector = new FileReader();
  lector.onload = () => resolver(String(lector.result));
  lector.onerror = () => fallar(lector.error);
  lector.readAsDataURL(audio);
});

/** La página en un idioma; `?idioma=ca` la abre en el suyo. */
export function PaginaSonidos() {
  const [idioma, setIdioma] = useState<Idioma>(() => {
    const pedido = new URLSearchParams(window.location.search).get("idioma");
    const inicial = IDIOMAS_A_LA_VISTA.find((uno) => uno === pedido) ?? "es";
    ponerIdiomaDeLetras(inicial);
    return inicial;
  });
  return <SonidosEn key={idioma} idioma={idioma} onIdioma={(nuevo) => { callar(); ponerIdiomaDeLetras(nuevo); setIdioma(nuevo); }} />;
}

function SonidosEn({ idioma, onIdioma }: { idioma: Idioma; onIdioma: (nuevo: Idioma) => void }) {
  const [notas, setNotas] = useState(() => leerNotas(guardadas(idioma), idioma));
  const notasRef = useRef(notas);
  const [voz, setVoz] = useState(vozDeLaTableta);
  const [suena, setSuena] = useState<SonidoId | null>(null);
  const [seguidas, setSeguidas] = useState<GrupoDeSonidos | null>(null);
  const [grabando, setGrabando] = useState<SonidoId | null>(null);
  const [aviso, setAviso] = useState<ClaveTexto | null>(null);
  const turno = useRef(0);
  const grabadora = useRef<MediaRecorder | null>(null);

  useEffect(() => alCambiarLasVoces(() => setVoz(vozDeLaTableta())), []);

  const anotar = (id: SonidoId, cambio: Nota) => {
    const nuevas: Notas = { ...notasRef.current, [id]: { ...notasRef.current[id], ...cambio } };
    notasRef.current = nuevas;
    setNotas(nuevas);
    if (!guardar(nuevas, idioma)) setAviso("adultos.sonidos.errores.guardar");
  };

  const sonar = (id: SonidoId) => {
    const nota = notasRef.current[id];
    return nota?.audio ? sonarAudio(nota.audio) : nota?.voz ? leerEnVozAlta(nota.voz) : decir(id);
  };
  const pararDeOir = () => {
    turno.current++;
    callar();
    setSuena(null);
    setSeguidas(null);
  };
  const oir = async (ids: readonly SonidoId[], grupo: GrupoDeSonidos | null = null) => {
    pararDeOir();
    const mio = turno.current;
    setAviso(null);
    setSeguidas(grupo);
    for (const id of ids) {
      setSuena(id);
      const bien = await sonar(id);
      if (turno.current !== mio) return;
      if (!bien) { setAviso("adultos.sonidos.errores.sonar"); break; }
      if (ids.length > 1) await new Promise((seguir) => window.setTimeout(seguir, 500));
      if (turno.current !== mio) return;
    }
    setSuena(null);
    setSeguidas(null);
  };

  const ponerAudio = async (id: SonidoId, audio: Blob) => {
    if (audio.size > TAMANO_MAXIMO) { setAviso("adultos.sonidos.errores.grande"); return; }
    anotar(id, { estado: "cambiar", audio: await comoTexto(new Blob([audio], { type: audio.type || "audio/mpeg" })) });
  };
  const grabar = async (id: SonidoId) => {
    pararDeOir();
    setAviso(null);
    setGrabando(id);
    try {
      const microfono = await navigator.mediaDevices.getUserMedia({ audio: true });
      const nueva = new MediaRecorder(microfono);
      const trozos: Blob[] = [];
      nueva.ondataavailable = (event) => trozos.push(event.data);
      nueva.onstop = () => {
        microfono.getTracks().forEach((pista) => pista.stop());
        grabadora.current = null;
        setGrabando(null);
        void ponerAudio(id, new Blob(trozos, { type: nueva.mimeType }));
      };
      grabadora.current = nueva;
      nueva.start();
    } catch {
      setGrabando(null);
      setAviso("adultos.sonidos.errores.microfono");
    }
  };

  const descargar = () => {
    const enlace = document.createElement("a");
    enlace.href = URL.createObjectURL(new Blob([JSON.stringify(notas, null, 1)], { type: "application/json" }));
    enlace.download = `sonidos-noa${idioma === "es" ? "" : `-${idioma}`}.json`;
    enlace.click();
    window.setTimeout(() => URL.revokeObjectURL(enlace.href), 10_000);
  };
  const copiar = async () => {
    const lineas = todosLosSonidos(idioma).filter((id) => notas[id]?.estado).map((id) => {
      const nota = notas[id]!;
      const sonido = `${rotuloDe(id)} (${id})`;
      if (nota.estado === "bien") return t("adultos.sonidos.lista.bien", { sonido });
      if (nota.audio) return t("adultos.sonidos.lista.audio", { sonido });
      return nota.voz ? t("adultos.sonidos.lista.escrito", { sonido, voz: nota.voz }) : t("adultos.sonidos.lista.cambiar", { sonido });
    });
    try {
      await navigator.clipboard.writeText(lineas.join("\n"));
      setAviso("adultos.sonidos.enviar.copiada");
    } catch { setAviso("adultos.sonidos.errores.copiar"); }
  };

  const ficha = (id: SonidoId) => {
    const nota = notas[id] ?? {};
    const sonido = rotuloDe(id);
    return <li key={id} className={`sonido${suena === id ? " is-sonando" : ""}`}>
      <button type="button" className={`sonido-letra${id.startsWith("guia-") ? " is-frase" : ""}`} aria-label={t("adultos.sonidos.oir", { sonido })} disabled={grabando !== null} onClick={() => void oir([id])}>{sonido}</button>
      <div className="sonido-marcas">
        {(["bien", "cambiar"] as const).map((estado) => <button key={estado} type="button" className={`sonido-${estado}`} aria-pressed={nota.estado === estado}
          onClick={() => anotar(id, { estado: nota.estado === estado ? undefined : estado })}>{t(`adultos.sonidos.${estado}`)}</button>)}
      </div>
      {nota.estado === "cambiar" && <div className="sonido-cambio">
        {nota.audio
          ? <p>{t("adultos.sonidos.conAudio")}</p>
          : <label>{t("adultos.sonidos.escrito")}
            <input type="text" autoCapitalize="off" autoComplete="off" spellCheck={false} placeholder={vozDe(id)} value={nota.voz ?? ""} onChange={(event) => anotar(id, { voz: event.target.value || undefined })} />
          </label>}
        {grabando === id
          ? <button type="button" className="sonido-grabando" onClick={() => grabadora.current?.stop()}>{t("adultos.sonidos.pararDeGrabar")}</button>
          : <button type="button" disabled={grabando !== null} onClick={() => void grabar(id)}>{t("adultos.sonidos.grabar")}</button>}
        {nota.audio
          ? <button type="button" onClick={() => anotar(id, { audio: undefined })}>{t("adultos.sonidos.borrar")}</button>
          : <label className="sonido-archivo">{t("adultos.sonidos.elegir")}
            <input type="file" accept="audio/*" onChange={(event) => { const audio = event.target.files?.[0]; if (audio) void ponerAudio(id, audio); }} />
          </label>}
      </div>}
    </li>;
  };

  return <main className="sonidos">
    <h1>{t("adultos.sonidos.titulo")}</h1>
    <p>{t("adultos.sonidos.explicacion")}</p>
    <div className="sonidos-idiomas" role="group" aria-label={t("adultos.sonidos.idioma")}>
      {IDIOMAS_A_LA_VISTA.map((uno) => <button key={uno} type="button" disabled={grabando !== null} aria-pressed={uno === idioma} onClick={() => onIdioma(uno)}>{t(`adultos.sonidos.idiomas.${uno}`)}</button>)}
    </div>
    <p className="sonidos-voz">{!haySintesis() ? t("adultos.sonidos.sinSintesis") : voz ? t("adultos.sonidos.voz", { nombre: voz.name, idioma: voz.lang }) : t("adultos.sonidos.sinVoz", { idioma: t(`adultos.sonidos.idiomas.${idioma}`) })}</p>
    <p className="sonidos-avance">{t("adultos.sonidos.avance", contarNotas(notas, idioma))}</p>
    {gruposDeSonidos.map((grupo) => <section key={grupo}>
      <header>
        <h2>{t(`adultos.sonidos.grupos.${grupo}`)}</h2>
        {seguidas === grupo
          ? <button type="button" onClick={pararDeOir}>{t("adultos.sonidos.parar")}</button>
          : <button type="button" disabled={grabando !== null} onClick={() => void oir(sonidosDe(idioma, grupo), grupo)}>{t("adultos.sonidos.oirTodas")}</button>}
      </header>
      <ul>{sonidosDe(idioma, grupo).map(ficha)}</ul>
    </section>)}
    <section className="sonidos-enviar">
      <h2>{t("adultos.sonidos.enviar.titulo")}</h2>
      <p>{t("adultos.sonidos.enviar.explicacion")}</p>
      <button type="button" className="is-principal" onClick={descargar}>{t("adultos.sonidos.enviar.descargar")}</button>
      <button type="button" onClick={() => void copiar()}>{t("adultos.sonidos.enviar.copiar")}</button>
    </section>
    <p className="sonidos-aviso" role="status">{aviso && t(aviso)}</p>
  </main>;
}
