import { lerp, lerpColor, smoothstep } from "./math.js";

export function grayscale(v) {
  const c = v * 255;
  return [c, c, c];
}

export function terrainColor(v) {
  const t = Math.pow(v, 1.2); 
  const deep = [0, 0, 120];
  const shallow = [0, 120, 200];
  const sand = [240, 230, 140];
  const grass = [50, 160, 60];
  const rock = [120, 120, 120];
  const snow = [255, 255, 255];

  if (t < 0.35) return lerpColor(deep, shallow, smoothstep(0.0, 0.3, t));
  if (t < 0.38) return lerpColor(shallow, sand, smoothstep(0.3, 0.4, t));
  if (t < 0.6) return lerpColor(sand, grass, smoothstep(0.4, 0.6, t));
  if (t < 0.8) return lerpColor(grass, rock, smoothstep(0.6, 0.8, t));

  return lerpColor(rock, snow, smoothstep(0.8, 1.0, t));
}

export function cloudColor(v) {
  const sky = [135, 180, 255]; 
  const cloud = [255, 255, 255];
  const t = smoothstep(0.5, 0.75, v);

  return lerpColor(sky, cloud, t);
}


export function marbleColor(v, x, y) {
  const scale = 0.02;

  const nx = x * scale;

  const pattern = Math.sin(nx * 12 + v * 6);

  const t = (pattern + 1) * 0.5;

  const light = [230, 230, 235];
  const dark = [80, 80, 90];

  return lerpColor(light, dark, t);
}

export function woodColor(v, x, y) {
  const scale = 0.02;

  let nx = x * scale;
  let ny = y * scale;

  const warp = 0.5;
  const wx = nx + warp * v;
  const wy = ny + warp * v;

  let grain = wx * 25 + wy * 3;

  grain += v * 6.0;

  let rings = grain - Math.floor(grain);

  const cx = 0.4;
  const cy = 0.6;

  const dx = nx - cx;
  const dy = ny - cy;

  const knot = Math.exp(-8 * (dx * dx + dy * dy));
  const angle = Math.atan2(dy, dx);

  rings += knot * angle * 2.0;

  rings = rings - Math.floor(rings);

  const light = [190, 140, 90];
  const dark = [90, 50, 20];

  return lerpColor(light, dark, rings);
}

export function lavaColor(v, x = 0, y = 0) {
  const dark = [25, 4, 6]; 
  const ember = [70, 10, 5]; 
  const red = [180, 20, 0];
  const orange = [255, 90, 0];
  const yellow = [255, 200, 20];
  const white = [255, 245, 200];

  v = 1.0 - Math.abs(v * 2.0 - 1.0); 
  v = Math.pow(v, 3.5); 

  const variation = Math.sin(x * 0.05) * Math.cos(y * 0.05) * 0.08;
  v += variation;

  const edge = Math.pow(1.0 - v, 2.0);
  v -= edge * 0.15;

  v = Math.max(0, Math.min(1, v));

  if (v < 0.4) {
    const t = v / 0.4;
    return lerpColor(dark, ember, t);
  }

  if (v < 0.6) {
    const t = (v - 0.4) / 0.2;
    return lerpColor(ember, red, t);
  }

  if (v < 0.8) {
    const t = (v - 0.6) / 0.2;
    return lerpColor(red, orange, t);
  }

  if (v < 0.93) {
    const t = (v - 0.8) / 0.13;
    return lerpColor(orange, yellow, t);
  }

  const t = (v - 0.93) / 0.07;
  return lerpColor(yellow, white, t);
}

export const colorMap = {
  Grayscale: grayscale,
  Cloud: cloudColor,
  Lava: lavaColor,
  Marble: marbleColor,
  Wood: woodColor,
  Terrain: terrainColor,
};
