import {
  NoiseField,
  generateField,
  normalizeField,
  renderField,
} from "./fieldPipeline.js";

import { fbm } from "./noise/fbm.js";
import { Perlin2D } from "./noise/perlin.js";
import { setupUI } from "./ui/ui.js";
import { colorMap } from "./utils/color.js";
import { renderHistogram } from "./histogram/histogram.js";


const canvas = document.getElementById("canvas");
const ctx = canvas.getContext("2d");

const histCanvas = document.getElementById("histogram");
const histCtx = histCanvas.getContext("2d");

const layersContainer = document.getElementById("layers");
const sumContainer = document.getElementById("sumSteps");


const params = {
  seed: 123,
  scale: 100,

  octaves: 5,
  lacunarity: 2,
  persistence: 0.5,

  warpStrength: 30,
  warpScale: 50,

  mode: "Perlin", // "Perlin" | "FBM" | "Warp" | "WarpFBM"
  texture: "Grayscale",
};


let perlin = new Perlin2D(params.seed);


function resize() {
  const SIZE = 500;

  canvas.width = SIZE;
  canvas.height = SIZE;

  histCanvas.width = SIZE;
  histCanvas.height = 120;

  update();
}

window.addEventListener("resize", resize);
resize();


function baseNoise(x, y) {
  return perlin.noise(x / params.scale, y / params.scale);
}

function rawNoise(x, y) {
  return perlin.noise(x, y);
}

function fbmNoise(x, y) {
  return fbm(baseNoise, x, y, {
    octaves: params.octaves,
    lacunarity: params.lacunarity,
    persistence: params.persistence,
  });
}

function generatePerlin(width, height) {
  return normalizeField(generateField(width, height, baseNoise));
}

function generateFBM(width, height) {
  const layers = [];
  const combinedSteps = [];

  let amplitude = 1;
  let frequency = 1;

  const total = new Float32Array(width * height);

  for (let o = 0; o < params.octaves; o++) {
    const sampler = (x, y) =>
      baseNoise(x * frequency, y * frequency) * amplitude;

    const field = generateField(width, height, sampler);

    layers.push(normalizeField(field));

    for (let i = 0; i < total.length; i++) {
      total[i] += field.data[i];
    }

    combinedSteps.push(
      normalizeField(new NoiseField(width, height, total.slice())),
    );

    amplitude *= params.persistence;
    frequency *= params.lacunarity;
  }

  return {
    final: combinedSteps[combinedSteps.length - 1],
    layers,
    combinedSteps,
  };
}

function generateWarp(width, height, warpSource, finalSource) {
  const data = new Float32Array(width * height);
  let offset = { x: 5.2, y: 1.3 };

  let i = 0;

  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const wx = warpSource(x / params.warpScale, y / params.warpScale);
      const wy = warpSource(
        (x + offset.x) / params.warpScale,
        (y + offset.y) / params.warpScale,
      );

      const warpedX = x + wx * params.warpStrength;
      const warpedY = y + wy * params.warpStrength;

      data[i++] = finalSource(warpedX, warpedY);
    }
  }

  return normalizeField(new NoiseField(width, height, data));
}

function generatePipeline(width, height) {
  switch (params.mode) {
    case "Perlin":
      return {
        final: generatePerlin(width, height),
        layers: [],
        combinedSteps: [],
      };

    case "FBM":
      return generateFBM(width, height);

    case "Warp":
      return {
        final: generateWarp(width, height, rawNoise, baseNoise),
        layers: [],
        combinedSteps: [],
      };

    case "WarpFBM":
      return {
        final: generateWarp(width, height, rawNoise, fbmNoise),
        layers: [],
        combinedSteps: [],
      };

    default:
      return {
        final: generatePerlin(width, height),
        layers: [],
        combinedSteps: [],
      };
  }
}

function getColor(v, x, y) {
  const fn = colorMap[params.texture] || colorMap["Grayscale"];
  return fn(v, x, y);
}

function createPreview(title, field) {
  const wrapper = document.createElement("div");
  wrapper.className = "layer";

  const canvas = document.createElement("canvas");
  canvas.width = 200;
  canvas.height = 200;

  const ctx = canvas.getContext("2d");
  renderField(ctx, field, getColor);

  const label = document.createElement("div");
  label.innerText = title;

  wrapper.appendChild(canvas);
  wrapper.appendChild(label);

  return wrapper;
}

function renderLayers(layers) {
  layers.forEach((field, i) => {
    layersContainer.appendChild(createPreview(`Layer ${i + 1}`, field));
  });
}

function renderCombined(steps) {
  steps.forEach((field, i) => {
    sumContainer.appendChild(createPreview(`Sum ${i + 1}`, field));
  });
}

function update() {
  const { final, layers, combinedSteps } = generatePipeline(
    canvas.width,
    canvas.height,
  );

  // main
  renderField(ctx, final, getColor);

  // histogram (always)
  renderHistogram(histCtx, final.data);

  // clear UI
  layersContainer.innerHTML = "";
  sumContainer.innerHTML = "";

  // FBM debug views only
  if (params.mode === "FBM") {
    renderLayers(layers);
    renderCombined(combinedSteps);
  }
}

function updateSeed(newSeed) {
  params.seed = newSeed;
  perlin = new Perlin2D(newSeed);
  update();
}

setupUI(params, update, updateSeed);

update();
