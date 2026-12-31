(() => {
  try {
    const validSkins = new Set(["obsidian", "aurora", "daylight", "system"]);
    const savedSkin = localStorage.getItem("clg_skin");
    const skin = validSkins.has(savedSkin) ? savedSkin : "obsidian";
    const savedScheme = localStorage.getItem("clg_color_scheme");
    let scheme = "dark";
    if (skin === "daylight") {
      scheme = "light";
    } else if (skin === "system") {
      scheme = "light dark";
    } else if (savedScheme === "light" || savedScheme === "dark" || savedScheme === "light dark") {
      scheme = savedScheme;
    }
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = scheme;
    document.documentElement.dataset.skin = skin;
    const validMeshes = new Set(["default", "aurora-bay", "sunset-glass", "forest-mist", "sakura-dream"]);
    const savedMesh = localStorage.getItem("clg_mesh");
    document.documentElement.dataset.mesh = validMeshes.has(savedMesh) ? savedMesh : "default";
    if (localStorage.getItem("clg_power_saver") === "1") {
      document.documentElement.dataset.powerSaver = "1";
    } else {
      delete document.documentElement.dataset.powerSaver;
    }
    const savedBlur = Number(localStorage.getItem("clg_blur"));
    if (Number.isFinite(savedBlur) && savedBlur >= 0 && savedBlur <= 32) {
      document.documentElement.style.setProperty("--blur-strength", `${savedBlur}px`);
    }
    const savedDim = Number(localStorage.getItem("clg_dim"));
    if (Number.isFinite(savedDim) && savedDim >= 0 && savedDim <= 75) {
      document.documentElement.style.setProperty("--wallpaper-dim", String(savedDim / 100));
    }
  } catch {
    document.documentElement.dataset.skin = "obsidian";
  }
})();
