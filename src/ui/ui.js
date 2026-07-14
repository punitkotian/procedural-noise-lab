import { ProGUI } from "./pro-gui.js";

function debounce(func, timeout = 0) {
  let timer;
  return (...args) => {
    clearTimeout(timer);
    timer = setTimeout(() => func(...args), timeout);
  };
}

export function setupUI(params, update, updateSeed) {
  const gui = new ProGUI("Noise Lab", true, "noise-gui");

  const debouncedUpdate = debounce(update, 10);

  // -----------------------
  // FOLDERS
  // -----------------------
  const global = gui.addFolder("Global");
  const fbm = gui.addFolder("FBM");
  const warp = gui.addFolder("Warp");
  const tex = gui.addFolder("Texture");

  // -----------------------
  // VISIBILITY LOGIC
  // -----------------------
  function updateFolderVisibility(mode) {
    const hasFBM = mode.includes("FBM");
    const hasWarp = mode.includes("Warp");

    fbm.folder.style.display = hasFBM ? "" : "none";
    warp.folder.style.display = hasWarp ? "" : "none";
  }

  // -----------------------
  // GLOBAL CONTROLS
  // -----------------------
  gui.addSlider(global.content, {
    label: "Seed",
    object: params,
    property: "seed",
    min: 0,
    max: 9999,
    step: 1,
    callback: updateSeed,
  });

  gui.addSlider(global.content, {
    label: "Scale",
    object: params,
    property: "scale",
    min: 10,
    max: 300,
    step: 1,
    callback: debouncedUpdate,
  });

  gui.addSelect(global.content, {
    label: "Mode",
    options: ["Perlin", "FBM", "Warp", "WarpFBM"],
    object: params,
    property: "mode",
    callback: (val) => {
      debouncedUpdate(val);
      updateFolderVisibility(val);
    },
  });

  // -----------------------
  // FBM CONTROLS
  // -----------------------
  gui.addSlider(fbm.content, {
    label: "Octaves",
    object: params,
    property: "octaves",
    min: 1,
    max: 8,
    step: 1,
    callback: debouncedUpdate,
  });

  gui.addSlider(fbm.content, {
    label: "Lacunarity",
    object: params,
    property: "lacunarity",
    min: 1,
    max: 4,
    step: 0.1,
    callback: debouncedUpdate,
  });

  gui.addSlider(fbm.content, {
    label: "Persistence",
    object: params,
    property: "persistence",
    min: 0.1,
    max: 1,
    step: 0.05,
    callback: debouncedUpdate,
  });

  // -----------------------
  // WARP CONTROLS
  // -----------------------
  gui.addSlider(warp.content, {
    label: "Warp Strength",
    object: params,
    property: "warpStrength",
    min: 0,
    max: 100,
    step: 1,
    callback: debouncedUpdate,
  });

gui.addSlider(warp.content, {
  label: "Warp Scale",
  object: params,
  property: "warpScale",
  min: 10,
  max: 300,
  step: 1,
  callback: debouncedUpdate,
});

  // -----------------------
  // TEXTURE CONTROLS
  // -----------------------
  gui.addSelect(tex.content, {
    label: "Preset",
    options: ["Grayscale", "Cloud", "Lava", "Marble", "Wood", "Terrain"],
    object: params,
    property: "texture",
    callback: debouncedUpdate,
  });

  // -----------------------
  // INITIAL STATE
  // -----------------------
  updateFolderVisibility(params.mode);
}