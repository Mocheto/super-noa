import { MAP_HEIGHT, MAP_WIDTH } from "./worldMapData.ts";

export type MapPoint = { x: number; y: number };
export type MapSize = { width: number; height: number };
export type MapZoom = "near" | "all" | number;

const ratio = MAP_WIDTH / MAP_HEIGHT;
const clamp = (value: number, minimum: number, maximum: number) => Math.max(minimum, Math.min(maximum, value));

/** Alto que ocupan abajo los botones TRAJES / NOA / CASA (ver `.map-noa-botones`): el mapa se puede subir esa altura
 * de más para que lo que queda en el borde de abajo, como el reino secreto y la avioneta, no quede tapado. */
export const mapBottomReserve = (viewport: MapSize) => viewport.height >= 600 && viewport.width >= 600 ? 130 : 112;

export function mapZoomLimits(viewport: MapSize) {
  // El mapa entero se ve por encima de los botones.
  const fit = Math.min(viewport.width, Math.max(0, viewport.height - mapBottomReserve(viewport)) * ratio);
  // Keep full-size labels, shop badges and adjacent detours separate even on a narrow screen.
  const near = Math.max(1700, Math.min(viewport.width, viewport.height * ratio));
  return { fit, near, max: Math.max(near, 2200) };
}

export function mapFrame(viewport: MapSize, center: MapPoint, zoom: MapZoom) {
  const { fit, near, max } = mapZoomLimits(viewport);
  const width = zoom === "all" ? fit : zoom === "near" ? near : clamp(zoom, fit, max);
  const height = width / ratio;
  // Si cabe entero sobre los botones, se queda quieto y centrado; si no, se arrastra, también cuando cabe en la ventana.
  const offset = (at: number, stage: number, window: number, reserve = 0) => stage + reserve <= window
    ? Math.min((window - stage) / 2, window - stage - reserve)
    : clamp(window / 2 - stage * at / 100, window - stage - reserve, 0);
  return { width, height, x: offset(center.x, width, viewport.width), y: offset(center.y, height, viewport.height, mapBottomReserve(viewport)) };
}

export function mapPointAt(frame: ReturnType<typeof mapFrame>, point: MapPoint): MapPoint {
  return { x: (point.x - frame.x) / frame.width * 100, y: (point.y - frame.y) / frame.height * 100 };
}

export function mapCenterAt(viewport: MapSize, frame: ReturnType<typeof mapFrame>, anchor: MapPoint, point: MapPoint): MapPoint {
  const center = {
    x: anchor.x + (viewport.width / 2 - point.x) / frame.width * 100,
    y: anchor.y + (viewport.height / 2 - point.y) / frame.height * 100,
  };
  const placed = mapFrame(viewport, center, frame.width);
  return mapPointAt(placed, { x: viewport.width / 2, y: viewport.height / 2 });
}

export function mapPointIsVisible(viewport: MapSize, frame: ReturnType<typeof mapFrame>, point: MapPoint, margin = 74) {
  const x = frame.x + frame.width * point.x / 100;
  const y = frame.y + frame.height * point.y / 100;
  return x >= margin && x <= viewport.width - margin && y >= margin && y <= viewport.height - Math.max(margin, mapBottomReserve(viewport));
}
