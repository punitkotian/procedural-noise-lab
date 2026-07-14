export function fbm(
  noiseFn,
  x,
  y,
  { octaves = 5, lacunarity = 2, persistence = 0.5 } = {},
) {
  let total = 0;
  let amplitude = 1;
  let frequency = 1;

  for (let i = 0; i < octaves; i++) {
    total += amplitude * noiseFn(x * frequency, y * frequency);

    amplitude *= persistence;
    frequency *= lacunarity;
  }

  const norm =
    persistence === 1
      ? octaves
      : (1 - Math.pow(persistence, octaves)) / (1 - persistence);

  return total / norm;
}
