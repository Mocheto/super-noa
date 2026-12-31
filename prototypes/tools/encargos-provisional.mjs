// Dibujos provisionales de los encargos (10 objetos, 5 × 2 celdas de 128 px). Uso: node prototypes/tools/encargos-provisional.mjs salida.png
import { chromium } from "@playwright/test";
const dibujos = [
  '<path d="M20 68C18 34 34 22 50 22s32 12 30 46Z" fill="#e8483f"/><path d="M34 27 28 66M50 22V66M66 27l6 39" stroke="#a82a35" stroke-width="4"/><rect x="13" y="62" width="74" height="22" rx="10" fill="#fff"/><circle cx="50" cy="17" r="11" fill="#fff"/>',
  '<g transform="rotate(-35 50 50)"><rect x="6" y="38" width="30" height="24" rx="4" fill="#ffd34d"/><rect x="34" y="33" width="28" height="34" rx="4" fill="#9a5a2c"/><rect x="60" y="28" width="30" height="44" rx="5" fill="#ffd34d"/><path d="M90 32v36" stroke="#8fe0ff" stroke-width="8"/></g>',
  '<path d="M50 8c20 0 34 32 34 50S70 92 50 92 16 78 16 58 30 8 50 8Z" fill="#fff0c9"/><g fill="#66b84e" stroke="none"><circle cx="38" cy="40" r="8"/><circle cx="62" cy="56" r="10"/><circle cx="38" cy="72" r="7"/><circle cx="58" cy="27" r="5"/></g>',
  '<path d="M14 30h62l12 14v40H26L14 72Z" fill="#6f7fd6"/><path d="M14 30h62v42H14Z" fill="#93a4f2"/><path d="M34 30v42M55 30v42M14 50h62" stroke="#ffe28a" stroke-width="5"/>',
  '<path d="M50 30v48c0 14-18 14-18 2" fill="none" stroke-width="6"/><path d="M10 50C12 22 32 12 50 12s38 10 40 38c-8-8-18-8-26 0-8-8-20-8-28 0-8-8-18-8-26 0Z" fill="#ef6fa5"/><path d="M36 50c0-20 6-32 14-38 8 6 14 18 14 38" fill="#ffc1da"/>',
  '<path d="M46 54 30 88" stroke-width="16"/><path d="M46 54 30 88" stroke="#b9743a" stroke-width="8"/><ellipse cx="58" cy="34" rx="24" ry="28" transform="rotate(25 58 34)" fill="#ff8a3d"/><path d="M38 28c14 0 28 8 38 20M36 40c10 0 20 6 28 14" fill="none" stroke="#ffe28a" stroke-width="6"/>',
  '<path d="M22 14h42l16 16v56H22Z" fill="#fff8e2"/><path d="M64 14v16h16" fill="#e5d3a8"/><path d="M30 44h42M30 54h42M30 64h42" stroke-width="2.5"/><ellipse cx="42" cy="66" rx="7" ry="5" fill="#7a4fb0"/><ellipse cx="62" cy="60" rx="7" ry="5" fill="#7a4fb0"/><path d="M49 66V42l20-6v24" fill="none"/>',
  '<path d="M34 22c0-14 32-14 32 0" fill="none" stroke="#c8323c" stroke-width="8"/><circle cx="50" cy="54" r="32" fill="#ffd34d"/><path d="M19 52h62" /><path d="M50 60v18" stroke-width="7"/><circle cx="50" cy="62" r="7" fill="#2f1d33"/><path d="M32 38c4-6 10-8 14-8" stroke="#fff6c9" stroke-width="6" fill="none"/>',
  '<rect x="40" y="8" width="20" height="14" rx="4" fill="#d8dde6"/><circle cx="50" cy="56" r="34" fill="#3f9c78"/><circle cx="50" cy="56" r="21" fill="#7bd0a8"/><path d="M50 44c8 10 10 14 10 18a10 10 0 0 1-20 0c0-4 2-8 10-18Z" fill="#8fe0ff"/><path d="M18 42C4 60 14 90 40 92" fill="none" stroke="#9a5a2c" stroke-width="6"/>',
  '<path d="M12 34h50v18H50a24 24 0 1 1-34 0Z" fill="#5aa9e6"/><circle cx="36" cy="64" r="11" fill="#fff"/><rect x="58" y="32" width="26" height="22" rx="4" fill="#ffd34d"/><path d="M30 34V18" stroke-width="6"/><circle cx="30" cy="14" r="7" fill="#ff8a7a"/>',
];
(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport: { width: 640, height: 256 } });
  await pagina.setContent(`<style>body{margin:0;background:none;display:grid;grid-template-columns:repeat(5,128px)}svg{width:112px;height:112px;margin:8px}</style>${dibujos.map((d) => `<svg viewBox="0 0 100 100" stroke="#2f1d33" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">${d}</svg>`).join("")}`);
  await pagina.screenshot({ path: process.argv[2], omitBackground: true });
  await navegador.close();
})();
