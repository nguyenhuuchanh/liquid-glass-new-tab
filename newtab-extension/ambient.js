(() => {
  "use strict";

  const FRAME_INTERVAL_MS = 1000 / 30;
  const SOFT_FRAME_INTERVAL_MS = 1000 / 20;
  const MAX_DPR = 1.5;
  const FRAME_TOLERANCE_MS = 4;
  const TRANSITION_SEC = 0.42;
  const MAX_RIPPLES = 6;
  const isSoftTheme = () => theme === "CloudWaves" || theme === "AuroraBorealis" || theme === "Sunbeams";

  let canvas = null;
  let ctx = null;
  let prevCanvas = null;
  let prevCtx = null;
  let transitionAlpha = 0;

  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let lastFrameTime = 0;
  let simTime = 0;
  let theme = "CloudWaves";
  let skin = "obsidian";
  let paused = false;
  let powerSaver = false;

  // Smooth cursor parallax state (-1 .. +1)
  let targetPx = 0;
  let targetPy = 0;
  let px = 0;
  let py = 0;
  let cursorClientX = -9999;
  let cursorClientY = -9999;
  let cursorActive = false;

  let particles = [];
  let stars = [];
  let clouds = [];
  let fireflies = [];
  let bubbles = [];
  let raindrops = [];
  let splashes = [];
  let ripples = [];
  let shootingStar = null;
  let nextShootAt = 2.8;

  // Offscreen sprite & gradient caches (zero per-frame gradient allocations!)
  const spriteCache = new Map();
  let gradCacheKey = "";
  let cachedGrads = {};

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lightQuery = window.matchMedia("(prefers-color-scheme: light)");
  const canHoverQuery = window.matchMedia("(hover: hover)");

  function resolvedIsLight() {
    if (skin === "daylight") return true;
    if (skin === "system") return lightQuery.matches;
    return false;
  }

  function makeOffscreen(size, drawFn) {
    const off = document.createElement("canvas");
    off.width = size;
    off.height = size;
    const octx = off.getContext("2d");
    drawFn(octx, size);
    return off;
  }

  function getSprite(key, size, drawFn) {
    const existing = spriteCache.get(key);
    if (existing) return existing;
    const built = makeOffscreen(size, drawFn);
    spriteCache.set(key, built);
    return built;
  }

  function ensurePrevBuffer() {
    if (!prevCanvas) {
      prevCanvas = document.createElement("canvas");
      prevCtx = prevCanvas.getContext("2d", { alpha: true });
    }
    const cw = Math.max(1, Math.floor(width * dpr));
    const ch = Math.max(1, Math.floor(height * dpr));
    if (prevCanvas.width !== cw || prevCanvas.height !== ch) {
      prevCanvas.width = cw;
      prevCanvas.height = ch;
    }
  }

  function captureTransitionSnapshot() {
    if (!canvas || !width || !height || reducedMotionQuery.matches || powerSaver) return;
    ensurePrevBuffer();
    if (!prevCtx) return;
    prevCtx.setTransform(1, 0, 0, 1, 0, 0);
    prevCtx.clearRect(0, 0, prevCanvas.width, prevCanvas.height);
    prevCtx.drawImage(canvas, 0, 0);
    transitionAlpha = 1;
  }

  function ensureGradCache(isLight) {
    const key = `${width}x${height}|${isLight ? 1 : 0}`;
    if (gradCacheKey === key) return cachedGrads;
    gradCacheKey = key;

    // glass-token synced: soft aurora ribbons with luminous lower curtain crest (zero hard edges!)
    const auroraRibbons = isLight
      ? [
          { y: 0.24, h: 220, stops: [[0, "rgba(16, 185, 129, 0)"], [0.42, "rgba(16, 185, 129, 0.14)"], [0.74, "rgba(16, 185, 129, 0.24)"], [0.90, "rgba(110, 231, 183, 0.10)"], [1, "rgba(16, 185, 129, 0)"]], crest: "rgba(16, 185, 129, 0.22)" },
          { y: 0.39, h: 235, stops: [[0, "rgba(56, 189, 248, 0)"], [0.44, "rgba(56, 189, 248, 0.12)"], [0.76, "rgba(56, 189, 248, 0.22)"], [0.90, "rgba(125, 211, 252, 0.09)"], [1, "rgba(56, 189, 248, 0)"]], crest: "rgba(14, 165, 233, 0.20)" },
          { y: 0.52, h: 195, stops: [[0, "rgba(129, 140, 248, 0)"], [0.45, "rgba(129, 140, 248, 0.11)"], [0.76, "rgba(167, 139, 250, 0.19)"], [0.91, "rgba(196, 181, 253, 0.08)"], [1, "rgba(129, 140, 248, 0)"]], crest: "rgba(129, 140, 248, 0.18)" },
        ]
      : [
          { y: 0.23, h: 250, stops: [[0, "rgba(16, 185, 129, 0)"], [0.38, "rgba(16, 185, 129, 0.12)"], [0.72, "rgba(52, 211, 153, 0.28)"], [0.88, "rgba(110, 231, 183, 0.12)"], [1, "rgba(16, 185, 129, 0)"]], crest: "rgba(110, 231, 183, 0.30)" },
          { y: 0.38, h: 265, stops: [[0, "rgba(56, 189, 248, 0)"], [0.40, "rgba(56, 189, 248, 0.11)"], [0.74, "rgba(56, 189, 248, 0.26)"], [0.89, "rgba(125, 211, 252, 0.10)"], [1, "rgba(56, 189, 248, 0)"]], crest: "rgba(125, 211, 252, 0.26)" },
          { y: 0.52, h: 220, stops: [[0, "rgba(129, 140, 248, 0)"], [0.42, "rgba(129, 140, 248, 0.10)"], [0.75, "rgba(167, 139, 250, 0.22)"], [0.90, "rgba(196, 181, 253, 0.08)"], [1, "rgba(129, 140, 248, 0)"]], crest: "rgba(196, 181, 253, 0.22)" },
        ];

    const auroraGrads = auroraRibbons.map((r) => {
      const g = ctx.createLinearGradient(0, height * r.y - r.h * 0.58, 0, height * r.y + r.h * 0.58);
      for (const [stop, color] of r.stops) g.addColorStop(stop, color);
      return { fill: g, crest: r.crest };
    });

    const cloudWaveGrads = isLight
      ? [
          {
            fill: (() => {
              const g = ctx.createLinearGradient(0, height * 0.58, 0, height);
              g.addColorStop(0, "rgba(56, 189, 248, 0.30)");
              g.addColorStop(1, "rgba(125, 211, 252, 0.13)");
              return g;
            })(),
            crest: "rgba(255, 255, 255, 0.72)",
          },
          {
            fill: (() => {
              const g = ctx.createLinearGradient(0, height * 0.68, 0, height);
              g.addColorStop(0, "rgba(129, 140, 248, 0.24)");
              g.addColorStop(1, "rgba(196, 181, 253, 0.15)");
              return g;
            })(),
            crest: "rgba(255, 255, 255, 0.80)",
          },
          {
            fill: (() => {
              const g = ctx.createLinearGradient(0, height * 0.78, 0, height);
              g.addColorStop(0, "rgba(255, 255, 255, 0.74)");
              g.addColorStop(1, "rgba(241, 245, 255, 0.88)");
              return g;
            })(),
            crest: "rgba(255, 255, 255, 0.96)",
          },
        ]
      : [
          {
            fill: (() => {
              const g = ctx.createLinearGradient(0, height * 0.58, 0, height);
              g.addColorStop(0, "rgba(56, 189, 248, 0.19)");
              g.addColorStop(1, "rgba(14, 165, 233, 0.04)");
              return g;
            })(),
            crest: "rgba(125, 211, 252, 0.34)",
          },
          {
            fill: (() => {
              const g = ctx.createLinearGradient(0, height * 0.69, 0, height);
              g.addColorStop(0, "rgba(129, 140, 248, 0.22)");
              g.addColorStop(1, "rgba(79, 70, 229, 0.06)");
              return g;
            })(),
            crest: "rgba(199, 210, 254, 0.32)",
          },
          {
            fill: (() => {
              const g = ctx.createLinearGradient(0, height * 0.80, 0, height);
              g.addColorStop(0, "rgba(148, 163, 184, 0.16)");
              g.addColorStop(1, "rgba(15, 23, 42, 0.10)");
              return g;
            })(),
            crest: "rgba(226, 232, 240, 0.28)",
          },
        ];

    // Soft luminous atmospheric glaze for Sunbeams (no muddy opaque brown/yellow over blue/purple!)
    const sunWashGrad = ctx.createRadialGradient(
      width * 0.85,
      height * 0.12,
      10,
      width * 0.72,
      height * 0.25,
      Math.max(width, height) * 0.88
    );
    if (isLight) {
      sunWashGrad.addColorStop(0, "rgba(255, 251, 235, 0.70)");
      sunWashGrad.addColorStop(0.32, "rgba(254, 226, 179, 0.36)");
      sunWashGrad.addColorStop(0.68, "rgba(255, 237, 213, 0.12)");
      sunWashGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    } else {
      sunWashGrad.addColorStop(0, "rgba(255, 237, 213, 0.24)");
      sunWashGrad.addColorStop(0.28, "rgba(251, 180, 120, 0.14)");
      sunWashGrad.addColorStop(0.58, "rgba(244, 143, 177, 0.08)");
      sunWashGrad.addColorStop(1, "rgba(255, 255, 255, 0)");
    }

    const sunHorizonGrad = ctx.createLinearGradient(0, height * 0.76, 0, height);
    if (isLight) {
      sunHorizonGrad.addColorStop(0, "rgba(254, 215, 170, 0)");
      sunHorizonGrad.addColorStop(1, "rgba(254, 215, 170, 0.34)");
    } else {
      sunHorizonGrad.addColorStop(0, "rgba(251, 146, 60, 0)");
      sunHorizonGrad.addColorStop(1, "rgba(244, 114, 182, 0.09)");
    }

    const auroraRayGrad = ctx.createLinearGradient(0, height * 0.10, 0, height * 0.66);
    auroraRayGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
    auroraRayGrad.addColorStop(0.45, isLight ? "rgba(14, 165, 233, 0.10)" : "rgba(167, 243, 208, 0.13)");
    auroraRayGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

    const rainMistGrad = ctx.createLinearGradient(0, height * 0.72, 0, height);
    rainMistGrad.addColorStop(0, "rgba(125, 211, 252, 0)");
    rainMistGrad.addColorStop(1, isLight ? "rgba(186, 230, 253, 0.34)" : "rgba(56, 189, 248, 0.14)");

    // glass-token synced: Snow mist + bottom snow drift
    const snowMistGrad = ctx.createLinearGradient(0, 0, 0, height * 0.62);
    snowMistGrad.addColorStop(0, isLight ? "rgba(186, 230, 253, 0.24)" : "rgba(148, 197, 255, 0.10)");
    snowMistGrad.addColorStop(1, "rgba(186, 230, 253, 0)");

    const snowDriftGrad = ctx.createLinearGradient(0, height * 0.84, 0, height);
    snowDriftGrad.addColorStop(0, isLight ? "rgba(255, 255, 255, 0.74)" : "rgba(224, 242, 254, 0.16)");
    snowDriftGrad.addColorStop(1, isLight ? "rgba(224, 242, 254, 0.90)" : "rgba(148, 163, 184, 0.08)");

    // glass-token synced: Starfield deep sky wash & Fireflies twilight emerald-indigo wash
    const starSkyGrad = ctx.createLinearGradient(0, 0, 0, height);
    if (isLight) {
      starSkyGrad.addColorStop(0, "rgba(199, 210, 254, 0.22)");
      starSkyGrad.addColorStop(1, "rgba(224, 242, 254, 0.04)");
    } else {
      starSkyGrad.addColorStop(0, "rgba(15, 16, 42, 0.38)");
      starSkyGrad.addColorStop(1, "rgba(30, 27, 75, 0.06)");
    }

    const fireflyWashGrad = ctx.createLinearGradient(0, 0, 0, height);
    if (isLight) {
      fireflyWashGrad.addColorStop(0, "rgba(236, 252, 203, 0.18)");
      fireflyWashGrad.addColorStop(1, "rgba(167, 243, 208, 0.14)");
    } else {
      fireflyWashGrad.addColorStop(0, "rgba(15, 23, 42, 0.10)");
      fireflyWashGrad.addColorStop(1, "rgba(6, 78, 59, 0.22)");
    }

    cachedGrads = {
      auroraGrads,
      cloudWaveGrads,
      sunWashGrad,
      sunHorizonGrad,
      auroraRayGrad,
      rainMistGrad,
      snowMistGrad,
      snowDriftGrad,
      starSkyGrad,
      fireflyWashGrad,
    };
    return cachedGrads;
  }

  function getOrbSprite(name, r, g, b, innerA = 1) {
    return getSprite(`orb_${name}`, 64, (octx, s) => {
      const c = s / 2;
      const grad = octx.createRadialGradient(c, c, 0, c, c, c);
      grad.addColorStop(0, `rgba(${r}, ${g}, ${b}, ${innerA})`);
      grad.addColorStop(0.35, `rgba(${r}, ${g}, ${b}, ${(innerA * 0.55).toFixed(3)})`);
      grad.addColorStop(0.7, `rgba(${r}, ${g}, ${b}, ${(innerA * 0.14).toFixed(3)})`);
      grad.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);
      octx.fillStyle = grad;
      octx.fillRect(0, 0, s, s);
    });
  }

  function getStarSparkleSprite(toneIdx, isLight) {
    const colors = isLight
      ? ["14, 165, 233", "99, 102, 241", "236, 72, 153", "15, 23, 42"]
      : ["248, 250, 252", "186, 230, 253", "221, 214, 254", "254, 240, 138"];
    const rgb = colors[toneIdx % colors.length];
    return getSprite(`spark_${toneIdx}_${isLight ? "l" : "d"}`, 48, (octx, s) => {
      const c = s / 2;
      const g = octx.createRadialGradient(c, c, 0, c, c, c * 0.72);
      g.addColorStop(0, `rgba(${rgb}, 0.95)`);
      g.addColorStop(0.22, `rgba(${rgb}, 0.45)`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      octx.fillStyle = g;
      octx.fillRect(0, 0, s, s);

      octx.fillStyle = `rgba(${rgb}, 0.92)`;
      octx.beginPath();
      octx.moveTo(c, 3);
      octx.quadraticCurveTo(c + 1.8, c - 1.8, s - 3, c);
      octx.quadraticCurveTo(c + 1.8, c + 1.8, c, s - 3);
      octx.quadraticCurveTo(c - 1.8, c + 1.8, 3, c);
      octx.quadraticCurveTo(c - 1.8, c - 1.8, c, 3);
      octx.closePath();
      octx.fill();
    });
  }

  // Soft feathered aurora shimmer curtain sprite (no hard vertical bar edges!)
  function getAuroraPlumeSprite(toneIdx, isLight) {
    const colors = isLight
      ? ["16, 185, 129", "56, 189, 248", "129, 140, 248"]
      : ["52, 211, 153", "56, 189, 248", "167, 139, 250"];
    const rgb = colors[toneIdx % colors.length];
    return getSprite(`aurora_plume_${toneIdx}_${isLight ? "l" : "d"}`, 128, (octx, s) => {
      const c = s / 2;
      const g = octx.createRadialGradient(c, s * 0.62, 2, c, s * 0.52, s * 0.48);
      g.addColorStop(0, `rgba(${rgb}, ${isLight ? 0.16 : 0.20})`);
      g.addColorStop(0.45, `rgba(${rgb}, ${isLight ? 0.08 : 0.11})`);
      g.addColorStop(1, `rgba(${rgb}, 0)`);
      octx.fillStyle = g;
      octx.fillRect(0, 0, s, s);
    });
  }

  function getMoonSprite() {
    return getSprite("moon_crescent", 64, (octx, s) => {
      const c = s / 2;
      octx.fillStyle = "rgba(232, 238, 255, 0.90)";
      octx.beginPath();
      octx.arc(c, c, 20, 0, Math.PI * 2);
      octx.fill();
      octx.globalCompositeOperation = "destination-out";
      octx.beginPath();
      octx.arc(c + 8, c - 6, 17, 0, Math.PI * 2);
      octx.fill();
      octx.globalCompositeOperation = "source-over";
    });
  }

  function getCloudPuffSprite(isLight) {
    return getSprite(`puff_${isLight ? "l" : "d"}`, 160, (octx, s) => {
      const lobes = isLight
        ? [
            [52, 92, 42, "rgba(255, 255, 255, 0.76)"],
            [86, 76, 48, "rgba(255, 255, 255, 0.88)"],
            [116, 94, 38, "rgba(224, 242, 254, 0.68)"],
            [74, 102, 46, "rgba(186, 230, 253, 0.44)"],
          ]
        : [
            [52, 92, 42, "rgba(125, 211, 252, 0.16)"],
            [86, 76, 48, "rgba(199, 210, 254, 0.18)"],
            [116, 94, 38, "rgba(148, 163, 184, 0.12)"],
          ];
      for (const [cx, cy, r, col] of lobes) {
        const g = octx.createRadialGradient(cx, cy - r * 0.18, r * 0.08, cx, cy, r);
        g.addColorStop(0, col);
        g.addColorStop(1, "rgba(255, 255, 255, 0)");
        octx.fillStyle = g;
        octx.beginPath();
        octx.arc(cx, cy, r, 0, Math.PI * 2);
        octx.fill();
      }
    });
  }

  function getCrystalSprite(isLight) {
    return getSprite(`crystal_${isLight ? "l" : "d"}`, 48, (octx, s) => {
      const c = s / 2;
      octx.translate(c, c);
      // glass-token synced: icy cyan outer halo glow
      octx.strokeStyle = isLight ? "rgba(14, 165, 233, 0.30)" : "rgba(125, 211, 252, 0.34)";
      octx.lineCap = "round";
      octx.lineWidth = 4.2;
      for (let i = 0; i < 6; i++) {
        octx.save();
        octx.rotate((i * Math.PI) / 3);
        octx.beginPath();
        octx.moveTo(0, 0);
        octx.lineTo(0, -15);
        octx.moveTo(0, -8.5);
        octx.lineTo(-4.2, -12.2);
        octx.moveTo(0, -8.5);
        octx.lineTo(4.2, -12.2);
        octx.stroke();
        octx.restore();
      }
      // Crisp crystalline core
      octx.strokeStyle = isLight ? "rgba(2, 132, 199, 0.88)" : "rgba(248, 250, 252, 0.96)";
      octx.lineWidth = 1.6;
      for (let i = 0; i < 6; i++) {
        octx.save();
        octx.rotate((i * Math.PI) / 3);
        octx.beginPath();
        octx.moveTo(0, 0);
        octx.lineTo(0, -15);
        octx.moveTo(0, -8.5);
        octx.lineTo(-4.2, -12.2);
        octx.moveTo(0, -8.5);
        octx.lineTo(4.2, -12.2);
        octx.stroke();
        octx.restore();
      }
      // Bright center core dot
      octx.fillStyle = "rgba(255, 255, 255, 0.96)";
      octx.beginPath();
      octx.arc(0, 0, 2.2, 0, Math.PI * 2);
      octx.fill();
    });
  }

  // Ultra-soft Gaussian-feathered silk light veil sprite (zero hard seam or stripe edge!)
  function getSunVeilSprite(key, r, g, b) {
    return getSprite(`sunveil_${key}`, 256, (octx, s) => {
      const len = s;
      const vg = octx.createLinearGradient(0, 0, 0, len);
      vg.addColorStop(0, `rgba(${r}, ${g}, ${b}, 0.72)`);
      vg.addColorStop(0.24, `rgba(${r}, ${g}, ${b}, 0.42)`);
      vg.addColorStop(0.58, `rgba(${r}, ${g}, ${b}, 0.16)`);
      vg.addColorStop(0.86, `rgba(${r}, ${g}, ${b}, 0.04)`);
      vg.addColorStop(1, `rgba(${r}, ${g}, ${b}, 0)`);

      octx.save();
      octx.fillStyle = vg;
      octx.fillRect(0, 0, s, len);

      // Smooth bell-shaped Gaussian horizontal feather (zero triangle edge!)
      octx.globalCompositeOperation = "destination-in";
      const hg = octx.createLinearGradient(0, 0, s, 0);
      hg.addColorStop(0, "rgba(0,0,0,0)");
      hg.addColorStop(0.18, "rgba(0,0,0,0.08)");
      hg.addColorStop(0.36, "rgba(0,0,0,0.50)");
      hg.addColorStop(0.5, "rgba(0,0,0,1)");
      hg.addColorStop(0.64, "rgba(0,0,0,0.50)");
      hg.addColorStop(0.82, "rgba(0,0,0,0.08)");
      hg.addColorStop(1, "rgba(0,0,0,0)");
      octx.fillStyle = hg;
      octx.fillRect(0, 0, s, len);
      octx.restore();
    });
  }

  // Living pearlescent sunlight ("Nắng ấm") — additive screen light preserves Obsidian/Aurora clarity!
  function drawSunbeams(isLight) {
    const grads = ensureGradCache(isLight);
    const span = Math.max(width, height);
    const breathe = 0.92 + 0.08 * Math.sin(simTime * 0.62);
    const sunX = width * 0.90 - px * 12 + Math.sin(simTime * 0.24) * 18;
    const sunY = height * 0.08 - py * 9 + Math.cos(simTime * 0.20) * 10;

    ctx.save();
    if (!isLight) {
      // Screen blending keeps deep sapphire/violet skins crisp & clean (zero olive mud!)
      ctx.globalCompositeOperation = "screen";
    }

    ctx.fillStyle = grads.sunWashGrad;
    ctx.fillRect(0, 0, width, height);

    // 3 ultra-wide, Gaussian-soft swaying light curtains refracting from upper-right
    const veilGold = isLight
      ? getSunVeilSprite("lg2", 255, 245, 214)
      : getSunVeilSprite("dg2", 255, 224, 178);
    const veilPeach = isLight
      ? getSunVeilSprite("lp2", 254, 215, 170)
      : getSunVeilSprite("dp2", 253, 186, 116);
    const veilRose = isLight
      ? getSunVeilSprite("lr2", 253, 210, 224)
      : getSunVeilSprite("dr2", 249, 168, 212);

    const veils = [
      { sprite: veilGold, baseAngle: 0.60, sway: 0.06, speed: 0.22, w: span * 0.56, len: span * 1.18, alpha: isLight ? 0.30 : 0.14, phase: 0.0 },
      { sprite: veilPeach, baseAngle: 0.88, sway: 0.05, speed: 0.17, w: span * 0.68, len: span * 1.08, alpha: isLight ? 0.24 : 0.11, phase: 2.1 },
      { sprite: veilRose, baseAngle: 0.34, sway: 0.045, speed: 0.27, w: span * 0.50, len: span * 0.96, alpha: isLight ? 0.16 : 0.09, phase: 4.3 },
    ];
    for (const v of veils) {
      const angle = v.baseAngle + Math.sin(simTime * v.speed + v.phase) * v.sway + px * 0.035;
      const pulse = 0.80 + 0.20 * Math.sin(simTime * 0.48 + v.phase);
      ctx.save();
      ctx.translate(sunX + width * 0.04, sunY - height * 0.08);
      ctx.rotate(angle);
      ctx.globalAlpha = v.alpha * pulse;
      ctx.drawImage(v.sprite, -v.w / 2, 0, v.w, v.len);
      ctx.restore();
    }

    // Layered luminous pearlescent solar bloom (no hard ring, no hex flare)
    const aura = isLight
      ? getOrbSprite("s_l_aura", 253, 186, 116, 0.34)
      : getOrbSprite("s_d_aura", 244, 143, 177, 0.18);
    const halo = isLight
      ? getOrbSprite("s_l_halo", 254, 232, 185, 0.62)
      : getOrbSprite("s_d_halo", 254, 215, 165, 0.36);
    const core = isLight
      ? getOrbSprite("s_l_core", 255, 253, 245, 0.92)
      : getOrbSprite("s_d_core", 255, 250, 235, 0.78);

    const auraSz = span * 0.68 * breathe;
    ctx.globalAlpha = 1;
    ctx.drawImage(aura, sunX - auraSz / 2, sunY - auraSz / 2, auraSz, auraSz);
    const haloSz = Math.min(width, height) * 0.42 * breathe;
    ctx.drawImage(halo, sunX - haloSz / 2, sunY - haloSz / 2, haloSz, haloSz);
    const coreSz = Math.min(width, height) * 0.16 * breathe;
    ctx.drawImage(core, sunX - coreSz / 2, sunY - coreSz / 2, coreSz, coreSz);

    // Delicate bottom golden horizon haze
    ctx.fillStyle = grads.sunHorizonGrad;
    ctx.fillRect(0, height * 0.76, width, height * 0.24);
    ctx.restore();

    // Living shimmering golden dust motes & sunlit bokeh drifting gently upward
    const moteWhite = isLight
      ? getOrbSprite("sun_mk_lw", 255, 255, 255, 0.92)
      : getOrbSprite("sun_mk_dw", 255, 251, 235, 0.92);
    const moteGold = isLight
      ? getOrbSprite("sun_mk_lg", 251, 191, 36, 0.38)
      : getOrbSprite("sun_mk_dg", 253, 210, 145, 0.62);
    const moteRose = isLight
      ? getOrbSprite("sun_mk_lr", 249, 168, 212, 0.28)
      : getOrbSprite("sun_mk_dr", 244, 143, 177, 0.42);

    ctx.save();
    if (!isLight) ctx.globalCompositeOperation = "screen";
    for (const p of particles) {
      const pulse = 0.38 + 0.62 * Math.sin(simTime * 0.95 + p.swayPhase);
      const bx = p.x - px * 18 * p.depth;
      const by = p.y - py * 12 * p.depth;
      const s = p.size * (0.85 + p.depth * 0.75);
      const sprite = p.huePick === 0 ? moteGold : p.huePick === 1 ? moteWhite : moteRose;
      ctx.globalAlpha = p.alpha * pulse * (isLight ? 0.66 : 0.78);
      ctx.drawImage(sprite, bx - s / 2, by - s / 2, s, s);
      if (p.kind === 1) {
        ctx.globalAlpha = Math.min(1, p.alpha * pulse * 0.95);
        ctx.fillStyle = isLight ? "#ffffff" : "#fffbeb";
        ctx.beginPath();
        ctx.arc(bx, by, 1.5, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function getSakuraPetalSprite(toneIdx) {
    const palettes = [
      ["#fbcfe8", "#f472b6"],
      ["#ffe4e6", "#f9a8d4"],
      ["#fce7f3", "#ec4899"],
    ];
    const [hi, lo] = palettes[toneIdx % palettes.length];
    return getSprite(`sakura_p_${toneIdx}`, 44, (octx, s) => {
      const c = s / 2;
      octx.translate(c, c + 1);
      const g = octx.createLinearGradient(0, -15, 0, 14);
      g.addColorStop(0, hi);
      g.addColorStop(1, lo);
      octx.fillStyle = g;
      octx.beginPath();
      octx.moveTo(0, 14);
      octx.bezierCurveTo(14, 8, 15, -9, 6, -15);
      octx.lineTo(0, -10.5);
      octx.lineTo(-6, -15);
      octx.bezierCurveTo(-15, -9, -14, 8, 0, 14);
      octx.closePath();
      octx.fill();
      octx.strokeStyle = "rgba(255, 255, 255, 0.50)";
      octx.lineWidth = 0.9;
      octx.beginPath();
      octx.moveTo(0, 10);
      octx.lineTo(0, -6);
      octx.stroke();
    });
  }

  function getSakuraBlossomSprite() {
    return getSprite("sakura_blossom", 56, (octx, s) => {
      const c = s / 2;
      octx.translate(c, c);
      for (let i = 0; i < 5; i++) {
        octx.save();
        octx.rotate((i * Math.PI * 2) / 5);
        const g = octx.createLinearGradient(0, -22, 0, 0);
        g.addColorStop(0, "#ffe4f0");
        g.addColorStop(1, "#f472b6");
        octx.fillStyle = g;
        octx.beginPath();
        octx.moveTo(0, -2);
        octx.bezierCurveTo(9, -6, 10, -19, 3, -22);
        octx.lineTo(0, -18.5);
        octx.lineTo(-3, -22);
        octx.bezierCurveTo(-10, -19, -9, -6, 0, -2);
        octx.fill();
        octx.restore();
      }
      octx.fillStyle = "#fde68a";
      octx.beginPath();
      octx.arc(0, 0, 3.2, 0, Math.PI * 2);
      octx.fill();
    });
  }

  function getLeafSprite(kind, toneIdx) {
    const palettes = [
      ["#fbbf24", "#d97706"],
      ["#fb923c", "#c2410c"],
      ["#fde047", "#ca8a04"],
    ];
    const [hi, lo] = palettes[toneIdx % palettes.length];
    return getSprite(`leaf_${kind}_${toneIdx}`, 48, (octx, s) => {
      const c = s / 2;
      octx.translate(c, c);
      const g = octx.createLinearGradient(-12, -16, 12, 16);
      g.addColorStop(0, hi);
      g.addColorStop(1, lo);
      octx.fillStyle = g;
      if (kind === 0) {
        octx.beginPath();
        octx.moveTo(0, 16);
        octx.lineTo(2, 9);
        octx.lineTo(11, 10);
        octx.lineTo(7, 3);
        octx.lineTo(15, -3);
        octx.lineTo(7, -5);
        octx.lineTo(8, -12);
        octx.lineTo(2, -9);
        octx.lineTo(0, -18);
        octx.lineTo(-2, -9);
        octx.lineTo(-8, -12);
        octx.lineTo(-7, -5);
        octx.lineTo(-15, -3);
        octx.lineTo(-7, 3);
        octx.lineTo(-11, 10);
        octx.lineTo(-2, 9);
        octx.closePath();
        octx.fill();
      } else {
        octx.beginPath();
        octx.moveTo(0, 15);
        octx.lineTo(0, 7);
        octx.bezierCurveTo(10, 4, 17, -6, 14, -13);
        octx.quadraticCurveTo(6, -17, 1, -11);
        octx.lineTo(0, -7);
        octx.lineTo(-1, -11);
        octx.quadraticCurveTo(-6, -17, -14, -13);
        octx.bezierCurveTo(-17, -6, -10, 4, 0, 7);
        octx.closePath();
        octx.fill();
      }
      octx.strokeStyle = "rgba(120, 53, 15, 0.35)";
      octx.lineWidth = 1;
      octx.beginPath();
      octx.moveTo(0, 15);
      octx.lineTo(0, -10);
      octx.stroke();
    });
  }

  function getBubbleSprite(toneIdx, isLight) {
    const tints = isLight
      ? [
          ["rgba(56, 189, 248, 0.34)", "rgba(244, 114, 182, 0.30)"],
          ["rgba(94, 234, 212, 0.34)", "rgba(167, 139, 250, 0.28)"],
          ["rgba(249, 168, 212, 0.34)", "rgba(125, 211, 252, 0.30)"],
        ]
      : [
          ["rgba(125, 211, 252, 0.44)", "rgba(244, 114, 182, 0.38)"],
          ["rgba(94, 234, 212, 0.42)", "rgba(196, 181, 253, 0.38)"],
          ["rgba(249, 168, 212, 0.42)", "rgba(56, 189, 248, 0.38)"],
        ];
    const [c1, c2] = tints[toneIdx % tints.length];
    return getSprite(`bubble_${toneIdx}_${isLight ? "l" : "d"}`, 96, (octx, s) => {
      const c = s / 2;
      const r = 42;
      const fill = octx.createRadialGradient(c - 13, c - 15, 3, c, c, r);
      fill.addColorStop(0, "rgba(255, 255, 255, 0.28)");
      fill.addColorStop(0.5, "rgba(255, 255, 255, 0.03)");
      fill.addColorStop(0.8, c1);
      fill.addColorStop(1, c2);
      octx.fillStyle = fill;
      octx.beginPath();
      octx.arc(c, c, r, 0, Math.PI * 2);
      octx.fill();

      const rim = octx.createLinearGradient(c - r, c - r, c + r, c + r);
      rim.addColorStop(0, isLight ? "rgba(255, 255, 255, 0.95)" : "rgba(255, 255, 255, 0.64)");
      rim.addColorStop(0.5, c1);
      rim.addColorStop(1, c2);
      octx.strokeStyle = rim;
      octx.lineWidth = 1.9;
      octx.stroke();

      // Secondary iridescent lower-right inner arc
      octx.strokeStyle = c2;
      octx.lineCap = "round";
      octx.lineWidth = 2.1;
      octx.beginPath();
      octx.arc(c, c, r - 6, Math.PI * 0.14, Math.PI * 0.42);
      octx.stroke();

      // Curved specular crescent highlight
      octx.strokeStyle = isLight ? "rgba(255, 255, 255, 0.96)" : "rgba(255, 255, 255, 0.78)";
      octx.lineWidth = 3.2;
      octx.beginPath();
      octx.arc(c, c, r - 9, Math.PI * 1.10, Math.PI * 1.46);
      octx.stroke();

      octx.fillStyle = "rgba(255, 255, 255, 0.90)";
      octx.beginPath();
      octx.arc(c + 13, c + 19, 2.9, 0, Math.PI * 2);
      octx.fill();
    });
  }

  function fitCanvas() {
    if (!canvas) return;
    dpr = Math.min(window.devicePixelRatio || 1, isSoftTheme() ? 1 : MAX_DPR);
    width = window.innerWidth;
    height = window.innerHeight;
    canvas.width = Math.max(1, Math.floor(width * dpr));
    canvas.height = Math.max(1, Math.floor(height * dpr));
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    gradCacheKey = "";
  }

  function resize() {
    fitCanvas();
    seedScene();
    renderSingleFrame();
  }

  let resizeRafId = null;
  function onWindowResize() {
    if (resizeRafId !== null) return;
    resizeRafId = requestAnimationFrame(() => {
      resizeRafId = null;
      if (!window.innerWidth || !window.innerHeight) return;
      const oldW = width;
      const oldH = height;
      fitCanvas();
      if (oldW && oldH) {
        const sx = width / oldW;
        const sy = height / oldH;
        for (const p of [...particles, ...stars, ...clouds, ...fireflies, ...bubbles, ...raindrops]) {
          p.x *= sx;
          p.y *= sy;
        }
      }
      renderSingleFrame();
    });
  }

  function seedScene() {
    particles = [];
    stars = [];
    clouds = [];
    fireflies = [];
    bubbles = [];
    raindrops = [];
    splashes = [];
    shootingStar = null;
    nextShootAt = 2.0 + Math.random() * 2.4;

    const starCount = theme === "Starfield" ? 60 : Math.min(44, Math.max(22, Math.floor((width * height) / 28000)));
    for (let i = 0; i < starCount; i++) {
      const depth = 0.35 + Math.random() * 0.65;
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height * (theme === "Starfield" ? 0.94 : 0.65),
        r: (0.75 + Math.random() * 1.65) * depth,
        depth,
        vx: theme === "Starfield" ? -5.0 * depth : 0,
        phase: Math.random() * Math.PI * 2,
        speed: 0.75 + Math.random() * 1.5,
        tone: i % 4,
        sparkle: theme === "Starfield" && i % 6 === 0,
      });
    }

    if (theme === "CloudWaves") {
      for (let i = 0; i < 6; i++) {
        clouds.push({
          x: (i / 6) * width + Math.random() * 120,
          y: height * (0.14 + (i % 3) * 0.14) + Math.random() * 34,
          w: 225 + Math.random() * 185,
          depth: 0.4 + (i % 3) * 0.3,
          speed: 8 + Math.random() * 11,
          alpha: 0.50 + Math.random() * 0.36,
        });
      }
    }

    if (theme === "Fireflies") {
      for (let i = 0; i < 28; i++) {
        const depth = 0.45 + Math.random() * 0.55;
        fireflies.push({
          x: Math.random() * width,
          y: Math.random() * height,
          baseX: Math.random() * width,
          baseY: Math.random() * height,
          depth,
          ampX: 28 + Math.random() * 54,
          ampY: 18 + Math.random() * 38,
          freqX: 0.25 + Math.random() * 0.25,
          freqY: 0.18 + Math.random() * 0.24,
          phase: Math.random() * Math.PI * 2,
          blinkSpeed: 0.7 + Math.random() * 0.8,
          size: 16 + Math.random() * 22,
          tone: i % 3,
        });
      }
    }

    if (theme === "LiquidBubbles") {
      for (let i = 0; i < 20; i++) {
        const r = 16 + Math.random() * 38;
        bubbles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r,
          ox: 0,
          oy: 0,
          depth: 0.35 + (r / 54) * 0.65,
          vy: -(13 + Math.random() * 21),
          swayPhase: Math.random() * Math.PI * 2,
          swayAmp: 12 + Math.random() * 22,
          alpha: 0.44 + Math.random() * 0.44,
          tone: i % 3,
        });
      }
    }

    if (theme === "PrismRain") {
      const dropCount = Math.min(54, Math.max(32, Math.floor(width / 26)));
      for (let i = 0; i < dropCount; i++) {
        const depth = 0.4 + Math.random() * 0.6;
        raindrops.push({
          x: Math.random() * (width + 180) - 90,
          y: Math.random() * height,
          len: 26 + depth * 44,
          speed: 340 + depth * 310,
          depth,
          alpha: 0.16 + depth * 0.36,
          tone: i % 3,
        });
      }
    }

    const count =
      theme === "Snow"
        ? 52
        : theme === "Sakura"
          ? 28
          : theme === "AutumnLeaves"
            ? 24
            : theme === "Sunbeams"
              ? 24
              : 0;

    for (let i = 0; i < count; i++) {
      const depth = 0.35 + Math.random() * 0.65;
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        depth,
        size:
          theme === "Snow"
            ? (3.2 + Math.random() * 9.5) * (0.65 + depth * 0.45)
            : theme === "Sunbeams"
              ? 16 + Math.random() * 28
              : (10 + Math.random() * 13) * (0.7 + depth * 0.35),
        vx:
          theme === "Snow"
            ? (-12 + Math.random() * 24) * depth
            : theme === "Sunbeams"
              ? -4 + Math.random() * 8
              : (18 + Math.random() * 28) * (0.7 + depth * 0.3),
        vy:
          theme === "Snow"
            ? (20 + Math.random() * 34) * (0.6 + depth * 0.6)
            : theme === "Sunbeams"
              ? -(5 + Math.random() * 8)
              : (20 + Math.random() * 26) * (0.7 + depth * 0.45),
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 1.4,
        tumble: Math.random() * Math.PI * 2,
        tumbleSpeed: 1.0 + Math.random() * 1.3,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: (0.35 + Math.random() * 0.55) * (0.65 + depth * 0.35),
        kind: i % 5 === 0 ? 1 : 0,
        huePick: i % 3,
      });
    }
  }

  function updateRipples(dt) {
    for (let i = ripples.length - 1; i >= 0; i--) {
      const rp = ripples[i];
      rp.life -= dt;
      rp.r += rp.speed * dt;
      if (rp.life <= 0) ripples.splice(i, 1);
    }
  }

  function updateScene(dt) {
    // Smooth cursor parallax easing
    const pEase = 1 - Math.exp(-5.5 * dt);
    const activeTargetX = powerSaver ? 0 : targetPx;
    const activeTargetY = powerSaver ? 0 : targetPy;
    px += (activeTargetX - px) * pEase;
    py += (activeTargetY - py) * pEase;

    if (transitionAlpha > 0) {
      transitionAlpha = Math.max(0, transitionAlpha - dt / TRANSITION_SEC);
    }

    updateRipples(dt);

    for (const p of particles) {
      p.swayPhase += dt * 1.15;
      p.tumble += p.tumbleSpeed * dt;
      const sway = Math.sin(p.swayPhase) * (theme === "Snow" ? 13 : 24);
      p.x += (p.vx + sway) * dt;
      p.y += p.vy * dt;
      p.rot += p.rotSpeed * dt;
      if (p.y > height + 36) {
        p.y = -28;
        p.x = Math.random() * width;
      } else if (p.y < -36) {
        p.y = height + 28;
        p.x = Math.random() * width;
      }
      if (p.x > width + 40) p.x = -32;
      else if (p.x < -40) p.x = width + 32;
    }

    if (theme === "CloudWaves") {
      for (const c of clouds) {
        c.x += c.speed * dt;
        if (c.x - c.w * 0.6 > width) {
          c.x = -c.w * 0.6;
        }
      }
    }

    if (theme === "Starfield") {
      for (const s of stars) {
        s.x += s.vx * dt;
        if (s.x < -4) s.x = width + 4;
      }
      if (shootingStar) {
        shootingStar.x += shootingStar.vx * dt;
        shootingStar.y += shootingStar.vy * dt;
        shootingStar.life -= dt;
        if (shootingStar.life <= 0) shootingStar = null;
      } else if (simTime >= nextShootAt) {
        shootingStar = {
          x: width * (0.28 + Math.random() * 0.56),
          y: height * (0.04 + Math.random() * 0.24),
          vx: -380 - Math.random() * 150,
          vy: 180 + Math.random() * 80,
          life: 0.78,
          maxLife: 0.78,
        };
        nextShootAt = simTime + 3.6 + Math.random() * 3.4;
      }
    }

    if (theme === "Fireflies") {
      for (const f of fireflies) {
        f.x = f.baseX + Math.sin(simTime * f.freqX + f.phase) * f.ampX;
        f.y = f.baseY + Math.cos(simTime * f.freqY + f.phase * 1.3) * f.ampY;
      }
    }

    if (theme === "LiquidBubbles") {
      const springBack = 1 - Math.exp(-3.8 * dt);
      for (const b of bubbles) {
        b.swayPhase += dt * 0.9;
        b.y += b.vy * dt;
        b.x += Math.sin(b.swayPhase) * b.swayAmp * dt;
        if (cursorActive && !powerSaver) {
          const dx = b.x + b.ox - cursorClientX;
          const dy = b.y + b.oy - cursorClientY;
          const distSq = dx * dx + dy * dy;
          const repulseR = b.r + 120;
          if (distSq > 4 && distSq < repulseR * repulseR) {
            const dist = Math.sqrt(distSq);
            const push = (1 - dist / repulseR) * 42;
            b.ox += (dx / dist) * push * dt * 4.5;
            b.oy += (dy / dist) * push * dt * 4.5;
          }
        }
        b.ox *= 1 - springBack;
        b.oy *= 1 - springBack;
        if (b.y + b.r < -12) {
          b.y = height + b.r + 12;
          b.x = Math.random() * width;
          b.ox = 0;
          b.oy = 0;
        }
      }
    }

    if (theme === "PrismRain") {
      const windX = -0.22;
      for (const d of raindrops) {
        d.x += d.speed * windX * dt;
        d.y += d.speed * dt;
        const groundY = height * (0.86 + d.depth * 0.12);
        if (d.y > groundY) {
          if (splashes.length < 18) {
            splashes.push({
              x: d.x,
              y: groundY,
              rx: 2,
              maxRx: 14 + d.depth * 18,
              life: 0.42,
              maxLife: 0.42,
              tone: d.tone,
            });
          }
          d.y = -d.len - Math.random() * 60;
          d.x = Math.random() * (width + 180) - 40;
        }
      }
      for (let i = splashes.length - 1; i >= 0; i--) {
        const sp = splashes[i];
        sp.life -= dt;
        const t = 1 - Math.max(0, sp.life / sp.maxLife);
        sp.rx = 2 + (sp.maxRx - 2) * t;
        if (sp.life <= 0) splashes.splice(i, 1);
      }
    }
  }

  function drawCloudWaves(isLight) {
    const grads = ensureGradCache(isLight);

    // glass-token synced: soft twinkling stars in the upper sky
    for (const s of stars) {
      const tw = 0.22 + 0.58 * (0.5 + 0.5 * Math.sin(simTime * s.speed + s.phase));
      const sx = s.x - px * 8 * s.depth;
      const sy = s.y - py * 6 * s.depth;
      ctx.fillStyle = isLight
        ? `rgba(14, 165, 233, ${(tw * 0.34).toFixed(3)})`
        : `rgba(224, 242, 254, ${(tw * 0.72).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    const celSprite = isLight
      ? getOrbSprite("sun_halo", 253, 224, 71, 0.62)
      : getOrbSprite("moon_halo", 199, 210, 254, 0.38);
    const celSize = Math.min(width, height) * 0.44;
    const celX = width * 0.80 - px * 10;
    const celY = height * 0.20 - py * 8;
    ctx.drawImage(celSprite, celX - celSize / 2, celY - celSize / 2, celSize, celSize);
    if (!isLight) {
      const moon = getMoonSprite();
      ctx.drawImage(moon, celX - 32, celY - 32, 64, 64);
    }

    const puff = getCloudPuffSprite(isLight);
    for (const c of clouds) {
      const h = c.w * 0.56;
      const cx = c.x - px * 16 * c.depth;
      const cy = c.y - py * 10 * c.depth;
      ctx.globalAlpha = c.alpha;
      ctx.drawImage(puff, cx - c.w / 2, cy - h / 2, c.w, h);
    }
    ctx.globalAlpha = 1;

    const defs = [
      { yRatio: 0.67, amp: 26, freq: 0.0023, speed: 0.22, p: 8 },
      { yRatio: 0.76, amp: 30, freq: 0.0030, speed: -0.17, p: 14 },
      { yRatio: 0.85, amp: 21, freq: 0.0037, speed: 0.26, p: 20 },
    ];
    for (let idx = 0; idx < defs.length; idx++) {
      const d = defs[idx];
      const baseY = height * d.yRatio - py * d.p * 0.45;
      const g = grads.cloudWaveGrads[idx];
      ctx.beginPath();
      for (let x = 0; x <= width + 24; x += 24) {
        const y =
          baseY +
          Math.sin(x * d.freq + simTime * d.speed + idx * 1.4 + px * 0.25) * d.amp +
          Math.cos(x * d.freq * 0.55 - simTime * d.speed * 0.7) * (d.amp * 0.45);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = g.crest;
      ctx.lineWidth = idx === 2 ? 2.1 : 1.35;
      ctx.stroke();

      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fillStyle = g.fill;
      ctx.fill();
    }
  }

  function drawAurora(isLight) {
    const grads = ensureGradCache(isLight);
    // glass-token synced: twinkling stars behind aurora curtains (both dark & subtle light)
    for (const s of stars) {
      const a = 0.24 + 0.44 * (0.5 + 0.5 * Math.sin(simTime * s.speed + s.phase));
      const sx = s.x - px * 8 * s.depth;
      const sy = s.y - py * 6 * s.depth;
      ctx.fillStyle = isLight
        ? `rgba(14, 165, 233, ${(a * 0.38).toFixed(3)})`
        : `rgba(226, 232, 255, ${a.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Soft feathered vertical aurora shimmer plumes (replaces hard fillRect stripes!)
    for (let i = 0; i < 6; i++) {
      const plume = getAuroraPlumeSprite(i % 3, isLight);
      const cx = ((i + 0.5) / 6) * width + Math.sin(simTime * 0.24 + i * 1.45) * 58 - px * 16;
      const pw = Math.max(180, width * 0.22);
      const ph = height * (0.48 + 0.08 * Math.sin(simTime * 0.4 + i));
      const cy = height * 0.30 + Math.cos(simTime * 0.2 + i * 1.1) * 18 - py * 10;
      ctx.globalAlpha = 0.55 + 0.30 * Math.sin(simTime * 0.55 + i * 1.7);
      ctx.drawImage(plume, cx - pw / 2, cy - ph / 2, pw, ph);
    }
    ctx.globalAlpha = 1;

    // 3 flowing silk aurora ribbons with soft glowing lower wave crests
    const ribbons = [
      { y: 0.23, h: 240, spd: 0.24, phase: 0, p: 10 },
      { y: 0.38, h: 255, spd: -0.18, phase: 1.9, p: 16 },
      { y: 0.52, h: 210, spd: 0.15, phase: 3.7, p: 22 },
    ];
    for (let idx = 0; idx < ribbons.length; idx++) {
      const r = ribbons[idx];
      const oy = py * -r.p * 0.35;
      const gObj = grads.auroraGrads[idx];
      ctx.beginPath();
      ctx.moveTo(0, height * r.y - r.h * 0.50 + oy);
      for (let x = 0; x <= width + 32; x += 32) {
        const wave =
          Math.sin(x * 0.0028 + simTime * r.spd + r.phase + px * 0.2) * 44 +
          Math.cos(x * 0.0016 - simTime * r.spd * 0.5) * 18;
        ctx.lineTo(x, height * r.y - r.h * 0.42 + wave + oy);
      }
      for (let x = width + 32; x >= 0; x -= 32) {
        const wave =
          Math.cos(x * 0.0022 - simTime * r.spd * 0.78 + r.phase) * 48 +
          Math.sin(x * 0.0038 + simTime * r.spd * 0.6) * 16;
        ctx.lineTo(x, height * r.y + r.h * 0.40 + wave + oy);
      }
      ctx.closePath();
      ctx.fillStyle = gObj.fill;
      ctx.fill();

      // Delicate glowing edge tracing the lower aurora fold
      ctx.save();
      ctx.strokeStyle = gObj.crest;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      for (let x = 0; x <= width + 32; x += 32) {
        const wave =
          Math.cos(x * 0.0022 - simTime * r.spd * 0.78 + r.phase) * 48 +
          Math.sin(x * 0.0038 + simTime * r.spd * 0.6) * 16;
        const y = height * r.y + r.h * 0.32 + wave + oy;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawStarfield(isLight) {
    const grads = ensureGradCache(isLight);
    ctx.fillStyle = grads.starSkyGrad;
    ctx.fillRect(0, 0, width, height);

    const neb = [
      { s: getOrbSprite("neb_vio", 139, 92, 246, isLight ? 0.16 : 0.26), x: 0.26, y: 0.38, sz: 0.56, p: 10 },
      { s: getOrbSprite("neb_sky", 56, 189, 248, isLight ? 0.16 : 0.24), x: 0.75, y: 0.56, sz: 0.52, p: 14 },
      { s: getOrbSprite("neb_rose", 199, 210, 254, isLight ? 0.12 : 0.16), x: 0.52, y: 0.24, sz: 0.48, p: 18 },
    ];
    for (let i = 0; i < neb.length; i++) {
      const n = neb[i];
      const sz = Math.max(width, height) * n.sz;
      const dx = Math.sin(simTime * 0.08 + i * 2) * 26 - px * n.p;
      const dy = Math.cos(simTime * 0.07 + i) * 18 - py * n.p * 0.7;
      ctx.drawImage(n.s, width * n.x + dx - sz / 2, height * n.y + dy - sz / 2, sz, sz);
    }

    const tones = isLight
      ? ["79, 70, 229", "2, 132, 199", "124, 58, 237", "15, 23, 42"]
      : ["224, 242, 254", "199, 210, 254", "254, 243, 199", "248, 250, 252"];
    for (const s of stars) {
      const a = 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(simTime * s.speed + s.phase));
      const sx = s.x - px * 22 * s.depth;
      const sy = s.y - py * 14 * s.depth;
      if (s.sparkle) {
        const sp = getStarSparkleSprite(s.tone, isLight);
        const sz = (16 + s.r * 7) * (0.76 + a * 0.34);
        ctx.save();
        ctx.globalAlpha = a * (isLight ? 0.72 : 0.96);
        ctx.translate(sx, sy);
        ctx.rotate(simTime * 0.20 + s.phase);
        ctx.drawImage(sp, -sz / 2, -sz / 2, sz, sz);
        ctx.restore();
      } else {
        // glass-token synced: soft halo around regular stars
        ctx.fillStyle = `rgba(${tones[s.tone]}, ${(a * (isLight ? 0.16 : 0.28)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r * 2.3, 0, Math.PI * 2);
        ctx.fill();

        ctx.fillStyle = `rgba(${tones[s.tone]}, ${(a * (isLight ? 0.62 : 0.95)).toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(sx, sy, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    if (shootingStar) {
      const ratio = Math.max(0, shootingStar.life / shootingStar.maxLife);
      const segments = 7;
      ctx.save();
      ctx.lineCap = "round";
      for (let i = 0; i < segments; i++) {
        const t0 = i / segments;
        const t1 = (i + 1) / segments;
        const segAlpha = ratio * (1 - t0) * (isLight ? 0.72 : 0.92);
        ctx.strokeStyle = isLight
          ? `rgba(99, 102, 241, ${segAlpha.toFixed(3)})`
          : `rgba(125, 211, 252, ${segAlpha.toFixed(3)})`;
        ctx.lineWidth = Math.max(0.6, 3.0 * (1 - t0));
        ctx.beginPath();
        ctx.moveTo(shootingStar.x - shootingStar.vx * 0.24 * t0, shootingStar.y - shootingStar.vy * 0.24 * t0);
        ctx.lineTo(shootingStar.x - shootingStar.vx * 0.24 * t1, shootingStar.y - shootingStar.vy * 0.24 * t1);
        ctx.stroke();
      }
      // Glowing shooting-star head (glass-token style)
      const headOrb = getOrbSprite("shoot_head", isLight ? 2 : 255, isLight ? 132 : 255, isLight ? 199 : 255, 0.95);
      ctx.globalAlpha = ratio;
      ctx.drawImage(headOrb, shootingStar.x - 10, shootingStar.y - 10, 20, 20);
      ctx.fillStyle = isLight ? `rgba(2, 132, 199, ${ratio.toFixed(3)})` : `rgba(255, 255, 255, ${ratio.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(shootingStar.x, shootingStar.y, 2.4, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
  }

  function drawFireflies(isLight) {
    // glass-token synced: twilight emerald-indigo wash + lime/amber/cream bokeh fireflies
    const grads = ensureGradCache(isLight);
    ctx.fillStyle = grads.fireflyWashGrad;
    ctx.fillRect(0, 0, width, height);

    const sprites = isLight
      ? [
          getOrbSprite("ff_l_olive", 101, 163, 13, 0.65),
          getOrbSprite("ff_l_gold", 202, 138, 4, 0.72),
          getOrbSprite("ff_l_amber", 180, 83, 9, 0.64),
        ]
      : [
          getOrbSprite("ff_d_lime", 163, 230, 53, 0.92),
          getOrbSprite("ff_d_gold", 250, 204, 21, 0.96),
          getOrbSprite("ff_d_warm", 254, 240, 138, 0.94),
        ];
    for (const f of fireflies) {
      const pulse = 0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(simTime * f.blinkSpeed + f.phase), 1.6);
      const sz = f.size * (0.90 + pulse * 0.50);
      const fx = f.x - px * 18 * f.depth;
      const fy = f.y - py * 12 * f.depth;
      ctx.globalAlpha = pulse * (isLight ? 0.80 : 0.96);
      ctx.drawImage(sprites[f.tone], fx - sz / 2, fy - sz / 2, sz, sz);
      // Warm luminous pinpoint core (glass-token 3-layer firefly feel)
      ctx.fillStyle = isLight ? "rgba(180, 83, 9, 0.90)" : "rgba(254, 249, 195, 0.98)";
      ctx.beginPath();
      ctx.arc(fx, fy, 1.5 + pulse * 1.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawLiquidBubbles(isLight) {
    for (const b of bubbles) {
      const sprite = getBubbleSprite(b.tone, isLight);
      const bx = b.x + b.ox - px * 22 * b.depth;
      const by = b.y + b.oy - py * 15 * b.depth;
      ctx.globalAlpha = b.alpha;
      const d = b.r * 2;
      ctx.drawImage(sprite, bx - b.r, by - b.r, d, d);
    }
    ctx.globalAlpha = 1;
  }

  function drawPrismRain(isLight) {
    const grads = ensureGradCache(isLight);
    ctx.fillStyle = grads.rainMistGrad;
    ctx.fillRect(0, height * 0.72, width, height * 0.28);

    const dropColors = isLight
      ? ["14, 165, 233", "99, 102, 241", "236, 72, 153"]
      : ["186, 230, 253", "199, 210, 254", "244, 114, 182"];
    ctx.save();
    ctx.lineCap = "round";
    for (const d of raindrops) {
      const ox = d.x - px * 16 * d.depth;
      const oy = d.y - py * 8 * d.depth;
      ctx.strokeStyle = `rgba(${dropColors[d.tone]}, ${(d.alpha * (isLight ? 0.78 : 0.85)).toFixed(3)})`;
      ctx.lineWidth = 0.8 + d.depth * 1.15;
      ctx.beginPath();
      ctx.moveTo(ox, oy);
      ctx.lineTo(ox - d.len * 0.22, oy + d.len);
      ctx.stroke();
    }

    for (const sp of splashes) {
      const ratio = Math.max(0, sp.life / sp.maxLife);
      ctx.strokeStyle = `rgba(${dropColors[sp.tone]}, ${(ratio * (isLight ? 0.42 : 0.48)).toFixed(3)})`;
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.ellipse(sp.x - px * 12, sp.y, sp.rx, sp.rx * 0.28, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSnow(isLight) {
    const grads = ensureGradCache(isLight);
    // glass-token synced: winter mist top wash & undulating snow drift along bottom
    ctx.fillStyle = grads.snowMistGrad;
    ctx.fillRect(0, 0, width, height * 0.62);

    ctx.beginPath();
    ctx.moveTo(0, height);
    const driftBaseY = height * 0.89 - py * 4;
    for (let x = 0; x <= width + 32; x += 32) {
      const u = x / Math.max(1, width);
      const hOff =
        Math.sin(u * Math.PI * 2.6 + simTime * 0.22) * 14 +
        Math.cos(u * Math.PI * 4.4) * 7;
      ctx.lineTo(x, driftBaseY + hOff);
    }
    ctx.lineTo(width, height);
    ctx.closePath();
    ctx.fillStyle = grads.snowDriftGrad;
    ctx.fill();

    const bokeh = isLight
      ? getOrbSprite("snow_l", 14, 165, 233, 0.72)
      : getOrbSprite("snow_d", 224, 242, 254, 0.94);
    const crystal = getCrystalSprite(isLight);
    const alphaScale = isLight ? 0.62 : 0.94;
    const gustX = Math.sin(simTime * 0.72) * 20;
    for (const p of particles) {
      const sx = p.x + gustX * (0.35 + p.depth * 0.5) - px * 20 * p.depth;
      const sy = p.y - py * 12 * p.depth;
      const shimmer = 0.76 + 0.24 * Math.sin(simTime * 2.4 + p.swayPhase);
      ctx.globalAlpha = p.alpha * alphaScale * shimmer;
      if (p.kind === 1) {
        const s = p.size * 2.35;
        ctx.save();
        ctx.translate(sx, sy);
        ctx.rotate(p.rot);
        ctx.drawImage(crystal, -s / 2, -s / 2, s, s);
        ctx.restore();
      } else {
        const s = p.size * 2.25;
        ctx.drawImage(bokeh, sx - s / 2, sy - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawWindRibbons(color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.45;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const baseY = height * (0.28 + i * 0.24) - py * (6 + i * 3);
      ctx.beginPath();
      for (let x = 0; x <= width + 40; x += 40) {
        const y = baseY + Math.sin(x * 0.0028 + simTime * 0.5 + i * 1.9 + px * 0.2) * 28;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSakura(isLight) {
    drawWindRibbons(isLight ? "rgba(244, 114, 182, 0.16)" : "rgba(249, 168, 212, 0.12)");
    const blossom = getSakuraBlossomSprite();
    for (const p of particles) {
      const sprite = p.kind === 1 ? blossom : getSakuraPetalSprite(p.huePick);
      const s = p.kind === 1 ? p.size * 1.65 : p.size * 1.35;
      const sx = p.x - px * 22 * p.depth;
      const sy = p.y - py * 12 * p.depth;
      // Gentle 3D flutter tumble along vertical axis
      const flipX = p.kind === 1 ? 1 : 0.42 + 0.58 * Math.abs(Math.cos(p.tumble));
      ctx.save();
      ctx.globalAlpha = p.alpha * (isLight ? 0.90 : 0.86);
      ctx.translate(sx, sy);
      ctx.rotate(p.rot);
      ctx.scale(flipX, 1);
      ctx.drawImage(sprite, -s / 2, -s / 2, s, s);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawAutumnLeaves(isLight) {
    drawWindRibbons(isLight ? "rgba(217, 119, 6, 0.13)" : "rgba(251, 191, 36, 0.10)");
    for (const p of particles) {
      const sprite = getLeafSprite(p.kind, p.huePick);
      const s = p.size * 1.58;
      const sx = p.x - px * 20 * p.depth;
      const sy = p.y - py * 12 * p.depth;
      const flipX = 0.45 + 0.55 * Math.abs(Math.cos(p.tumble));
      ctx.save();
      ctx.globalAlpha = p.alpha * (isLight ? 0.88 : 0.84);
      ctx.translate(sx, sy);
      ctx.rotate(p.rot);
      ctx.scale(flipX, 1);
      ctx.drawImage(sprite, -s / 2, -s / 2, s, s);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }



  function drawRipples(isLight) {
    if (ripples.length === 0) return;
    ctx.save();
    for (const rp of ripples) {
      const ratio = Math.max(0, rp.life / rp.maxLife);
      const alpha = ratio * ratio * (isLight ? 0.42 : 0.52);
      ctx.strokeStyle = isLight
        ? `rgba(2, 132, 199, ${alpha.toFixed(3)})`
        : `rgba(186, 230, 253, ${alpha.toFixed(3)})`;
      ctx.lineWidth = 1.2 + ratio * 1.4;
      ctx.beginPath();
      ctx.arc(rp.x, rp.y, rp.r, 0, Math.PI * 2);
      ctx.stroke();

      if (rp.r > 22) {
        ctx.strokeStyle = isLight
          ? `rgba(196, 181, 253, ${(alpha * 0.55).toFixed(3)})`
          : `rgba(196, 181, 253, ${(alpha * 0.55).toFixed(3)})`;
        ctx.lineWidth = 0.9;
        ctx.beginPath();
        ctx.arc(rp.x, rp.y, rp.r * 0.68, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  function renderCurrentTheme(isLight) {
    if (theme === "CloudWaves") drawCloudWaves(isLight);
    else if (theme === "AuroraBorealis") drawAurora(isLight);
    else if (theme === "Starfield") drawStarfield(isLight);
    else if (theme === "Fireflies") drawFireflies(isLight);
    else if (theme === "LiquidBubbles") drawLiquidBubbles(isLight);
    else if (theme === "PrismRain") drawPrismRain(isLight);
    else if (theme === "Snow") drawSnow(isLight);
    else if (theme === "Sakura") drawSakura(isLight);
    else if (theme === "AutumnLeaves") drawAutumnLeaves(isLight);
    else if (theme === "Sunbeams") drawSunbeams(isLight);
  }

  function renderSingleFrame() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);

    const isLight = resolvedIsLight();
    if (theme !== "None") {
      renderCurrentTheme(isLight);
    }

    if (transitionAlpha > 0 && prevCanvas) {
      ctx.save();
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.globalAlpha = transitionAlpha;
      ctx.drawImage(prevCanvas, 0, 0, canvas.width, canvas.height);
      ctx.restore();
    }

    drawRipples(isLight);
  }

  function shouldAnimate() {
    if (powerSaver) return false;
    const hasTransient = ripples.length > 0 || transitionAlpha > 0;
    return (!paused && theme !== "None" && !document.hidden && !reducedMotionQuery.matches && canvas !== null) ||
      (hasTransient && !document.hidden && !reducedMotionQuery.matches && canvas !== null);
  }

  function stopLoop() {
    if (rafId !== null) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
  }

  function startLoop() {
    if (!shouldAnimate()) {
      stopLoop();
      renderSingleFrame();
      return;
    }
    if (rafId !== null) return;
    lastFrameTime = performance.now();
    const tick = (now) => {
      if (!shouldAnimate()) {
        stopLoop();
        renderSingleFrame();
        return;
      }
      const elapsed = now - lastFrameTime;
      const target = ripples.length > 0 || transitionAlpha > 0
        ? FRAME_INTERVAL_MS
        : isSoftTheme()
          ? SOFT_FRAME_INTERVAL_MS
          : FRAME_INTERVAL_MS;
      if (elapsed >= target - FRAME_TOLERANCE_MS) {
        const dt = Math.min(0.08, elapsed / 1000);
        lastFrameTime = now;
        simTime += dt;
        if (!paused && theme !== "None") {
          updateScene(dt);
        } else {
          if (transitionAlpha > 0) transitionAlpha = Math.max(0, transitionAlpha - dt / TRANSITION_SEC);
          updateRipples(dt);
        }
        renderSingleFrame();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  function onPointerMove(event) {
    if (!canHoverQuery.matches || powerSaver || reducedMotionQuery.matches) return;
    cursorActive = true;
    cursorClientX = event.clientX;
    cursorClientY = event.clientY;
    targetPx = (event.clientX / Math.max(1, window.innerWidth) - 0.5) * 2;
    targetPy = (event.clientY / Math.max(1, window.innerHeight) - 0.5) * 2;
  }

  function onPointerLeave() {
    cursorActive = false;
    targetPx = 0;
    targetPy = 0;
  }

  window.AmbientEngine = {
    init(targetCanvas) {
      canvas = targetCanvas;
      if (!canvas) return;
      ctx = canvas.getContext("2d", { alpha: true });
      resize();
      window.addEventListener("resize", onWindowResize);
      window.addEventListener("pointermove", onPointerMove, { passive: true });
      document.addEventListener("pointerleave", onPointerLeave, { passive: true });
      lightQuery.addEventListener("change", renderSingleFrame);
      document.addEventListener("visibilitychange", startLoop);
      reducedMotionQuery.addEventListener("change", startLoop);
      startLoop();
    },
    setTheme(nextTheme) {
      const next = nextTheme || "CloudWaves";
      if (next !== theme) {
        captureTransitionSnapshot();
        theme = next;
        fitCanvas();
        seedScene();
        renderSingleFrame();
      }
      startLoop();
    },
    setSkin(nextSkin) {
      skin = nextSkin || "obsidian";
      gradCacheKey = "";
      renderSingleFrame();
    },
    setPaused(nextPaused) {
      paused = Boolean(nextPaused);
      startLoop();
    },
    setPowerSaver(nextSaver) {
      powerSaver = Boolean(nextSaver);
      if (powerSaver) {
        targetPx = 0;
        targetPy = 0;
        px = 0;
        py = 0;
        ripples = [];
        transitionAlpha = 0;
        stopLoop();
        renderSingleFrame();
      } else {
        startLoop();
      }
    },
    triggerRipple(x, y) {
      if (powerSaver || reducedMotionQuery.matches || !canvas) return;
      if (ripples.length >= MAX_RIPPLES) ripples.shift();
      ripples.push({
        x,
        y,
        r: 8,
        speed: 195,
        life: 0.72,
        maxLife: 0.72,
      });
      startLoop();
    },
    isPaused() {
      return paused;
    },
  };
})();
