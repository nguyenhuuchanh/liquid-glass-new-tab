(() => {
  "use strict";

  const FRAME_INTERVAL_MS = 1000 / 30;
  const SOFT_FRAME_INTERVAL_MS = 1000 / 20;
  const MAX_DPR = 1.5;
  const FRAME_TOLERANCE_MS = 4;
  const isSoftTheme = () => theme === "CloudWaves" || theme === "AuroraBorealis";

  let canvas = null;
  let ctx = null;
  let width = 0;
  let height = 0;
  let dpr = 1;
  let rafId = null;
  let lastFrameTime = 0;
  let simTime = 0;
  let theme = "CloudWaves";
  let skin = "obsidian";
  let paused = false;

  let particles = [];
  let stars = [];
  let clouds = [];
  let fireflies = [];
  let bubbles = [];
  let shootingStar = null;
  let nextShootAt = 2.8;

  // Offscreen sprite & gradient caches (zero per-frame gradient allocations!)
  const spriteCache = new Map();
  let gradCacheKey = "";
  let cachedGrads = {};

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
  const lightQuery = window.matchMedia("(prefers-color-scheme: light)");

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

  function ensureGradCache(isLight) {
    const key = `${width}x${height}|${isLight ? 1 : 0}`;
    if (gradCacheKey === key) return cachedGrads;
    gradCacheKey = key;

    const auroraRibbons = isLight
      ? [
          { y: 0.24, h: 190, c1: "rgba(14, 165, 233, 0.20)", c2: "rgba(14, 165, 233, 0)" },
          { y: 0.39, h: 210, c1: "rgba(20, 184, 166, 0.17)", c2: "rgba(20, 184, 166, 0)" },
          { y: 0.54, h: 165, c1: "rgba(167, 139, 250, 0.14)", c2: "rgba(167, 139, 250, 0)" },
        ]
      : [
          { y: 0.22, h: 220, c1: "rgba(45, 212, 191, 0.22)", c2: "rgba(45, 212, 191, 0)" },
          { y: 0.37, h: 245, c1: "rgba(129, 140, 248, 0.22)", c2: "rgba(129, 140, 248, 0)" },
          { y: 0.52, h: 195, c1: "rgba(192, 132, 252, 0.15)", c2: "rgba(192, 132, 252, 0)" },
        ];

    const auroraGrads = auroraRibbons.map((r) => {
      const g = ctx.createLinearGradient(0, height * r.y - r.h * 0.55, 0, height * r.y + r.h * 0.72);
      g.addColorStop(0, r.c2);
      g.addColorStop(0.45, r.c1);
      g.addColorStop(1, r.c2);
      return g;
    });

    const cloudWaveGrads = isLight
      ? [
          {
            fill: (() => {
              const g = ctx.createLinearGradient(0, height * 0.58, 0, height);
              g.addColorStop(0, "rgba(56, 189, 248, 0.28)");
              g.addColorStop(1, "rgba(125, 211, 252, 0.12)");
              return g;
            })(),
            crest: "rgba(255, 255, 255, 0.65)",
          },
          {
            fill: (() => {
              const g = ctx.createLinearGradient(0, height * 0.68, 0, height);
              g.addColorStop(0, "rgba(129, 140, 248, 0.22)");
              g.addColorStop(1, "rgba(196, 181, 253, 0.14)");
              return g;
            })(),
            crest: "rgba(255, 255, 255, 0.75)",
          },
          {
            fill: (() => {
              const g = ctx.createLinearGradient(0, height * 0.78, 0, height);
              g.addColorStop(0, "rgba(255, 255, 255, 0.70)");
              g.addColorStop(1, "rgba(241, 245, 255, 0.85)");
              return g;
            })(),
            crest: "rgba(255, 255, 255, 0.94)",
          },
        ]
      : [
          {
            fill: (() => {
              const g = ctx.createLinearGradient(0, height * 0.58, 0, height);
              g.addColorStop(0, "rgba(56, 189, 248, 0.17)");
              g.addColorStop(1, "rgba(14, 165, 233, 0.04)");
              return g;
            })(),
            crest: "rgba(125, 211, 252, 0.28)",
          },
          {
            fill: (() => {
              const g = ctx.createLinearGradient(0, height * 0.69, 0, height);
              g.addColorStop(0, "rgba(129, 140, 248, 0.19)");
              g.addColorStop(1, "rgba(79, 70, 229, 0.05)");
              return g;
            })(),
            crest: "rgba(199, 210, 254, 0.26)",
          },
          {
            fill: (() => {
              const g = ctx.createLinearGradient(0, height * 0.80, 0, height);
              g.addColorStop(0, "rgba(148, 163, 184, 0.14)");
              g.addColorStop(1, "rgba(15, 23, 42, 0.10)");
              return g;
            })(),
            crest: "rgba(226, 232, 240, 0.22)",
          },
        ];

    const sunShaftGrad = ctx.createLinearGradient(0, 0, 290, height * 0.92);
    const beamAlpha = isLight ? 0.20 : 0.13;
    sunShaftGrad.addColorStop(0, `rgba(253, 224, 71, ${beamAlpha})`);
    sunShaftGrad.addColorStop(0.42, `rgba(251, 191, 36, ${(beamAlpha * 0.52).toFixed(3)})`);
    sunShaftGrad.addColorStop(1, "rgba(251, 191, 36, 0)");

    const auroraRayGrad = ctx.createLinearGradient(0, height * 0.12, 0, height * 0.64);
    auroraRayGrad.addColorStop(0, "rgba(255, 255, 255, 0)");
    auroraRayGrad.addColorStop(0.45, isLight ? "rgba(14, 165, 233, 0.08)" : "rgba(167, 243, 208, 0.11)");
    auroraRayGrad.addColorStop(1, "rgba(255, 255, 255, 0)");

    cachedGrads = { auroraGrads, cloudWaveGrads, sunShaftGrad, auroraRayGrad };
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

  function getCloudPuffSprite(isLight) {
    return getSprite(`puff_${isLight ? "l" : "d"}`, 160, (octx, s) => {
      const lobes = isLight
        ? [
            [52, 92, 42, "rgba(255, 255, 255, 0.72)"],
            [86, 76, 48, "rgba(255, 255, 255, 0.85)"],
            [116, 94, 38, "rgba(224, 242, 254, 0.65)"],
            [74, 102, 46, "rgba(186, 230, 253, 0.42)"],
          ]
        : [
            [52, 92, 42, "rgba(125, 211, 252, 0.14)"],
            [86, 76, 48, "rgba(199, 210, 254, 0.16)"],
            [116, 94, 38, "rgba(148, 163, 184, 0.11)"],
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
    return getSprite(`crystal_${isLight ? "l" : "d"}`, 40, (octx, s) => {
      const c = s / 2;
      octx.translate(c, c);
      octx.strokeStyle = isLight ? "rgba(14, 116, 144, 0.85)" : "rgba(241, 245, 255, 0.94)";
      octx.lineCap = "round";
      octx.lineWidth = 1.65;
      for (let i = 0; i < 6; i++) {
        octx.save();
        octx.rotate((i * Math.PI) / 3);
        octx.beginPath();
        octx.moveTo(0, 0);
        octx.lineTo(0, -14);
        octx.moveTo(0, -8);
        octx.lineTo(-3.8, -11.4);
        octx.moveTo(0, -8);
        octx.lineTo(3.8, -11.4);
        octx.stroke();
        octx.restore();
      }
    });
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
      // Notched cherry-blossom V petal
      octx.beginPath();
      octx.moveTo(0, 14);
      octx.bezierCurveTo(14, 8, 15, -9, 6, -15);
      octx.lineTo(0, -10.5);
      octx.lineTo(-6, -15);
      octx.bezierCurveTo(-15, -9, -14, 8, 0, 14);
      octx.closePath();
      octx.fill();
      octx.strokeStyle = "rgba(255, 255, 255, 0.45)";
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
        // Maple leaf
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
        // Ginkgo fan leaf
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
          ["rgba(56, 189, 248, 0.32)", "rgba(244, 114, 182, 0.28)"],
          ["rgba(94, 234, 212, 0.32)", "rgba(167, 139, 250, 0.26)"],
          ["rgba(249, 168, 212, 0.32)", "rgba(125, 211, 252, 0.28)"],
        ]
      : [
          ["rgba(125, 211, 252, 0.40)", "rgba(244, 114, 182, 0.34)"],
          ["rgba(94, 234, 212, 0.38)", "rgba(196, 181, 253, 0.34)"],
          ["rgba(249, 168, 212, 0.38)", "rgba(56, 189, 248, 0.34)"],
        ];
    const [c1, c2] = tints[toneIdx % tints.length];
    return getSprite(`bubble_${toneIdx}_${isLight ? "l" : "d"}`, 96, (octx, s) => {
      const c = s / 2;
      const r = 42;
      const fill = octx.createRadialGradient(c - 12, c - 14, 4, c, c, r);
      fill.addColorStop(0, "rgba(255, 255, 255, 0.22)");
      fill.addColorStop(0.55, "rgba(255, 255, 255, 0.02)");
      fill.addColorStop(0.84, c1);
      fill.addColorStop(1, c2);
      octx.fillStyle = fill;
      octx.beginPath();
      octx.arc(c, c, r, 0, Math.PI * 2);
      octx.fill();

      const rim = octx.createLinearGradient(c - r, c - r, c + r, c + r);
      rim.addColorStop(0, isLight ? "rgba(255, 255, 255, 0.92)" : "rgba(255, 255, 255, 0.56)");
      rim.addColorStop(0.5, c1);
      rim.addColorStop(1, c2);
      octx.strokeStyle = rim;
      octx.lineWidth = 1.8;
      octx.stroke();

      // Curved specular crescent highlight
      octx.strokeStyle = isLight ? "rgba(255, 255, 255, 0.95)" : "rgba(255, 255, 255, 0.72)";
      octx.lineCap = "round";
      octx.lineWidth = 3.2;
      octx.beginPath();
      octx.arc(c, c, r - 9, Math.PI * 1.12, Math.PI * 1.46);
      octx.stroke();

      octx.fillStyle = "rgba(255, 255, 255, 0.85)";
      octx.beginPath();
      octx.arc(c + 13, c + 19, 2.8, 0, Math.PI * 2);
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
        for (const p of [...particles, ...stars, ...clouds, ...fireflies, ...bubbles]) {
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
    shootingStar = null;
    nextShootAt = 2.4 + Math.random() * 2.5;

    const starCount = theme === "Starfield" ? 52 : Math.min(44, Math.max(20, Math.floor((width * height) / 30000)));
    for (let i = 0; i < starCount; i++) {
      const depth = 0.4 + Math.random() * 0.6;
      stars.push({
        x: Math.random() * width,
        y: Math.random() * height * (theme === "Starfield" ? 0.92 : 0.65),
        r: (0.7 + Math.random() * 1.6) * depth,
        vx: theme === "Starfield" ? -4.5 * depth : 0,
        phase: Math.random() * Math.PI * 2,
        speed: 0.7 + Math.random() * 1.4,
        tone: i % 4,
      });
    }

    if (theme === "CloudWaves") {
      for (let i = 0; i < 6; i++) {
        clouds.push({
          x: (i / 6) * width + Math.random() * 120,
          y: height * (0.14 + (i % 3) * 0.14) + Math.random() * 34,
          w: 220 + Math.random() * 180,
          speed: 7 + Math.random() * 11,
          alpha: 0.48 + Math.random() * 0.36,
        });
      }
    }

    if (theme === "Fireflies") {
      for (let i = 0; i < 26; i++) {
        fireflies.push({
          x: Math.random() * width,
          y: Math.random() * height,
          baseX: Math.random() * width,
          baseY: Math.random() * height,
          ampX: 28 + Math.random() * 54,
          ampY: 18 + Math.random() * 38,
          freqX: 0.25 + Math.random() * 0.25,
          freqY: 0.18 + Math.random() * 0.24,
          phase: Math.random() * Math.PI * 2,
          blinkSpeed: 0.7 + Math.random() * 0.8,
          size: 16 + Math.random() * 20,
          tone: i % 3,
        });
      }
    }

    if (theme === "LiquidBubbles") {
      for (let i = 0; i < 18; i++) {
        bubbles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          r: 18 + Math.random() * 36,
          vy: -(12 + Math.random() * 20),
          swayPhase: Math.random() * Math.PI * 2,
          swayAmp: 12 + Math.random() * 22,
          alpha: 0.42 + Math.random() * 0.42,
          tone: i % 3,
        });
      }
    }

    const count =
      theme === "Snow"
        ? 46
        : theme === "Sakura"
          ? 26
          : theme === "AutumnLeaves"
            ? 22
            : theme === "Sunbeams"
              ? 28
              : 0;

    for (let i = 0; i < count; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        size:
          theme === "Snow"
            ? 3.5 + Math.random() * 10
            : theme === "Sunbeams"
              ? 4 + Math.random() * 9
              : 10 + Math.random() * 13,
        vx:
          theme === "Snow"
            ? -12 + Math.random() * 24
            : theme === "Sunbeams"
              ? 6 + Math.random() * 14
              : 18 + Math.random() * 30,
        vy:
          theme === "Snow"
            ? 20 + Math.random() * 34
            : theme === "Sunbeams"
              ? -(8 + Math.random() * 14)
              : 20 + Math.random() * 28,
        rot: Math.random() * Math.PI * 2,
        rotSpeed: (Math.random() - 0.5) * 1.4,
        swayPhase: Math.random() * Math.PI * 2,
        alpha: 0.35 + Math.random() * 0.55,
        kind: i % 5 === 0 ? 1 : 0, // crystal vs bokeh / blossom vs petal / ginkgo vs maple
        huePick: i % 3,
      });
    }
  }

  function updateScene(dt) {
    for (const p of particles) {
      p.swayPhase += dt * 1.15;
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
          x: width * (0.28 + Math.random() * 0.55),
          y: height * (0.04 + Math.random() * 0.24),
          vx: -360 - Math.random() * 140,
          vy: 175 + Math.random() * 75,
          life: 0.72,
          maxLife: 0.72,
        };
        nextShootAt = simTime + 4.2 + Math.random() * 3.8;
      }
    }

    if (theme === "Fireflies") {
      for (const f of fireflies) {
        f.x = f.baseX + Math.sin(simTime * f.freqX + f.phase) * f.ampX;
        f.y = f.baseY + Math.cos(simTime * f.freqY + f.phase * 1.3) * f.ampY;
      }
    }

    if (theme === "LiquidBubbles") {
      for (const b of bubbles) {
        b.swayPhase += dt * 0.9;
        b.y += b.vy * dt;
        b.x += Math.sin(b.swayPhase) * b.swayAmp * dt;
        if (b.y + b.r < -12) {
          b.y = height + b.r + 12;
          b.x = Math.random() * width;
        }
      }
    }
  }

  function drawCloudWaves(isLight) {
    const grads = ensureGradCache(isLight);

    // Sun halo (daylight) or soft moonlight glow (dark)
    const celSprite = isLight
      ? getOrbSprite("sun_halo", 253, 224, 71, 0.58)
      : getOrbSprite("moon_halo", 199, 210, 254, 0.34);
    const celSize = Math.min(width, height) * 0.42;
    const celX = width * 0.80;
    const celY = height * 0.20;
    ctx.drawImage(celSprite, celX - celSize / 2, celY - celSize / 2, celSize, celSize);
    if (!isLight) {
      ctx.save();
      ctx.fillStyle = "rgba(226, 232, 255, 0.75)";
      ctx.beginPath();
      ctx.arc(celX, celY, 20, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(celX + 8, celY - 6, 17, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }

    // Soft volumetric puffy clouds
    const puff = getCloudPuffSprite(isLight);
    for (const c of clouds) {
      const h = c.w * 0.56;
      ctx.globalAlpha = c.alpha;
      ctx.drawImage(puff, c.x - c.w / 2, c.y - h / 2, c.w, h);
    }
    ctx.globalAlpha = 1;

    // 3 undulating silk mist waves with luminous crests
    const defs = [
      { yRatio: 0.67, amp: 26, freq: 0.0023, speed: 0.22 },
      { yRatio: 0.76, amp: 30, freq: 0.0030, speed: -0.17 },
      { yRatio: 0.85, amp: 21, freq: 0.0037, speed: 0.26 },
    ];
    for (let idx = 0; idx < defs.length; idx++) {
      const d = defs[idx];
      const baseY = height * d.yRatio;
      const g = grads.cloudWaveGrads[idx];
      ctx.beginPath();
      for (let x = 0; x <= width + 24; x += 24) {
        const y =
          baseY +
          Math.sin(x * d.freq + simTime * d.speed + idx * 1.4) * d.amp +
          Math.cos(x * d.freq * 0.55 - simTime * d.speed * 0.7) * (d.amp * 0.45);
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = g.crest;
      ctx.lineWidth = idx === 2 ? 2.0 : 1.3;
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
    if (!isLight) {
      for (const s of stars) {
        const a = 0.22 + 0.38 * (0.5 + 0.5 * Math.sin(simTime * s.speed + s.phase));
        ctx.fillStyle = `rgba(226, 232, 255, ${a.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    // Subtle vertical shimmer curtain rays
    ctx.fillStyle = grads.auroraRayGrad;
    for (let i = 0; i < 8; i++) {
      const rx = ((i + 0.5) / 8) * width + Math.sin(simTime * 0.28 + i * 1.3) * 42;
      const rw = 28 + Math.sin(simTime * 0.5 + i) * 14;
      ctx.fillRect(rx - rw / 2, height * 0.12, rw, height * 0.52);
    }

    const ribbons = [
      { y: 0.22, h: 210, spd: 0.25, phase: 0 },
      { y: 0.37, h: 235, spd: -0.19, phase: 1.9 },
      { y: 0.52, h: 185, spd: 0.16, phase: 3.7 },
    ];
    for (let idx = 0; idx < ribbons.length; idx++) {
      const r = ribbons[idx];
      ctx.beginPath();
      ctx.moveTo(0, height * r.y - r.h * 0.55);
      for (let x = 0; x <= width + 32; x += 32) {
        const wave = Math.sin(x * 0.003 + simTime * r.spd + r.phase) * 44;
        ctx.lineTo(x, height * r.y - r.h * 0.45 + wave);
      }
      for (let x = width + 32; x >= 0; x -= 32) {
        const wave = Math.cos(x * 0.0024 - simTime * r.spd * 0.8 + r.phase) * 52;
        ctx.lineTo(x, height * r.y + r.h * 0.45 + wave);
      }
      ctx.closePath();
      ctx.fillStyle = grads.auroraGrads[idx];
      ctx.fill();
    }
  }

  function drawStarfield(isLight) {
    // 3 soft feathered nebula washes
    const neb = [
      { s: getOrbSprite("neb_sky", 56, 189, 248, isLight ? 0.18 : 0.22), x: 0.22, y: 0.30, sz: 0.52 },
      { s: getOrbSprite("neb_vio", 167, 139, 250, isLight ? 0.16 : 0.24), x: 0.78, y: 0.26, sz: 0.48 },
      { s: getOrbSprite("neb_rose", 244, 114, 182, isLight ? 0.13 : 0.17), x: 0.52, y: 0.72, sz: 0.56 },
    ];
    for (let i = 0; i < neb.length; i++) {
      const n = neb[i];
      const sz = Math.max(width, height) * n.sz;
      const dx = Math.sin(simTime * 0.08 + i * 2) * 26;
      const dy = Math.cos(simTime * 0.07 + i) * 18;
      ctx.drawImage(n.s, width * n.x + dx - sz / 2, height * n.y + dy - sz / 2, sz, sz);
    }

    const tones = isLight
      ? ["14, 165, 233", "99, 102, 241", "236, 72, 153", "15, 23, 42"]
      : ["241, 245, 255", "186, 230, 253", "221, 214, 254", "253, 230, 138"];
    for (const s of stars) {
      const a = 0.28 + 0.62 * (0.5 + 0.5 * Math.sin(simTime * s.speed + s.phase));
      ctx.fillStyle = `rgba(${tones[s.tone]}, ${(a * (isLight ? 0.55 : 0.92)).toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2);
      ctx.fill();
    }

    if (shootingStar) {
      const ratio = Math.max(0, shootingStar.life / shootingStar.maxLife);
      const tx = shootingStar.x - shootingStar.vx * 0.16;
      const ty = shootingStar.y - shootingStar.vy * 0.16;
      ctx.save();
      ctx.strokeStyle = isLight
        ? `rgba(14, 165, 233, ${(ratio * 0.65).toFixed(3)})`
        : `rgba(224, 242, 254, ${(ratio * 0.90).toFixed(3)})`;
      ctx.lineWidth = 2.2;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(tx, ty);
      ctx.lineTo(shootingStar.x, shootingStar.y);
      ctx.stroke();
      ctx.restore();
    }
  }

  function drawFireflies(isLight) {
    const wash = getOrbSprite(
      `ff_wash_${isLight ? "l" : "d"}`,
      isLight ? 94 : 45,
      isLight ? 234 : 212,
      isLight ? 212 : 191,
      isLight ? 0.14 : 0.10
    );
    const wsz = width * 0.65;
    ctx.drawImage(wash, width * 0.5 - wsz / 2, height * 0.65 - wsz / 2, wsz, wsz);

    const sprites = [
      getOrbSprite("ff_amber", 253, 224, 71, isLight ? 0.72 : 0.95),
      getOrbSprite("ff_mint", 94, 234, 212, isLight ? 0.68 : 0.92),
      getOrbSprite("ff_sky", 125, 211, 252, isLight ? 0.65 : 0.88),
    ];
    for (const f of fireflies) {
      const pulse = 0.22 + 0.78 * Math.pow(0.5 + 0.5 * Math.sin(simTime * f.blinkSpeed + f.phase), 1.6);
      const sz = f.size * (0.82 + pulse * 0.34);
      ctx.globalAlpha = pulse * (isLight ? 0.72 : 0.95);
      ctx.drawImage(sprites[f.tone], f.x - sz / 2, f.y - sz / 2, sz, sz);
    }
    ctx.globalAlpha = 1;
  }

  function drawLiquidBubbles(isLight) {
    for (const b of bubbles) {
      const sprite = getBubbleSprite(b.tone, isLight);
      ctx.globalAlpha = b.alpha;
      const d = b.r * 2;
      ctx.drawImage(sprite, b.x - b.r, b.y - b.r, d, d);
    }
    ctx.globalAlpha = 1;
  }

  function drawSnow(isLight) {
    const bokeh = isLight
      ? getOrbSprite("snow_l", 14, 116, 144, 0.7)
      : getOrbSprite("snow_d", 241, 245, 255, 0.92);
    const crystal = getCrystalSprite(isLight);
    const alphaScale = isLight ? 0.56 : 0.92;
    for (const p of particles) {
      ctx.globalAlpha = p.alpha * alphaScale;
      if (p.kind === 1) {
        const s = p.size * 2.1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.drawImage(crystal, -s / 2, -s / 2, s, s);
        ctx.restore();
      } else {
        const s = p.size * 2.2;
        ctx.drawImage(bokeh, p.x - s / 2, p.y - s / 2, s, s);
      }
    }
    ctx.globalAlpha = 1;
  }

  function drawWindRibbons(color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.4;
    ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) {
      const baseY = height * (0.28 + i * 0.24);
      ctx.beginPath();
      for (let x = 0; x <= width + 40; x += 40) {
        const y = baseY + Math.sin(x * 0.0028 + simTime * 0.5 + i * 1.9) * 28;
        if (x === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawSakura(isLight) {
    drawWindRibbons(isLight ? "rgba(244, 114, 182, 0.14)" : "rgba(249, 168, 212, 0.10)");
    const blossom = getSakuraBlossomSprite();
    for (const p of particles) {
      const sprite = p.kind === 1 ? blossom : getSakuraPetalSprite(p.huePick);
      const s = p.kind === 1 ? p.size * 1.6 : p.size * 1.3;
      ctx.save();
      ctx.globalAlpha = p.alpha * (isLight ? 0.88 : 0.84);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.drawImage(sprite, -s / 2, -s / 2, s, s);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawAutumnLeaves(isLight) {
    drawWindRibbons(isLight ? "rgba(217, 119, 6, 0.11)" : "rgba(251, 191, 36, 0.08)");
    for (const p of particles) {
      const sprite = getLeafSprite(p.kind, p.huePick);
      const s = p.size * 1.55;
      ctx.save();
      ctx.globalAlpha = p.alpha * (isLight ? 0.85 : 0.82);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rot);
      ctx.drawImage(sprite, -s / 2, -s / 2, s, s);
      ctx.restore();
    }
    ctx.globalAlpha = 1;
  }

  function drawSunbeams(isLight) {
    const grads = ensureGradCache(isLight);
    const bloom = getOrbSprite("sun_bloom", 253, 224, 71, isLight ? 0.62 : 0.44);
    const bsz = Math.min(width, height) * 0.52;
    ctx.drawImage(bloom, width * 0.14 - bsz / 2, -bsz * 0.28, bsz, bsz);

    ctx.fillStyle = grads.sunShaftGrad;
    for (let i = 0; i < 5; i++) {
      const originX = width * (0.06 + i * 0.21) + Math.sin(simTime * 0.2 + i * 1.1) * 34;
      const beamW = 86 + (i % 3) * 30;
      ctx.save();
      ctx.translate(originX, 0);
      ctx.beginPath();
      ctx.moveTo(-beamW * 0.4, -20);
      ctx.lineTo(beamW * 0.6, -20);
      ctx.lineTo(390 + beamW, height);
      ctx.lineTo(180, height);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    }

    // Soft lens-flare bokeh rings
    const flare = getOrbSprite("sun_flare", 254, 240, 138, isLight ? 0.36 : 0.28);
    const rings = [
      [0.34, 0.28, 72],
      [0.54, 0.44, 108],
      [0.71, 0.59, 60],
    ];
    for (let i = 0; i < rings.length; i++) {
      const [rx, ry, rs] = rings[i];
      ctx.globalAlpha = 0.65 + 0.25 * Math.sin(simTime * 0.6 + i);
      ctx.drawImage(flare, width * rx - rs / 2, height * ry - rs / 2, rs, rs);
    }

    const mote = getOrbSprite("sun_mote", 254, 249, 195, isLight ? 0.72 : 0.88);
    for (const p of particles) {
      ctx.globalAlpha = p.alpha * (isLight ? 0.6 : 0.8);
      const s = p.size * 2.0;
      ctx.drawImage(mote, p.x - s / 2, p.y - s / 2, s, s);
    }
    ctx.globalAlpha = 1;
  }

  function renderSingleFrame() {
    if (!ctx) return;
    ctx.clearRect(0, 0, width, height);
    if (theme === "None") return;

    const isLight = resolvedIsLight();
    if (theme === "CloudWaves") drawCloudWaves(isLight);
    else if (theme === "AuroraBorealis") drawAurora(isLight);
    else if (theme === "Starfield") drawStarfield(isLight);
    else if (theme === "Fireflies") drawFireflies(isLight);
    else if (theme === "LiquidBubbles") drawLiquidBubbles(isLight);
    else if (theme === "Snow") drawSnow(isLight);
    else if (theme === "Sakura") drawSakura(isLight);
    else if (theme === "AutumnLeaves") drawAutumnLeaves(isLight);
    else if (theme === "Sunbeams") drawSunbeams(isLight);
  }

  function shouldAnimate() {
    return !paused && theme !== "None" && !document.hidden && !reducedMotionQuery.matches && canvas !== null;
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
      const target = isSoftTheme() ? SOFT_FRAME_INTERVAL_MS : FRAME_INTERVAL_MS;
      if (elapsed >= target - FRAME_TOLERANCE_MS) {
        const dt = Math.min(0.08, elapsed / 1000);
        lastFrameTime = now;
        simTime += dt;
        updateScene(dt);
        renderSingleFrame();
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
  }

  window.AmbientEngine = {
    init(targetCanvas) {
      canvas = targetCanvas;
      if (!canvas) return;
      ctx = canvas.getContext("2d", { alpha: true });
      resize();
      window.addEventListener("resize", onWindowResize);
      lightQuery.addEventListener("change", renderSingleFrame);
      document.addEventListener("visibilitychange", startLoop);
      reducedMotionQuery.addEventListener("change", startLoop);
      startLoop();
    },
    setTheme(nextTheme) {
      const next = nextTheme || "CloudWaves";
      if (next !== theme) {
        theme = next;
        resize();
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
    isPaused() {
      return paused;
    },
  };
})();
