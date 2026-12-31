(() => {
  "use strict";

  const STORAGE_KEYS = {
    SETTINGS: "clg_settings",
    SHORTCUTS: "clg_shortcuts",
    NOTES: "clg_notes",
    WALLPAPER: "clg_wallpaper",
    FOCUS: "clg_focus",
  };

  const RING_CIRCUMFERENCE = 2 * Math.PI * 37;
  const NOTES_SAVE_DELAY_MS = 380;
  const MAX_BOOKMARK_ROWS = 200;
  const GEMINI_TOAST_MS = 1200;
  const CHIME_CLAIM_KEY = "clg_focus_chimed";
  const COUNT_CLAIM_KEY = "clg_focus_counted";
  const MAX_BACKUP_BYTES = 2 * 1024 * 1024;
  const MAX_BACKUP_SHORTCUTS = 200;
  const MAX_BACKUP_NOTES_CHARS = 50000;
  const SAFE_WALLPAPER_RE = /^data:image\/(?:jpeg|png|webp);base64,[A-Za-z0-9+/=]+$/;

  const SKINS = [
    { id: "obsidian", label: "Đen Obsidian", shortLabel: "Obsidian" },
    { id: "aurora", label: "Đêm Cực Quang", shortLabel: "Cực quang" },
    { id: "daylight", label: "Kính Sáng", shortLabel: "Sáng" },
    { id: "system", label: "Theo hệ thống", shortLabel: "Hệ thống" },
  ];

  const AMBIENT_THEMES = [
    { id: "CloudWaves", label: "Sóng mây", shortLabel: "Mây" },
    { id: "AuroraBorealis", label: "Cực quang", shortLabel: "Cực quang" },
    { id: "Starfield", label: "Ngân hà sao", shortLabel: "Sao" },
    { id: "Fireflies", label: "Đom đóm", shortLabel: "Đóm" },
    { id: "LiquidBubbles", label: "Bong bóng kính", shortLabel: "Bong bóng" },
    { id: "PrismRain", label: "Mưa kính", shortLabel: "Mưa kính" },
    { id: "Snow", label: "Tuyết rơi", shortLabel: "Tuyết" },
    { id: "Sakura", label: "Hoa đào", shortLabel: "Đào" },
    { id: "AutumnLeaves", label: "Lá vàng", shortLabel: "Lá vàng" },
    { id: "Sunbeams", label: "Nắng ấm", shortLabel: "Nắng" },
    { id: "None", label: "Tắt nền", shortLabel: "Tắt" },
  ];

  const MESH_PRESETS = [
    { id: "default", label: "Mặc định", keywords: "default mac dinh" },
    { id: "aurora-bay", label: "Vịnh Cực Quang", keywords: "aurora bay teal cyan vinh cuc quang" },
    { id: "sunset-glass", label: "Hoàng Hôn Kính", keywords: "sunset glass orange rose hoang hon" },
    { id: "forest-mist", label: "Rừng Sương Sớm", keywords: "forest mist green emerald rung suong" },
    { id: "sakura-dream", label: "Mộng Đào", keywords: "sakura dream pink pastel hoa dao mong dao" },
  ];

  const SEARCH_ENGINES = [
    { id: "google", label: "Google", url: "https://www.google.com/search?q=" },
    { id: "youtube", label: "YouTube", url: "https://www.youtube.com/results?search_query=" },
    { id: "gemini", label: "Gemini", url: "https://gemini.google.com/app?q=" },
    { id: "github", label: "GitHub", url: "https://github.com/search?q=" },
    { id: "wikipedia", label: "Wikipedia", url: "https://vi.wikipedia.org/w/index.php?search=" },
  ];

  const CATEGORIES = ["Tất cả", "Học tập", "AI & Code", "Giải trí", "Tiện ích"];

  const SHORTCUT_PRESETS = [
    { title: "ChatGPT", url: "https://chatgpt.com", category: "AI & Code", icon: "sparkles", color: "#14b8a6" },
    { title: "TikTok", url: "https://www.tiktok.com", category: "Giải trí", icon: "play", color: "#f43f5e" },
    { title: "Claude", url: "https://claude.ai", category: "AI & Code", icon: "cpu", color: "#f59e0b" },
    { title: "Gmail", url: "https://mail.google.com", category: "Tiện ích", icon: "mail", color: "#ef4444" },
    { title: "Google Drive", url: "https://drive.google.com", category: "Học tập", icon: "folder", color: "#3b82f6" },
    { title: "SoundCloud", url: "https://soundcloud.com", category: "Giải trí", icon: "play", color: "#f59e0b" },
    { title: "Google Dịch", url: "https://translate.google.com", category: "Học tập", icon: "globe", color: "#0ea5e9" },
    { title: "Shopee", url: "https://shopee.vn", category: "Tiện ích", icon: "briefcase", color: "#ef4444" },
  ];

  const ICON_CHOICES = [
    "play",
    "users",
    "graduation",
    "sparkles",
    "cpu",
    "book",
    "code",
    "wallet",
    "briefcase",
    "mail",
    "globe",
    "folder",
  ];

  const COLOR_CHOICES = [
    "#38bdf8",
    "#818cf8",
    "#ef4444",
    "#3b82f6",
    "#f59e0b",
    "#f43f5e",
    "#22c55e",
    "#14b8a6",
    "#a855f7",
    "#94a3b8",
  ];

  const DEFAULT_SETTINGS = {
    skin: "obsidian",
    ambient: "CloudWaves",
    meshPreset: "default",
    motionPaused: false,
    zenMode: false,
    searchEngine: "google",
    userName: "Chanh",
    showSeconds: false,
    showWidgets: true,
    powerSaver: false,
    blurPx: 18,
    dimPct: 32,
  };

  const DEFAULT_SHORTCUTS = [
    { id: "yt", title: "YouTube", url: "https://www.youtube.com", category: "Giải trí", icon: "play", color: "#ef4444" },
    { id: "fb", title: "Facebook", url: "https://www.facebook.com", category: "Giải trí", icon: "users", color: "#3b82f6" },
    { id: "haui", title: "ĐH Công nghiệp HaUI", url: "https://www.haui.edu.vn", category: "Học tập", icon: "graduation", color: "#f59e0b" },
    { id: "nb", title: "NotebookLM", url: "https://notebooklm.google.com", category: "AI & Code", icon: "sparkles", color: "#38bdf8" },
    { id: "gem", title: "Gemini", url: "https://gemini.google.com", category: "AI & Code", icon: "cpu", color: "#818cf8" },
    { id: "sfl", title: "Trường Ngoại ngữ", url: "https://sfl.haui.edu.vn", category: "Học tập", icon: "book", color: "#f43f5e" },
    { id: "gh", title: "GitHub", url: "https://github.com", category: "AI & Code", icon: "code", color: "#94a3b8" },
    { id: "pp", title: "PayPal", url: "https://www.paypal.com", category: "Tiện ích", icon: "wallet", color: "#0ea5e9" },
    { id: "fv", title: "Fiverr Gigs", url: "https://www.fiverr.com", category: "Tiện ích", icon: "briefcase", color: "#22c55e" },
    { id: "tm", title: "Temp Mail", url: "https://temp-mail.org", category: "Tiện ích", icon: "mail", color: "#14b8a6" },
  ];

  const todayKey = () => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const DEFAULT_FOCUS = {
    mode: "focus25",
    label: "Tập trung",
    durationSec: 25 * 60,
    remainingSec: 25 * 60,
    running: false,
    endTimestamp: null,
    completedToday: 0,
    completedDate: todayKey(),
    lastCompletedEndTs: null,
  };

  const FOCUS_PRESETS = [
    { id: "focus25", label: "25p", modeLabel: "Tập trung", seconds: 25 * 60 },
    { id: "focus45", label: "45p", modeLabel: "Tập trung sâu", seconds: 45 * 60 },
    { id: "break5", label: "Nghỉ 5p", modeLabel: "Nghỉ ngắn", seconds: 5 * 60 },
  ];

  const SVG_NS = "http://www.w3.org/2000/svg";
  const ICON_PATHS = {
    search: ["M21 21l-4.35-4.35", "M11 18a7 7 0 1 1 0-14 7 7 0 0 1 0 14z"],
    command: ["M18 3a3 3 0 0 0-3 3v12a3 3 0 1 0 3-3H6a3 3 0 1 0 3 3V6a3 3 0 1 0-3 3h12a3 3 0 0 0 0-6z"],
    zen: ["M12 3a9 9 0 1 0 9 9", "M12 7a5 5 0 1 0 5 5", "M12 12m-1.5 0a1.5 1.5 0 1 0 3 0a1.5 1.5 0 1 0-3 0"],
    sun: ["M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M12 2v2", "M12 20v2", "M4.93 4.93l1.41 1.41", "M17.66 17.66l1.41 1.41", "M2 12h2", "M20 12h2", "M6.34 17.66l-1.41 1.41", "M19.07 4.93l-1.41 1.41"],
    moon: ["M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"],
    monitor: ["M4 5h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2z", "M8 21h8", "M12 17v4"],
    sparkles: ["M12 3l1.9 5.8L20 11l-6.1 2.2L12 19l-1.9-5.8L4 11l6.1-2.2z", "M19 3v4", "M17 5h4"],
    waves: ["M2 6c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0", "M2 12c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0", "M2 18c2.5-2 4.5-2 7 0s4.5 2 7 0 4.5-2 6 0"],
    pause: ["M8 5h3v14H8z", "M14 5h3v14h-3z"],
    play: ["M7 5l12 7-12 7z"],
    settings: ["M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z", "M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9c.26.6.85 1 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"],
    plus: ["M12 5v14", "M5 12h14"],
    edit: ["M12 20h9", "M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4z"],
    trash: ["M3 6h18", "M8 6V4h8v2", "M6 6l1 14h10l1-14"],
    copy: ["M9 9h10v10H9z", "M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"],
    x: ["M18 6L6 18", "M6 6l12 12"],
    download: ["M12 3v12", "M7 10l5 5 5-5", "M5 21h14"],
    bookmark: ["M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z"],
    graduation: ["M22 10L12 5 2 10l10 5 10-5z", "M6 12v5c3 2 9 2 12 0v-5"],
    book: ["M4 19.5A2.5 2.5 0 0 1 6.5 17H20", "M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"],
    code: ["M16 18l6-6-6-6", "M8 6l-6 6 6 6"],
    cpu: ["M6 6h12v12H6z", "M9 9h6v6H9z", "M9 2v4", "M15 2v4", "M9 18v4", "M15 18v4", "M2 9h4", "M2 15h4", "M18 9h4", "M18 15h4"],
    users: ["M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2", "M9 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z", "M23 21v-2a4 4 0 0 0-3-3.87", "M16 3.13a4 4 0 0 1 0 7.75"],
    wallet: ["M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "M16 12h2"],
    briefcase: ["M3 9a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z", "M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2"],
    mail: ["M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2z", "M22 8l-10 6L2 8"],
    globe: ["M12 22a10 10 0 1 0 0-20 10 10 0 0 0 0 20z", "M2 12h20", "M12 2a15 15 0 0 1 0 20", "M12 2a15 15 0 0 0 0 20"],
    folder: ["M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"],
    timer: ["M12 21a8 8 0 1 0 0-16 8 8 0 0 0 0 16z", "M12 9v4l2.5 2.5", "M9 2h6"],
  };

  function createSvgIcon(name) {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "1.85");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    const paths = ICON_PATHS[name] || ICON_PATHS.globe;
    for (const d of paths) {
      const path = document.createElementNS(SVG_NS, "path");
      path.setAttribute("d", d);
      svg.appendChild(path);
    }
    return svg;
  }

  function createCheckSvg() {
    const svg = document.createElementNS(SVG_NS, "svg");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("fill", "none");
    svg.setAttribute("stroke", "currentColor");
    svg.setAttribute("stroke-width", "2.4");
    svg.setAttribute("stroke-linecap", "round");
    svg.setAttribute("stroke-linejoin", "round");
    svg.setAttribute("aria-hidden", "true");
    const p = document.createElementNS(SVG_NS, "path");
    p.setAttribute("class", "toast-check-path");
    p.setAttribute("d", "M5 13l4.5 4.5L19 7.5");
    svg.appendChild(p);
    return svg;
  }

  function hasChromeStorage() {
    return typeof chrome !== "undefined" && Boolean(chrome.storage?.local);
  }

  const StorageAdapter = {
    async get(key, fallback) {
      if (hasChromeStorage()) {
        try {
          const res = await chrome.storage.local.get(key);
          return res[key] !== undefined ? res[key] : fallback;
        } catch {
          return fallback;
        }
      }
      try {
        const raw = localStorage.getItem(key);
        return raw !== null ? JSON.parse(raw) : fallback;
      } catch {
        return fallback;
      }
    },
    async set(key, value) {
      if (hasChromeStorage()) {
        try {
          await chrome.storage.local.set({ [key]: value });
        } catch {
          return false;
        }
        try {
          localStorage.removeItem(key); // Dọn bản sao thừa do phiên bản trước ghi
        } catch {
          // Ignore
        }
        return true;
      }
      try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
      } catch {
        return false;
      }
    },
    async remove(key) {
      if (hasChromeStorage()) {
        try {
          await chrome.storage.local.remove(key);
        } catch {
          // Ignore
        }
      }
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignore
      }
    },
    mirrorTheme(skin, scheme, powerSaver, extra = {}) {
      try {
        localStorage.setItem("clg_skin", skin);
        localStorage.setItem("clg_color_scheme", scheme);
        if (powerSaver !== undefined) {
          localStorage.setItem("clg_power_saver", powerSaver ? "1" : "0");
        }
        if (extra.blurPx !== undefined) localStorage.setItem("clg_blur", String(extra.blurPx));
        if (extra.dimPct !== undefined) localStorage.setItem("clg_dim", String(extra.dimPct));
        if (extra.userName !== undefined) localStorage.setItem("clg_user_name", String(extra.userName));
        if (extra.meshPreset !== undefined) localStorage.setItem("clg_mesh", String(extra.meshPreset));
      } catch {
        // Ignore
      }
    },
  };

  function safeParseUrl(raw) {
    const trimmed = String(raw || "").trim();
    if (!trimmed || /\s/.test(trimmed)) return null;
    if (/^(javascript|data|vbscript|file|about|blob|chrome|edge):/i.test(trimmed)) return null;

    let candidate = trimmed;
    if (/^[a-zA-Z][a-zA-Z0-9+.-]*:\/\//.test(trimmed)) {
      if (!/^https?:\/\//i.test(trimmed)) return null;
      const afterScheme = trimmed.replace(/^https?:\/\//i, "");
      const hostPort = afterScheme.split(/[/?#]/, 1)[0];
      const hostOnly = hostPort.replace(/:\d{1,5}$/, "");
      if (!hostOnly) return null;
      if (/^[0-9.]+$/.test(hostOnly) && !isValidIpv4(hostOnly)) return null;
    } else {
      const hostPort = trimmed.split(/[/?#]/, 1)[0];
      const hpMatch = /^([a-zA-Z0-9.-]+)(?::(\d{1,5}))?$/.exec(hostPort);
      if (!hpMatch) return null;
      const host = hpMatch[1].toLowerCase();
      const portStr = hpMatch[2];
      if (portStr !== undefined) {
        const port = Number(portStr);
        if (port < 1 || port > 65535) return null;
      }
      let isLocal = false;
      if (/^[0-9.]+$/.test(host)) {
        if (!isValidIpv4(host)) return null;
        isLocal = true;
      } else if (host === "localhost") {
        isLocal = true;
      } else if (/^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,63}$/i.test(host)) {
        isLocal = host.endsWith(".local");
      } else {
        return null;
      }
      candidate = `${isLocal ? "http" : "https"}://${trimmed}`;
    }

    try {
      const parsed = new URL(candidate);
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") return null;
      return parsed.href;
    } catch {
      return null;
    }
  }

  function isValidIpv4(host) {
    const m = /^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(host);
    if (!m) return false;
    for (let i = 1; i <= 4; i++) {
      const part = m[i];
      if (part.length > 1 && part.startsWith("0")) return false;
      const n = Number(part);
      if (n < 0 || n > 255) return false;
    }
    return true;
  }

  function looksLikeDirectUrl(input) {
    const s = String(input || "").trim();
    if (!s || /\s/.test(s)) return false;
    if (/^https?:\/\//i.test(s)) return Boolean(safeParseUrl(s));
    if (
      !/[/:?#]/.test(s) &&
      /^[^/]+\.(?:js|mjs|cjs|ts|tsx|jsx|py|rs|go|c|cpp|h|hpp|java|cs|rb|php|md|json|yaml|yml|toml|css|scss|less|txt|log|sql|sh|bat|ps1|vue|svelte)$/i.test(s)
    ) {
      return false;
    }
    return Boolean(safeParseUrl(s));
  }

  function domainFromUrl(url) {
    try {
      return new URL(url).hostname.replace(/^www\./, "");
    } catch {
      return url;
    }
  }

  function hexToRgba(hex, alpha) {
    const clean = /^#[0-9a-f]{6}$/i.test(hex) ? hex.slice(1) : "38bdf8";
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }

  function escapeId() {
    return `sc_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
  }

  function normalizeText(value) {
    return String(value || "")
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/đ/g, "d");
  }

  const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

  // Dựng lại một nhóm nút nhưng giữ focus bàn phím ở đúng vị trí cũ
  function replaceKeepingFocus(container, frag) {
    const idx = Array.prototype.indexOf.call(container.children, document.activeElement);
    container.replaceChildren(frag);
    if (idx >= 0) container.children[idx]?.focus({ preventScroll: true });
  }

  // So sánh không phụ thuộc thứ tự khóa (chrome.storage có thể trả khóa theo thứ tự khác)
  function sameRecord(a, b) {
    const keys = Object.keys(a);
    return keys.length === Object.keys(b).length && keys.every((k) => a[k] === b[k]);
  }

  function clampNumber(value, fallback, max) {
    const n = Number(value ?? fallback);
    return Number.isFinite(n) ? Math.min(max, Math.max(0, n)) : fallback;
  }

  const reducedMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

  function runViewTransition(updateFn) {
    if (typeof document.startViewTransition === "function" && !reducedMotionQuery.matches) {
      document.startViewTransition(() => updateFn());
    } else {
      updateFn();
    }
  }

  // Optical Liquid-Glass Specular Cursor Sheen + subtle 3D card tilt (cached rect, 0% idle CPU)
  function initSpecularSheen() {
    if (window.matchMedia("(hover: none)").matches || reducedMotionQuery.matches) return;
    let pending = false;
    let lastEvent = null;
    let activeCard = null;
    let cachedEl = null;
    let cachedRect = null;

    const resetTilt = (card) => {
      if (!card) return;
      card.classList.remove("is-tilting");
      card.style.removeProperty("--rx");
      card.style.removeProperty("--ry");
    };

    const invalidateRect = () => {
      cachedEl = null;
      cachedRect = null;
    };
    window.addEventListener("resize", invalidateRect, { passive: true });
    window.addEventListener("scroll", invalidateRect, { passive: true });

    document.addEventListener("pointermove", (event) => {
      if (settings.powerSaver) {
        if (activeCard) {
          resetTilt(activeCard);
          activeCard = null;
        }
        invalidateRect();
        return;
      }
      const surface = event.target instanceof Element ? event.target.closest(".specular-surface") : null;
      if (!surface) {
        if (activeCard) {
          resetTilt(activeCard);
          activeCard = null;
        }
        invalidateRect();
        return;
      }
      lastEvent = { surface, x: event.clientX, y: event.clientY };
      if (pending) return;
      pending = true;
      requestAnimationFrame(() => {
        pending = false;
        if (!lastEvent) return;
        const { surface: el, x, y } = lastEvent;
        if (el !== cachedEl || !cachedRect) {
          cachedEl = el;
          cachedRect = el.getBoundingClientRect();
        }
        const rect = cachedRect;
        const lx = x - rect.left;
        const ly = y - rect.top;
        el.style.setProperty("--mx", `${lx.toFixed(1)}px`);
        el.style.setProperty("--my", `${ly.toFixed(1)}px`);

        const card = el.classList.contains("shortcut-card") ? el : null;
        if (card !== activeCard) {
          resetTilt(activeCard);
          activeCard = card;
        }
        if (card && !settings.motionPaused && rect.width > 0 && rect.height > 0) {
          const nx = (lx / rect.width - 0.5) * 2;
          const ny = (ly / rect.height - 0.5) * 2;
          card.classList.add("is-tilting");
          card.style.setProperty("--ry", `${(nx * 4.5).toFixed(2)}deg`);
          card.style.setProperty("--rx", `${(-ny * 4.2).toFixed(2)}deg`);
        }
      });
    }, { passive: true });

    document.addEventListener("pointerleave", () => {
      resetTilt(activeCard);
      activeCard = null;
      invalidateRect();
    }, { passive: true });
  }

  function pulseHeaderIcon(btn) {
    if (!btn || settings.powerSaver || reducedMotionQuery.matches) return;
    btn.classList.remove("is-bouncing");
    void btn.offsetWidth;
    btn.classList.add("is-bouncing");
    setTimeout(() => btn.classList.remove("is-bouncing"), 420);
  }

  // Top-layer exit animation fallback (Modern Web Guidance)
  let supportsDisplayTransition;
  function canTransitionDisplay() {
    if (supportsDisplayTransition !== undefined) return supportsDisplayTransition;
    if (!window.CSS?.supports?.("transition-behavior", "allow-discrete") || !document.body) {
      return false;
    }
    const probe = document.createElement("div");
    probe.style.cssText = "transition: display 1s allow-discrete !important; display: block;";
    document.body.appendChild(probe);
    getComputedStyle(probe).display;
    probe.style.display = "none";
    supportsDisplayTransition = getComputedStyle(probe).display === "block";
    probe.remove();
    return supportsDisplayTransition;
  }

  function supportsTopLayerExit() {
    return Boolean(window.CSS?.supports?.("overlay", "auto") && canTransitionDisplay());
  }

  async function closeTopLayer(element, isPopover = false) {
    if (!element) return;
    if (!supportsTopLayerExit()) {
      element.setAttribute("data-closing", "");
      const animations = element.getAnimations({ subtree: true });
      if (animations.length > 0) {
        await Promise.race([
          Promise.allSettled(animations.map((a) => a.finished)),
          new Promise((resolve) => setTimeout(resolve, 400)),
        ]);
      }
      if (!element.hasAttribute("data-closing")) return;
      element.removeAttribute("data-closing");
    }
    if (isPopover) {
      if (typeof element.hidePopover === "function" && element.matches(":popover-open")) {
        element.hidePopover();
      }
    } else if (element.open) {
      element.close();
    }
  }

  // App state
  let settings = { ...DEFAULT_SETTINGS };
  let shortcuts = DEFAULT_SHORTCUTS.map((s) => ({ ...s }));
  let focusState = { ...DEFAULT_FOCUS };
  let activeCategory = "Tất cả";
  let editingShortcutId = null;
  let pickedIcon = "globe";
  let pickedColor = "#38bdf8";
  let notesSaveTimer = null;
  let toastTimer = null;
  let confirmResolver = null;
  let lastPopoverTrigger = null;
  let commandEntries = [];
  let commandActiveIdx = 0;
  let lastCommandExecAt = 0;
  let bookmarkCandidates = [];
  let selectedBookmarkUrls = new Set();

  const els = {};

  function cacheElements() {
    els.wallpaperLayer = document.getElementById("wallpaper-layer");
    els.ambientCanvas = document.getElementById("ambient-canvas");
    els.dateText = document.getElementById("date-text");
    els.headerFocusChip = document.getElementById("header-focus-chip");
    els.btnZen = document.getElementById("btn-zen");
    els.btnCycleSkin = document.getElementById("btn-cycle-skin");
    els.btnCycleAmbient = document.getElementById("btn-cycle-ambient");
    els.btnSettings = document.getElementById("btn-settings");
    els.clockTime = document.getElementById("clock-time");
    els.clockSeconds = document.getElementById("clock-seconds");
    els.greetingText = document.getElementById("greeting-text");
    els.searchForm = document.getElementById("search-form");
    els.searchIconSlot = document.getElementById("search-icon-slot");
    els.searchInput = document.getElementById("search-input");
    els.searchClear = document.getElementById("search-clear");
    els.enginePills = document.getElementById("engine-pills");
    els.categoryFilters = document.getElementById("category-filters");
    els.btnAddShortcut = document.getElementById("btn-add-shortcut");
    els.shortcutsGrid = document.getElementById("shortcuts-grid");
    els.shortcutsEmpty = document.getElementById("shortcuts-empty");
    els.widgetsRow = document.getElementById("widgets-row");
    els.notesInput = document.getElementById("quick-notes");
    els.notesCount = document.getElementById("notes-count");
    els.btnCopyNotes = document.getElementById("btn-copy-notes");
    els.btnClearNotes = document.getElementById("btn-clear-notes");
    els.focusCard = document.getElementById("focus-card");
    els.focusRingSvg = document.getElementById("focus-ring-svg");
    els.focusRingGlow = document.getElementById("focus-ring-glow");
    els.focusPresets = document.getElementById("focus-presets");
    els.focusRingProgress = document.getElementById("focus-ring-progress");
    els.focusTime = document.getElementById("focus-time");
    els.focusModeLabel = document.getElementById("focus-mode-label");
    els.btnFocusToggle = document.getElementById("btn-focus-toggle");
    els.btnFocusReset = document.getElementById("btn-focus-reset");
    els.focusSessionsBadge = document.getElementById("focus-sessions-badge");
    els.settingsPanel = document.getElementById("settings-panel");
    els.btnCloseSettings = document.getElementById("btn-close-settings");
    els.skinOptions = document.getElementById("skin-options");
    els.ambientOptions = document.getElementById("ambient-options");
    els.meshOptions = document.getElementById("mesh-options");
    els.wallpaperFile = document.getElementById("wallpaper-file");
    els.btnClearWallpaper = document.getElementById("btn-clear-wallpaper");
    els.blurRange = document.getElementById("blur-range");
    els.blurOutput = document.getElementById("blur-output");
    els.dimRange = document.getElementById("dim-range");
    els.dimOutput = document.getElementById("dim-output");
    els.settingUserName = document.getElementById("setting-user-name");
    els.toggleSeconds = document.getElementById("toggle-seconds");
    els.toggleWidgets = document.getElementById("toggle-widgets");
    els.toggleMotionPaused = document.getElementById("toggle-motion-paused");
    els.togglePowerSaver = document.getElementById("toggle-power-saver");
    els.btnImportBookmarks = document.getElementById("btn-import-bookmarks");
    els.btnExportData = document.getElementById("btn-export-data");
    els.importFile = document.getElementById("import-file");
    els.btnResetAll = document.getElementById("btn-reset-all");
    els.commandDialog = document.getElementById("command-dialog");
    els.commandIconSlot = document.getElementById("command-icon-slot");
    els.commandInput = document.getElementById("command-input");
    els.btnCloseCommand = document.getElementById("btn-close-command");
    els.commandList = document.getElementById("command-list");
    els.shortcutDialog = document.getElementById("shortcut-dialog");
    els.shortcutDialogTitle = document.getElementById("shortcut-dialog-title");
    els.shortcutForm = document.getElementById("shortcut-form");
    els.btnDialogImportBm = document.getElementById("btn-dialog-import-bm");
    els.btnCloseShortcut = document.getElementById("btn-close-shortcut");
    els.scPresetsWrap = document.getElementById("sc-presets-wrap");
    els.scPresets = document.getElementById("sc-presets");
    els.scTitle = document.getElementById("sc-title");
    els.scUrl = document.getElementById("sc-url");
    els.scCategory = document.getElementById("sc-category");
    els.scIconPicker = document.getElementById("sc-icon-picker");
    els.scColorPicker = document.getElementById("sc-color-picker");
    els.scReorderRow = document.getElementById("sc-reorder-row");
    els.btnMovePrev = document.getElementById("btn-move-prev");
    els.btnMoveNext = document.getElementById("btn-move-next");
    els.scError = document.getElementById("sc-error");
    els.btnDeleteShortcut = document.getElementById("btn-delete-shortcut");
    els.btnCancelShortcut = document.getElementById("btn-cancel-shortcut");
    els.bookmarksDialog = document.getElementById("bookmarks-dialog");
    els.bookmarksForm = document.getElementById("bookmarks-form");
    els.btnCloseBookmarks = document.getElementById("btn-close-bookmarks");
    els.bmSearch = document.getElementById("bm-search");
    els.bmList = document.getElementById("bm-list");
    els.bmEmpty = document.getElementById("bm-empty");
    els.btnBmCancel = document.getElementById("btn-bm-cancel");
    els.confirmDialog = document.getElementById("confirm-dialog");
    els.confirmMessage = document.getElementById("confirm-dialog-message");
    els.btnConfirmCancel = document.getElementById("btn-confirm-cancel");
    els.btnConfirmOk = document.getElementById("btn-confirm-ok");
    els.toast = document.getElementById("toast");
    els.toastIcon = document.getElementById("toast-icon");
    els.toastText = document.getElementById("toast-text");
  }

  function showToast(message, withCheck = true) {
    els.toast.classList.remove("is-visible");
    els.toastText.textContent = message;
    els.toastIcon.replaceChildren();
    if (withCheck) {
      els.toastIcon.appendChild(createCheckSvg());
    }
    // Restart stroke-draw animation cleanly
    void els.toast.offsetWidth;
    els.toast.classList.add("is-visible");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      els.toast.classList.remove("is-visible");
    }, 3000);
  }

  function askConfirm(message) {
    return new Promise((resolve) => {
      confirmResolver = resolve;
      els.confirmMessage.textContent = message;
      els.confirmDialog.showModal();
    });
  }

  function resolveConfirm(accepted) {
    const done = confirmResolver;
    confirmResolver = null;
    closeTopLayer(els.confirmDialog, false);
    if (done) done(accepted);
  }

  function hydrateStaticIcons() {
    els.searchIconSlot.appendChild(createSvgIcon("search"));
    els.commandIconSlot.appendChild(createSvgIcon("command"));
    els.searchClear.appendChild(createSvgIcon("x"));
    els.btnSettings.appendChild(createSvgIcon("settings"));
    els.btnCloseSettings.appendChild(createSvgIcon("x"));
    els.btnCloseCommand.appendChild(createSvgIcon("x"));
    els.btnCloseShortcut.appendChild(createSvgIcon("x"));
    els.btnCloseBookmarks.appendChild(createSvgIcon("x"));
    els.btnCopyNotes.appendChild(createSvgIcon("copy"));
    els.btnClearNotes.appendChild(createSvgIcon("trash"));

    els.btnZen.replaceChildren(createSvgIcon("zen"));
    const zenLabel = document.createElement("span");
    zenLabel.className = "pill-label";
    zenLabel.textContent = "Zen";
    els.btnZen.appendChild(zenLabel);

    for (const span of document.querySelectorAll("[data-icon]")) {
      span.appendChild(createSvgIcon(span.dataset.icon));
    }
  }

  function schemeForSkin(skinId) {
    if (skinId === "daylight") return "light";
    if (skinId === "system") return "light dark";
    return "dark";
  }

  function applyZenState() {
    document.body.classList.toggle("is-zen", Boolean(settings.zenMode));
    els.btnZen.setAttribute("aria-pressed", String(Boolean(settings.zenMode)));
  }

  function applySkinAndVisuals() {
    const scheme = schemeForSkin(settings.skin);
    const meta = document.querySelector('meta[name="color-scheme"]');
    if (meta) meta.content = scheme;
    document.documentElement.dataset.skin = settings.skin;
    document.documentElement.dataset.mesh = settings.meshPreset || "default";
    if (settings.powerSaver) {
      document.documentElement.dataset.powerSaver = "1";
    } else {
      delete document.documentElement.dataset.powerSaver;
    }
    StorageAdapter.mirrorTheme(settings.skin, scheme, settings.powerSaver, {
      blurPx: settings.blurPx,
      dimPct: settings.dimPct,
      userName: settings.userName,
      meshPreset: settings.meshPreset || "default",
    });

    document.documentElement.style.setProperty("--blur-strength", `${settings.blurPx}px`);
    document.documentElement.style.setProperty("--wallpaper-dim", String(settings.dimPct / 100));
    els.blurRange.value = String(settings.blurPx);
    els.blurOutput.textContent = `${settings.blurPx}px`;
    els.dimRange.value = String(settings.dimPct);
    els.dimOutput.textContent = `${settings.dimPct}%`;
    els.settingUserName.value = settings.userName;
    els.toggleSeconds.checked = settings.showSeconds;
    els.toggleWidgets.checked = settings.showWidgets;
    if (els.toggleMotionPaused) els.toggleMotionPaused.checked = Boolean(settings.motionPaused);
    els.togglePowerSaver.checked = settings.powerSaver;
    document.body.classList.toggle("power-saver", settings.powerSaver);
    els.clockSeconds.hidden = !settings.showSeconds;
    els.widgetsRow.hidden = !settings.showWidgets;

    const motionOff = settings.motionPaused || settings.ambient === "None" || reducedMotionQuery.matches;
    document.body.classList.toggle("motion-paused", motionOff);

    applyZenState();
    updateSkinCycleButton();
    updateAmbientCycleButton();
    if (els.settingsPanel.matches(":popover-open")) {
      renderSettingsOptions();
    }

    if (window.AmbientEngine) {
      window.AmbientEngine.setSkin(settings.skin);
      window.AmbientEngine.setTheme(settings.ambient);
      window.AmbientEngine.setPaused(settings.motionPaused);
      if (typeof window.AmbientEngine.setPowerSaver === "function") {
        window.AmbientEngine.setPowerSaver(settings.powerSaver);
      }
    }
  }

  function updateSkinCycleButton() {
    const skinMeta = SKINS.find((s) => s.id === settings.skin) || SKINS[0];
    const iconName =
      settings.skin === "daylight"
        ? "sun"
        : settings.skin === "aurora"
          ? "sparkles"
          : settings.skin === "system"
            ? "monitor"
            : "moon";

    els.btnCycleSkin.replaceChildren(createSvgIcon(iconName));
    const label = document.createElement("span");
    label.className = "pill-label";
    label.textContent = skinMeta.shortLabel;
    els.btnCycleSkin.appendChild(label);
    els.btnCycleSkin.setAttribute("aria-label", `Đổi tông kính (hiện tại: ${skinMeta.label})`);
  }

  function updateAmbientCycleButton() {
    if (!els.btnCycleAmbient) return;
    const ambMeta = AMBIENT_THEMES.find((a) => a.id === settings.ambient) || AMBIENT_THEMES[0];
    const ambIcon = settings.ambient === "Sunbeams" ? "sun" : settings.ambient === "Starfield" ? "sparkles" : "waves";
    els.btnCycleAmbient.replaceChildren(createSvgIcon(ambIcon));
    const label = document.createElement("span");
    label.className = "pill-label";
    label.textContent = ambMeta.shortLabel || ambMeta.label;
    els.btnCycleAmbient.appendChild(label);
    els.btnCycleAmbient.setAttribute(
      "aria-label",
      `Đổi hiệu ứng nền (hiện tại: ${ambMeta.label})`
    );
    els.btnCycleAmbient.title = `Hiệu ứng nền: ${ambMeta.label} (bấm để đổi)`;
  }

  const dateFormatter = new Intl.DateTimeFormat("vi-VN", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  // Chỉ chạm vào DOM khi chữ thật sự đổi
  function setText(el, value) {
    if (el.textContent !== value) el.textContent = value;
  }

  let lastClockDatetimeKey = "";
  let lastDateKey = todayKey();

  function updateClock() {
    const now = new Date();
    const curDateKey = todayKey();
    if (curDateKey !== lastDateKey) {
      lastDateKey = curDateKey;
      normalizeFocusDate();
      if (els.focusSessionsBadge) renderFocus();
    }
    const hh = String(now.getHours()).padStart(2, "0");
    const mm = String(now.getMinutes()).padStart(2, "0");
    const ss = String(now.getSeconds()).padStart(2, "0");
    setText(els.clockTime, `${hh}:${mm}`);
    const dtKey = settings.showSeconds ? `${hh}:${mm}:${ss}` : `${hh}:${mm}`;
    if (dtKey !== lastClockDatetimeKey) {
      lastClockDatetimeKey = dtKey;
      els.clockTime.setAttribute("datetime", now.toISOString());
    }
    if (settings.showSeconds) {
      setText(els.clockSeconds, ss);
    }

    const formattedDate = dateFormatter.format(now);
    setText(els.dateText, formattedDate.charAt(0).toUpperCase() + formattedDate.slice(1));

    const h = now.getHours();
    const period =
      h < 5
        ? "Khuya rồi"
        : h < 12
          ? "Chào buổi sáng"
          : h < 18
            ? "Chào buổi chiều"
            : "Chào buổi tối";
    const cleanName = settings.userName.trim();
    setText(els.greetingText, cleanName ? `${period}, ${cleanName}` : period);
  }

  function renderEnginePills() {
    const frag = document.createDocumentFragment();
    for (const engine of SEARCH_ENGINES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "engine-pill";
      btn.textContent = engine.label;
      btn.setAttribute("aria-pressed", String(settings.searchEngine === engine.id));
      btn.addEventListener("click", async () => {
        settings.searchEngine = engine.id;
        renderEnginePills();
        await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
      });
      frag.appendChild(btn);
    }
    replaceKeepingFocus(els.enginePills, frag);
  }

  function renderCategoryFilters() {
    const frag = document.createDocumentFragment();
    for (const cat of CATEGORIES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "filter-pill";
      btn.textContent = cat;
      btn.setAttribute("aria-pressed", String(activeCategory === cat));
      btn.addEventListener("click", () => {
        if (activeCategory === cat) return;
        activeCategory = cat;
        renderCategoryFilters();
        runViewTransition(() => renderShortcuts());
      });
      frag.appendChild(btn);
    }
    replaceKeepingFocus(els.categoryFilters, frag);
  }

  let draggingShortcutId = null;

  function renderShortcuts() {
    const filtered =
      activeCategory === "Tất cả"
        ? shortcuts
        : shortcuts.filter((s) => s.category === activeCategory);

    els.shortcutsEmpty.hidden = filtered.length > 0;
    const frag = document.createDocumentFragment();
    const usedVtNames = new Set();

    filtered.forEach((item, idx) => {
      const card = document.createElement("div");
      card.className = "shortcut-card specular-surface";
      card.setAttribute("role", "listitem");
      card.draggable = true;
      card.dataset.id = item.id;
      const baseVt = `sc-${String(item.id).replace(/[^a-zA-Z0-9_-]/g, "")}`;
      const vtName = usedVtNames.has(baseVt) ? `${baseVt}-${idx}` : baseVt;
      usedVtNames.add(vtName);
      card.style.viewTransitionName = vtName;
      card.style.setProperty("--card-glow", hexToRgba(item.color, 0.24));
      card.style.setProperty("--card-border", hexToRgba(item.color, 0.48));

      card.addEventListener("dragstart", (event) => {
        draggingShortcutId = item.id;
        card.classList.add("is-dragging");
        if (event.dataTransfer) {
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", item.id);
        }
      });
      card.addEventListener("dragover", (event) => {
        if (!draggingShortcutId || draggingShortcutId === item.id) return;
        event.preventDefault();
        if (event.dataTransfer) event.dataTransfer.dropEffect = "move";
        card.classList.add("is-drag-over");
      });
      card.addEventListener("dragleave", (event) => {
        if (!card.contains(event.relatedTarget)) {
          card.classList.remove("is-drag-over");
        }
      });
      card.addEventListener("drop", async (event) => {
        event.preventDefault();
        card.classList.remove("is-drag-over");
        const fromId = draggingShortcutId;
        draggingShortcutId = null;
        if (!fromId || fromId === item.id) return;
        const fromIdx = shortcuts.findIndex((s) => s.id === fromId);
        const toIdx = shortcuts.findIndex((s) => s.id === item.id);
        if (fromIdx === -1 || toIdx === -1) return;
        const [moved] = shortcuts.splice(fromIdx, 1);
        shortcuts.splice(toIdx, 0, moved);
        await StorageAdapter.set(STORAGE_KEYS.SHORTCUTS, shortcuts);
        runViewTransition(() => renderShortcuts());
        showToast("Đã sắp xếp lại lối tắt");
      });
      card.addEventListener("dragend", () => {
        draggingShortcutId = null;
        card.classList.remove("is-dragging");
        els.shortcutsGrid.querySelectorAll(".is-drag-over").forEach((n) => n.classList.remove("is-drag-over"));
      });

      const link = document.createElement("a");
      link.className = "shortcut-link";
      link.draggable = false;
      link.href = safeParseUrl(item.url) || "#";
      link.rel = "noopener noreferrer";

      const top = document.createElement("div");
      top.className = "shortcut-top";

      const badge = document.createElement("span");
      badge.className = "shortcut-badge";
      badge.style.background = hexToRgba(item.color, 0.22);
      badge.style.color = item.color;
      badge.appendChild(createSvgIcon(item.icon));
      top.appendChild(badge);

      const textWrap = document.createElement("div");
      textWrap.className = "shortcut-text";

      const title = document.createElement("span");
      title.className = "shortcut-title";
      title.textContent = item.title;

      const domain = document.createElement("span");
      domain.className = "shortcut-domain";
      domain.textContent = domainFromUrl(item.url);

      textWrap.appendChild(title);
      textWrap.appendChild(domain);
      link.appendChild(top);
      link.appendChild(textWrap);

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "icon-btn shortcut-edit-btn";
      editBtn.setAttribute("aria-label", `Chỉnh sửa ${item.title}`);
      editBtn.title = "Chỉnh sửa lối tắt";
      editBtn.appendChild(createSvgIcon("edit"));
      editBtn.addEventListener("click", () => openShortcutDialog(item.id));

      card.appendChild(link);
      card.appendChild(editBtn);
      frag.appendChild(card);
    });

    els.shortcutsGrid.replaceChildren(frag);
    if (!CSS.supports("animation-delay: calc(sibling-index() * 0.1s)")) {
      [...els.shortcutsGrid.children].forEach((el, index) => {
        el.style.setProperty("--sibling-index", String(index + 1));
      });
    }
  }

  function renderSettingsOptions() {
    const osIsLight = window.matchMedia("(prefers-color-scheme: light)").matches;
    const skinFrag = document.createDocumentFragment();
    for (const skin of SKINS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.textContent =
        skin.id === "system"
          ? `Hệ thống (${osIsLight ? "Sáng" : "Tối"})`
          : skin.label;
      btn.setAttribute("aria-pressed", String(settings.skin === skin.id));
      btn.addEventListener("click", async () => {
        settings.skin = skin.id;
        applySkinAndVisuals();
        await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
      });
      skinFrag.appendChild(btn);
    }
    replaceKeepingFocus(els.skinOptions, skinFrag);

    const ambFrag = document.createDocumentFragment();
    for (const amb of AMBIENT_THEMES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "option-btn";
      btn.textContent = amb.label;
      btn.setAttribute("aria-pressed", String(settings.ambient === amb.id));
      btn.addEventListener("click", async () => {
        settings.ambient = amb.id;
        if (amb.id !== "None" && settings.motionPaused) {
          settings.motionPaused = false;
        }
        applySkinAndVisuals();
        await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
      });
      ambFrag.appendChild(btn);
    }
    replaceKeepingFocus(els.ambientOptions, ambFrag);

    if (els.meshOptions) {
      const meshFrag = document.createDocumentFragment();
      for (const mesh of MESH_PRESETS) {
        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "option-btn";
        btn.textContent = mesh.label;
        btn.setAttribute("aria-pressed", String((settings.meshPreset || "default") === mesh.id));
        btn.addEventListener("click", async () => {
          settings.meshPreset = mesh.id;
          applySkinAndVisuals();
          await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
        });
        meshFrag.appendChild(btn);
      }
      replaceKeepingFocus(els.meshOptions, meshFrag);
    }
  }

  function renderShortcutPresets() {
    const frag = document.createDocumentFragment();
    for (const preset of SHORTCUT_PRESETS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-chip";
      btn.textContent = preset.title;
      btn.addEventListener("click", () => {
        els.scTitle.value = preset.title;
        els.scUrl.value = preset.url;
        els.scCategory.value = preset.category;
        pickedIcon = preset.icon;
        pickedColor = preset.color;
        els.scError.hidden = true;
        renderIconAndColorPickers();
      });
      frag.appendChild(btn);
    }
    els.scPresets.replaceChildren(frag);
  }

  function renderIconAndColorPickers() {
    const iconFrag = document.createDocumentFragment();
    for (const icon of ICON_CHOICES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "icon-pick-btn";
      btn.setAttribute("aria-label", `Chọn biểu tượng ${icon}`);
      btn.setAttribute("aria-pressed", String(pickedIcon === icon));
      btn.appendChild(createSvgIcon(icon));
      btn.addEventListener("click", () => {
        pickedIcon = icon;
        renderIconAndColorPickers();
      });
      iconFrag.appendChild(btn);
    }
    replaceKeepingFocus(els.scIconPicker, iconFrag);

    const colorFrag = document.createDocumentFragment();
    for (const color of COLOR_CHOICES) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "color-swatch";
      btn.style.backgroundColor = color;
      btn.setAttribute("aria-label", `Chọn màu ${color}`);
      btn.setAttribute("aria-pressed", String(pickedColor.toLowerCase() === color.toLowerCase()));
      btn.addEventListener("click", () => {
        pickedColor = color;
        renderIconAndColorPickers();
      });
      colorFrag.appendChild(btn);
    }
    replaceKeepingFocus(els.scColorPicker, colorFrag);
  }

  function openShortcutDialog(id = null) {
    editingShortcutId = id;
    els.scError.hidden = true;
    els.scError.textContent = "";

    if (id) {
      const existing = shortcuts.find((s) => s.id === id);
      if (!existing) return;
      els.shortcutDialogTitle.textContent = "Chỉnh sửa lối tắt";
      els.scPresetsWrap.hidden = true;
      els.scTitle.value = existing.title;
      els.scUrl.value = existing.url;
      els.scCategory.value = existing.category;
      pickedIcon = existing.icon || "globe";
      pickedColor = existing.color || "#38bdf8";
      els.btnDeleteShortcut.hidden = false;
      els.scReorderRow.hidden = false;
      const idx = shortcuts.findIndex((s) => s.id === id);
      els.btnMovePrev.disabled = idx <= 0;
      els.btnMoveNext.disabled = idx >= shortcuts.length - 1;
    } else {
      els.shortcutDialogTitle.textContent = "Thêm lối tắt";
      els.scPresetsWrap.hidden = false;
      els.scTitle.value = "";
      els.scUrl.value = "";
      els.scCategory.value = activeCategory === "Tất cả" ? "Học tập" : activeCategory;
      pickedIcon = "globe";
      pickedColor = "#38bdf8";
      els.btnDeleteShortcut.hidden = true;
      els.scReorderRow.hidden = true;
    }

    renderShortcutPresets();
    renderIconAndColorPickers();
    els.shortcutDialog.showModal();
  }

  async function saveShortcutFromForm(event) {
    event.preventDefault();
    const title = els.scTitle.value.trim();
    const validUrl = safeParseUrl(els.scUrl.value);
    if (!title) {
      els.scError.textContent = "Vui lòng nhập tên lối tắt.";
      els.scError.hidden = false;
      els.scTitle.focus();
      return;
    }
    if (!validUrl) {
      els.scError.textContent = "URL không hợp lệ. Ví dụ: haui.edu.vn hoặc localhost:3000.";
      els.scError.hidden = false;
      els.scUrl.focus();
      return;
    }

    const payload = {
      id: editingShortcutId || escapeId(),
      title,
      url: validUrl,
      category: els.scCategory.value,
      icon: pickedIcon,
      color: pickedColor,
    };

    if (editingShortcutId) {
      const idx = shortcuts.findIndex((s) => s.id === editingShortcutId);
      if (idx !== -1) shortcuts[idx] = payload;
    } else {
      shortcuts.push(payload);
    }

    await StorageAdapter.set(STORAGE_KEYS.SHORTCUTS, shortcuts);
    runViewTransition(() => renderShortcuts());
    closeTopLayer(els.shortcutDialog, false);
    showToast(editingShortcutId ? "Đã cập nhật lối tắt" : "Đã thêm lối tắt mới");
  }

  async function moveEditingShortcut(delta) {
    if (!editingShortcutId) return;
    const idx = shortcuts.findIndex((s) => s.id === editingShortcutId);
    const nextIdx = idx + delta;
    if (idx === -1 || nextIdx < 0 || nextIdx >= shortcuts.length) return;
    const [item] = shortcuts.splice(idx, 1);
    shortcuts.splice(nextIdx, 0, item);
    await StorageAdapter.set(STORAGE_KEYS.SHORTCUTS, shortcuts);
    runViewTransition(() => renderShortcuts());
    els.btnMovePrev.disabled = nextIdx <= 0;
    els.btnMoveNext.disabled = nextIdx >= shortcuts.length - 1;
    showToast("Đã đổi vị trí lối tắt");
  }

  async function runWebSearch(rawQuery) {
    const query = rawQuery.trim();
    if (!query) return;
    if (looksLikeDirectUrl(query)) {
      const direct = safeParseUrl(query);
      if (direct) {
        window.location.href = direct;
        return;
      }
    }
    const engine = SEARCH_ENGINES.find((e) => e.id === settings.searchEngine) || SEARCH_ENGINES[0];
    if (engine.id === "gemini") {
      // Gemini web không chắc tự điền ?q=, nên sao chép sẵn để dán tay
      try {
        await navigator.clipboard.writeText(query);
        showToast("Đã sao chép câu hỏi. Nếu ô Gemini trống, nhấn Ctrl+V");
        await delay(GEMINI_TOAST_MS);
      } catch {
        // Không sao chép được thì vẫn mở Gemini
      }
    }
    window.location.href = `${engine.url}${encodeURIComponent(query)}`;
  }

  // Spotlight Command Palette
  function buildCommandCatalog(query) {
    const q = normalizeText(query.trim());
    const actions = [
      {
        id: "skin-obsidian",
        title: "Đổi tông: Đen Obsidian",
        sub: "Kính tối đồng bộ Dynamic Island",
        tag: "Giao diện",
        keywords: "obsidian dark toi den skin theme",
        icon: "moon",
        run: async () => {
          settings.skin = "obsidian";
          applySkinAndVisuals();
          await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
          showToast("Tông kính: Đen Obsidian");
        },
      },
      {
        id: "skin-aurora",
        title: "Đổi tông: Đêm Cực Quang",
        sub: "Xanh tím cực quang đồng bộ Dynamic Island",
        tag: "Giao diện",
        keywords: "aurora night dark cuc quang skin theme",
        icon: "sparkles",
        run: async () => {
          settings.skin = "aurora";
          applySkinAndVisuals();
          await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
          showToast("Tông kính: Đêm Cực Quang");
        },
      },
      {
        id: "skin-daylight",
        title: "Đổi tông: Kính Sáng",
        sub: "CrystalDaylight ban ngày tương phản cao",
        tag: "Giao diện",
        keywords: "daylight light sang skin theme",
        icon: "sun",
        run: async () => {
          settings.skin = "daylight";
          applySkinAndVisuals();
          await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
          showToast("Tông kính: Kính Sáng");
        },
      },
      {
        id: "toggle-zen",
        title: settings.zenMode ? "Tắt chế độ Tập trung Zen" : "Bật chế độ Tập trung Zen",
        sub: "Ẩn bớt lối tắt & ghi chú để học tập",
        tag: "Phím Z",
        keywords: "zen focus mode an",
        icon: "zen",
        run: () => toggleZenMode(),
      },
      {
        id: "toggle-pomodoro",
        title: focusState.running ? "Tạm dừng Pomodoro" : "Bắt đầu Pomodoro",
        sub: `${focusState.label} · ${formatMmSs(focusState.remainingSec)}`,
        tag: "Alt+P",
        keywords: "pomodoro timer focus alt+p dem nguoc",
        icon: "timer",
        run: () => toggleFocusTimer(),
      },
      {
        id: "toggle-motion",
        title: settings.motionPaused || settings.ambient === "None" ? "Phát nền động" : "Tạm dừng nền động",
        sub: "Điều khiển hiệu ứng sóng mây / cực quang",
        tag: "Nền",
        keywords: "motion animation cloud aurora nen dong tam dung",
        icon: settings.motionPaused ? "play" : "pause",
        run: () => toggleMotion(),
      },
      {
        id: "ambient-Starfield",
        title: "Hiệu ứng nền: Ngân hà sao",
        sub: "Tinh vân dịu mắt, sao băng lướt qua",
        tag: "Nền",
        keywords: "starfield stars sao ngan ha tinh van",
        icon: "sparkles",
        run: async () => {
          settings.ambient = "Starfield";
          settings.motionPaused = false;
          applySkinAndVisuals();
          await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
          showToast("Hiệu ứng nền: Ngân hà sao");
        },
      },
      {
        id: "ambient-Fireflies",
        title: "Hiệu ứng nền: Đom đóm",
        sub: "Bokeh vàng/ngọc bích lập lòe nhẹ nhàng",
        tag: "Nền",
        keywords: "fireflies dom dom bokeh",
        icon: "sparkles",
        run: async () => {
          settings.ambient = "Fireflies";
          settings.motionPaused = false;
          applySkinAndVisuals();
          await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
          showToast("Hiệu ứng nền: Đom đóm");
        },
      },
      {
        id: "ambient-LiquidBubbles",
        title: "Hiệu ứng nền: Bong bóng kính",
        sub: "Bong bóng xà phòng phản quang pastel",
        tag: "Nền",
        keywords: "liquid bubbles bong bong kinh",
        icon: "sparkles",
        run: async () => {
          settings.ambient = "LiquidBubbles";
          settings.motionPaused = false;
          applySkinAndVisuals();
          await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
          showToast("Hiệu ứng nền: Bong bóng kính");
        },
      },
      {
        id: "ambient-PrismRain",
        title: "Hiệu ứng nền: Mưa kính",
        sub: "Hạt mưa pha lê xiên chéo kèm vòng nước loang",
        tag: "Nền",
        keywords: "prism rain mua kinh mua pha le",
        icon: "sparkles",
        run: async () => {
          settings.ambient = "PrismRain";
          settings.motionPaused = false;
          applySkinAndVisuals();
          await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
          showToast("Hiệu ứng nền: Mưa kính");
        },
      },
      {
        id: "ambient-CloudWaves",
        title: "Hiệu ứng nền: Sóng mây",
        sub: "Mây bồng bềnh & gợn sóng sương mù phát sáng",
        tag: "Nền",
        keywords: "cloud waves song may",
        icon: "sparkles",
        run: async () => {
          settings.ambient = "CloudWaves";
          settings.motionPaused = false;
          applySkinAndVisuals();
          await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
          showToast("Hiệu ứng nền: Sóng mây");
        },
      },
      ...MESH_PRESETS.map((mesh) => ({
        id: `mesh-${mesh.id}`,
        title: `Phối màu nền: ${mesh.label}`,
        sub: "Đổi màu không gian nền (0% CPU)",
        tag: "Nền",
        keywords: `mesh gradient ${mesh.keywords}`,
        icon: "sparkles",
        run: async () => {
          settings.meshPreset = mesh.id;
          applySkinAndVisuals();
          await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
          showToast(`Phối màu nền: ${mesh.label}`);
        },
      })),
      {
        id: "add-shortcut",
        title: "Thêm lối tắt mới",
        sub: "Tạo thẻ truy cập nhanh hoặc chọn gợi ý",
        tag: "Lối tắt",
        icon: "plus",
        run: () => openShortcutDialog(null),
      },
      {
        id: "open-settings",
        title: "Mở Cài đặt giao diện",
        sub: "Ảnh nền, độ mờ kính, hiển thị đồng hồ",
        tag: "Cài đặt",
        icon: "settings",
        run: () => {
          if (typeof els.settingsPanel.showPopover === "function") {
            els.settingsPanel.showPopover();
          }
        },
      },
      {
        id: "import-bm",
        title: "Nhập dấu trang Chrome",
        sub: "Lấy bookmark thật của bạn chỉ với 1 chạm",
        tag: "Chrome",
        icon: "bookmark",
        run: () => openBookmarksImporter(),
      },
      {
        id: "export-json",
        title: "Xuất bản sao lưu JSON",
        sub: "Lưu cài đặt, lối tắt và ghi chú",
        tag: "Dữ liệu",
        icon: "download",
        run: () => exportBackup(),
      },
    ];

    const shortcutItems = shortcuts.map((s) => ({
      id: `open-${s.id}`,
      title: `Mở ${s.title}`,
      sub: domainFromUrl(s.url),
      tag: s.category,
      icon: s.icon,
      run: () => {
        const safe = safeParseUrl(s.url);
        if (safe) window.location.href = safe;
      },
    }));

    const pool = [...actions, ...shortcutItems];
    const matched = q
      ? pool.filter((e) => normalizeText(`${e.title} ${e.sub} ${e.tag} ${e.keywords || ""}`).includes(q))
      : pool;

    if (query.trim()) {
      const engine = SEARCH_ENGINES.find((e) => e.id === settings.searchEngine) || SEARCH_ENGINES[0];
      matched.push({
        id: "search-web",
        title: `Tìm "${query.trim()}" trên ${engine.label}`,
        sub: engine.url,
        tag: "Tìm kiếm",
        icon: "search",
        run: () => runWebSearch(query),
      });
    }

    return matched;
  }

  function renderCommandList() {
    commandEntries = buildCommandCatalog(els.commandInput.value);
    if (commandActiveIdx >= commandEntries.length) commandActiveIdx = 0;
    const frag = document.createDocumentFragment();
    commandEntries.forEach((entry, idx) => {
      const li = document.createElement("li");
      li.setAttribute("role", "none");

      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "command-item";
      btn.setAttribute("role", "option");
      btn.setAttribute("aria-selected", String(idx === commandActiveIdx));

      const iconBox = document.createElement("span");
      iconBox.className = "command-item-icon";
      iconBox.appendChild(createSvgIcon(entry.icon));

      const body = document.createElement("span");
      body.className = "command-item-body";
      const t = document.createElement("span");
      t.className = "command-item-title";
      t.textContent = entry.title;
      const sub = document.createElement("span");
      sub.className = "command-item-sub";
      sub.textContent = entry.sub;
      body.appendChild(t);
      body.appendChild(sub);

      const tag = document.createElement("span");
      tag.className = "command-item-tag";
      tag.textContent = entry.tag;

      btn.appendChild(iconBox);
      btn.appendChild(body);
      btn.appendChild(tag);

      btn.addEventListener("mouseenter", () => {
        commandActiveIdx = idx;
        updateCommandSelection();
      });
      btn.addEventListener("click", () => executeCommand(idx));

      li.appendChild(btn);
      frag.appendChild(li);
    });
    els.commandList.replaceChildren(frag);
  }

  function updateCommandSelection() {
    const opts = els.commandList.querySelectorAll(".command-item");
    opts.forEach((el, idx) => {
      el.setAttribute("aria-selected", String(idx === commandActiveIdx));
      if (idx === commandActiveIdx) {
        el.scrollIntoView({ block: "nearest" });
      }
    });
  }

  function executeCommand(idx) {
    const entry = commandEntries[idx];
    if (!entry) return;
    lastCommandExecAt = performance.now();
    // Close after current Enter keypress completes cleanly
    requestAnimationFrame(() => closeTopLayer(els.commandDialog, false));
    entry.run();
  }

  function openCommandPalette() {
    if (performance.now() - lastCommandExecAt < 250) return;
    if (els.settingsPanel.matches(":popover-open")) {
      closeTopLayer(els.settingsPanel, true);
    }
    els.commandInput.value = "";
    commandActiveIdx = 0;
    renderCommandList();
    els.commandDialog.showModal();
    els.commandInput.focus();
  }

  // Optional Chrome Bookmark Importer (requests permission as VERY FIRST step in gesture!)
  function flattenBookmarks(nodes, existingUrls, out) {
    for (const node of nodes || []) {
      if (node.url) {
        const clean = safeParseUrl(node.url);
        if (clean && !existingUrls.has(clean.toLowerCase())) {
          existingUrls.add(clean.toLowerCase());
          out.push({
            title: (node.title || domainFromUrl(clean)).trim().slice(0, 40),
            url: clean,
          });
        }
      }
      if (Array.isArray(node.children)) {
        flattenBookmarks(node.children, existingUrls, out);
      }
    }
  }

  function renderBookmarksList() {
    const q = normalizeText(els.bmSearch.value.trim());
    const visible = q
      ? bookmarkCandidates.filter((b) => normalizeText(`${b.title} ${b.url}`).includes(q))
      : bookmarkCandidates;
    els.bmEmpty.hidden = visible.length > 0;
    const frag = document.createDocumentFragment();
    for (const item of visible.slice(0, MAX_BOOKMARK_ROWS)) {
      const label = document.createElement("label");
      label.className = "bm-item";

      const cb = document.createElement("input");
      cb.type = "checkbox";
      cb.checked = selectedBookmarkUrls.has(item.url);
      cb.addEventListener("change", () => {
        if (cb.checked) {
          selectedBookmarkUrls.add(item.url);
        } else {
          selectedBookmarkUrls.delete(item.url);
        }
      });

      const text = document.createElement("span");
      text.className = "bm-item-text";
      const t = document.createElement("span");
      t.className = "bm-item-title";
      t.textContent = item.title;
      const u = document.createElement("span");
      u.className = "bm-item-url";
      u.textContent = domainFromUrl(item.url);
      text.appendChild(t);
      text.appendChild(u);

      label.appendChild(cb);
      label.appendChild(text);
      frag.appendChild(label);
    }
    if (visible.length > MAX_BOOKMARK_ROWS) {
      const more = document.createElement("p");
      more.className = "field-hint";
      more.textContent = `Đang hiện ${MAX_BOOKMARK_ROWS}/${visible.length} mục. Gõ để lọc thêm.`;
      frag.appendChild(more);
    }
    els.bmList.replaceChildren(frag);
  }

  async function openBookmarksImporter() {
    if (typeof chrome === "undefined" || !chrome.permissions?.request) {
      showToast("Chạy trong Chrome (chrome://extensions) để nhập dấu trang", false);
      return;
    }
    // Call chrome.permissions.request synchronously before any await to preserve user gesture
    let granted = false;
    try {
      granted = await chrome.permissions.request({ permissions: ["bookmarks"] });
    } catch {
      showToast("Không cấp được quyền đọc dấu trang", false);
      return;
    }
    if (!granted || !chrome.bookmarks?.getTree) {
      showToast("Bạn đã hủy quyền đọc dấu trang", false);
      return;
    }
    if (els.commandDialog.open) {
      await closeTopLayer(els.commandDialog, false);
    }
    if (els.shortcutDialog.open) closeTopLayer(els.shortcutDialog, false);
    if (els.settingsPanel.matches(":popover-open")) closeTopLayer(els.settingsPanel, true);

    try {
      const tree = await chrome.bookmarks.getTree();
      const existing = new Set(shortcuts.map((s) => (safeParseUrl(s.url) || "").toLowerCase()));
      bookmarkCandidates = [];
      flattenBookmarks(tree, existing, bookmarkCandidates);
      selectedBookmarkUrls = new Set(bookmarkCandidates.slice(0, 8).map((b) => b.url));
      els.bmSearch.value = "";
      renderBookmarksList();
      els.bookmarksDialog.showModal();
    } catch {
      showToast("Không đọc được danh sách dấu trang", false);
    }
  }

  async function importSelectedBookmarks(event) {
    event.preventDefault();
    const chosen = bookmarkCandidates.filter((b) => selectedBookmarkUrls.has(b.url));
    if (chosen.length === 0) {
      closeTopLayer(els.bookmarksDialog, false);
      return;
    }
    const palette = ["#38bdf8", "#818cf8", "#22c55e", "#f59e0b", "#f43f5e", "#14b8a6"];
    chosen.forEach((b, i) => {
      shortcuts.push({
        id: escapeId(),
        title: b.title,
        url: b.url,
        category: "Tiện ích",
        icon: "bookmark",
        color: palette[i % palette.length],
      });
    });
    await StorageAdapter.set(STORAGE_KEYS.SHORTCUTS, shortcuts);
    runViewTransition(() => renderShortcuts());
    closeTopLayer(els.bookmarksDialog, false);
    showToast(`Đã nhập ${chosen.length} dấu trang`);
  }

  function applyWallpaper(dataUrl) {
    if (typeof dataUrl === "string" && SAFE_WALLPAPER_RE.test(dataUrl)) {
      els.wallpaperLayer.style.backgroundImage = `url("${dataUrl}")`;
      document.documentElement.style.setProperty("--wallpaper-opacity", "1");
      els.btnClearWallpaper.disabled = false;
    } else {
      els.wallpaperLayer.style.backgroundImage = "none";
      document.documentElement.style.setProperty("--wallpaper-opacity", "0");
      els.btnClearWallpaper.disabled = true;
    }
  }

  async function resizeImageToDataUrl(file) {
    const objectUrl = URL.createObjectURL(file);
    try {
      const img = await new Promise((resolve, reject) => {
        const el = new Image();
        el.onload = () => resolve(el);
        el.onerror = () => reject(new Error("Không đọc được ảnh"));
        el.src = objectUrl;
      });
      const maxEdge = 1920;
      const scale = Math.min(1, maxEdge / Math.max(img.width, img.height));
      const w = Math.max(1, Math.round(img.width * scale));
      const h = Math.max(1, Math.round(img.height * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const c = canvas.getContext("2d");
      c.drawImage(img, 0, 0, w, h);
      return canvas.toDataURL("image/jpeg", 0.84);
    } finally {
      URL.revokeObjectURL(objectUrl);
    }
  }

  // Notes
  function updateNotesCount() {
    els.notesCount.textContent = `${els.notesInput.value.length} ký tự`;
  }

  // Pomodoro
  function renderFocusPresets() {
    const frag = document.createDocumentFragment();
    for (const preset of FOCUS_PRESETS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "preset-btn";
      btn.textContent = preset.label;
      btn.setAttribute("aria-pressed", String(focusState.mode === preset.id));
      btn.addEventListener("click", async () => {
        focusState = {
          mode: preset.id,
          label: preset.modeLabel,
          durationSec: preset.seconds,
          remainingSec: preset.seconds,
          running: false,
          endTimestamp: null,
          completedToday: focusState.completedDate === todayKey() ? focusState.completedToday || 0 : 0,
          completedDate: todayKey(),
        };
        await StorageAdapter.set(STORAGE_KEYS.FOCUS, focusState);
        scheduleClockTick();
        renderFocus();
      });
      frag.appendChild(btn);
    }
    els.focusPresets.replaceChildren(frag);
  }

  // Trả về false nếu tab này không phát được âm thanh (Chrome có thể chặn)
  async function playGentleChime() {
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return false;
      const actx = new AudioCtx();
      await Promise.race([actx.resume(), delay(300)]);
      if (actx.state !== "running") {
        actx.close();
        return false;
      }
      const osc = actx.createOscillator();
      const gain = actx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(523.25, actx.currentTime);
      osc.frequency.exponentialRampToValueAtTime(659.25, actx.currentTime + 0.18);
      gain.gain.setValueAtTime(0.001, actx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.08, actx.currentTime + 0.05);
      gain.gain.exponentialRampToValueAtTime(0.001, actx.currentTime + 0.75);
      osc.connect(gain);
      gain.connect(actx.destination);
      osc.onended = () => actx.close();
      osc.start();
      osc.stop(actx.currentTime + 0.8);
      return true;
    } catch {
      return false;
    }
  }

  // Mọi tab đều hiện thông báo, nhưng chỉ một tab phát chuông cho mỗi phiên
  function finishFocusSession(endTimestamp, label) {
    showToast(`Hoàn thành phiên ${label}!`);
    const claim = async () => {
      try {
        if (localStorage.getItem(CHIME_CLAIM_KEY) === String(endTimestamp)) return;
        if (await playGentleChime()) {
          localStorage.setItem(CHIME_CLAIM_KEY, String(endTimestamp));
        }
      } catch {
        // Ignore
      }
    };
    if (navigator.locks) {
      navigator.locks.request("clg-focus-chime", claim);
    } else {
      claim();
    }
  }

  function normalizeFocusDate() {
    const today = todayKey();
    if (focusState.completedDate !== today) {
      focusState.completedDate = today;
      focusState.completedToday = 0;
    }
  }

  function syncFocusTick() {
    normalizeFocusDate();
    if (!focusState.running || !focusState.endTimestamp) return;
    const { endTimestamp, label, mode } = focusState;
    const rem = Math.max(0, Math.ceil((endTimestamp - Date.now()) / 1000));
    focusState.remainingSec = rem;
    if (rem === 0) {
      focusState.running = false;
      focusState.endTimestamp = null;
      let alreadyCounted = focusState.lastCompletedEndTs === endTimestamp;
      if (!alreadyCounted) {
        try {
          if (localStorage.getItem(COUNT_CLAIM_KEY) === String(endTimestamp)) {
            alreadyCounted = true;
          } else {
            localStorage.setItem(COUNT_CLAIM_KEY, String(endTimestamp));
          }
        } catch {
          // Ignore localStorage unavailability
        }
      }
      if (mode !== "break5" && !alreadyCounted) {
        focusState.completedToday = (focusState.completedToday || 0) + 1;
      }
      focusState.lastCompletedEndTs = endTimestamp;
      StorageAdapter.set(STORAGE_KEYS.FOCUS, focusState);
      scheduleClockTick();
      finishFocusSession(endTimestamp, label);
    }
  }

  function formatMmSs(totalSec) {
    const mins = Math.floor(totalSec / 60);
    const secs = totalSec % 60;
    return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
  }

  function renderFocus() {
    const text = formatMmSs(focusState.remainingSec);
    els.focusTime.textContent = text;
    els.focusModeLabel.textContent = focusState.label;
    if (els.focusSessionsBadge) {
      normalizeFocusDate();
      setText(els.focusSessionsBadge, `Hôm nay: ${focusState.completedToday || 0} phiên`);
    }
    const ratio = focusState.durationSec > 0 ? focusState.remainingSec / focusState.durationSec : 0;
    const offset = String(RING_CIRCUMFERENCE * (1 - ratio));
    els.focusRingProgress.style.strokeDashoffset = offset;
    els.focusRingGlow.style.strokeDashoffset = offset;
    els.focusCard.classList.toggle("is-running", focusState.running);
    els.btnFocusToggle.textContent = focusState.running
      ? "Tạm dừng"
      : focusState.remainingSec === 0
        ? "Chạy lại"
        : "Bắt đầu";

    if (focusState.running) {
      els.headerFocusChip.hidden = false;
      let span = els.headerFocusChip.querySelector("span");
      if (!span) {
        span = document.createElement("span");
        els.headerFocusChip.append(createSvgIcon("timer"), span);
      }
      span.textContent = `${focusState.label} ${text}`;
    } else {
      els.headerFocusChip.hidden = true;
    }

    // Chỉ dựng nút một lần; dựng lại mỗi giây sẽ làm mất focus
    if (!els.focusPresets.children.length) renderFocusPresets();
    FOCUS_PRESETS.forEach((preset, i) => {
      els.focusPresets.children[i].setAttribute("aria-pressed", String(focusState.mode === preset.id));
    });
  }

  async function toggleFocusTimer() {
    if (focusState.running) {
      syncFocusTick();
      focusState.running = false;
      focusState.endTimestamp = null;
    } else {
      if (focusState.remainingSec <= 0) {
        focusState.remainingSec = focusState.durationSec;
      }
      focusState.running = true;
      focusState.endTimestamp = Date.now() + focusState.remainingSec * 1000;
    }
    await StorageAdapter.set(STORAGE_KEYS.FOCUS, focusState);
    scheduleClockTick();
    renderFocus();
  }

  async function toggleMotion() {
    if (settings.ambient === "None") {
      settings.ambient = "CloudWaves";
      settings.motionPaused = false;
    } else {
      settings.motionPaused = !settings.motionPaused;
    }
    applySkinAndVisuals();
    await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
  }

  async function toggleZenMode() {
    settings.zenMode = !settings.zenMode;
    runViewTransition(() => applyZenState());
    await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
    showToast(settings.zenMode ? "Đã bật chế độ Tập trung Zen" : "Đã thoát chế độ Zen");
  }

  // Backup export & import
  async function exportBackup() {
    const notes = await StorageAdapter.get(STORAGE_KEYS.NOTES, "");
    const payload = {
      app: "chrome-liquid-glass",
      version: 2,
      exportedAt: new Date().toISOString(),
      settings,
      shortcuts,
      notes,
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `chrome-liquid-glass-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    showToast("Đã xuất bản sao lưu JSON");
  }

  async function importBackup(file) {
    try {
      if (file.size > MAX_BACKUP_BYTES) {
        showToast("Tệp sao lưu quá lớn (tối đa 2 MB)", false);
        return;
      }
      const raw = await file.text();
      const parsed = JSON.parse(raw);
      const hasSettings = Boolean(parsed?.settings) && typeof parsed.settings === "object";
      const hasShortcuts = Array.isArray(parsed?.shortcuts);
      const hasNotes = typeof parsed?.notes === "string";
      if (!hasSettings && !hasShortcuts && !hasNotes) {
        throw new Error("Dữ liệu không hợp lệ");
      }
      const ok = await askConfirm("Nhập bản sao lưu sẽ ghi đè dữ liệu hiện tại. Bạn có muốn tiếp tục?");
      if (!ok) return;
      if (hasSettings) {
        const skinIds = new Set(SKINS.map((s) => s.id));
        const ambIds = new Set(AMBIENT_THEMES.map((a) => a.id));
        const meshIds = new Set(MESH_PRESETS.map((m) => m.id));
        const engIds = new Set(SEARCH_ENGINES.map((e) => e.id));
        settings = {
          ...DEFAULT_SETTINGS,
          skin: skinIds.has(parsed.settings.skin) ? parsed.settings.skin : DEFAULT_SETTINGS.skin,
          ambient: ambIds.has(parsed.settings.ambient) ? parsed.settings.ambient : DEFAULT_SETTINGS.ambient,
          meshPreset: meshIds.has(parsed.settings.meshPreset) ? parsed.settings.meshPreset : DEFAULT_SETTINGS.meshPreset,
          motionPaused: Boolean(parsed.settings.motionPaused),
          zenMode: Boolean(parsed.settings.zenMode),
          searchEngine: engIds.has(parsed.settings.searchEngine)
            ? parsed.settings.searchEngine
            : DEFAULT_SETTINGS.searchEngine,
          userName: String(parsed.settings.userName || "").slice(0, 30),
          showSeconds: Boolean(parsed.settings.showSeconds),
          showWidgets: parsed.settings.showWidgets !== false,
          powerSaver: Boolean(parsed.settings.powerSaver),
          blurPx: clampNumber(parsed.settings.blurPx, DEFAULT_SETTINGS.blurPx, 32),
          dimPct: clampNumber(parsed.settings.dimPct, DEFAULT_SETTINGS.dimPct, 75),
        };
        await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
      }
      if (hasShortcuts) {
        const validCats = new Set(CATEGORIES.slice(1));
        const validIcons = new Set([...ICON_CHOICES, "bookmark"]);
        const cleaned = [];
        const seenIds = new Set();
        for (const item of parsed.shortcuts.slice(0, MAX_BACKUP_SHORTCUTS)) {
          const url = safeParseUrl(item?.url);
          if (!url || !item?.title) continue;
          let cleanId = typeof item.id === "string" && item.id ? item.id : escapeId();
          if (seenIds.has(cleanId)) cleanId = escapeId();
          seenIds.add(cleanId);
          cleaned.push({
            id: cleanId,
            title: String(item.title).trim().slice(0, 40),
            url,
            category: validCats.has(item.category) ? item.category : "Tiện ích",
            icon: validIcons.has(item.icon) ? item.icon : "globe",
            color: /^#[0-9a-f]{6}$/i.test(item.color) ? item.color : "#38bdf8",
          });
        }
        if (cleaned.length > 0) {
          shortcuts = cleaned;
          await StorageAdapter.set(STORAGE_KEYS.SHORTCUTS, shortcuts);
        }
      }
      if (hasNotes) {
        const cleanNotes = parsed.notes.slice(0, MAX_BACKUP_NOTES_CHARS);
        clearTimeout(notesSaveTimer);
        notesSaveTimer = null;
        els.notesInput.value = cleanNotes;
        updateNotesCount();
        await StorageAdapter.set(STORAGE_KEYS.NOTES, cleanNotes);
      }
      applySkinAndVisuals();
      renderEnginePills();
      renderShortcuts();
      updateClock();
      scheduleClockTick();
      showToast("Đã nhập bản sao lưu thành công");
    } catch {
      showToast("Tệp JSON không đúng định dạng", false);
    }
  }

  function setupDialogAndPopoverFallbacks() {
    const dialogs = [els.shortcutDialog, els.confirmDialog, els.commandDialog, els.bookmarksDialog];
    for (const dlg of dialogs) {
      dlg.addEventListener("cancel", (event) => {
        event.preventDefault();
        if (dlg === els.confirmDialog) {
          resolveConfirm(false);
        } else {
          closeTopLayer(dlg, false);
        }
      });

      if (!("closedBy" in HTMLDialogElement.prototype)) {
        dlg.addEventListener("click", (event) => {
          if (event.target !== dlg) return;
          const rect = dlg.getBoundingClientRect();
          const inside =
            rect.top <= event.clientY &&
            event.clientY <= rect.top + rect.height &&
            rect.left <= event.clientX &&
            event.clientX <= rect.left + rect.width;
          if (!inside) {
            if (dlg === els.confirmDialog) {
              resolveConfirm(false);
            } else {
              closeTopLayer(dlg, false);
            }
          }
        });
      }
    }

    // Return focus to trigger when closing popover from inner close button
    els.btnSettings.addEventListener("click", () => {
      lastPopoverTrigger = els.btnSettings;
    });
    els.btnCloseSettings.addEventListener("click", () => {
      requestAnimationFrame(() => lastPopoverTrigger?.focus());
    });

    // Feature-detected fallback for Invoker Commands API
    if (!("commandForElement" in HTMLButtonElement.prototype)) {
      for (const btn of document.querySelectorAll("[commandfor][command]")) {
        btn.addEventListener("click", () => {
          const target = document.getElementById(btn.getAttribute("commandfor"));
          if (!target) return;
          const cmd = btn.getAttribute("command");
          if (cmd === "toggle-popover" && typeof target.togglePopover === "function") {
            target.togglePopover();
          } else if (cmd === "show-popover" && typeof target.showPopover === "function") {
            target.showPopover();
          } else if (cmd === "hide-popover" && typeof target.hidePopover === "function") {
            target.hidePopover();
          } else if (cmd === "show-modal" && typeof target.showModal === "function") {
            target.showModal();
          } else if (cmd === "close" && typeof target.close === "function") {
            target.close();
          }
        });
      }
    }
  }

  function anyModalOpen() {
    return (
      els.shortcutDialog.open ||
      els.confirmDialog.open ||
      els.commandDialog.open ||
      els.bookmarksDialog.open
    );
  }

  function bindEvents() {
    els.btnZen.addEventListener("click", toggleZenMode);
    els.btnCycleSkin.addEventListener("click", async () => {
      const order = ["obsidian", "aurora", "daylight"];
      const idx = order.indexOf(settings.skin);
      settings.skin = order[(idx + 1) % order.length];
      pulseHeaderIcon(els.btnCycleSkin);
      applySkinAndVisuals();
      await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
      const label = SKINS.find((s) => s.id === settings.skin)?.label || settings.skin;
      showToast(`Tông kính: ${label}`);
    });
    if (els.btnCycleAmbient) {
      els.btnCycleAmbient.addEventListener("click", async () => {
        const activeIds = AMBIENT_THEMES.map((a) => a.id).filter((id) => id !== "None");
        const idx = activeIds.indexOf(settings.ambient);
        settings.ambient = activeIds[(idx + 1) % activeIds.length];
        settings.motionPaused = false;
        pulseHeaderIcon(els.btnCycleAmbient);
        applySkinAndVisuals();
        await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
        const label = AMBIENT_THEMES.find((a) => a.id === settings.ambient)?.label || settings.ambient;
        showToast(`Hiệu ứng nền: ${label}`);
      });
    }
    if (els.toggleMotionPaused) {
      els.toggleMotionPaused.addEventListener("change", async () => {
        settings.motionPaused = els.toggleMotionPaused.checked;
        applySkinAndVisuals();
        await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
      });
    }

    // Subtle Liquid Glass ripple when clicking open background space
    document.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || anyModalOpen()) return;
      if (els.settingsPanel.matches(":popover-open")) return;
      const target = event.target instanceof Element ? event.target : null;
      if (!target || target.closest("a, button, input, select, textarea, label, .glass-surface, .glass-pill, .shortcut-card, .engine-pill, .filter-pill, dialog, [popover]")) return;
      if (window.AmbientEngine && typeof window.AmbientEngine.triggerRipple === "function") {
        window.AmbientEngine.triggerRipple(event.clientX, event.clientY);
      }
    }, { passive: true });

    els.headerFocusChip.addEventListener("click", () => {
      els.focusCard.scrollIntoView({ behavior: "smooth", block: "center" });
    });

    els.searchInput.addEventListener("input", () => {
      els.searchClear.hidden = els.searchInput.value.length === 0;
    });

    els.searchClear.addEventListener("click", () => {
      els.searchInput.value = "";
      els.searchClear.hidden = true;
      els.searchInput.focus();
    });

    els.searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      runWebSearch(els.searchInput.value);
    });

    // Command palette events
    els.commandInput.addEventListener("input", () => {
      commandActiveIdx = 0;
      renderCommandList();
    });
    els.commandInput.addEventListener("keydown", (event) => {
      if (event.isComposing || event.keyCode === 229) return;
      if (event.key === "ArrowDown") {
        event.preventDefault();
        if (commandEntries.length > 0) {
          commandActiveIdx = (commandActiveIdx + 1) % commandEntries.length;
          updateCommandSelection();
        }
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        if (commandEntries.length > 0) {
          commandActiveIdx = (commandActiveIdx - 1 + commandEntries.length) % commandEntries.length;
          updateCommandSelection();
        }
      } else if (event.key === "Enter") {
        event.preventDefault();
        event.stopPropagation();
        executeCommand(commandActiveIdx);
      } else if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        closeTopLayer(els.commandDialog, false);
      }
    });
    els.btnCloseCommand.addEventListener("click", () => closeTopLayer(els.commandDialog, false));

    // Global keyboard shortcuts
    document.addEventListener("keydown", (event) => {
      const target = event.target;
      const inEditable =
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target instanceof HTMLSelectElement ||
        target?.isContentEditable;

      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        if (els.commandDialog.open) {
          closeTopLayer(els.commandDialog, false);
        } else {
          openCommandPalette();
        }
        return;
      }
      if (inEditable || anyModalOpen()) return;
      if (event.key === "/") {
        event.preventDefault();
        els.searchInput.focus();
      } else if (event.key.toLowerCase() === "z" && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        toggleZenMode();
      } else if (event.altKey && !event.ctrlKey && !event.metaKey && event.key.toLowerCase() === "p") {
        event.preventDefault();
        toggleFocusTimer();
      }
    });

    els.btnAddShortcut.addEventListener("click", () => openShortcutDialog(null));
    els.shortcutForm.addEventListener("submit", saveShortcutFromForm);
    els.btnCloseShortcut.addEventListener("click", () => closeTopLayer(els.shortcutDialog, false));
    els.btnCancelShortcut.addEventListener("click", () => closeTopLayer(els.shortcutDialog, false));
    els.btnMovePrev.addEventListener("click", () => moveEditingShortcut(-1));
    els.btnMoveNext.addEventListener("click", () => moveEditingShortcut(1));

    els.btnDeleteShortcut.addEventListener("click", async () => {
      if (!editingShortcutId) return;
      const item = shortcuts.find((s) => s.id === editingShortcutId);
      if (!item) return;
      shortcuts = shortcuts.filter((s) => s.id !== editingShortcutId);
      await StorageAdapter.set(STORAGE_KEYS.SHORTCUTS, shortcuts);
      runViewTransition(() => renderShortcuts());
      closeTopLayer(els.shortcutDialog, false);
      showToast(`Đã xóa "${item.title}"`);
    });

    // Bookmarks importer events
    els.btnImportBookmarks.addEventListener("click", openBookmarksImporter);
    els.btnDialogImportBm.addEventListener("click", openBookmarksImporter);
    els.bmSearch.addEventListener("input", renderBookmarksList);
    els.bookmarksForm.addEventListener("submit", importSelectedBookmarks);
    els.btnCloseBookmarks.addEventListener("click", () => closeTopLayer(els.bookmarksDialog, false));
    els.btnBmCancel.addEventListener("click", () => closeTopLayer(els.bookmarksDialog, false));

    els.btnConfirmCancel.addEventListener("click", () => resolveConfirm(false));
    els.btnConfirmOk.addEventListener("click", () => resolveConfirm(true));

    const flushNotes = () => {
      if (!notesSaveTimer) return;
      clearTimeout(notesSaveTimer);
      notesSaveTimer = null;
      StorageAdapter.set(STORAGE_KEYS.NOTES, els.notesInput.value);
    };
    els.notesInput.addEventListener("input", () => {
      updateNotesCount();
      if (notesSaveTimer) clearTimeout(notesSaveTimer);
      notesSaveTimer = setTimeout(flushNotes, NOTES_SAVE_DELAY_MS);
    });
    els.notesInput.addEventListener("blur", flushNotes);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) flushNotes();
    });
    window.addEventListener("pagehide", flushNotes);

    els.btnCopyNotes.addEventListener("click", async () => {
      if (!els.notesInput.value.trim()) {
        showToast("Ghi chú đang trống", false);
        return;
      }
      try {
        await navigator.clipboard.writeText(els.notesInput.value);
        showToast("Đã sao chép ghi chú");
      } catch {
        showToast("Không sao chép được vào bộ nhớ tạm", false);
      }
    });

    els.btnClearNotes.addEventListener("click", async () => {
      if (!els.notesInput.value) return;
      const ok = await askConfirm("Bạn có chắc muốn xóa toàn bộ nội dung ghi chú nhanh?");
      if (!ok) return;
      els.notesInput.value = "";
      updateNotesCount();
      await StorageAdapter.set(STORAGE_KEYS.NOTES, "");
      showToast("Đã xóa ghi chú");
    });

    els.btnFocusToggle.addEventListener("click", toggleFocusTimer);
    els.btnFocusReset.addEventListener("click", async () => {
      focusState.running = false;
      focusState.endTimestamp = null;
      focusState.remainingSec = focusState.durationSec;
      await StorageAdapter.set(STORAGE_KEYS.FOCUS, focusState);
      scheduleClockTick();
      renderFocus();
    });

    els.wallpaperFile.addEventListener("change", async () => {
      const file = els.wallpaperFile.files?.[0];
      if (!file) return;
      try {
        const dataUrl = await resizeImageToDataUrl(file);
        if (dataUrl.length > 4_500_000) {
          showToast("Ảnh hơi lớn, vui lòng chọn ảnh nhỏ hơn", false);
          return;
        }
        if (!(await StorageAdapter.set(STORAGE_KEYS.WALLPAPER, dataUrl))) {
          showToast("Không lưu được ảnh, hãy chọn ảnh nhỏ hơn", false);
          return;
        }
        applyWallpaper(dataUrl);
        showToast("Đã cập nhật ảnh nền");
      } catch {
        showToast("Không thể đọc ảnh đã chọn", false);
      } finally {
        els.wallpaperFile.value = "";
      }
    });

    els.btnClearWallpaper.addEventListener("click", async () => {
      await StorageAdapter.remove(STORAGE_KEYS.WALLPAPER);
      applyWallpaper(null);
      showToast("Đã xóa ảnh nền tùy chọn");
    });

    els.blurRange.addEventListener("input", () => {
      settings.blurPx = Number(els.blurRange.value);
      els.blurOutput.textContent = `${settings.blurPx}px`;
      document.documentElement.style.setProperty("--blur-strength", `${settings.blurPx}px`);
    });
    els.blurRange.addEventListener("change", () => {
      StorageAdapter.mirrorTheme(settings.skin, schemeForSkin(settings.skin), settings.powerSaver, { blurPx: settings.blurPx });
      StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
    });

    els.dimRange.addEventListener("input", () => {
      settings.dimPct = Number(els.dimRange.value);
      els.dimOutput.textContent = `${settings.dimPct}%`;
      document.documentElement.style.setProperty("--wallpaper-dim", String(settings.dimPct / 100));
    });
    els.dimRange.addEventListener("change", () => {
      StorageAdapter.mirrorTheme(settings.skin, schemeForSkin(settings.skin), settings.powerSaver, { dimPct: settings.dimPct });
      StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
    });

    els.settingUserName.addEventListener("input", () => {
      settings.userName = els.settingUserName.value;
      updateClock();
    });
    els.settingUserName.addEventListener("change", () => {
      StorageAdapter.mirrorTheme(settings.skin, schemeForSkin(settings.skin), settings.powerSaver, { userName: settings.userName });
      StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
    });

    els.toggleSeconds.addEventListener("change", async () => {
      settings.showSeconds = els.toggleSeconds.checked;
      els.clockSeconds.hidden = !settings.showSeconds;
      updateClock();
      scheduleClockTick();
      await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
    });

    els.toggleWidgets.addEventListener("change", async () => {
      settings.showWidgets = els.toggleWidgets.checked;
      els.widgetsRow.hidden = !settings.showWidgets;
      await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
    });

    els.togglePowerSaver.addEventListener("change", async () => {
      settings.powerSaver = els.togglePowerSaver.checked;
      document.body.classList.toggle("power-saver", settings.powerSaver);
      if (settings.powerSaver) {
        document.documentElement.dataset.powerSaver = "1";
      } else {
        delete document.documentElement.dataset.powerSaver;
      }
      if (window.AmbientEngine && typeof window.AmbientEngine.setPowerSaver === "function") {
        window.AmbientEngine.setPowerSaver(settings.powerSaver);
      }
      StorageAdapter.mirrorTheme(settings.skin, schemeForSkin(settings.skin), settings.powerSaver);
      await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
    });

    els.settingsPanel.addEventListener("toggle", (event) => {
      if (event.newState === "open") {
        renderSettingsOptions();
      }
    });

    els.btnExportData.addEventListener("click", exportBackup);
    els.importFile.addEventListener("change", async () => {
      const file = els.importFile.files?.[0];
      if (!file) return;
      await importBackup(file);
      els.importFile.value = "";
    });

    els.btnResetAll.addEventListener("click", async () => {
      const ok = await askConfirm("Thao tác này sẽ XÓA toàn bộ ghi chú, ảnh nền tùy chọn, số phiên Pomodoro hôm nay, thay thế mọi lối tắt và đưa cài đặt về mặc định. Tiếp tục?");
      if (!ok) return;
      settings = { ...DEFAULT_SETTINGS };
      shortcuts = DEFAULT_SHORTCUTS.map((s) => ({ ...s }));
      focusState = { ...DEFAULT_FOCUS };
      els.notesInput.value = "";
      updateNotesCount();
      await StorageAdapter.set(STORAGE_KEYS.SETTINGS, settings);
      await StorageAdapter.set(STORAGE_KEYS.SHORTCUTS, shortcuts);
      await StorageAdapter.set(STORAGE_KEYS.FOCUS, focusState);
      await StorageAdapter.set(STORAGE_KEYS.NOTES, "");
      await StorageAdapter.remove(STORAGE_KEYS.WALLPAPER);
      applyWallpaper(null);
      applySkinAndVisuals();
      renderEnginePills();
      renderCategoryFilters();
      renderShortcuts();
      renderFocus();
      updateClock();
      scheduleClockTick();
      showToast("Đã khôi phục mặc định");
    });

    reducedMotionQuery.addEventListener("change", () => applySkinAndVisuals());

    window.matchMedia("(prefers-color-scheme: light)").addEventListener("change", () => {
      if (settings.skin === "system") {
        renderSettingsOptions();
        if (window.AmbientEngine) window.AmbientEngine.setSkin(settings.skin);
      }
    });

    if (hasChromeStorage() && chrome.storage.onChanged) {
      chrome.storage.onChanged.addListener((changes, areaName) => {
        if (areaName !== "local") return;

        // Tab vừa ghi cũng nhận sự kiện này, nên chỉ vẽ lại khi dữ liệu thật sự khác
        const nextSettings = changes[STORAGE_KEYS.SETTINGS]?.newValue;
        if (nextSettings) {
          const merged = { ...DEFAULT_SETTINGS, ...nextSettings };
          if (!sameRecord(merged, settings)) {
            settings = merged;
            applySkinAndVisuals();
            renderEnginePills();
            updateClock();
            scheduleClockTick();
          }
        }

        const nextShortcuts = changes[STORAGE_KEYS.SHORTCUTS]?.newValue;
        if (
          Array.isArray(nextShortcuts) &&
          (nextShortcuts.length !== shortcuts.length ||
            nextShortcuts.some((item, i) => !sameRecord(item, shortcuts[i])))
        ) {
          shortcuts = nextShortcuts;
          renderShortcuts();
        }

        // Không ghi đè ô ghi chú người dùng đang gõ ở tab này
        const noteChange = changes[STORAGE_KEYS.NOTES];
        const typingHere = document.hasFocus() && document.activeElement === els.notesInput;
        if (noteChange && !typingHere && !notesSaveTimer) {
          els.notesInput.value = noteChange.newValue ?? "";
          updateNotesCount();
        }

        const nextFocus = changes[STORAGE_KEYS.FOCUS]?.newValue;
        if (nextFocus) {
          const prev = focusState;
          focusState = { ...DEFAULT_FOCUS, ...nextFocus };
          if (prev.running && !focusState.running && focusState.remainingSec === 0) {
            finishFocusSession(prev.endTimestamp, prev.label);
          }
          syncFocusTick();
          scheduleClockTick();
          renderFocus();
        }

        if (changes[STORAGE_KEYS.WALLPAPER]) {
          applyWallpaper(changes[STORAGE_KEYS.WALLPAPER].newValue || null);
        }
      });
    } else {
      window.addEventListener("storage", (event) => {
        if (event.key === "clg_skin" && event.newValue) {
          settings.skin = event.newValue;
          applySkinAndVisuals();
        }
      });
    }
  }

  let clockTimerId = null;
  let focusDeadlineTimerId = null;
  let focusDeadlineEndTs = null;

  function syncFocusDeadlineTimer() {
    if (!focusState.running || !focusState.endTimestamp) {
      if (focusDeadlineTimerId !== null) {
        clearTimeout(focusDeadlineTimerId);
        focusDeadlineTimerId = null;
      }
      focusDeadlineEndTs = null;
      return;
    }
    if (focusDeadlineEndTs === focusState.endTimestamp && focusDeadlineTimerId !== null) {
      return;
    }
    if (focusDeadlineTimerId !== null) {
      clearTimeout(focusDeadlineTimerId);
    }
    focusDeadlineEndTs = focusState.endTimestamp;
    const waitMs = Math.max(0, focusState.endTimestamp - Date.now() + 25);
    focusDeadlineTimerId = setTimeout(() => {
      focusDeadlineTimerId = null;
      focusDeadlineEndTs = null;
      syncFocusTick();
      if (!document.hidden) renderFocus();
      scheduleClockTick();
    }, waitMs);
  }

  function scheduleClockTick() {
    syncFocusDeadlineTimer();
    if (clockTimerId !== null) {
      clearTimeout(clockTimerId);
      clockTimerId = null;
    }
    if (document.hidden && !focusState.running) return;
    const fast = Boolean(settings.showSeconds || focusState.running);
    const delayMs = fast ? 1000 : Math.max(250, 60_000 - (Date.now() % 60_000) + 50);
    clockTimerId = setTimeout(() => {
      clockTimerId = null;
      if (!document.hidden) updateClock();
      if (focusState.running) {
        syncFocusTick();
        if (!document.hidden) renderFocus();
      }
      scheduleClockTick();
    }, delayMs);
  }

  async function init() {
    cacheElements();
    try {
      const mirroredName = localStorage.getItem("clg_user_name");
      if (mirroredName !== null) settings.userName = mirroredName;
    } catch {
      // Ignore
    }
    // Render real clock & greeting immediately at frame 0 before async storage resolves
    updateClock();
    hydrateStaticIcons();
    setupDialogAndPopoverFallbacks();
    initSpecularSheen();

    const [savedSettings, savedShortcuts, savedNotes, savedWallpaper, savedFocus] =
      await Promise.all([
        StorageAdapter.get(STORAGE_KEYS.SETTINGS, null),
        StorageAdapter.get(STORAGE_KEYS.SHORTCUTS, null),
        StorageAdapter.get(STORAGE_KEYS.NOTES, ""),
        StorageAdapter.get(STORAGE_KEYS.WALLPAPER, null),
        StorageAdapter.get(STORAGE_KEYS.FOCUS, null),
      ]);

    if (savedSettings && typeof savedSettings === "object") {
      settings = { ...DEFAULT_SETTINGS, ...savedSettings };
    }
    if (Array.isArray(savedShortcuts)) {
      shortcuts = savedShortcuts;
    }
    if (savedFocus && typeof savedFocus === "object") {
      focusState = { ...DEFAULT_FOCUS, ...savedFocus };
    }
    els.notesInput.value = typeof savedNotes === "string" ? savedNotes : "";
    updateNotesCount();
    applyWallpaper(savedWallpaper);

    if (window.AmbientEngine) {
      window.AmbientEngine.init(els.ambientCanvas);
    }

    applySkinAndVisuals();
    renderEnginePills();
    renderCategoryFilters();
    renderShortcuts();
    if (!reducedMotionQuery.matches && !settings.powerSaver) {
      document.body.classList.add("is-entering");
      setTimeout(() => document.body.classList.remove("is-entering"), 900);
    }
    syncFocusTick();
    renderFocus();
    updateClock();
    bindEvents();

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        updateClock();
        syncFocusTick();
        renderFocus();
      }
      scheduleClockTick();
    });

    scheduleClockTick();
  }

  document.addEventListener("DOMContentLoaded", () => {
    init();
  });
})();
