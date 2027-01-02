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
    const validClocks = new Set(["digital", "analog", "stacked"]);
    const savedClock = localStorage.getItem("clg_clock_style");
    document.documentElement.dataset.clockStyle = validClocks.has(savedClock) ? savedClock : "digital";
    if (localStorage.getItem("clg_power_saver") === "1") {
      document.documentElement.dataset.powerSaver = "1";
    } else {
      delete document.documentElement.dataset.powerSaver;
    }
    const rawBlur = localStorage.getItem("clg_blur");
    if (rawBlur !== null && rawBlur !== "") {
      const savedBlur = Number(rawBlur);
      if (Number.isFinite(savedBlur) && savedBlur >= 0 && savedBlur <= 32) {
        document.documentElement.style.setProperty("--blur-strength", `${savedBlur}px`);
      }
    }
    const rawDim = localStorage.getItem("clg_dim");
    if (rawDim !== null && rawDim !== "") {
      const savedDim = Number(rawDim);
      if (Number.isFinite(savedDim) && savedDim >= 0 && savedDim <= 75) {
        document.documentElement.style.setProperty("--wallpaper-dim", String(savedDim / 100));
      }
    }
  } catch {
    document.documentElement.dataset.skin = "obsidian";
  }
})();
