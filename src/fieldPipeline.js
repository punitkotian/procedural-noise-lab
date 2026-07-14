export class NoiseField {
  constructor(width, height, data) {
    this.width = width;
    this.height = height;
    this.data = data;
  }

  get(x, y) {
    return this.data[y * this.width + x];
  }

  set(x, y, value) {
    this.data[y * this.width + x] = value;
  }
}

export function generateField(width, height, sampler) {
  const data = new Float32Array(width * height);

  let i = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      data[i++] = sampler(x, y);
    }
  }

  return new NoiseField(width, height, data);
}

export function normalizeField(field) {
  const newData = new Float32Array(field.data.length);

  let min = Infinity;
  let max = -Infinity;

  for (let v of field.data) {
    if (v < min) min = v;
    if (v > max) max = v;
  }

  const range = max - min || 1;

  for (let i = 0; i < field.data.length; i++) {
    newData[i] = (field.data[i] - min) / range;
  }

  return new NoiseField(field.width, field.height, newData);
}

export function renderField(ctx, field, colorFn) {
  const image = ctx.createImageData(field.width, field.height);
  const data = image.data;

  const fieldData = field.data;
  const fieldDataLength = field.data.length;
  let di = 0;

  for (let i = 0; i < fieldDataLength; i++) {
    const v = fieldData[i];

    const x = i % field.width;
    const y = (i / field.width) | 0;

    const [r, g, b] = colorFn(v, x, y);

    data[di++] = r;
    data[di++] = g;
    data[di++] = b;
    data[di++] = 255;
  }

  ctx.putImageData(image, 0, 0);
}
