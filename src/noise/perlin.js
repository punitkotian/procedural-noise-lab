import { fade, lerp } from "../utils/math.js";
import { createPermutation } from "./permutation.js";

export class Perlin2D {
  constructor(seed = 123) {
    this.perm = createPermutation(seed);
  }

  gradient(hash, x, y) {
    const h = hash & 7; // 8 direction
    const u = h < 4 ? x : y;
    const v = h < 4 ? y : x;

    return (h & 1 ? -u : u) + (h & 2 ? -v : v);
  }

  noise(x, y) {
    // 1. Find grid cell
    const X = Math.floor(x) & 255;
    const Y = Math.floor(y) & 255;

    // 2. Local position inside cell
    const xf = x - Math.floor(x);
    const yf = y - Math.floor(y);

    // 3. Fade curves
    const u = fade(xf);
    const v = fade(yf);

    const perm = this.perm;

    // 4. Hash coordinates of the 4 corners
    const A = perm[X] + Y;
    const AA = perm[A];
    const AB = perm[A + 1];
    const B = perm[X + 1] + Y;
    const BA = perm[B];
    const BB = perm[B + 1];

    // 5. Add blended results from 4 corners
    const x1 = lerp(this.gradient(AA, xf, yf), this.gradient(BA, xf - 1, yf), u);
    const x2 = lerp(this.gradient(AB, xf, yf - 1), this.gradient(BB, xf - 1, yf - 1), u);

    return lerp(x1, x2, v);
  }
}
