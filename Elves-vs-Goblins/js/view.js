import { CONFIG, T, MODULE_COLORS, ELVES, GIANTS, GOBLINS } from "./config.js";

const FONT = '"MinecraftRus", "Courier New", monospace';
const DEFS = { ...ELVES, ...GIANTS };
const STAGE_ANIM = { surprise: "surprise", rage: "rage", turn: "turn", back: "turn" };
const rand = (a, b) => a + Math.random() * (b - a);
const hexA = (h, a) => {
  const n = parseInt(h.slice(1), 16);
  return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`;
};
const ignoreIfBlocked = (err) => {
  if (err.name !== "NotAllowedError" && err.name !== "AbortError") throw err;
};

const DEFAULT_SAVE = {
  best: 0, wins: 0, tutorial: false, muted: false,
  comicSeen: false, checkpoint: null, devMode: false,
  difficulty: "normal",
  lang: "ru",
  levels: {},
  deck: ["generator", "shooter", "wall", "candy"],
  vol: { music: 0.5, sfx: 0.7 },
};

export const Save = {
  defaults: DEFAULT_SAVE,
  data: structuredClone(DEFAULT_SAVE),
  load() {
    let raw = null;
    try { raw = localStorage.getItem(CONFIG.saveKey); }
    catch (err) { if (!(err instanceof DOMException)) throw err; }
    if (!raw) return this.data;
    let saved = null;
    try { saved = JSON.parse(raw); }
    catch (err) { if (!(err instanceof SyntaxError)) throw err; }
    if (!saved) return this.data;
    this.data = { ...DEFAULT_SAVE, ...saved, deck: Array.isArray(saved.deck) ? saved.deck : DEFAULT_SAVE.deck.slice(), vol: { ...DEFAULT_SAVE.vol, ...saved.vol } };
    return this.data;
  },
  write() {
    try { localStorage.setItem(CONFIG.saveKey, JSON.stringify(this.data)); }
    catch (err) { if (!(err instanceof DOMException)) throw err; }
  },
};

function createAudio() {
  let ac = null, master, sfxG, musicG, noiseBuf = null;
  const active = {};

  function tone({ f = 440, f2, type = "square", dur = 0.12, vol = 0.3, delay = 0 }) {
    const t0 = ac.currentTime + delay, o = ac.createOscillator(), g = ac.createGain();
    o.type = type;
    o.frequency.setValueAtTime(f, t0);
    if (f2) o.frequency.exponentialRampToValueAtTime(f2, t0 + dur);
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g).connect(sfxG);
    o.start(t0);
    o.stop(t0 + dur + 0.02);
  }
  function noise({ dur = 0.2, vol = 0.3, freq = 1000, type = "lowpass" }) {
    if (!noiseBuf) {
      noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate);
      const d = noiseBuf.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const t0 = ac.currentTime, s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain();
    s.buffer = noiseBuf;
    f.type = type;
    f.frequency.value = freq;
    g.gain.setValueAtTime(vol, t0);
    g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f).connect(g).connect(sfxG);
    s.start(t0);
    s.stop(t0 + dur);
  }
  const seq = (notes, type, dur, vol, step) => notes.forEach((f, i) => tone({ f, type, dur, vol, delay: i * step }));

  const SFX = {
    place: (p) => tone({ f: 330 * p, f2: 660 * p, dur: 0.1, vol: 0.18 }),
    shoot: (p) => tone({ f: 700 * p, f2: 300 * p, type: "triangle", dur: 0.09, vol: 0.15 }),
    hit: (p) => noise({ dur: 0.05, vol: 0.12, freq: 2200 * p, type: "highpass" }),
    die: (p) => tone({ f: 240 * p, f2: 70, type: "sawtooth", dur: 0.22, vol: 0.18 }),
    star: (p) => {
      tone({ f: 880 * p, f2: 1320 * p, type: "sine", dur: 0.1, vol: 0.25 });
      tone({ f: 1320 * p, f2: 1760 * p, type: "sine", dur: 0.12, vol: 0.2, delay: 0.08 });
    },
    zap: (p) => {
      noise({ dur: 0.12, vol: 0.2, freq: 3000, type: "highpass" });
      tone({ f: 1200 * p, f2: 200, type: "sawtooth", dur: 0.12, vol: 0.15 });
    },
    melee: (p) => {
      noise({ dur: 0.1, vol: 0.25, freq: 900 });
      tone({ f: 200 * p, f2: 90, dur: 0.1, vol: 0.18 });
    },
    explosion: (p) => {
      noise({ dur: 0.45, vol: 0.5, freq: 500 * p });
      tone({ f: 120 * p, f2: 35, type: "sine", dur: 0.4, vol: 0.4 });
    },
    treehit: (p) => tone({ f: 220 * p, f2: 80, type: "sawtooth", dur: 0.35, vol: 0.3 }),
    heal: (p) => tone({ f: 500 * p, f2: 900 * p, type: "sine", dur: 0.2, vol: 0.18 }),
    wave: () => seq([392, 523, 659], "square", 0.18, 0.15, 0.12),
    win: () => seq([523, 659, 784, 1047], "square", 0.22, 0.18, 0.15),
    lose: () => seq([392, 330, 262, 196], "sawtooth", 0.3, 0.18, 0.2),
    click: () => tone({ f: 520, f2: 640, dur: 0.05, vol: 0.12 }),
    error: () => tone({ f: 180, f2: 140, dur: 0.12, vol: 0.15 }),
  };

  const applyMute = () => { if (master) master.gain.value = Save.data.muted ? 0 : 1; };

  const TRACKS = { menu: "menu.mp3", play: "theme.mp3", win: "win.mp3", lose: "lose.mp3" };
  const LOOP = { menu: true, play: true, win: false, lose: false };
  const TRACK_VOL = { menu: 0.9, play: 0.5, win: 0.8, lose: 0.8 };
  const els = {};
  let wanted = null;

  function track(name) {
    if (els[name] !== undefined) return els[name];
    const el = new Audio(`assets/audio/music/${TRACKS[name]}`);
    el.loop = LOOP[name];
    el.addEventListener("error", () => { els[name] = null; });
    const g = ac.createGain();
    g.gain.value = TRACK_VOL[name] ?? 1;
    try { ac.createMediaElementSource(el).connect(g).connect(musicG); }
    catch (err) {
      if (!(err instanceof DOMException)) throw err;
      return (els[name] = null);
    }
    return (els[name] = el);
  }
  function applyMusic() {
    for (const [n, el] of Object.entries(els)) {
      if (!el || n === wanted) continue;
      el.pause();
      el.currentTime = 0;
    }
    const el = wanted ? track(wanted) : null;
    el?.play().catch(ignoreIfBlocked);
  }

  return {
    unlock() {
      if (ac) {
        if (ac.state === "suspended") ac.resume();
        return;
      }
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      ac = new Ctx();
      master = ac.createGain(); sfxG = ac.createGain(); musicG = ac.createGain();
      sfxG.gain.value = Save.data.vol.sfx;
      musicG.gain.value = Save.data.vol.music;
      sfxG.connect(master); musicG.connect(master); master.connect(ac.destination);
      applyMute();
      applyMusic();
    },
    play(name) {
      if (!ac || Save.data.muted || !SFX[name]) return;
      if ((active[name] || 0) >= CONFIG.maxSameSfx) return;
      active[name] = (active[name] || 0) + 1;
      setTimeout(() => { active[name]--; }, 120);
      SFX[name](0.92 + Math.random() * 0.16);
    },
    setMusic(name) {
      if (name === wanted) return;
      wanted = name;
      if (ac) applyMusic();
    },
    setSfxVolume(v) { Save.data.vol.sfx = v; if (sfxG) sfxG.gain.value = v; Save.write(); },
    setMusicVolume(v) { Save.data.vol.music = v; if (musicG) musicG.gain.value = v; Save.write(); },
    toggleMute() { Save.data.muted = !Save.data.muted; Save.write(); applyMute(); },
    applyMute,
    get muted() { return Save.data.muted; },
    get running() { return !!ac && ac.state === "running"; },
  };
}

function createAssets() {
  const imgs = {}, list = [];
  const add = (name, dir) => list.push([name, `assets/${dir}/${name}.png`]);
  const defs = (o) => Object.values(o);

  defs(ELVES).forEach((d) => {
    add(d.sprite, "elves");
    d.hpFrames?.forEach((n) => add(n, "elves"));
    if (d.stateSprites) Object.values(d.stateSprites).forEach((n) => add(n, "elves"));
    if (d.armedSprite) add(d.armedSprite, "elves");
  });
  defs(GIANTS).forEach((d) => {
    add(d.sprite, "giants");
    if (d.stateSprites) Object.values(d.stateSprites).forEach((n) => (Array.isArray(n) ? n : [n]).forEach((frame) => add(frame, "giants")));
  });
  const addGoblinSprite = (name) => list.push([name, `assets/${/^(newspaper_|healer_)/.test(name) ? "custom" : "goblins"}/${name}.png`]);
  defs(GOBLINS).forEach((d) => {
    addGoblinSprite(d.sprite);
    if (!d.anim) return;
    for (const frames of Object.values(d.anim)) {
      if (Array.isArray(frames)) frames.forEach((n) => addGoblinSprite(n));
    }
  });
add("bg_main", "bg"); add("tile_light", "tiles"); add("tile_dark", "tiles");
  ["tree", "tree_hurt", "tree_dead", "lawnmower", "snowdrift"].forEach((n) => add(n, "world"));
  add("proj_snowball", "projectiles");
  add("proj_stone", "projectiles");
  ["energy_star", "gift", "gift_lost", "ui_card", "ui_shovel", "logo", "tooltip", "santa", "level_progress", "level_prize", "wave_frame", "wave_head"].forEach((n) => add(n, "ui"));
  ["nutcracker", "mouse_king", "mouse_king_open", "comic_02", "reward_character"].forEach((n) => add(n, "story"));
  for (let i = 1; i <= 9; i++) add(`mouse_king_0${i}`, "story");
  for (const lang of ["ru", "kk", "en", "be"]) {
    for (const page of [1, 2, 3, 4]) add(`comic_0${page}_${lang}`, "story");
    add(`logo_${lang}`, "ui");
  }
  for (let i = 1; i <= 8; i++) add(`santa_pose_${i}`, "ui");
  add("fx_snow", "fx");

  return {
    load: () => Promise.all(list.map(([n, src]) => new Promise((res) => {
      const i = new Image();
      i.onload = () => { imgs[n] = i; res(); };
      i.onerror = () => { imgs[n] = null; res(); };
      i.src = src;
    }))),
    get: (n) => imgs[n] ?? null,
    summary: () => {
      const missing = list.filter(([name]) => !imgs[name]).map(([name]) => name);
      return { total: list.length, loaded: list.length - missing.length, missing };
    },
  };
}

function createScreens(audio) {
  const el = document.getElementById("screen");
  let handlers = {};
  const btn = (act, text, cls = "") => `<button class="btn ${cls}" data-act="${act}">${text}</button>`;
  const extra = (d) => (d.giants?.length ? `<p>${T.hints.giantUnlocked}: ${d.giants.join(", ")}</p>` : "");
  const bulbs = "<i></i>".repeat(18);
  const devPanel = document.createElement("div");
  devPanel.className = "dev-tools hidden";
  document.body.appendChild(devPanel);
  let devHandlers = {};

  devPanel.addEventListener("change", (event) => {
    const level = event.target.closest("[data-dev-level]");
    if (level) devHandlers.level?.(level.value);
  });
  devPanel.addEventListener("click", (event) => {
    const action = event.target.closest("[data-dev-action]")?.dataset.devAction;
    if (!action) return;
    if (action === "jump") {
      const level = devPanel.querySelector("[data-dev-level]")?.value;
      const wave = Number(devPanel.querySelector("[data-dev-wave]")?.value ?? 1);
      devHandlers.jump?.(level, wave);
    }
    if (action === "battle") devHandlers.battle?.();
  });

  const TPL = {
    loading: () => `<h1>${T.menu.title}</h1><p>${T.menu.loading}</p>`,

    menu: (d) => `<div class="garland">${bulbs}</div><div class="snowfall"></div>
      <h1>${T.menu.title}</h1>
      <p class="subtitle">${T.menu.subtitle}</p>
      <p class="stat">${T.menu.progress}: ${d.done}/${d.total} · ${T.menu.wins}: ${d.wins}</p>
      <div class="menu-btns">
        ${d.canContinue ? btn("cont", T.menu.cont) : ""}
        ${btn("play", T.menu.play, d.canContinue ? "secondary" : "")}
        ${btn("newgame", T.menu.newGame, "secondary")}
        ${btn("settings", T.menu.settings, "secondary")}
        ${btn("reset", T.menu.resetData, "danger")}
      </div>
      <p class="keys">${T.menu.keys}</p>`,

    choose: (d) => `<h1>ВЫБЕРИТЕ ЗАЩИТНИКОВ</h1>
      <p class="deck-count">Выбрано: <b>${d.count}/${d.max}</b> · Можно выбрать до пяти карточек</p>
      <div class="unit-select-grid">${d.units.map((it) => `
        <button class="unit-select-card ${it.selected ? "selected" : ""}" data-act="pick:${it.id}" aria-pressed="${it.selected}">
          <span class="unit-select-art">${it.image ? `<img src="${it.image}" alt="${it.name}">` : `<span>${it.emoji || "❄️"}</span>`}</span>
          <strong>${it.name}</strong><small>${it.desc}</small><em>★ ${it.cost}</em>
          <i>${it.selected ? "✓ В ОТРЯДЕ" : "ДОБАВИТЬ"}</i>
        </button>`).join("")}</div>
      <div class="deck-actions">${btn("confirm", "В БОЙ! / LET’S ROCK!")}${btn("back", "Назад", "secondary")}</div>`,

    levels: (d) => {
      const cards = d.items.map((it) => `
        <div class="lvl-card ${it.locked ? "locked" : ""}" data-act="${it.locked ? "" : "lvl:" + it.id}">
          <h3>${it.name}</h3>
          <p>${it.subtitle}</p>
          <p class="keys">${it.locked ? T.levels.locked : (it.unlockElf ? T.levels.unlocked + ": " + it.unlockElfName : "")}</p>
        </div>`).join("");
      return `<h1>${T.levels.title}</h1>
        <div class="lvl-grid">${cards}</div>
        ${btn("menu", T.levels.back, "secondary")}`;
    },

    settings: (d) => {
      const choice = (key, current, pairs) => pairs.map(([id, n]) =>
        `<button class="btn ${id === current ? "" : "secondary"}" data-set="${key}" data-val="${id}">${n}</button>`
      ).join("");
      return `<h1>${T.settings.title}</h1>
        <p>${T.settings.language}:</p><div class="settings-row">${choice("lang", d.lang, d.languages)}</div>
        <p>${T.settings.difficulty}:</p><div class="settings-row">${choice("difficulty", d.current, d.difficulty)}</div>
        <p>${T.settings.music}: <input type="range" min="0" max="1" step="0.05" value="${d.vol.music}" data-set="volMusic"></p>
        <p>${T.settings.sfx}: <input type="range" min="0" max="1" step="0.05" value="${d.vol.sfx}" data-set="volSfx"></p>
        <p><label><input type="checkbox" data-set="muted" ${d.muted ? "checked" : ""}> ${T.settings.mute}</label></p>
        ${btn("dev", d.devMode ? T.menu.devOn : T.menu.devOff, d.devMode ? "" : "secondary")}
        ${btn("done", T.settings.save)}
        ${btn("menu", T.menu.back, "secondary")}`;
    },

    pause: () => `<h1>${T.pause.title}</h1>${btn("resume", T.pause.resume)}${btn("restart", T.pause.restart, "secondary")}${btn("menu", T.pause.menu, "secondary")}`,

    win: (d) => d.parade
      ? `<div class="parade-win-content">
          <div class="parade-ribbon">✦ ${T.win.paradeTitle} ✦</div>
          <img class="parade-character" src="assets/story/reward_character.png" alt="${T.names?.nutcracker ?? "Nutcracker"}">
          <h1>${T.win.title}</h1>
          <p>${T.win.paradeText}</p>
          <div class="parade-medal">★ ✦ ★</div>
          ${extra(d)}
          ${d.hasNext ? btn("next", T.win.next) : ""}
          ${btn("again", T.win.again, d.hasNext ? "secondary" : "")}
          ${btn("levels", T.win.levels, "secondary")}
          ${btn("menu", T.win.menu, "secondary")}
        </div>`
      : `<h1>${T.win.title}</h1><p>${T.win.text}</p>${extra(d)}${d.hasNext ? btn("next", T.win.next) : ""}${btn("again", T.win.again, d.hasNext ? "secondary" : "")}${btn("levels", T.win.levels, "secondary")}${btn("menu", T.win.menu, "secondary")}`,

    lose: (d) => `<h1>${T.lose.title}</h1><p>${T.lose.text}</p>${extra(d)}${btn("again", T.lose.again)}${btn("menu", T.lose.menu, "secondary")}`,
  };

  el.addEventListener("click", (e) => {
    const b = e.target.closest("[data-act]");
    if (b) {
      const act = b.dataset.act;
      if (!act) return;
      audio.unlock();
      audio.play("click");
      if (act.startsWith("lvl:")) handlers.lvl?.(act.slice(4));
      else if (act.startsWith("pick:")) handlers.pick?.(act.slice(5));
      else handlers[act]?.();
      return;
    }
    const s = e.target.closest("button[data-set]");
    if (!s || !handlers.set) return;
    audio.unlock();
    handlers.set(s.dataset.set, s.dataset.val);
  });
  el.addEventListener("input", (e) => {
    const s = e.target.closest("[data-set]");
    if (s && handlers.set) handlers.set(s.dataset.set, s.value);
  });
  el.addEventListener("change", (e) => {
    const s = e.target.closest("[data-set]");
    if (s && handlers.set) handlers.set(s.dataset.set, s.type === "checkbox" ? s.checked : s.value);
  });

  return {
    show(kind, data = {}, h = {}) {
      if (!TPL[kind]) { console.error("No template for screen:", kind); return; }
      handlers = h;
      el.innerHTML = TPL[kind](data);
      el.classList.remove("hidden");
      el.classList.toggle("menu-bg", kind === "menu");
      el.classList.toggle("festive", kind !== "menu");
      el.classList.toggle("parade-win", kind === "win" && !!data.parade);
      el.querySelector(".btn")?.focus();
    },
    hide() { el.classList.add("hidden"); },
    devTools(data, handlers = {}) {
      devHandlers = handlers;
      if (!data.enabled) { devPanel.classList.add("hidden"); return; }
      const levels = data.levels.map((level) =>
        `<option value="${level.id}" ${level.id === data.levelId ? "selected" : ""}>${level.name}</option>`
      ).join("");
      const selected = data.levels.find((level) => level.id === data.levelId) ?? data.levels[0];
      const waves = Array.from({ length: selected?.waves ?? 1 }, (_, index) =>
        `<option value="${index + 1}">${T.dev.wave} ${index + 1}</option>`
      ).join("");
      devPanel.innerHTML = `<div class="dev-tools-title">${T.dev.title}</div>
        <label>${T.dev.level}<select data-dev-level>${levels}</select></label>
        <label>${T.dev.wave}<select data-dev-wave>${waves}</select></label>
        <button type="button" data-dev-action="jump">${T.dev.jump}</button>
        <button type="button" data-dev-action="battle">${T.dev.battle}</button>`;
      devPanel.classList.remove("hidden");
    },
    hideDevTools() { devPanel.classList.add("hidden"); },
  };
}

export function createView({ bus, G, L, cards }) {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");
  const assets = createAssets();
  const audio = createAudio();
  const screens = createScreens(audio);

  let bg = null, hud = null, clock = 0, fps = 60, tooltip = null;
  let shake = 0, treeHit = 0, debugOn = CONFIG.debug;
  const flash = Object.fromEntries(Object.keys(MODULE_COLORS).map((k) => [k, 0]));
  const sfx = (n) => { audio.play(n); flash.audio = 1; };
  const toPx = (cx, cy) => ({ x: L.gx + cx * L.cellX, y: L.gy + cy * L.cellY });
  const inRect = (r, x, y) => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h;
  const hasDrift = (row, col) => G.drifts.some((d) => !d.dead && d.row === row && d.col === col);

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x, y, w, h, r);
    else ctx.rect(x, y, w, h);
  }
  function text(str, x, y, size, color = "#fff", align = "center", outline = "#0b1230") {
    ctx.font = `${size}px ${FONT}`;
    ctx.textAlign = align;
    ctx.textBaseline = "middle";
    if (outline) {
      ctx.lineWidth = Math.max(2, size * 0.18);
      ctx.strokeStyle = outline;
      ctx.lineJoin = "round";
      ctx.strokeText(str, x, y);
    }
    ctx.fillStyle = color;
    ctx.fillText(str, x, y);
  }
  function wrap(str, maxW) {
    const lines = [];
    let cur = "";
    for (const word of str.split(" ")) {
      const next = cur ? cur + " " + word : word;
      if (cur && ctx.measureText(next).width > maxW) { lines.push(cur); cur = word; }
      else cur = next;
    }
    if (cur) lines.push(cur);
    return lines;
  }

  function buildBg() {
    bg = document.createElement("canvas");
    bg.width = Math.round(L.w * L.dpr);
    bg.height = Math.round(L.h * L.dpr);
    const c = bg.getContext("2d");
    c.scale(L.dpr, L.dpr);
    c.imageSmoothingEnabled = false;
    const img = assets.get("bg_main");
    if (img) {
      const k = Math.max(L.w / img.width, L.h / img.height), w = img.width * k, h = img.height * k;
      c.drawImage(img, (L.w - w) / 2, (L.h - h) / 2, w, h);
      return;
    }
    let s = 12345;
    const rnd = () => ((s = (s * 16807) % 2147483647) / 2147483647);
    const sky = c.createLinearGradient(0, 0, 0, L.h);
    sky.addColorStop(0, "#070c24"); sky.addColorStop(0.45, "#1d3a73"); sky.addColorStop(0.46, "#5d86b8"); sky.addColorStop(1, "#a8cbea");
    c.fillStyle = sky; c.fillRect(0, 0, L.w, L.h);
    c.fillStyle = "#fff";
    for (let i = 0; i < 90; i++) c.fillRect(Math.floor(rnd() * L.w), Math.floor(rnd() * L.h * 0.4), 2, 2);
    c.fillStyle = "#ffe9a8"; c.beginPath(); c.arc(L.w * 0.86, L.h * 0.12, L.h * 0.035, 0, 7); c.fill();
    c.fillStyle = "#070c24"; c.beginPath(); c.arc(L.w * 0.86 + L.h * 0.015, L.h * 0.11, L.h * 0.032, 0, 7); c.fill();
    const hy = L.h * 0.44;
    for (let i = 0; i < 9; i++) {
      const bx = (i + 0.3 + rnd() * 0.4) * (L.w / 8), hh = L.h * (0.08 + rnd() * 0.08), bw = hh * 2.2;
      c.fillStyle = "#14264f"; c.beginPath(); c.moveTo(bx - bw, hy); c.lineTo(bx, hy - hh); c.lineTo(bx + bw, hy); c.fill();
      c.fillStyle = "#9fc3e8"; c.beginPath(); c.moveTo(bx - bw * 0.25, hy - hh * 0.75); c.lineTo(bx, hy - hh); c.lineTo(bx + bw * 0.25, hy - hh * 0.75); c.fill();
    }
    c.fillStyle = "#ffcf5a";
    for (let i = 0; i < 24; i++) c.fillRect(Math.floor(rnd() * L.w), Math.floor(hy - 3 - rnd() * 6), 3, 3);
    for (const fx of [0.04, 0.09, 0.94, 0.89, 0.98]) {
      const fh = L.h * (0.2 + rnd() * 0.1), x = L.w * fx;
      c.fillStyle = "#0f3a3a";
      c.beginPath(); c.moveTo(x - fh * 0.3, L.h * 0.55 + fh * 0.5); c.lineTo(x, L.h * 0.55 - fh * 0.5); c.lineTo(x + fh * 0.3, L.h * 0.55 + fh * 0.5); c.fill();
    }
  }

  const parts = [], freeParts = [], fx = [], toasts = [];
  let flakes = [];

  function burst(x, y, color, n = 10, speed = 120, size = 4, grav = 220, life = 0.6) {
    for (let i = 0; i < n && parts.length < 400; i++) {
      const p = freeParts.pop() ?? {}, a = rand(0, 6.283), s = rand(0.3, 1) * speed;
      p.x = x; p.y = y; p.vx = Math.cos(a) * s; p.vy = Math.sin(a) * s - speed * 0.3;
      p.life = p.max = rand(0.6, 1) * life;
      p.size = size * rand(0.6, 1.2); p.color = color; p.grav = grav;
      parts.push(p);
    }
  }
  function initFlakes() {
    const cap = L.mobile ? 40 : 90;
    const count = Math.min(cap, Math.round((L.w * L.h) / (L.mobile ? 28000 : 16000)));
    flakes = Array.from({ length: count }, () => ({ x: rand(0, L.w), y: rand(0, L.h), v: rand(18, 48), s: rand(1.5, 3.5), ph: rand(0, 6.28) }));
  }
  function toast(str, time = 1.6) {
    toasts.push({ str, t: time, max: time });
    if (toasts.length > 4) toasts.shift();
  }

  function update(dt) {
    clock += dt;
    for (let i = parts.length - 1; i >= 0; i--) {
      const p = parts[i];
      if ((p.life -= dt) <= 0) {
        freeParts.push(p);
        parts[i] = parts[parts.length - 1];
        parts.pop();
        continue;
      }
      p.vy += p.grav * dt; p.x += p.vx * dt; p.y += p.vy * dt;
    }
    for (const f of flakes) {
      f.y += f.v * dt;
      f.x += Math.sin(clock * 0.8 + f.ph) * 12 * dt;
      if (f.y > L.h) { f.y = -5; f.x = rand(0, L.w); }
    }
    for (let i = fx.length - 1; i >= 0; i--) if ((fx[i].t -= dt) <= 0) fx.splice(i, 1);
    for (let i = toasts.length - 1; i >= 0; i--) if ((toasts[i].t -= dt) <= 0) toasts.splice(i, 1);
    shake = Math.max(0, shake - dt * 2);
    treeHit = Math.max(0, treeHit - dt * 1.5);
    for (const k in flash) flash[k] = Math.max(0, flash[k] - dt * 2.5);
  }

  const whites = new Map();
  function whiteOf(img) {
    let c = whites.get(img);
    if (c) return c;
    c = document.createElement("canvas");
    c.width = img.width; c.height = img.height;
    const x = c.getContext("2d");
    x.drawImage(img, 0, 0);
    x.globalCompositeOperation = "source-in";
    x.fillStyle = "#fff";
    x.fillRect(0, 0, c.width, c.height);
    whites.set(img, c);
    return c;
  }
  function drawActor(d, x, y, h, o = {}) {
    const img = assets.get(d.sprite), a = o.alpha ?? 1;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(img && o.flip ? -(o.sx ?? 1) : (o.sx ?? 1), o.sy ?? 1);
    ctx.globalAlpha = a * 0.25;
    ctx.fillStyle = "#000";
    ctx.beginPath(); ctx.ellipse(0, -h * 0.02, h * 0.3, h * 0.08, 0, 0, 7); ctx.fill();
    ctx.globalAlpha = a;
    if (img) {
      const w = (h * img.width) / img.height;
      ctx.drawImage(img, -w / 2, -h, w, h);
      if (o.hurt > 0) { ctx.globalAlpha = a * 0.6; ctx.drawImage(whiteOf(img), -w / 2, -h, w, h); }
    } else {
      const bw = h * 0.6, bh = h * 0.72, by = -bh - h * 0.04;
      ctx.globalAlpha = a * CONFIG.placeholderAlpha;
      ctx.fillStyle = d.color;
      rr(-bw / 2, by, bw, bh, bw * 0.28); ctx.fill();
      ctx.lineWidth = 2; ctx.strokeStyle = "rgba(11,18,48,0.8)"; ctx.stroke();
      if (o.hurt > 0) { ctx.fillStyle = "rgba(255,255,255,0.55)"; ctx.fill(); }
      ctx.globalAlpha = a;
      ctx.font = `${h * 0.42}px ${FONT}`;
      ctx.textAlign = "center"; ctx.textBaseline = "middle";
      ctx.fillText(d.emoji, 0, by + bh * 0.5);
    }
    ctx.restore();
  }
  function hpBar(x, y, w, frac, color) {
    ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(x - w / 2, y, w, 5);
    ctx.fillStyle = color ?? (frac > 0.5 ? "#58c26b" : frac > 0.25 ? "#ffcf5a" : "#ff5a6a");
    ctx.fillRect(x - w / 2 + 1, y + 1, (w - 2) * Math.max(0, frac), 3);
  }
  function drawUnit(u) {
    const c = L.cell, x = L.gx + (u.col + 0.5) * L.cellX, y = L.gy + (u.row + 1) * L.cellY - c * 0.06;
    const giant = u.d.sprite.startsWith("giant"), h = c * (giant ? 1.55 : 1.25);
    const isMine = u.d.kind === "mine", armed = isMine && u.arm <= 0;
    const bob = isMine ? 0 : Math.sin(clock * 3 + u.id) * c * 0.012;
    const squash = u.fireT > 0 ? 1 - u.fireT * 0.8 : 1;
    const f = u.d.hpFrames;
    let def = f ? { ...u.d, sprite: f[Math.min(f.length - 1, Math.floor((1 - u.hp / u.maxHp) * f.length))] } : u.d;
    const hasArmedImg = armed && u.d.armedSprite && assets.get(u.d.armedSprite);
    if (hasArmedImg) def = { ...def, sprite: u.d.armedSprite };
    if (u.d.stateSprites) {
      const st = u.fireT > 0 ? "throw" : u.t > u.d.every * 0.5 ? "after" : u.see ? "aim" : "idle";
      let name = u.d.stateSprites[st] ?? (st !== "idle" ? u.d.stateSprites.aim : undefined);
      if (Array.isArray(name)) name = name[Math.floor(clock * 14) % name.length];
      if (name && assets.get(name)) def = { ...def, sprite: name };
    }
    const grow = isMine ? Math.min(1, Math.max(0, -u.arm) / 10) : 1;
    const dim = isMine ? 0.6 + 0.4 * grow : 1;
    const sink = isMine ? 0.55 + 0.45 * grow + Math.sin(grow * Math.PI) * 0.1 : squash;
    drawActor(def, x, y + bob, h, { sy: sink, sx: 2 - squash, hurt: u.hurt, alpha: dim });
    if (armed && !hasArmedImg && Math.sin(clock * 9) > 0) {
      const by = y - c * 0.5;
      ctx.fillStyle = "rgba(255,70,70,0.3)"; ctx.beginPath(); ctx.arc(x, by, c * 0.2, 0, 7); ctx.fill();
      ctx.fillStyle = "#ff4646"; ctx.beginPath(); ctx.arc(x, by, c * 0.07, 0, 7); ctx.fill();
    }
    if (u.hp < u.maxHp && !isMine) hpBar(x, y - h - 4, c * 0.6, u.hp / u.maxHp);
  }

  function goblinFrame(g) {
    const a = g.d.anim;
    if (!a) return g.d.sprite;
    const fps = a.fps || 10;
    const usable = (name) => assets.get(name) ? name : g.d.sprite;
    const cycle = (list, rate, off = 0) => usable(list[Math.floor(clock * rate + off) % list.length]);
    if (g.throwT > 0 && a.throw?.length) {
      const p = 1 - g.throwT / 0.72;
      return usable(a.throw[Math.min(a.throw.length - 1, Math.floor(p * a.throw.length))]);
    }
    if (g.stage === "steal" && a.steal?.length) {
      const p = Math.max(0, 1 - g.stageT / g.stageMax);
      return usable(a.steal[Math.min(a.steal.length - 1, Math.floor(p * a.steal.length))]);
    }
    const staged = a[STAGE_ANIM[g.stage]];
    if (staged?.length) return cycle(staged, fps);
    const dancing = g.dancing || (g.leader && !g.leader.dead && g.leader.dancing);
    if (dancing && a.dance?.length) return cycle(a.dance, a.danceFps || 8);
    if (g.attacking && a.hit?.length) return cycle(a.hit, fps);
    if (g.enraged && a.run?.length) return cycle(a.run, a.runFps || 10, g.id);
    if (a.walk?.length) return cycle(a.walk, a.walkFps || 6, g.id);
    return usable(a.idle?.[0] ?? g.d.sprite);
  }
  function drawGoblin(g) {
    const c = L.cell, sz = g.d.size;
    const orbiting = g.type === "backup" && g.leader && !g.leader.dead && g.leader.dancing;
    const orbitAngle = clock * 1.9 + (g.crewSlot >= 0 ? g.crewSlot : 0) * Math.PI / 2;
    const drawX = orbiting ? g.leader.x + Math.cos(orbitAngle) * 0.78 : g.x;
    const drawRow = orbiting ? g.leader.row + Math.sin(orbitAngle) * 0.68 : g.row;
    const x = L.gx + drawX * L.cellX, y = L.gy + (drawRow + 1) * L.cellY - c * 0.06;
    const still = g.dancing || g.stage || (g.leader && !g.leader.dead && g.leader.dancing);
    const phase = clock * (g.d.anim?.walkFps ?? 6) + g.id;
    const hop = still ? 0 : Math.abs(Math.sin(phase)) * c * (g.type === "mouse" ? 0.075 : 0.045);
    const squash = still ? 1 : 1 + Math.sin(phase * 2) * 0.035;
    const actorHeight = c * (g.type === "mouse" ? 1.35 : 1.25) * sz;
    const top = y - actorHeight;
    drawActor({ ...g.d, sprite: goblinFrame(g) }, x, y - hop, actorHeight, { hurt: g.hurt, flip: g.flee, sx: squash, sy: 2 - squash });
    if (g.slowT > 0) {
      ctx.fillStyle = "rgba(127,208,255,0.3)";
      ctx.beginPath(); ctx.ellipse(x, y - c * 0.05, c * 0.35 * sz, c * 0.1, 0, 0, 7); ctx.fill();
    }
    if (g.enraged) {
      ctx.fillStyle = "rgba(255,60,60,0.3)";
      ctx.beginPath(); ctx.ellipse(x, y - c * 0.05, c * 0.38 * sz, c * 0.11, 0, 0, 7); ctx.fill();
    }
    if (g.carry) {
      ctx.font = `${c * 0.4}px ${FONT}`;
      ctx.textAlign = "center";
      ctx.fillText("🎁", x, top);
    }
    if (g.paper > 0) hpBar(x, top - 10, c * 0.6 * sz, g.paper / g.maxPaper, "#d8c58f");
    if (g.hp < g.maxHp || g.d.isBoss) hpBar(x, top - 4, c * (g.d.isBoss ? 1.3 : 0.6) * sz, g.hp / g.maxHp);
  }
  function drawDrift(d) {
    const x = L.gx + (d.col + 0.5) * L.cellX, y = L.gy + (d.row + 1) * L.cellY - L.cell * 0.06;
    const w = L.cell * 1.05, h = L.cell * 0.8, img = assets.get("snowdrift");
    ctx.save();
    ctx.globalAlpha = Math.min(1, d.life / 3);
    if (img) ctx.drawImage(img, x - w / 2, y - h, w, h);
    else {
      ctx.fillStyle = "#e9f4ff";
      ctx.beginPath(); ctx.ellipse(x, y - h * 0.1, w * 0.5, h * 0.7, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.fillStyle = "#ffffff";
      ctx.beginPath(); ctx.ellipse(x - w * 0.12, y - h * 0.18, w * 0.28, h * 0.4, 0, Math.PI, 0); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = "#9fc3e8"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.ellipse(x, y - h * 0.1, w * 0.5, h * 0.7, 0, Math.PI, 0); ctx.stroke();
    }
    ctx.restore();
  }
  function drawProjectile(p) {
    const c = L.cell, x = L.gx + p.x * L.cellX, y = L.gy + (p.row + 0.45) * L.cellY, img = assets.get("proj_snowball"), s = c * 0.26;
    if (img) { ctx.drawImage(img, x - s / 2, y - s / 2, s, s); return; }
    ctx.fillStyle = "#fff";
    ctx.beginPath(); ctx.arc(x, y, s * 0.4, 0, 7); ctx.fill();
    ctx.strokeStyle = "#7fd0ff"; ctx.lineWidth = 2; ctx.stroke();
  }
  function drawRock(rock) {
    const x = L.gx + rock.x * L.cellX, y = L.gy + (rock.row + 0.45) * L.cellY;
    const img = assets.get("proj_stone"), size = L.cell * 0.3;
    if (img) ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
    else {
      ctx.fillStyle = "#887f78";
      ctx.beginPath(); ctx.arc(x, y, size * 0.38, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = "#d4c8b8"; ctx.lineWidth = 2; ctx.stroke();
    }
  }

  function drawMower(row) {
    const mower = G.mowers?.[row];
    if (!mower || (mower.used && !mower.active)) return;
    const c = L.cell, xCell = mower.active ? mower.x : -0.38;
    const x = L.gx + xCell * L.cellX, y = L.gy + (row + 0.88) * L.cellY;
    const img = assets.get("lawnmower"), w = c * 1.35, h = c * 0.98;
    ctx.save();
    if (mower.active) ctx.rotate(Math.sin(clock * 35) * 0.035);
    if (img) ctx.drawImage(img, x - w * 0.5, y - h, w, h);
    else { ctx.font = `${c * 0.8}px sans-serif`; ctx.textAlign = "center"; ctx.fillText("🚜", x, y - c * 0.45); }
    ctx.restore();
  }

  function drawGifts(cx, y) {
    const s = L.cell * 0.4, img = assets.get("gift"), lost = assets.get("gift_lost");
    for (let i = 0; i < G.maxLives; i++) {
      const x = cx + (i - (G.maxLives - 1) / 2) * s * 1.15, ok = i < G.lives;
      if (ok && img) ctx.drawImage(img, x - s / 2, y - s / 2, s, s);
      else if (!ok && lost) ctx.drawImage(lost, x - s / 2, y - s / 2, s, s);
      else if (!ok && img) {
        ctx.save(); ctx.filter = "grayscale(1)"; ctx.globalAlpha = 0.5;
        ctx.drawImage(img, x - s / 2, y - s / 2, s, s);
        ctx.restore();
      } else {
        ctx.fillStyle = ok ? "#ff5a6a" : "#4a4f6a"; ctx.fillRect(x - s / 2, y - s / 2, s, s * 0.85);
        ctx.fillStyle = ok ? "#ffcf5a" : "#6b7088";
        ctx.fillRect(x - s * 0.07, y - s / 2, s * 0.14, s * 0.85);
        ctx.fillRect(x - s / 2, y - s * 0.1, s, s * 0.14);
      }
    }
  }
  function drawTree() {
    const c = L.cell, H = c * 2.4, W = H * 0.68, cx = Math.max(W * 0.55, L.gx - c * 0.72), bottom = L.gy + L.gh * 0.5 + H * 0.45;
    const name = G.lives <= 0 ? "tree_dead" : G.lives < G.maxLives ? "tree_hurt" : "tree";
    const img = assets.get(name) || assets.get("tree");
    ctx.save();
    ctx.translate(cx, bottom);
    if (treeHit > 0) ctx.rotate(Math.sin(clock * 40) * 0.05 * treeHit);
    if (img) {
      const w = (H * img.width) / img.height;
      ctx.drawImage(img, -w / 2, -H, w, H);
    } else {
      const dead = G.lives <= 0;
      ctx.fillStyle = "#5b3a1e"; ctx.fillRect(-W * 0.06, -H * 0.1, W * 0.12, H * 0.1);
      for (let i = 0; i < 3; i++) {
        const base = -H * (0.08 + i * 0.26), top = base - H * 0.36, hw = (W / 2) * (1 - i * 0.27);
        ctx.fillStyle = dead ? "#3d4f3d" : "#1f7a4a";
        ctx.beginPath(); ctx.moveTo(-hw, base); ctx.lineTo(0, top); ctx.lineTo(hw, base); ctx.fill();
        ctx.fillStyle = "#dff3ff";
        ctx.beginPath(); ctx.moveTo(-hw * 0.3, top + H * 0.1); ctx.lineTo(0, top); ctx.lineTo(hw * 0.3, top + H * 0.1); ctx.fill();
      }
      if (!dead) {
        const cols = ["#ff5a6a", "#ffcf5a", "#7fd0ff"];
        [[-0.18, 0.2], [0.15, 0.3], [-0.05, 0.5], [0.18, 0.55], [-0.12, 0.7]].forEach(([dx, dy], i) => {
          ctx.fillStyle = cols[i % 3];
          ctx.beginPath(); ctx.arc(dx * W, -H * dy, c * 0.06, 0, 7); ctx.fill();
        });
        text("★", 0, -H * 1.0, c * 0.4, "#ffcf5a");
      }
      const gifts = ["#ff5a6a", "#58c26b", "#7fd0ff"];
      for (let i = 0; i < Math.max(0, G.lives); i++) {
        ctx.fillStyle = gifts[i % 3];
        ctx.fillRect(-W * 0.4 + i * c * 0.3, -c * 0.2, c * 0.24, c * 0.2);
      }
    }
    ctx.restore();
    drawGifts(cx, bottom - H - c * 0.2);
  }
  function drawStar(s) {
    const c = L.cell, x = L.gx + s.x * L.cellX, y = L.gy + s.y * L.cellY;
    if (s.life < 2 && s.y >= s.ty && Math.floor(clock * 8) % 2) return;
    const base = s.gift ? 0.75 : 0.55;
    const size = c * base * (1 + Math.sin(clock * 6 + s.id) * 0.06);
    const glow = ctx.createRadialGradient(x, y, 2, x, y, size * 0.8);
    glow.addColorStop(0, s.gift ? "rgba(255,120,140,0.55)" : "rgba(255,225,120,0.55)");
    glow.addColorStop(1, "rgba(255,225,120,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - size, y - size, size * 2, size * 2);
    const img = assets.get(s.gift ? "gift" : "energy_star");
    if (img) ctx.drawImage(img, x - size / 2, y - size / 2, size, size);
    else text(s.gift ? "🎁" : "★", x, y, size, "#ffcf5a");
  }
  function drawHover() {
    if (!G.hover || G.state !== "play") return;
    const { row, col } = G.hover, c = L.cell, x = L.gx + col * L.cellX, y = L.gy + row * L.cellY;
    if (G.shovel) {
      if (G.cells[row][col] || hasDrift(row, col)) { ctx.fillStyle = "rgba(255,138,61,0.4)"; ctx.fillRect(x, y, L.cellX, L.cellY); }
      return;
    }
    const d = DEFS[G.selected];
    if (!d) {
      if (debugOn) { ctx.strokeStyle = MODULE_COLORS.input.color; ctx.lineWidth = 3; ctx.strokeRect(x, y, L.cellX, L.cellY); }
      return;
    }
    const instant = d.kind === "avalancheRow";
    const free = instant || (!G.cells[row][col] && !hasDrift(row, col));
    const ok = (G.cd[G.selected] || 0) <= 0 && G.energy >= d.cost && free;
    ctx.fillStyle = ok ? "rgba(88,194,107,0.35)" : "rgba(255,90,106,0.4)";
    if (instant) ctx.fillRect(L.gx, y, L.gw, L.cellY);
    else ctx.fillRect(x, y, L.cellX, L.cellY);
    if (!G.drag?.moved) drawActor(d, x + L.cellX / 2, y + L.cellY * 0.94, c * 1.25, { alpha: 0.55 });
  }
  function drawEffects() {
    for (const e of fx) {
      const k = e.t / e.max;
      if (e.kind === "zap") {
        const p0 = toPx(e.x0, e.row + 0.5), p1 = toPx(e.x1, e.row + 0.5), n = 14;
        for (const [w, col] of [[5, "rgba(255,225,77,0.6)"], [2, "#fff"]]) {
          ctx.strokeStyle = col; ctx.lineWidth = w;
          ctx.beginPath(); ctx.moveTo(p0.x, p0.y);
          for (let i = 1; i <= n; i++) ctx.lineTo(p0.x + ((p1.x - p0.x) * i) / n, p0.y + (i < n ? rand(-1, 1) * L.cell * 0.18 : 0));
          ctx.stroke();
        }
      } else if (e.kind === "ring") {
        ctx.strokeStyle = hexA(e.color, k); ctx.lineWidth = 4 * k + 1;
        ctx.beginPath(); ctx.arc(e.x, e.y, e.r * (1 - k * 0.8), 0, 7); ctx.stroke();
      } else if (e.kind === "text") {
        text(e.str, e.x, e.y - (1 - k) * L.cell * 0.6, L.cell * 0.3, e.color);
      }
    }
    for (const p of parts) {
      ctx.globalAlpha = Math.min(1, (p.life / p.max) * 1.5);
      ctx.fillStyle = p.color;
      ctx.fillRect(Math.round(p.x), Math.round(p.y), p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }
  function drawFlakes() {
    const img = assets.get("fx_snow");
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    for (const f of flakes) {
      if (img) ctx.drawImage(img, f.x, f.y, f.s * 2, f.s * 2);
      else ctx.fillRect(Math.round(f.x), Math.round(f.y), f.s, f.s);
    }
  }
  function drawStorm() {
    if (G.storm <= 0) return;
    const k = Math.min(1, G.storm, G.stormMax - G.storm + 0.1);
    ctx.save();
    ctx.fillStyle = `rgba(214,232,255,${0.2 * k})`;
    ctx.fillRect(0, 0, L.w, L.h);
    ctx.strokeStyle = `rgba(255,255,255,${0.7 * k})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    for (let i = 0; i < 90; i++) {
      const x = ((i * 137.5 + clock * 620) % (L.w + 240)) - 120, y = ((i * 71.3 + clock * 280) % (L.h + 120)) - 60;
      ctx.moveTo(x, y);
      ctx.lineTo(x - 28, y - 9);
    }
    ctx.stroke();
    ctx.restore();
  }

  function computeTooltip() {
    tooltip = null;
    if (G.state !== "play" || !hud) return;
    const px = G.pointer.x, py = G.pointer.y;
    const card = hud.cards.find((c) => inRect(c.r, px, py));
    if (card) {
      tooltip = {
        title: `${T.names[card.id]} · ★${DEFS[card.id].cost}`,
        text: T.desc?.[card.id] ?? "",
        x: card.r.x, y: card.r.y + card.r.h + 8,
      };
      return;
    }
    for (const g of G.goblins) {
      if (g.dead) continue;
      const cx = L.gx + g.x * L.cellX, cy = L.gy + (g.row + 0.5) * L.cellY;
      if (Math.hypot(px - cx, py - cy) > L.cell * 0.55 * g.d.size) continue;
      tooltip = { title: T.names[g.type] ?? g.type, text: T.desc?.[g.type] ?? "", x: cx, y: cy - L.cellY * 0.9 };
      return;
    }
  }
  function drawPlaque(x, y, w, h) {
    const frame = assets.get("tooltip");
    if (frame) { ctx.drawImage(frame, x, y, w, h); return; }
    rr(x, y, w, h, 10);
    ctx.fillStyle = "rgba(11,18,48,0.94)"; ctx.fill();
    ctx.strokeStyle = "#c98a4b"; ctx.lineWidth = 2; ctx.stroke();
  }
  function drawTooltip() {
    if (!tooltip?.text) return;
    const pad = 12, maxW = Math.min(340, L.w * 0.42);
    const tf = Math.max(14, L.cell * 0.22), bf = Math.max(12, L.cell * 0.18), lh = bf * 1.3;
    ctx.font = `${bf}px ${FONT}`;
    const lines = wrap(tooltip.text, maxW - pad * 2);
    const bodyW = Math.max(...lines.map((l) => ctx.measureText(l).width));
    ctx.font = `${tf}px ${FONT}`;
    const w = Math.min(maxW, Math.max(ctx.measureText(tooltip.title).width, bodyW) + pad * 2);
    const h = pad * 2 + tf * 1.2 + lines.length * lh;
    const x = Math.max(4, Math.min(L.w - w - 4, tooltip.x + (tooltip.x > L.w * 0.6 ? -w : 0)));
    const y = Math.max(4, Math.min(L.h - h - 4, tooltip.y));
    drawPlaque(x, y, w, h);
    text(tooltip.title, x + pad, y + pad + tf * 0.6, tf, "#fff", "left", "");
    lines.forEach((l, i) => text(l, x + pad, y + pad + tf * 1.3 + lh * (i + 0.5), bf, "#fff", "left", ""));
  }
  function drawToasts() {
    const size = Math.max(13, L.cell * 0.2), lh = size * 1.35;
    let y = 74;
    for (const t of toasts) {
      ctx.font = `${size}px ${FONT}`;
      const lines = wrap(t.str, Math.min(L.w - 48, 520));
      const w = Math.max(...lines.map((l) => ctx.measureText(l).width)) + 32, h = lines.length * lh + 18;
      ctx.globalAlpha = Math.min(1, t.t / 0.4);
      drawPlaque((L.w - w) / 2, y, w, h);
      lines.forEach((l, i) => text(l, L.w / 2, y + 9 + lh * (i + 0.5), size, "#fff", "center", ""));
      y += h + 6;
    }
    ctx.globalAlpha = 1;
  }

  function layoutHud() {
    const list = cards(), n = list.length, pad = Math.max(8, L.h * 0.015);
    const minCard = L.mobile ? 56 : 48;
    let ch = Math.max(minCard, Math.min(L.gy - pad * 2, L.cell * 1.25));
    let cw = ch * 0.8, gap = ch * 0.08, ew = ch * 1.05;
    const btn = ch * 0.5, avail = L.w - pad * 2 - btn * 2 - gap * 4, total = ew + gap + n * (cw + gap) + cw;
    if (total > avail) {
      const k = avail / total;
      ch *= k; cw *= k; gap *= k; ew *= k;
    }
    let x = pad;
    const y = pad;
    const h = { energy: { x, y, w: ew, h: ch }, cards: [] };
    x += ew + gap;
    list.forEach((id) => { h.cards.push({ id, r: { x, y, w: cw, h: ch } }); x += cw + gap; });
    h.shovel = { x, y, w: cw, h: ch };
    const b = Math.max(L.mobile ? 44 : 0, Math.min(btn, ch * 0.5));
    h.pause = { x: L.w - pad - b, y, w: b, h: b };
    h.mute = { x: L.w - pad - b * 2 - gap, y, w: b, h: b };
    return h;
  }
  function hitTest(x, y) {
    if (!hud) return null;
    const card = hud.cards.find((c) => inRect(c.r, x, y));
    if (card) return { type: "card", id: card.id };
    if (inRect(hud.shovel, x, y)) return { type: "shovel" };
    if (inRect(hud.mute, x, y)) return { type: "mute" };
    if (inRect(hud.pause, x, y)) return { type: "pause" };
    return null;
  }
  function drawFrame(r, border, fill) {
    rr(r.x, r.y, r.w, r.h, 6);
    ctx.fillStyle = fill; ctx.fill();
    ctx.lineWidth = 3; ctx.strokeStyle = border; ctx.stroke();
  }
  function drawCard(r, id, i) {
    const d = DEFS[id], afford = G.energy >= d.cost, cd = G.cd[id] || 0, sel = G.selected === id, y = sel ? r.y - 5 : r.y;
    const frame = assets.get("ui_card");
    if (frame) ctx.drawImage(frame, r.x, y, r.w, r.h);
    else drawFrame({ x: r.x, y, w: r.w, h: r.h }, sel ? "#ffcf5a" : "#c98a4b", "#17244f");
    if (frame && sel) { ctx.strokeStyle = "#ffcf5a"; ctx.lineWidth = 3; ctx.strokeRect(r.x, y, r.w, r.h); }
    drawActor(d, r.x + r.w / 2, y + r.h * 0.7, r.h * 0.62, {});
    text(`★${d.cost}`, r.x + r.w / 2, y + r.h * 0.86, r.h * 0.17, "#ffcf5a");
    text(String(i + 1), r.x + r.w * 0.14, y + r.h * 0.12, r.h * 0.14, "#dff3ff");
    if (!afford) { ctx.fillStyle = "rgba(0,0,0,0.45)"; rr(r.x, y, r.w, r.h, 6); ctx.fill(); }
    if (cd > 0) { ctx.fillStyle = "rgba(0,0,0,0.6)"; ctx.fillRect(r.x, y, r.w, r.h * (cd / d.recharge)); }
  }

  function drawSanta() {
    const line = G.introLines[G.introIdx];
    if (line === undefined) return;
    ctx.save();
    ctx.fillStyle = "rgba(5,10,28,0.42)";
    ctx.fillRect(0, 0, L.w, L.h);

    const info = T.levelInfo[G.currentLevel];
    if (info) {
      const fs = Math.min(40, Math.max(20, L.w * 0.034));
      text(info.name, L.w / 2, L.h * 0.16, fs, "#fff", "center", "");
      text(info.subtitle, L.w / 2, L.h * 0.16 + fs * 1.1, fs * 0.55, "#fff", "center", "");
    }

    const typed = Math.floor(G.introT * CONFIG.introCps), done = typed >= line.length;
    const portrait = assets.get("santa");
    const pose = assets.get(`santa_pose_${Math.floor(clock * 3) % 8 + 1}`);
    const img = done ? portrait : (pose || portrait);
    const h = Math.min(L.h * 0.42, Math.max(110, L.cell * 1.7));
    const w = h * (img ? img.width / img.height : 0.96);
    const x = 12, y = L.h - h - 12;
    if (img) ctx.drawImage(img, x, y, w, h);
    else text("🎅", x + w / 2, y + h / 2, h * 0.55);

    const bx = x + w * 0.85, bw = Math.min(520, L.w - bx - 12);
    const fs = Math.max(13, Math.min(18, L.cell * 0.24)), lh = fs * 1.4;
    ctx.font = `${fs}px ${FONT}`;
    const lines = wrap(line, bw - 28);
    const bh = lines.length * lh + 46;
    const by = Math.max(8, y + h * 0.55 - bh);

    ctx.shadowColor = "rgba(0,0,0,.45)"; ctx.shadowBlur = 12; ctx.shadowOffsetY = 4;
    ctx.fillStyle = "#fff8df"; ctx.strokeStyle = "#8b451f"; ctx.lineWidth = 4;
    rr(bx, by, bw, bh, 14); ctx.fill(); ctx.stroke();
    ctx.shadowColor = "transparent";
    ctx.beginPath();
    ctx.moveTo(bx + 2, by + bh - 34); ctx.lineTo(bx - 20, by + bh - 16); ctx.lineTo(bx + 2, by + bh - 12);
    ctx.closePath(); ctx.fill(); ctx.stroke();

    let left = typed;
    lines.forEach((l, i) => {
      text(l.slice(0, Math.max(0, left)), bx + 14, by + 18 + lh * (i + 0.5), fs, "#542d19", "left", "");
      left -= l.length + 1;
    });
    const small = Math.max(10, fs * 0.7);
    text(T.intro.skip, bx + 14, by + bh - 12, small, "#9a633d", "left", "");
    if (done) text(T.intro.tap, bx + bw - 14, by + bh - 12, small, "#9a633d", "right", "");
    ctx.restore();
  }

    function drawComic() {
    if (!G.comic) return;

    const page = G.comic.page + 1;
    const language = ["ru", "kk", "en", "be"].includes(Save.data.lang) ? Save.data.lang : "ru";

    ctx.fillStyle = "#05070d";
    ctx.fillRect(0, 0, L.w, L.h);

    const drawCover = (img, x, y, w, h) => {
      if (!img || !img.width || !img.height) return false;
      const scale = Math.max(w / img.width, h / img.height);
      const sw = w / scale;
      const sh = h / scale;
      const sx = (img.width - sw) / 2;
      const sy = (img.height - sh) / 2;
      ctx.save();
      ctx.beginPath();
      ctx.rect(x, y, w, h);
      ctx.clip();
      ctx.drawImage(img, sx, sy, sw, sh, x, y, w, h);
      ctx.restore();
      return true;
    };

    const drawPlaceholder = (x, y, w, h, file) => {
      const g = ctx.createLinearGradient(x, y, x + w, y + h);
      g.addColorStop(0, "#1b2a4a");
      g.addColorStop(1, "#0d1830");
      ctx.fillStyle = g;
      ctx.fillRect(x, y, w, h);
      ctx.save();
      ctx.strokeStyle = "rgba(241,209,123,.45)";
      ctx.setLineDash([10, 8]);
      ctx.lineWidth = 2;
      ctx.strokeRect(x + 10, y + 10, w - 20, h - 20);
      ctx.restore();
      const s = Math.max(12, Math.min(w, h) * 0.075);
      text(`Страница ${page}`, x + w / 2, y + h / 2 - s * 1.1, s * 1.5, "#f1d17b");
      text(file, x + w / 2, y + h / 2 + s * 0.9, s, "#a8c2d6");
    };

    const file = `comic_0${page}_${language}`;
    const img = assets.get(file) || (page === 2 ? assets.get("comic_02") : null);
    drawCover(img, 0, 0, L.w, L.h) || drawPlaceholder(0, 0, L.w, L.h, `${file}.png`);

    const bw = Math.max(118, L.cell * 1.7);
    const bh = Math.max(38, L.cell * 0.48);
    const bx = L.w - bw - 18;
    const by = L.h - bh - 16;
    text(`${page} / 4`, 18 + Math.max(24, bh * 0.6), by + bh / 2, Math.max(13, bh * 0.34), "#f1d17b");
    drawFrame({ x: bx, y: by, w: bw, h: bh }, "#f1d17b", "#26385c");
    text(T.comicSkip || T.intro.skip.replace(/^Esc\s*[—-]\s*/, ""), bx + bw / 2, by + bh / 2, Math.max(13, bh * 0.34), "#fff");

    if (G.comic.fade > 0) {
      const alpha = 1 - Math.abs(G.comic.fade - 0.25) / 0.25;
      ctx.fillStyle = `rgba(0,0,0,${Math.max(0, alpha)})`;
      ctx.fillRect(0, 0, L.w, L.h);
    }
  }

  function kingFrame() {
    const s = G.story;
    const pick = (n, fallback) => assets.get(`mouse_king_0${n}`) ?? assets.get(fallback);
    if (!s) return pick(1, "mouse_king");
    if (s.phase === "reveal") return pick(2, "mouse_king_open");
    if (s.phase === "battle") {
      if (s.clock < 1.5) return pick(3, "mouse_king_open");
      if (s.clock < 2) return pick(4, "mouse_king_open");
      const k = (s.clock - 2) % 2.4;
      if (k < 0.6) return pick(5 + Math.min(4, Math.floor(k / 0.12)), "mouse_king_open");
      return pick(4, "mouse_king_open");
    }
    if (s.lines?.[s.index]?.pose === "open") return pick(3, "mouse_king_open");
    return pick(1, "mouse_king");
  }

  function drawStory() {
    if (!G.story) return;
    const king = kingFrame();
    const nutcracker = assets.get("nutcracker");
    const line = G.story.lines?.[G.story.index];
    const activeKing = line?.who === "king";
    const drawPortrait = (img, x, y, w, h, flip = false, alpha = 1) => {
      if (!img) return;
      const scale = Math.min(w / img.width, h / img.height);
      const dw = img.width * scale, dh = img.height * scale;
      ctx.save();
      ctx.globalAlpha = alpha;
      if (flip) {
        ctx.translate(x + w, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, (w - dw) / 2, y + h - dh, dw, dh);
      } else {
        ctx.drawImage(img, x + (w - dw) / 2, y + h - dh, dw, dh);
      }
      ctx.restore();
    };
    if (G.story.phase === "battle") {
      const h = Math.min(112, L.h * 0.16), w = h * 0.72;
      ctx.save();
      ctx.fillStyle = "rgba(5,12,28,.74)";
      rr(12, 12, L.w - 24, h + 18, 14); ctx.fill();
      ctx.strokeStyle = "rgba(255,211,107,.65)"; ctx.lineWidth = 2; ctx.stroke();
      drawPortrait(nutcracker, 22, 18, w, h, false, 0.95);
      drawPortrait(king, L.w - w - 22, 18, w, h, true, 0.95);
      text(T.finalBattleLabel, L.w / 2, 30 + h * 0.42, Math.max(12, Math.min(22, L.w * 0.022)), "#ffe5a0");
      text(T.finalBattleSub, L.w / 2, 30 + h * 0.72, Math.max(10, Math.min(15, L.w * 0.016)), "#eaf7ff");
      ctx.restore();
      return;
    }
    ctx.save();
    ctx.fillStyle = "rgba(3,8,20,.58)";
    ctx.fillRect(0, 0, L.w, L.h);
    const portraitH = Math.min(L.h * 0.46, L.cell * 2.35);
    const portraitW = portraitH * 0.72;
    drawPortrait(nutcracker, 10, L.h - portraitH - 8, portraitW, portraitH, false, activeKing ? 0.72 : 1);
    drawPortrait(king,
      L.w - portraitW - 10, L.h - portraitH - 8, portraitW, portraitH, true, activeKing ? 1 : 0.72);
    const panelW = Math.min(L.w - 28, 760);
    const panelX = (L.w - panelW) / 2;
    const fontSize = Math.max(13, Math.min(21, L.w * 0.024));
    ctx.font = `${fontSize}px ${FONT}`;
    const wrapped = wrap(line?.text ?? "", panelW - 42);
    const lineHeight = fontSize * 1.42;
    const panelH = Math.max(112, wrapped.length * lineHeight + 66);
    const panelY = L.h - panelH - 12;
    rr(panelX, panelY, panelW, panelH, 16);
    ctx.fillStyle = "rgba(8,22,45,.96)"; ctx.fill();
    ctx.strokeStyle = "#e8c46a"; ctx.lineWidth = 3; ctx.stroke();
    text(line?.speaker ?? "", panelX + 20, panelY + 23, fontSize * 0.9, "#ffd36b", "left", "");
    wrapped.forEach((part, index) => text(part, panelX + 20, panelY + 50 + index * lineHeight, fontSize, "#f4f8ff", "left", ""));
    text(T.intro.tap, panelX + panelW - 18, panelY + panelH - 14, Math.max(10, fontSize * 0.62), "#a8c2d6", "right", "");
    ctx.restore();
  }

  function drawPrize() {
    if (!G.prize) return;
    const x = L.gx + G.prize.x * L.cellX, y = L.gy + (G.prize.row + 0.55) * L.cellY;
    const pop = Math.min(1, (G.prize.time ?? 0) / 0.55);
    const yPop = y - pop * L.cell * 0.75;
    const size = L.cell * (0.72 + Math.sin(clock * 6) * 0.035) * (0.75 + pop * 0.25), reward = G.prize.rewardId ? DEFS[G.prize.rewardId] : null, img = reward ? assets.get(reward.sprite) : assets.get("level_prize");
    const glow = ctx.createRadialGradient(x, yPop, 2, x, yPop, size * 1.25);
    glow.addColorStop(0, "rgba(255,239,160,.85)");
    glow.addColorStop(1, "rgba(255,194,65,0)");
    ctx.fillStyle = glow;
    ctx.fillRect(x - size * 1.4, yPop - size * 1.4, size * 2.8, size * 2.8);
    const cardW = size * 1.08, cardH = size * 1.42;
    drawFrame({ x: x - cardW / 2, y: yPop - cardH / 2, w: cardW, h: cardH }, "#ffe7a1", "rgba(112,65,29,.96)");
    ctx.fillStyle = "rgba(255,245,211,.96)";
    rr(x - cardW * .43, yPop - cardH * .40, cardW * .86, cardH * .66, 5); ctx.fill();
    if (img) {
      const iw = size * .76, ih = size * .76;
      ctx.drawImage(img, x - iw / 2, yPop - size * .31, iw, ih);
    } else if (reward) text(reward.emoji || "🎁", x, yPop + size * .04, size * .7, "#ffdf70");
    else text("🏆", x, yPop, size * .7, "#ffdf70");
    const label = reward ? (T.names[G.prize.rewardId] ?? "Новый защитник") : "Награда";
    text(label, x, yPop + cardH * .38, Math.max(10, L.cell * 0.16), "#fff4bd");
    text("Нажмите, чтобы получить", x, yPop - cardH * .66, Math.max(10, L.cell * 0.14), "#fff4bd");
  }

  function drawTransition() {
    if (!G.transition) return;
    const progress = Math.min(1, G.transition.time / G.transition.duration);
    const x = L.gx + (G.prize?.x ?? CONFIG.grid.cols * 0.5) * L.cellX;
    const y = L.gy + ((G.prize?.row ?? 2) + 0.55) * L.cellY - L.cell * 0.75;
    ctx.fillStyle = `rgba(255,255,255,${Math.min(1, progress * 1.35)})`;
    ctx.fillRect(0, 0, L.w, L.h);
    const rewardDef = G.prize?.rewardId ? DEFS[G.prize.rewardId] : null;
    const prize = rewardDef ? assets.get(rewardDef.sprite) : assets.get("level_prize");
    const movingX = x + (L.w / 2 - x) * progress;
    const movingY = y + (L.h / 2 - y) * progress;
    const movingSize = L.cell * (0.6 + progress * 3.2);
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    if (prize) ctx.drawImage(prize, movingX - movingSize / 2, movingY - movingSize / 2, movingSize, movingSize);
    else text(rewardDef?.emoji ?? "🏆", movingX, movingY, movingSize, "#d9a72e");
    ctx.restore();
    ctx.save();
    ctx.globalAlpha = 1 - progress;
    ctx.strokeStyle = "#fff4a8";
    ctx.lineWidth = 8 + progress * 18;
    ctx.beginPath();
    ctx.arc(x + (L.w / 2 - x) * progress, y + (L.h / 2 - y) * progress, Math.max(4, L.cell * (0.25 + progress)), 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
    if (progress > 0.75) {
      ctx.fillStyle = `rgba(255,255,255,${(progress - 0.75) * 4})`;
      ctx.fillRect(0, 0, L.w, L.h);
    }
  }

  function drawLevelProgress() {
  if (G.state !== "play") return;
  const total = Math.max(1, G.waveTotal || 1);
  const width = Math.min(L.w * 0.42, 460), height = 18;
  const x = (L.w - width) / 2, y = Math.min(L.h - height - 18, L.gy + L.gh + 14);
  const maxTime = Math.max(1, ...G.waveQueue.map((e) => e.t), G.waveClock);
  const waveFraction = G.wave < 0 ? 0 : Math.min(0.94, G.waveClock / maxTime);
  const progress = G.wave < 0 ? 0 : (G.wave + waveFraction) / total;

  ctx.save();
  const frame = assets.get("wave_frame");

  ctx.fillStyle = "rgba(7,15,37,.92)";
  rr(x + 2, y + 2, width - 4, height - 4, 8);
  ctx.fill();

  ctx.save();
  rr(x + 4, y + 4, width - 8, height - 8, 6);
  ctx.clip();
  ctx.fillStyle = "#4fc66b";
  ctx.fillRect(x + 4, y + 4, (width - 8) * progress, height - 8);
  ctx.fillStyle = "rgba(255,255,255,.22)";
  ctx.fillRect(x + 4, y + 4, (width - 8) * progress, 4);
  ctx.restore();

  for (let i = 0; i < total - 1; i++) {
    const px = x + ((i + 1) * width) / total;
    ctx.strokeStyle = "rgba(255,255,255,.45)";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(px, y + 4);
    ctx.lineTo(px, y + height - 4);
    ctx.stroke();
  }

  if (frame) {
    const padX = 28;
    const padY = 16;
    ctx.drawImage(frame, x - padX, y - padY, width + padX * 2, height + padY * 2);
  } else {
    ctx.strokeStyle = "#f7d879";
    ctx.lineWidth = 3;
    rr(x, y, width, height, 10);
    ctx.stroke();
  }

  const head = assets.get("wave_head");
  const markerX = x + 6 + (width - 12) * progress;
  if (head) {
    const headH = height * 1.9;
    const headW = headH * (head.width / head.height);
    ctx.drawImage(head, markerX - headW / 2, y + height / 2 - headH / 2, headW, headH);
  } else {
    text("👺", markerX, y + height * 0.45, height * 1.1, "#fff");
  }
  ctx.restore();

  const label = G.wavePhase === "delay"
    ? `${T.hud.next} ${Math.max(0, Math.ceil(G.waveDelay))}`
    : `${T.hud.wave} ${Math.max(1, G.wave + 1)}/${total}`;
  const textY = Math.max(14, y - 16);
  const fontSize = Math.max(12, L.cell * 0.18);
  text(label, L.w / 2 + 1, textY + 1, fontSize, "rgba(0,0,0,0.85)", "center", "");
  text(label, L.w / 2, textY, fontSize, "#ffe875", "center", "");
}


  function drawHud() {
    hud = layoutHud();
    const e = hud.energy, star = assets.get("energy_star");
    text(`♥ ${G.lives}/${G.maxLives}`, L.gx + L.gw - L.cellX * 0.65, L.gy - L.cell * 0.28, Math.max(14, L.cell * 0.28), "#fff0bd");
    drawFrame(e, "#ffcf5a", "#17244f");
    if (star) ctx.drawImage(star, e.x + e.w * 0.08, e.y + e.h * 0.1, e.h * 0.34, e.h * 0.34);
    else text("★", e.x + e.w * 0.25, e.y + e.h * 0.28, e.h * 0.3, "#ffcf5a");
    text(String(Math.floor(G.energy)), e.x + e.w / 2, e.y + e.h * 0.68, e.h * 0.34, "#fff");
    hud.cards.forEach((c, i) => drawCard(c.r, c.id, i));
    const s = hud.shovel, shov = assets.get("ui_shovel");
    drawFrame(s, G.shovel ? "#ffcf5a" : "#c98a4b", "#17244f");
    if (shov) ctx.drawImage(shov, s.x + s.w * 0.1, s.y + s.h * 0.1, s.w * 0.8, s.w * 0.8);
    else text("⛏", s.x + s.w / 2, s.y + s.h * 0.45, s.h * 0.4);
    text(T.hud.shovel, s.x + s.w / 2, s.y + s.h * 0.85, s.h * 0.14, "#dff3ff");
    for (const [r, ico] of [[hud.mute, audio.muted ? "🔇" : "🔊"], [hud.pause, "⏸"]]) {
      drawFrame(r, "#7fd0ff", "#17244f");
      text(ico, r.x + r.w / 2, r.y + r.h / 2, r.h * 0.5);
    }
  }
  function drawGhost() {
    if (G.drag?.moved && DEFS[G.drag.id]) drawActor(DEFS[G.drag.id], G.pointer.x, G.pointer.y + L.cell * 0.5, L.cell * 1.25, { alpha: 0.6 });
  }

  function zone(mod, x, y, w, h, extraLabel = "") {
    const m = MODULE_COLORS[mod];
    ctx.fillStyle = hexA(m.color, 0.08 + flash[mod] * 0.32); ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = m.color; ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2);
    const label = m.label + extraLabel;
    ctx.font = `12px ${FONT}`; ctx.textAlign = "left"; ctx.textBaseline = "top";
    const tw = ctx.measureText(label).width + 8;
    ctx.fillStyle = m.color; ctx.fillRect(x + 2, y + 2, Math.min(tw, w - 4), 16);
    ctx.fillStyle = "#000"; ctx.fillText(label, x + 6, y + 4);
  }
  function drawDebug() {
    zone("ui", 0, 0, L.w, L.gy - 4);
    zone("core", L.gx, L.gy, L.gw, L.gh);
    zone("render", 0, L.gy, Math.max(0, L.gx - 4), L.gh);
    zone("enemies", L.gx + L.gw + 4, L.gy, Math.max(0, L.w - L.gx - L.gw - 4), L.gh);
    zone("input", 2, 2, L.w - 4, L.h - 4, " (вся рамка окна)");
    zone("audio", L.w - 230, 40 + (hud ? hud.pause.h : 30), 228, 40, audio.running ? " [работает]" : " [ждёт клика]");
    zone("save", L.w - 230, L.h - 60, 228, 40, ` [побед ${Save.data.wins}]`);
    ctx.font = `12px ${FONT}`; ctx.textAlign = "left"; ctx.textBaseline = "bottom"; ctx.fillStyle = "#fff";
    ctx.fillText(`FPS ${Math.round(fps)}  гоблины ${G.goblins.length}  эльфы ${G.units.length}  снаряды ${G.projectiles.length}  частицы ${parts.length}  x${G.speed}`, 10, L.h - 8);
  }

  const EVENT_MODULE = {
    unit: "core", state: "core", tree: "core", drift: "core", storm: "core",
    input: "input", goblin: "enemies", wave: "enemies", proj: "enemies", explosion: "enemies", avalanche: "enemies",
    energy: "ui", hint: "ui", card: "ui", save: "save",
  };
  const ring = (x, y, r, color) => fx.push({ kind: "ring", x, y, r, color, t: 0.4, max: 0.4 });

  bus.on("*", (_, type) => { const m = EVENT_MODULE[type.split(":")[0]]; if (m) flash[m] = 1; });
  bus.on("unit:place", (d) => { const p = toPx(d.col + 0.5, d.row + 0.5); burst(p.x, p.y, "#dff3ff", 10, 90); sfx("place"); });
  bus.on("unit:remove", (d) => {
    const p = toPx(d.col + 0.5, d.row + 0.6);
    burst(p.x, p.y, d.why === "eaten" ? "#c98a4b" : "#dff3ff", 12, 110);
    if (d.why === "shovel") sfx("click");
  });
  bus.on("unit:hit", () => sfx("hit"));
  bus.on("unit:zap", (d) => { fx.push({ kind: "zap", row: d.row, x0: d.x0, x1: d.x1, t: 0.18, max: 0.18 }); sfx("zap"); });
  bus.on("unit:melee", (d) => { const p = toPx(d.col + 1.2, d.row + 0.5); ring(p.x, p.y, L.cell * 0.6, "#e8f1f7"); sfx("melee"); });
  bus.on("proj:fire", () => sfx("shoot"));
  bus.on("proj:hit", (d) => { const p = toPx(d.x, d.row + 0.45); burst(p.x, p.y, "#fff", 4, 60, 3); });
  bus.on("goblin:hit", () => sfx("hit"));
  bus.on("goblin:paper", (d) => { const p = toPx(d.x, d.row + 0.6); burst(p.x, p.y, "#e6dcb4", 18, 150, 5); sfx("melee"); });
  bus.on("goblin:die", (d) => {
    const p = toPx(d.x, d.row + 0.6);
    burst(p.x, p.y, "#7bb661", d.boss ? 40 : 14, d.boss ? 220 : 130, 5);
    if (d.boss) shake = 1;
    sfx("die");
  });
  bus.on("goblin:heal", (d) => { const p = toPx(d.x, d.row + 0.4); burst(p.x, p.y, "#58c26b", 8, 50, 4, -60); sfx("heal"); });
  bus.on("goblin:summon", (d) => { const p = toPx(d.x, d.row + 0.5); burst(p.x, p.y, "#a56bd6", 16, 120, 4); });
  bus.on("goblin:knock", (d) => { const p = toPx(d.x, d.row + 0.5); burst(p.x, p.y, "#fff", 8, 100, 4); });
  bus.on("drift:spawn", (d) => { const p = toPx(d.col + 0.5, d.row + 0.7); burst(p.x, p.y, "#fff", 16, 90, 4); });
  bus.on("drift:clear", (d) => { const p = toPx(d.col + 0.5, d.row + 0.7); burst(p.x, p.y, "#e9f4ff", 18, 130, 5); sfx("click"); });
  bus.on("explosion", (d) => {
    const p = toPx(d.x, d.y);
    burst(p.x, p.y, "#ff8a3d", 24, 200, 5);
    burst(p.x, p.y, "#ffcf5a", 10, 150, 4);
    ring(p.x, p.y, L.cell * (d.r ?? 1) * 1.2, "#ffcf5a");
    shake = 0.6;
    sfx("explosion");
  });
  bus.on("avalanche", (d) => {
    const y = L.gy + (d.row + 0.5) * L.cellY;
    for (let i = 0; i < 14; i++) burst(L.gx + (i / 14) * L.gw, y, "#e8f1f7", 6, 160, 6);
    shake = 0.8;
    sfx("explosion");
  });
  bus.on("energy:collect", (d) => {
    const p = toPx(d.x, d.y);
    burst(p.x, p.y, "#ffcf5a", 10, 120, 4);
    fx.push({ kind: "text", x: p.x, y: p.y, str: `+${d.value}`, color: "#ffcf5a", t: 0.9, max: 0.9 });
    sfx("star");
  });
  bus.on("tree:hit", () => { treeHit = 1; shake = 0.7; sfx("treehit"); });
  bus.on("tree:restore", () => { toast("♥ +1", 1.4); sfx("heal"); });
  bus.on("wave:start", (d) => { toast(d.mouseFinal ? T.hints.mouseKing : d.boss ? T.hints.bossWave : `${T.hud.wave} ${d.index + 1}/${d.total}`, 2.2); sfx("wave"); });
  bus.on("mower:start", () => { toast(T.hints.mower, 1.5); sfx("explosion"); });
  bus.on("unit:armed", (d) => { const p = toPx(d.col + 0.5, d.row + 0.5); burst(p.x, p.y, "#ff6b81", 8, 80, 3); sfx("click"); });
  bus.on("hint", (d) => { toast(d.text, d.time ?? 1.6); if (!d.time) sfx("error"); });
  bus.on("state:change", (d) => {
    if (d.to === "menu") audio.setMusic("menu");
    if (d.to === "intro") audio.setMusic("play");
    if (d.to === "play" && d.from !== "pause" && d.from !== "intro") audio.setMusic("play");
    if (d.to === "win") { audio.setMusic("win"); sfx("win"); }
    if (d.to === "lose") { audio.setMusic("lose"); sfx("lose"); }
  });

  function resize() {
    canvas.width = Math.round(L.w * L.dpr);
    canvas.height = Math.round(L.h * L.dpr);
    buildBg();
    initFlakes();
  }
  function render(t, dt) {
    if (!bg) return;
    fps = fps * 0.92 + (dt > 0 ? 1 / dt : 60) * 0.08;
    ctx.setTransform(L.dpr, 0, 0, L.dpr, 0, 0);
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, L.w, L.h);
    ctx.drawImage(bg, 0, 0, L.w, L.h);
    ctx.save();
    if (shake > 0) ctx.translate(rand(-1, 1) * shake * L.cell * 0.1, rand(-1, 1) * shake * L.cell * 0.1);
    drawHover();
    for (let r = 0; r < CONFIG.grid.rows; r++) {
      drawMower(r);
      for (const d of G.drifts) if (d.row === r && !d.dead) drawDrift(d);
      for (const u of G.units) if (u.row === r) drawUnit(u);
      for (const g of G.goblins) if (g.row === r) drawGoblin(g);
      for (const p of G.projectiles) if (p.row === r) drawProjectile(p);
      for (const rock of G.rocks ?? []) if (rock.row === r && !rock.dead) drawRock(rock);
    }
    ctx.restore();
    drawEffects();
    drawFlakes();
    drawStorm();
    drawLevelProgress();
    drawHud();
    for (const s of G.stars) drawStar(s);
    drawGhost();
    drawToasts();
    if (G.state === "intro") drawSanta();
    if (G.state === "comic") drawComic();
    if (G.story) drawStory();
    if (G.prize) drawPrize();
    if (G.transition) drawTransition();
    computeTooltip();
    drawTooltip();
    if (debugOn) drawDebug();
  }

  return {
    assets, audio, screens, resize, update, render, hitTest,
    hudRects: () => hud,
    toggleDebug() { debugOn = !debugOn; },
  };
}
