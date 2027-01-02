import assert from "node:assert/strict";
import test, { type TestContext } from "node:test";
import { crearVoz, type Motor } from "./crearVoz.ts";

/** Un navegador de mentira: apunta lo que se le pide y solo acaba de hablar cuando se le dice. */
function deMentira(reloj: TestContext, conAudio: "bien" | "falla" | "se atasca" = "bien") {
  reloj.mock.timers.enable({ apis: ["setTimeout", "Date"] });
  const dicho: string[] = [], pedidos: string[] = [];
  let frase: SpeechSynthesisUtterance | null = null;
  const sintesis = {
    speaking: false, pending: false,
    speak(nueva: SpeechSynthesisUtterance) { frase = nueva; sintesis.speaking = true; dicho.push(nueva.text); },
    cancel() { const cortada = frase; frase = null; sintesis.speaking = false; cortada?.onerror?.({ error: "canceled" } as SpeechSynthesisErrorEvent); },
  };
  const motor: Motor = {
    sintesis, frase: (text) => ({ text }) as SpeechSynthesisUtterance, ahora: () => Date.now(), idioma: () => "es", voz: () => undefined,
    audio: (origen) => {
      pedidos.push(origen);
      const audio = { currentTime: 0, load() {}, pause() {}, play: async () => {
        dicho.push(origen);
        if (conAudio === "falla") throw new Error("sin conexión");
        if (conAudio === "bien") setTimeout(() => audio.onended?.(new Event("ended")), 300);
      } } as unknown as HTMLAudioElement;
      return audio;
    },
  };
  /** Pasa el tiempo a trocitos, para que lo que espera a una promesa siga. */
  const pasa = async (ms: number) => { for (let va = 0; va < ms; va += 50) { reloj.mock.timers.tick(50); for (let n = 0; n < 8; n++) await Promise.resolve(); } };
  return { voz: crearVoz(motor), dicho, pedidos, pasa, acaba: () => { const suya = frase; frase = null; sintesis.speaking = false; suya?.onend?.({} as SpeechSynthesisEvent); } };
}
const M = "./assets/audio/letras/sonido-m.mp3";

test("dice varios sonidos seguidos, cada uno con su grabación o con la voz", async (reloj) => {
  const { voz, dicho, pasa, acaba } = deMentira(reloj);
  const todo = voz.decir(["sonido-m", "palabra-mar"]);
  await pasa(50);
  assert.equal(voz.sonandoAhora()?.que, "sonido-m");
  await pasa(700);
  assert.deepEqual(dicho, [M, "mar"]);
  acaba();
  assert.equal(await todo, true);
  assert.equal(voz.sonandoAhora(), null);
});

test("pedir otra cosa, o callar, corta lo que sonaba y lo que iba detrás", async (reloj) => {
  const { voz, dicho, pasa, acaba } = deMentira(reloj);
  const primera = voz.decir(["palabra-sol", "palabra-mar"]);
  await pasa(200);
  const otra = voz.decir("palabra-pez");
  // Tras cortar, Android necesita un respiro.
  assert.deepEqual(dicho, ["sol"]);
  await pasa(1000);
  assert.equal(await primera, true);
  assert.deepEqual(dicho, ["sol", "pez"]);
  acaba();
  await otra;
  const callada = voz.decir(["palabra-sol", "palabra-mar"]);
  voz.callar();
  await pasa(1000);
  await callada;
  assert.ok(!dicho.includes("mar"));
});

test("si la voz no avisa de que ha acabado, se sigue", async (reloj) => {
  const { voz, dicho, pasa } = deMentira(reloj);
  const todo = voz.decir(["palabra-sol", "palabra-mar"]);
  await pasa(7000);
  assert.deepEqual(dicho, ["sol", "mar"]);
  assert.equal(await todo, true);
});

for (const como of ["falla", "se atasca"] as const) test(`si la grabación ${como}, lo dice la voz`, async (reloj) => {
  const { voz, dicho, pasa, acaba } = deMentira(reloj, como);
  const todo = voz.decir("sonido-j");
  await pasa(2600);
  acaba();
  assert.equal(await todo, true);
  assert.equal(dicho.length, 2);
});

test("las grabaciones se bajan una vez, antes de hacer falta", async (reloj) => {
  const { voz, pedidos, pasa } = deMentira(reloj);
  voz.preparar(["sonido-m", "vocal-a", "sonido-m"]);
  assert.deepEqual(pedidos, [M]);
  const dos = voz.decir(["sonido-m", "sonido-m"]);
  await pasa(1000);
  await dos;
  assert.deepEqual(pedidos, [M]);
});

test("sin voz en la tableta avisa de que no ha sonado", async () => {
  const voz = crearVoz({ sintesis: undefined, frase: () => { throw new Error("no toca"); }, audio: () => { throw new Error("no toca"); }, ahora: () => 0, idioma: () => "es", voz: () => undefined });
  assert.equal(await voz.decir("palabra-sol"), false);
});
