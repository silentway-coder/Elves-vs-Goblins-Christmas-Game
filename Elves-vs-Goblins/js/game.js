import { CONFIG, KEYS, T, LANGS, setLang, ELVES, ELF_ORDER, GIANTS, GOBLINS, WAVES, DIFFICULTY, LEVELS } from "./config.js";
import { createView, Save } from "./view.js";

const { cols, rows } = CONFIG.grid;
const HZ = CONFIG.hazards;
const DEFS = { ...ELVES, ...GIANTS };
const TREE_REACH = -0.5;
const BOSS_AVALANCHE_CAP = 800;
const CREW_SLOTS = [[-0.58, 0], [0.58, 0], [0, -1], [0, 1]];

const rand = (a, b) => a + Math.random() * (b - a);
const pick = (list) => list[Math.floor(Math.random() * list.length)];
const newCells = () => Array.from({ length: rows }, () => Array(cols).fill(null));
const newMowers = () => Array.from({ length: rows }, () => ({ used: false, active: false, x: -0.45 }));
const diffOf = () => DIFFICULTY[Save.data.difficulty] ?? DIFFICULTY.normal;

const bus = (() => {
  const h = new Map();
  return {
    on(type, fn) { (h.get(type) ?? h.set(type, []).get(type)).push(fn); },
    emit(type, data) {
      h.get(type)?.forEach((f) => f(data, type));
      h.get("*")?.forEach((f) => f(data, type));
    },
  };
})();

const G = {
  state: "menu", time: 0, speed: 1, uid: 0,
  energy: 0, lives: CONFIG.treeLives, maxLives: CONFIG.treeLives,
  waveTotal: WAVES.length, wave: -1, wavePhase: "delay", waveDelay: 0, waveClock: 0, waveQueue: [],
  cells: newCells(), mowers: newMowers(),
  units: [], goblins: [], projectiles: [], rocks: [], stars: [], drifts: [],
  cd: {}, cardsList: [], selected: null, shovel: false,
  prize: null, transition: null, story: null, comic: null,
  checkpointTimer: 0, resumePending: false, paradeWin: false,
  hover: null, drag: null, pointer: { x: 0, y: 0 }, newGiants: [],
  skyTimer: 5, giftTimer: 18, driftTimer: 25, stormTimer: 70, storm: 0, stormMax: 0, starGap: 0,
  introLines: [], introIdx: 0, introT: 0, currentLevel: null, tut: null,
};

let CURRENT_WAVES = WAVES;

const L = { w: 0, h: 0, dpr: 1, cell: 0, cellX: 0, cellY: 0, gx: 0, gy: 0, gw: 0, gh: 0 };
const byRow = Array.from({ length: rows }, () => []);
const projPool = [];

const view = createView({ bus, G, L, cards: () => G.cardsList });
const hint = (text, time) => bus.emit("hint", { text, time });
const levelIndex = () => LEVELS.filter((l) => !l.tutorial).findIndex((l) => l.id === G.currentLevel);

function compact(arr, onRemove) {
  let j = 0;
  for (let i = 0; i < arr.length; i++) {
    if (arr[i].dead) onRemove?.(arr[i]);
    else arr[j++] = arr[i];
  }
  arr.length = j;
}

function safeInset(side) {
  const probe = document.getElementById("safe-probe");
  if (!probe) return 0;
  return parseFloat(getComputedStyle(probe).getPropertyValue(`--safe-${side}`)) || 0;
}

function resize() {
  const k = CONFIG.layout;
  const w = innerWidth, h = innerHeight;
  const mobile = matchMedia("(pointer: coarse)").matches || w < 820;
  const top = safeInset("top"), bottom = safeInset("bottom");
  const safeH = h - top - bottom;

  L.w = w; L.h = h;
  L.dpr = Math.min(devicePixelRatio || 1, mobile ? k.maxDprMobile : k.maxDpr);
  L.mobile = mobile;
  L.portrait = h > w;
  L.safeTop = top;
  L.safeBottom = bottom;

  const maxW = mobile ? k.mobileMaxW : k.maxW;
  const maxH = mobile ? k.mobileMaxH : k.maxH;
  const ax = mobile ? k.mobileAnchorX : k.anchorX;
  const ay = mobile ? k.mobileAnchorY : k.anchorY;

  L.cellX = Math.max(20, Math.floor((w * maxW) / cols));
  L.cellY = Math.max(20, Math.floor((safeH * maxH) / rows));
  L.cell = Math.sqrt(L.cellX * L.cellY);
  L.gw = L.cellX * cols; L.gh = L.cellY * rows;
  L.gx = Math.round(w * ax - L.gw / 2);
  L.gy = Math.round(top + safeH * ay - L.gh / 2);

  view.resize();
}

function cellAt(x, y) {
  const col = Math.floor((x - L.gx) / L.cellX), row = Math.floor((y - L.gy) / L.cellY);
  if (col < 0 || col >= cols || row < 0 || row >= rows) return null;
  return { row, col };
}

const ROSTER_ORDER = ["generator", "shooter", "wall", "candy", "lights", "snowGiant", "lantern", "polarBear", "iceDragon", "boxer"];
const UNIT_UNLOCKS = { lights: "lvl1", snowGiant: "lvl2", lantern: "lvl3", polarBear: "lvl4", iceDragon: "lvl5", boxer: "lvl6" };
function unlocked(id) {
  if (ELF_ORDER.includes(id)) return true;
  const level = GIANTS[id]?.unlock?.level ?? UNIT_UNLOCKS[id];
  return !!level && !!Save.data.levels?.[level];
}
const unlockedIds = () => ROSTER_ORDER.filter(unlocked);
function activeDeck() {
  const owned = new Set(unlockedIds());
  const saved = Array.isArray(Save.data.deck) ? Save.data.deck : ELF_ORDER;
  const valid = saved.filter((id, i) => owned.has(id) && saved.indexOf(id) === i).slice(0, 5);
  return valid.length ? valid : ELF_ORDER.slice();
}

function selectCard(id) {
  if (G.tut) { const d = tutDef(); if (!d || d.cell || d.card !== id) return; }
  G.shovel = false;
  G.selected = G.selected === id ? null : id;
  bus.emit("card:select", { id: G.selected });
  if (G.tut) tutCheck();
}
function toggleShovel() {
  if (G.tut && !tutDef()?.shovel) return;
  G.selected = null;
  G.shovel = !G.shovel;
  bus.emit("card:shovel", { on: G.shovel });
  if (G.tut) tutCheck();
}
function cancel() {
  if (G.tut) return;
  G.selected = null; G.shovel = false; G.drag = null;
  bus.emit("card:cancel", {});
}

function addStar(x, y, ty, value, fall = 0.6, gift = false) {
  const life = gift ? HZ.giftLife : CONFIG.energy.starLife;
  G.stars.push({ id: ++G.uid, x, y, ty, vy: (ty - y) / fall, life, value, gift, dead: false });
}
function collectStar(s) {
  s.dead = true;
  G.energy += s.value;
  bus.emit("energy:collect", { x: s.x, y: s.y, value: s.value });
}
function starAt(px, py) {
  const r = L.cell * 0.3 + CONFIG.energy.hitPadding;
  for (let i = G.stars.length - 1; i >= 0; i--) {
    const s = G.stars[i];
    if (s.dead) continue;
    if (Math.hypot(px - (L.gx + s.x * L.cellX), py - (L.gy + s.y * L.cellY)) <= r) return s;
  }
  return null;
}
function updateEnergy(dt) {
  const c = CONFIG.energy;
  if ((G.skyTimer -= dt) <= 0) {
    G.skyTimer = rand(c.skyEvery[0], c.skyEvery[1]);
    addStar(rand(0.6, cols - 0.6), -0.7, Math.floor(rand(0, rows)) + 0.65, c.skyStar, c.skyFall);
  }
  for (const s of G.stars) {
    if (s.y < s.ty) { s.y = Math.min(s.ty, s.y + s.vy * dt); continue; }
    if ((s.life -= dt) > 0) continue;
    s.dead = true;
  }
}

const driftAt = (row, col) => G.drifts.find((d) => !d.dead && d.row === row && d.col === col);

function addDrift() {
  if (G.drifts.filter((d) => !d.dead).length >= HZ.driftMax) return;
  const free = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++)
      if (!G.cells[r][c] && !driftAt(r, c)) free.push({ row: r, col: c });
  if (!free.length) return;
  const spot = pick(free);
  G.drifts.push({ id: ++G.uid, row: spot.row, col: spot.col, life: HZ.driftLife, dead: false });
  bus.emit("drift:spawn", spot);
  hint(T.hints.drift, 3);
}

function updateHazards(dt) {
  const lv = levelIndex();
  if (lv < 0) return;
  if (lv >= HZ.giftFrom && (G.giftTimer -= dt) <= 0) {
    G.giftTimer = rand(HZ.giftEvery[0], HZ.giftEvery[1]);
    addStar(rand(0.6, cols - 0.6), -0.7, Math.floor(rand(0, rows)) + 0.65, pick(HZ.giftValues), HZ.giftFall, true);
  }
  if (lv >= HZ.driftFrom) {
    for (const d of G.drifts) if ((d.life -= dt) <= 0) d.dead = true;
    if ((G.driftTimer -= dt) <= 0) {
      G.driftTimer = rand(HZ.driftEvery[0], HZ.driftEvery[1]);
      addDrift();
    }
  }
  if (lv < HZ.stormFrom) return;
  if (G.storm > 0) {
    if ((G.storm -= dt) <= 0) { G.storm = 0; bus.emit("storm:end", {}); }
    return;
  }
  if ((G.stormTimer -= dt) > 0) return;
  G.stormTimer = rand(HZ.stormEvery[0], HZ.stormEvery[1]);
  G.storm = G.stormMax = HZ.stormTime;
  bus.emit("storm:start", {});
  hint(T.hints.storm, 3);
}

const TUT_STEPS = [
  { text: "star" },
  { text: "cardGen", card: "generator" },
  { text: "placeGen", card: "generator", cell: { row: 1, col: 0 } },
  { text: "cardShoot", card: "shooter" },
  { text: "placeShoot", card: "shooter", cell: { row: 2, col: 1 } },
  { text: "shovel", shovel: true },
  { text: "end", last: true },
];
const tutDef = () => (G.tut ? TUT_STEPS[G.tut.step] : null);
const tutEl = (() => {
  const el = document.createElement("div");
  el.id = "tut";
  el.className = "hidden";
  el.innerHTML = '<div class="tut-dim"></div><div class="tut-ring"></div><div class="tut-box"><p></p><div class="tut-btns"><button class="btn" data-t="next"></button><button class="btn secondary" data-t="skip"></button></div></div>';
  document.body.appendChild(el);
  el.querySelector('[data-t="next"]').addEventListener("click", () => tutEnd());
  el.querySelector('[data-t="skip"]').addEventListener("click", () => tutEnd());
  return el;
})();
const tutParts = {
  dim: tutEl.querySelector(".tut-dim"), ring: tutEl.querySelector(".tut-ring"),
  box: tutEl.querySelector(".tut-box"), text: tutEl.querySelector(".tut-box p"),
  next: tutEl.querySelector('[data-t="next"]'), skip: tutEl.querySelector('[data-t="skip"]'),
};

function tutEnter(i) {
  G.tut.step = i;
  G.tut.shown = null;
  if (i === 0) addStar(3.5, -0.7, 2.65, 25, 1);
  if (TUT_STEPS[i].last) {
    G.selected = null; G.shovel = false; G.drag = null;
    bus.emit("card:cancel", {});
  }
}
function tutAdvance() {
  if (G.tut && G.tut.step + 1 < TUT_STEPS.length) tutEnter(G.tut.step + 1);
}
function tutEnd() {
  if (!G.tut) return;
  G.tut = null;
  G.selected = null; G.shovel = false; G.drag = null;
  bus.emit("card:cancel", {});
}
function tutCheck() {
  const d = tutDef();
  if (!d) return;
  if (d.card && !d.cell && G.selected === d.card) tutAdvance();
  else if (d.shovel && G.shovel) tutAdvance();
}
bus.on("energy:collect", () => { if (G.tut?.step === 0) tutAdvance(); });
bus.on("unit:place", (e) => { const d = tutDef(); if (d?.cell && e.key === d.card) tutAdvance(); });

function tutRect() {
  const d = tutDef(), hud = view.hudRects();
  if (!d || d.last) return null;
  const pad = 6;
  let r = null;
  if (d.cell) r = { x: L.gx + d.cell.col * L.cellX, y: L.gy + d.cell.row * L.cellY, w: L.cellX, h: L.cellY };
  else if (d.card) { const c = hud?.cards.find((k) => k.id === d.card); r = c && { ...c.r }; }
  else if (d.shovel) r = hud?.shovel && { ...hud.shovel };
  else {
    const st = G.stars.find((x) => !x.dead);
    if (st) { const rad = L.cell * 0.5; r = { x: L.gx + st.x * L.cellX - rad, y: L.gy + st.y * L.cellY - rad, w: rad * 2, h: rad * 2 }; }
  }
  return r && { x: r.x - pad, y: r.y - pad, w: r.w + pad * 2, h: r.h + pad * 2 };
}
function tutSync() {
  const show = !!G.tut && G.state === "play";
  tutEl.classList.toggle("hidden", !show);
  if (!show) return;
  if (!G.tut.started) { G.tut.started = true; tutEnter(0); }
  const d = tutDef(), r = tutRect(), W = L.w, H = L.h;
  if (G.tut.shown !== G.tut.step) {
    G.tut.shown = G.tut.step;
    tutParts.text.textContent = T.tutorial[d.text];
    tutParts.next.textContent = T.tutorial.next;
    tutParts.skip.textContent = T.tutorial.skip;
    tutParts.next.style.display = d.last ? "" : "none";
    tutParts.skip.style.display = d.last ? "none" : "";
  }
  if (r) {
    const { x, y, w, h } = r;
    tutParts.dim.style.clipPath = `polygon(evenodd, 0 0, ${W}px 0, ${W}px ${H}px, 0 ${H}px, 0 0, ${x}px ${y}px, ${x}px ${y + h}px, ${x + w}px ${y + h}px, ${x + w}px ${y}px, ${x}px ${y}px)`;
    Object.assign(tutParts.ring.style, { display: "block", left: x + "px", top: y + "px", width: w + "px", height: h + "px" });
  } else {
    tutParts.dim.style.clipPath = "none";
    tutParts.ring.style.display = "none";
  }
  const bw = Math.min(340, W - 24);
  tutParts.box.style.width = bw + "px";
  const bh = tutParts.box.offsetHeight;
  let bx = (W - bw) / 2, by = (H - bh) / 2;
  if (r) {
    bx = Math.max(12, Math.min(W - bw - 12, r.x + r.w / 2 - bw / 2));
    by = r.y + r.h + 18;
    if (by + bh > H - 12) by = Math.max(12, r.y - bh - 18);
  }
  tutParts.box.style.left = bx + "px";
  tutParts.box.style.top = by + "px";
}
function tutFall(dt) {
  for (const st of G.stars) if (st.y < st.ty) st.y = Math.min(st.ty, st.y + st.vy * dt);
}

function deny(text) {
  hint(text);
  return false;
}

function tryPlace(row, col) {
  const id = G.selected, d = DEFS[id];
  if (!d) return false;
  if (G.tut) { const t = tutDef(); if (!t?.cell || t.card !== id || t.cell.row !== row || t.cell.col !== col) return false; }
  const instant = d.kind === "avalancheRow";
  if ((G.cd[id] || 0) > 0) return deny(T.hints.cooldown);
  if (G.energy < d.cost) return deny(T.hints.noEnergy);
  if (!instant && G.cells[row][col]) return deny(T.hints.occupied);
  if (!instant && driftAt(row, col)) return deny(T.hints.drift);
  G.energy -= d.cost;
  G.cd[id] = d.recharge;
  G.selected = null;
  if (instant) {
    for (const g of byRow[row]) damageGoblin(g, g.d.isBoss ? Math.min(d.damage, BOSS_AVALANCHE_CAP) : d.damage);
    bus.emit("avalanche", { row });
  } else {
    const u = {
      id: ++G.uid, key: id, d, row, col, hp: d.hp, maxHp: d.hp, dead: false,
      t: d.kind === "producer" ? d.every * 0.6 : (d.every ?? 1) * 0.5,
      arm: d.armTime ?? 0, rate: 1, hurt: 0, fireT: 0, kbT: 0,
    };
    G.units.push(u);
    G.cells[row][col] = u;
  }
  bus.emit("unit:place", { key: id, row, col });
  return true;
}
function removeUnit(u, why) {
  u.dead = true;
  if (G.cells[u.row][u.col] === u) G.cells[u.row][u.col] = null;
  bus.emit("unit:remove", { key: u.key, row: u.row, col: u.col, why });
}
function shovelAt({ row, col }) {
  const drift = driftAt(row, col);
  if (drift) {
    drift.dead = true;
    bus.emit("drift:clear", { row, col });
    return;
  }
  const u = G.cells[row][col];
  if (!u) return;
  G.energy += Math.floor(u.d.cost * CONFIG.shovelRefund);
  removeUnit(u, "shovel");
}

function levelTypes() {
  const order = CONFIG.typeOrder;
  const found = new Set();
  for (const w of CURRENT_WAVES) for (const s of w.spawns) if (s.type !== "boss") found.add(s.type);
  const rank = (t) => (order.includes(t) ? order.indexOf(t) : order.length);
  return [...found].sort((a, b) => rank(a) - rank(b));
}

function allowedTypes(i) {
  const types = levelTypes();
  const total = CURRENT_WAVES.length;
  if (!CONFIG.typeRamp.on || total < 2) return types;
  const t = Math.min(1, i / ((total - 1) * CONFIG.typeRamp.fullAt));
  return types.slice(0, 1 + Math.floor((types.length - 1) * t));
}

function shareOut(counts, target) {
  const sum = counts.reduce((a, b) => a + b, 0) || 1;
  const raw = counts.map((c) => (c * target) / sum);
  const out = raw.map(Math.floor);
  const left = target - out.reduce((a, b) => a + b, 0);
  raw.map((r, i) => [r - out[i], i]).sort((a, b) => b[0] - a[0]).slice(0, left).forEach(([, i]) => out[i]++);
  return out;
}

function startWave(i) {
  const w = CURRENT_WAVES[i];
  const total = CURRENT_WAVES.length;
  const ramp = CONFIG.waveRamp;
  const progress = total > 1 ? i / (total - 1) : 1;
  const slow = 1 + (1 - progress) * ramp.interval;
  const allowed = allowedTypes(i);
  const groups = w.spawns.filter((s) => s.type !== "boss");
  const bosses = w.spawns.filter((s) => s.type === "boss");
  const lastWave = [...CURRENT_WAVES].reverse().find((wave) => wave.spawns.some((spawn) => spawn.type !== "boss"));
  const lastSize = lastWave?.spawns.filter((s) => s.type !== "boss").reduce((a, s) => a + s.count, 0) ?? 0;
  const end = Math.max(lastSize, ramp.startCount);
  const target = Math.round(ramp.startCount + (end - ramp.startCount) * progress);
  const counts = shareOut(groups.map((s) => s.count), target);
  const first = i === 0;

  G.wave = i; G.wavePhase = "active"; G.waveClock = 0;
  if (w.finale) {
    G.waveQueue = [];
    G.story = {
      phase: "prelude", index: 0,
      lines: T.finalStory?.[Save.data.lang]?.intro ?? T.finalStory.ru.intro,
      queue: [], clock: 0, mouseFinal: true,
    };
    bus.emit("wave:start", { index: i, total, boss: true, mouseFinal: true });
    return;
  }
  G.waveQueue = first ? [] : [{ t: -1, type: "flag" }];

  const add = (s, type, n) => {
    for (let k = 0; k < n; k++) G.waveQueue.push({ t: (s.start + k * s.interval) * slow, type, row: s.row });
  };

  if (first) {
    let k = 0;
    groups.forEach((s, n) => {
      const type = allowed.includes(s.type) ? s.type : allowed[0];
      for (let c = 0; c < counts[n]; c++, k++) {
        G.waveQueue.push({ t: 3 + k * ramp.firstGap, type, row: s.row });
      }
    });
  } else {
    groups.forEach((s, n) => add(s, allowed.includes(s.type) ? s.type : allowed[0], counts[n]));
  }

  bosses.forEach((s) => add(s, s.type, s.count));
  G.waveQueue.sort((a, b) => b.t - a.t);
  bus.emit("wave:start", { index: i, total, boss: !!w.boss || bosses.length > 0 });
}

function updateWaves(dt) {
  if (G.story) {
    if (G.story.phase !== "battle") return;
    G.story.clock += dt;
    while (G.story.queue.length && G.story.queue[G.story.queue.length - 1].t <= G.story.clock) {
      const entry = G.story.queue.pop();
      spawnGoblin(entry.type, entry.row);
    }
    if (!G.story.queue.length && !G.goblins.some((g) => !g.dead)) {
      G.story.phase = "postlude";
      G.story.index = 0;
      G.story.lines = T.finalStory?.[Save.data.lang]?.outro ?? T.finalStory.ru.outro;
    }
    return;
  }
  if (G.prize || G.transition) return;
  if (G.wavePhase === "delay") {
    if ((G.waveDelay -= dt) <= 0) startWave(G.wave + 1);
    return;
  }
  G.waveClock += dt;
  const q = G.waveQueue;
  while (q.length && q[q.length - 1].t <= G.waveClock) {
    const e = q.pop();
    spawnGoblin(e.type, e.row ?? Math.floor(Math.random() * rows));
  }
  if (q.length || G.goblins.length) return;
  bus.emit("wave:clear", { index: G.wave });
  if (G.wave + 1 >= CURRENT_WAVES.length) {
    preparePrize();
    return;
  }
  G.wavePhase = "delay";
  G.waveDelay = CURRENT_WAVES[G.wave + 1].delay;
}

function spawnGoblin(type, row, x = cols + 0.4, opts = {}) {
  const d = GOBLINS[type];
  const diff = diffOf();
  const hp = Math.round(d.hp * diff.hp * 1.05);
  const paper = Math.round((d.paper ?? 0) * diff.hp * 1.05);
  const g = {
    id: ++G.uid, type, d, x, hp, maxHp: hp, dead: false,
    row: type === "dancer" ? Math.max(1, Math.min(rows - 2, row)) : row,
    slowT: 0, slowF: 1, hurt: 0, kbT: 0, hitT: 0, throwT: 0,
    ab: d.bombEvery ?? d.healEvery ?? d.summonEvery ?? d.rockEvery ?? 0,
    carry: false, flee: false, attacking: false,
    spdMul: diff.speed * 1.06, dpsMul: diff.dps,
    paper, maxPaper: paper, enraged: false,
    stage: null, stageT: 0, stageMax: 0,
    crew: [null, null, null, null], crewSlot: opts.crewSlot ?? -1,
    summonT: 0, danceT: 0, phase: 1, summonPose: 0,
    dancing: false, rush: false, summoned: false,
    stopX: cols - 2.6 + rand(-0.4, 0.4), leader: opts.leader ?? null,
  };
  G.goblins.push(g);
  bus.emit("goblin:spawn", { type, row: g.row });
  return g;
}

function setStage(g, name, time) {
  g.stage = name;
  g.stageT = g.stageMax = time;
}
function nextStage(g, dt) {
  if ((g.stageT -= dt) > 0) return;
  switch (g.stage) {
    case "turn": setStage(g, "steal", 0.8); break;
    case "steal":
      g.carry = true;
      setStage(g, "back", 0.35);
      hitTree(1);
      break;
    case "back": g.stage = null; g.flee = true; break;
    case "surprise": setStage(g, "rage", 0.9); break;
    case "rage": g.stage = null; g.enraged = true; break;
  }
}

function damageGoblin(g, dmg, opt) {
  if (g.dead) return;
  if (opt?.slow) { g.slowF = opt.slow.factor; g.slowT = opt.slow.time; }
  g.hurt = 0.1;
  if (g.paper > 0) {
    const taken = Math.min(g.paper, dmg);
    g.paper -= taken;
    dmg -= taken;
    if (g.paper <= 0) {
      setStage(g, "surprise", 0.7);
      bus.emit("goblin:paper", { x: g.x, row: g.row });
    }
    if (dmg <= 0) {
      bus.emit("goblin:hit", { x: g.x, row: g.row });
      return;
    }
  }
  g.hp -= dmg;
  bus.emit("goblin:hit", { x: g.x, row: g.row });
  if (g.hp > 0) return;
  g.dead = true;
  if (g.carry && G.lives > 0) {
    G.lives = Math.min(G.maxLives, G.lives + 1);
    bus.emit("tree:restore", {});
  }
  G.lastDeath = { x: g.x, row: g.row };
  bus.emit("goblin:die", { x: g.x, row: g.row, type: g.type, boss: !!g.d.isBoss });
}
function hitTree(n) {
  G.lives = Math.max(0, G.lives - n);
  bus.emit("tree:hit", { n });
  if (G.lives <= 0) endGame(false);
}

function summonCrew(g) {
  g.summoned = true;
  CREW_SLOTS.forEach(([dx, dy], i) => {
    if (g.crew[i] && !g.crew[i].dead) return;
    const row = g.row + dy;
    if (row < 0 || row >= rows) return;
    g.crew[i] = spawnGoblin("backup", row, g.x + dx, { leader: g, crewSlot: i });
  });
  bus.emit("goblin:summon", { x: g.x, row: g.row });
}
function danceStep(g, dt) {
  if (g.rush || g.x > g.stopX) return false;
  g.danceT += dt;
  const alive = g.crew.some((c) => c && !c.dead);
  if ((g.summoned && !alive) || g.danceT > g.d.danceMax) {
    g.rush = true;
    g.dancing = false;
    return false;
  }
  g.dancing = true;
  if ((g.summonT -= dt) <= 0) {
    g.summonT = g.d.danceEvery;
    summonCrew(g);
  }
  return true;
}

function goblinAbility(g, dt) {
  if (!g.ab || g.x >= cols) return;
  if ((g.ab -= dt) > 0) return;
  const d = g.d;
  if (d.ability === "bomb") {
    g.ab = d.bombEvery;
    g.throwT = 0.72;
    for (let c = Math.min(cols - 1, Math.floor(g.x)); c >= 0 && g.x - c < 6; c--) {
      const u = G.cells[g.row][c];
      if (!u) continue;
      u.hp -= d.bombDamage;
      u.hurt = 0.2;
      bus.emit("explosion", { x: c + 0.5, y: g.row + 0.5, r: 0.8 });
      if (u.hp <= 0) removeUnit(u, "eaten");
      break;
    }
    return;
  }
  if (d.ability === "heal") {
  let healed = false;
  for (const o of G.goblins) {
    if (o.dead || o.hp >= o.maxHp || Math.abs(o.row - g.row) > 1 || Math.abs(o.x - g.x) > d.healRadius) continue;
    o.hp = Math.min(o.maxHp, o.hp + d.healAmount);
    healed = true;
  }
  if (healed) {
    g.ab = d.healEvery;
    g.healAnim = (d.anim.heal.length / d.anim.healFps) + (d.anim.afterTime || 0);
    bus.emit("goblin:heal", { x: g.x, row: g.row });
  } else {
    g.ab = 0.2;
  }
  return;
}
  if (d.ability === "summon") {
    g.ab = d.summonEvery;
    spawnGoblin(d.summonType, Math.max(0, Math.min(rows - 1, g.row + Math.floor(rand(-1, 2)))), g.x - 0.5);
    bus.emit("goblin:summon", { x: g.x, row: g.row });
    return;
  }
  if (d.ability === "stone") {
    g.ab = d.rockEvery;
    g.throwT = 0.72;
    G.rocks.push({ x: g.x - 0.35, row: g.row, speed: 4.2, damage: d.rockDamage, dead: false });
    bus.emit("rock:throw", { x: g.x, row: g.row });
  }
}

function activateMower(row) {
  const m = G.mowers[row];
  if (!m || m.used) return false;
  m.used = true; m.active = true; m.x = -0.45;
  bus.emit("mower:start", { row });
  return true;
}
function updateMowers(dt) {
  G.mowers.forEach((m, row) => {
    if (!m.active) return;
    m.x += 7.5 * dt;
    for (const g of G.goblins) {
      if (!g.dead && g.row === row && Math.abs(g.x - m.x) < 0.72) damageGoblin(g, 999999);
    }
    if (m.x > cols + 1) m.active = false;
  });
}

function updateGoblin(g, dt) {
  g.attacking = false;
  g.throwT = Math.max(0, g.throwT - dt);
  g.summonPose = Math.max(0, (g.summonPose || 0) - dt);
  g.hurt = Math.max(0, g.hurt - dt);
  g.hitT = Math.max(0, g.hitT - dt);
  if (g.slowT > 0 && (g.slowT -= dt) <= 0) g.slowF = 1;
  if (g.stage) { nextStage(g, dt); return; }

  const followsLeader = g.type === "backup" && g.leader && !g.leader.dead;
  if (followsLeader) {
    const [dx, dy] = CREW_SLOTS[g.crewSlot] ?? [0, 0];
    g.x = g.leader.x + dx;
    g.row = Math.max(0, Math.min(rows - 1, g.leader.row + dy));
    g.dancing = g.leader.dancing;
  }

  const sp = g.d.speed * g.slowF * g.spdMul * (g.enraged ? g.d.rageSpeed : 1);
  if (g.flee) {
    g.x += sp * 1.6 * dt;
    if (g.x > cols + 1) g.dead = true;
    return;
  }
  goblinAbility(g, dt);
  if (g.d.ability === "dance" && danceStep(g, dt)) return;

  const mower = G.mowers[g.row];
  if (mower?.active && g.x < 0.85) { g.x = 0.85; return; }

  const front = g.x - 0.3 * g.d.size;
  const col = Math.floor(front);
  const u = col >= 0 && col < cols ? G.cells[g.row][col] : null;
  if (u) {
    g.attacking = true;
    u.hp -= g.d.dps * g.dpsMul * (g.enraged ? g.d.rageDps : 1) * dt;
    u.hurt = 0.12;
    if (g.hitT === 0) { g.hitT = 0.45; bus.emit("unit:hit", { row: u.row, col: u.col }); }
    if (u.d.knockback && (u.kbT += dt) > 2) {
      u.kbT = 0;
      g.x += u.d.knockback;
      bus.emit("goblin:knock", { x: g.x, row: g.row });
    }
    if (u.hp <= 0) removeUnit(u, "eaten");
  } else if (!followsLeader && !(g.leader && !g.leader.dead && g.leader.dancing)) {
    g.x -= sp * dt;
  }
  if (front > TREE_REACH) return;
  if (activateMower(g.row)) { g.x = 0.85; return; }
  if (g.d.ability === "steal") { setStage(g, "turn", 0.35); return; }
  g.dead = true;
  G.lastDeath = { x: g.x, row: g.row };
  hitTree(g.d.isBoss ? 99 : 1);
}

function applyAuras() {
  for (const u of G.units) u.rate = 1;
  for (const a of G.units) {
    if (a.d.kind !== "aura") continue;
    for (const u of G.units)
      if (u !== a && Math.hypot(u.col - a.col, u.row - a.row) <= a.d.radius) u.rate += a.d.fireRateBonus;
  }
  if (G.storm <= 0) return;
  for (const u of G.units) u.rate *= HZ.stormFactor;
}
function fire(u) {
  const p = projPool.pop() ?? {};
  p.row = u.row; p.x = u.col + 0.85; p.speed = u.d.projSpeed; p.damage = u.d.damage;
  p.slow = u.d.slow; p.dead = false;
  G.projectiles.push(p);
  u.fireT = 0.15;
  bus.emit("proj:fire", { row: u.row, x: p.x });
}
function explodeMine(u) {
  const d = u.d, cx = u.col + 0.5, cy = u.row + 0.5;
  for (const g of G.goblins) {
    const dx = g.x - cx, dy = g.row + 0.5 - cy;
    if (dx * dx + dy * dy <= d.radius * d.radius) damageGoblin(g, d.damage);
  }
  bus.emit("explosion", { x: cx, y: cy, r: d.radius });
  removeUnit(u, "mine");
}
function updateUnit(u, dt) {
  const d = u.d, list = byRow[u.row], cx = u.col + 0.5;
  u.hurt = Math.max(0, u.hurt - dt);
  u.fireT = Math.max(0, u.fireT - dt);
  switch (d.kind) {
      case "producer":
      if ((u.t -= dt * u.rate) <= 0) {
        if (G.starGap > 0) { u.t = 0; break; }
        u.t = d.every;
        G.starGap = CONFIG.energy.genGap;
        addStar(cx, u.row + 0.2, u.row + 0.75, d.produce);
      }
      break;
    case "shooter":
      u.t = Math.max(0, u.t - dt * u.rate);
      u.see = list.some((g) => g.x > cx && g.x < cols);
      if (u.t === 0 && u.see) { fire(u); u.t = d.every; }
      break;
    case "lightline":
      u.t = Math.max(0, u.t - dt * u.rate);
      u.see = list.some((g) => g.x > cx - 0.2 && g.x < cols);
      if (u.t > 0 || !u.see) break;
      u.t = d.every;
      u.fireT = 0.2;
      bus.emit("unit:zap", { row: u.row, x0: cx, x1: cols, key: u.key });
      for (const g of list) if (g.x > cx - 0.2 && g.x < cols) damageGoblin(g, d.damage, { slow: d.slow });
      break;
    case "melee": {
      u.t = Math.max(0, u.t - dt * u.rate);
      if (u.t > 0) break;
      const hits = list.filter((g) => g.x > cx && g.x < cx + 0.6 + d.reach);
      if (!hits.length) break;
      u.t = d.every;
      u.fireT = 0.2;
      bus.emit("unit:melee", { row: u.row, col: u.col });
      for (const g of hits) damageGoblin(g, d.damage);
      break;
    }
    case "mine":
      if (u.arm > 0) {
        u.arm -= dt;
        if (u.arm <= 0) bus.emit("unit:armed", { row: u.row, col: u.col });
        break;
      }
      u.arm -= dt;
      if (list.some((g) => Math.abs(g.x - cx) < 1.1)) explodeMine(u);
      break;
  }
}

function updateProjectiles(dt) {
  for (const p of G.projectiles) {
    p.x += p.speed * dt;
    if (p.x > cols + 0.6) { p.dead = true; continue; }
    for (const g of byRow[p.row]) {
      if (g.dead || g.x >= cols + 0.3 || Math.abs(g.x - p.x) > 0.35 * g.d.size + 0.1) continue;
      p.dead = true;
      damageGoblin(g, p.damage, { slow: p.slow });
      bus.emit("proj:hit", { x: p.x, row: p.row });
      break;
    }
  }
}

function updateRocks(dt) {
  for (const rock of G.rocks) {
    if (rock.dead) continue;
    rock.x -= rock.speed * dt;
    if (rock.x < -0.4) { rock.dead = true; continue; }
    const col = Math.floor(rock.x);
    const unit = col >= 0 && col < cols ? G.cells[rock.row][col] : null;
    if (!unit || Math.abs(rock.x - (unit.col + 0.5)) > 0.42) continue;
    unit.hp -= rock.damage;
    unit.hurt = 0.2;
    bus.emit("unit:hit", { row: unit.row, col: unit.col });
    if (unit.hp <= 0) removeUnit(unit, "eaten");
    rock.dead = true;
  }
  compact(G.rocks);
}

function beginMouseBattle() {
  const queue = [];
  for (let i = 0; i < 42; i++) queue.push({ t: i * 0.48, type: "mouse", row: i % rows });
  for (let i = 0; i < 4; i++) queue.push({ t: 2.5 + i * 5.2, type: "mouseHero", row: (i * 2 + 1) % rows });
  queue.sort((a, b) => b.t - a.t);
  G.story.phase = "battle";
  G.story.clock = 0;
  G.story.queue = queue;
  G.waveQueue = [];
  G.wavePhase = "active";
  bus.emit("wave:start", { index: G.wave, total: G.waveTotal, boss: true, mouseFinal: true });
}

function updateMouseKingCombat(king, targets, dt) {
    if (!king || king.dead) return;
    king.swordCooldown = Math.max(
        0,
        (king.swordCooldown || 0) - dt
    );
    if (!Array.isArray(targets)) return;
    const availableTargets = targets.filter(target => {
        if (!target || target.dead || target.hp <= 0) return false;
        if (target.type === "elf" && !MOUSE_KING.canAttackElves) {
            return false;
        }
        if (
            target.type === "nutcracker" &&
            !MOUSE_KING.canAttackNutcracker
        ) {
            return false;
        }
        return true;
    });
    if (!king.attackingWithSword) {
        let nearest = null;
        let nearestDistance = Infinity;
        for (const target of availableTargets) {
            const distance = Math.hypot(
                target.x - king.x,
                target.y - king.y
            );

            if (distance < nearestDistance) {
                nearestDistance = distance;
                nearest = target;
            }
        }
        if (!nearest) return;
        king.facing = nearest.x >= king.x ? 1 : -1;
        if (
            nearestDistance <= MOUSE_KING.swordRange &&
            king.swordCooldown <= 0
        ) {
            king.attackingWithSword = true;
            king.swordAnimationTime = 0;
            king.swordHitDone = false;
            king.swordTarget = nearest;
            king.swordCooldown = MOUSE_KING.swordCooldown;
        }
        return;
    }
    king.swordAnimationTime += dt;
    const progress =
        king.swordAnimationTime /
        MOUSE_KING.swordAnimationDuration;
    king.swordFrame = Math.min(
        3,
        Math.floor(progress * 4)
    );
    if (
        progress >= MOUSE_KING.swordHitMoment /
            MOUSE_KING.swordAnimationDuration &&
        !king.swordHitDone
    ) {
        king.swordHitDone = true;
        const target = king.swordTarget;
        if (
            target &&
            !target.dead &&
            Math.hypot(target.x - king.x, target.y - king.y)
                <= MOUSE_KING.swordRange + 0.5
        ) {
            if (typeof target.takeDamage === "function") {
                target.takeDamage(MOUSE_KING.swordDamage);
            } else {
                target.hp = Math.max(
                    0,
                    target.hp - MOUSE_KING.swordDamage
                );

                if (target.hp <= 0) {
                    target.dead = true;
                }
            }
        }
    }
    if (progress >= 1) {
        king.attackingWithSword = false;
        king.swordAnimationTime = 0;
        king.swordTarget = null;
    }
}
function preparePrize() {
  if (G.prize || G.transition) return;
  G.wavePhase = "reward";
  const rewardByLevel = { lvl1: "lights", lvl2: "snowGiant", lvl3: "lantern", lvl4: "polarBear", lvl5: "iceDragon", lvl6: "boxer" };
  const rewardId = Save.data.levels?.[G.currentLevel] ? null : rewardByLevel[G.currentLevel] ?? null;
  G.prize = {
    x: G.lastDeath?.x ?? cols * 0.52,
    row: G.lastDeath?.row ?? Math.floor(rows / 2),
    time: 0, rewardId,
  };
  G.lastDeath = null;
  bus.emit("prize:show", { x: G.prize.x, row: G.prize.row });
}
function advanceStory() {
  if (!G.story || G.story.phase === "battle") return;
  G.story.index++;
  if (G.story.index < G.story.lines.length) return;
  if (G.story.phase === "prelude") {
    beginMouseBattle();
    return;
  }
  G.story = null;
  if (G.currentLevel === "lvl6") {
    G.paradeWin = true;
    endGame(true);
    return;
  }
  preparePrize();
}
function collectPrize() {
  if (!G.prize || G.transition) return;
  G.transition = { time: 0, duration: 1.8 };
  bus.emit("prize:collect", { x: G.prize.x, row: G.prize.row });
}
function updateCheckpoint(dt) {
  if (G.state !== "play" || G.tut || G.transition) return;
  G.checkpointTimer += dt;
  if (G.checkpointTimer >= 2.5) {
    G.checkpointTimer = 0;
    saveCheckpoint();
  }
}
function saveCheckpoint() {
  if (!G.currentLevel || G.state !== "play") return;
  const goblins = G.goblins.map((g) => ({
    ...g,
    d: undefined,
    leader: undefined,
    crew: undefined,
    leaderId: g.leader?.id ?? null,
    crewIds: g.crew?.map((c) => c?.id ?? null) ?? [],
  }));
  Save.data.checkpoint = {
    level: G.currentLevel,
    wave: G.wave,
    wavePhase: G.wavePhase,
    waveDelay: G.waveDelay,
    waveClock: G.waveClock,
    waveQueue: G.waveQueue,
    energy: G.energy,
    lives: G.lives,
    time: G.time,
    uid: G.uid,
    units: G.units.map((u) => ({ ...u, d: undefined })),
    goblins,
    projectiles: G.projectiles,
    rocks: G.rocks,
    stars: G.stars,
    drifts: G.drifts,
    mowers: G.mowers,
    cd: G.cd,
    storm: G.storm,
    stormMax: G.stormMax,
    stormTimer: G.stormTimer,
    giftTimer: G.giftTimer,
    driftTimer: G.driftTimer,
    skyTimer: G.skyTimer,
    starGap: G.starGap,
    story: G.story,
    prize: G.prize,
    paradeWin: G.paradeWin,
  };
  Save.write();
}

function resumeCheckpoint() {
  const data = Save.data.checkpoint;
  if (!data) return;
  const level = LEVELS.find((item) => item.id === data.level);
  if (!level) { Save.data.checkpoint = null; Save.write(); return; }
  CURRENT_WAVES = level.waves;
  G.currentLevel = data.level;
  resetGame();
  Object.assign(G, {
    wave: data.wave, wavePhase: data.wavePhase, waveDelay: data.waveDelay,
    waveClock: data.waveClock, waveQueue: data.waveQueue ?? [],
    energy: data.energy, lives: data.lives, time: data.time, uid: data.uid,
    projectiles: data.projectiles ?? [], rocks: data.rocks ?? [],
    stars: data.stars ?? [], drifts: data.drifts ?? [], mowers: data.mowers ?? newMowers(),
    cd: data.cd ?? {}, storm: data.storm ?? 0, stormMax: data.stormMax ?? 0,
    stormTimer: data.stormTimer ?? 60, giftTimer: data.giftTimer ?? 20,
    driftTimer: data.driftTimer ?? 25, skyTimer: data.skyTimer ?? 5,
    starGap: data.starGap ?? 0, story: data.story ?? null,
    prize: data.prize ?? null, paradeWin: data.paradeWin ?? false,
  });
  G.units = (data.units ?? []).map((u) => ({ ...u, d: DEFS[u.key] }));
  G.cells = newCells();
  for (const unit of G.units) G.cells[unit.row][unit.col] = unit;
  G.goblins = (data.goblins ?? []).map((g) => ({ ...g, d: GOBLINS[g.type], leader: null, crew: [null, null, null, null] }));
  const goblinsById = new Map(G.goblins.map((g) => [g.id, g]));
  for (const g of G.goblins) {
    g.leader = goblinsById.get(g.leaderId) ?? null;
    g.crew = (g.crewIds ?? []).map((id) => goblinsById.get(id) ?? null);
    while (g.crew.length < 4) g.crew.push(null);
  }
  G.waveTotal = CURRENT_WAVES.length;
  G.resumePending = true;
  setState("play");
}

function advanceComic(skip = false) {
  if (!G.comic || G.comic.fade > 0) return;
  if (skip || G.comic.page >= 3) {
    G.comic = null;
    Save.data.comicSeen = true;
    Save.write();
    setState(G.introLines.length ? "intro" : "play");
    return;
  }
  G.comic.pendingPage = G.comic.page + 1;
  G.comic.fade = 0.5;
  G.comic.switched = false;
}

function updateComic(dt) {
  if (!G.comic || G.comic.fade <= 0) return;
  G.comic.fade = Math.max(0, G.comic.fade - dt);
  if (!G.comic.switched && G.comic.fade <= 0.25) {
    G.comic.page = G.comic.pendingPage;
    G.comic.switched = true;
  }
}

function updatePlay(dt) {
  if (G.tut) { tutFall(dt); return; }
  if (G.transition || (G.story && G.story.phase !== "battle")) return;
  G.time += dt;
  updateCheckpoint(dt);
  if (G.prize) { G.prize.time += dt; return; }
  updateWaves(dt);
  if (G.state !== "play" || G.prize || (G.story && G.story.phase !== "battle")) return;
  for (const k in G.cd) if (G.cd[k] > 0) G.cd[k] = Math.max(0, G.cd[k] - dt);
  for (const r of byRow) r.length = 0;
  for (const g of G.goblins) byRow[g.row].push(g);
  updateHazards(dt);
  G.starGap = Math.max(0, G.starGap - dt);
  applyAuras();
  for (const u of G.units) if (!u.dead) updateUnit(u, dt);
  for (const g of G.goblins) if (!g.dead) updateGoblin(g, dt);
  updateMowers(dt);
  if (G.state !== "play") return;
  updateProjectiles(dt);
  updateRocks(dt);
  updateEnergy(dt);
  compact(G.units); compact(G.goblins); compact(G.stars); compact(G.drifts);
  compact(G.projectiles, (p) => projPool.push(p));
}

function endGame(win) {
  if (G.state !== "play") return;
  const before = new Set(unlockedIds());
  Save.data.best = Math.max(Save.data.best, G.wave + 1);
  if (win) { Save.data.wins++; markLevelCleared(G.currentLevel); }
  Save.data.checkpoint = null;
  Save.write();
  bus.emit("save:write", {});
  G.newGiants = win ? unlockedIds().filter((id) => !before.has(id)).map((id) => T.names[id]) : [];
  G.paradeWin = win && G.currentLevel === "lvl6";
  setState(win ? "win" : "lose");
}

function startLevel(id) {
  const lv = LEVELS.find((l) => l.id === id);
  if (!lv) return;
  const chapter = LEVELS.filter((l) => !l.tutorial).findIndex((l) => l.id === id);
  if (chapter > 0 && !Save.data.devMode) {
    G.pendingLevel = id;
    G.deckDraft = activeDeck();
    setState("choose");
    return;
  }
  launchLevel(id);
}

function launchLevel(id) {
  const lv = LEVELS.find((l) => l.id === id);
  if (!lv) return;
  CURRENT_WAVES = lv.waves;
  G.currentLevel = id;
  resetGame();
  Save.data.checkpoint = null;
  Save.write();
  G.introLines = T.levelInfo[id]?.intro ?? T.levelInfo.lvl5.intro;
  G.introIdx = 0;
  G.introT = 0;
  G.comic = id === "lvl1" ? { page: 0, fade: 0, pendingPage: 0, switched: false } : null;
  setState(G.comic ? "comic" : (G.introLines.length ? "intro" : "play"));
}

function advanceIntro() {
  const line = G.introLines[G.introIdx] ?? "";
  if (G.introT * CONFIG.introCps < line.length) {
    G.introT = line.length / CONFIG.introCps;
    return;
  }
  G.introIdx++;
  G.introT = 0;
  if (G.introIdx >= G.introLines.length) setState("play");
}

function markLevelCleared(id) {
  if (!id) return;
  Save.data.levels ??= {};
  Save.data.levels[id] = true;
  Save.write();
  bus.emit("save:write", {});
}

function resetGame() {
  Object.assign(G, {
    cells: newCells(), mowers: newMowers(),
    time: 0, speed: 1, energy: diffOf().energyStart,
    lives: CONFIG.treeLives, maxLives: CONFIG.treeLives,
    wave: -1, wavePhase: "delay", waveDelay: CURRENT_WAVES[0]?.delay ?? 10, waveClock: 0, waveQueue: [],
    units: [], goblins: [], projectiles: [], rocks: [], stars: [], drifts: [], cd: {},
    prize: null, transition: null, story: null, checkpointTimer: 0, paradeWin: false, lastDeath: null,
    selected: null, shovel: false, drag: null,
    skyTimer: 5, giftTimer: 18, driftTimer: 25, storm: 0, stormMax: 0, starGap: 0,
    stormTimer: rand(HZ.stormEvery[0], HZ.stormEvery[1]),
    cardsList: activeDeck(),
    waveTotal: CURRENT_WAVES.length,
    tut: LEVELS.find((l) => l.id === G.currentLevel)?.tutorial ? { step: 0, started: false, shown: null } : null,
  });
  if (G.tut) G.energy = 125;
}

const toMenu = () => setState("menu");
const pauseGame = () => { saveCheckpoint(); setState("pause"); };

function devToolData(levelId = G.currentLevel) {
  const selected = LEVELS.find((level) => level.id === levelId) ?? LEVELS.find((level) => level.id === "lvl6");
  return {
    enabled: !!Save.data.devMode,
    levels: LEVELS.filter((level) => !level.tutorial).map((level) => ({
      id: level.id,
      name: T.levelInfo[level.id]?.name ?? level.id,
      waves: level.waves.length,
    })),
    levelId: selected.id,
  };
}

function refreshDevTools(levelId = G.currentLevel) {
  if (!Save.data.devMode || G.state !== "play") {
    view.screens.hideDevTools();
    return;
  }
  view.screens.devTools(devToolData(levelId), {
    level: (id) => refreshDevTools(id),
    jump: (id, waveIndex) => devJumpWave(id, waveIndex),
    battle: () => devStartMouseBattle(),
  });
}

function devJumpWave(levelId, waveIndex) {
  const level = LEVELS.find((item) => item.id === levelId);
  if (!level) return;
  if (G.currentLevel !== levelId) {
    CURRENT_WAVES = level.waves;
    G.currentLevel = levelId;
    resetGame();
  } else {
    G.goblins = [];
    G.projectiles = [];
    G.rocks = [];
    G.waveQueue = [];
    G.story = null;
    G.prize = null;
    G.transition = null;
  }
  CURRENT_WAVES = level.waves;
  G.waveTotal = CURRENT_WAVES.length;
  G.wave = Math.max(-1, Math.min(CURRENT_WAVES.length - 2, waveIndex - 2));
  G.wavePhase = "delay";
  G.waveDelay = 0;
  G.waveClock = 0;
  G.paradeWin = false;
  refreshDevTools(levelId);
}

function devStartMouseBattle() {
  const level = LEVELS.find((item) => item.id === "lvl6");
  if (!level) return;
  CURRENT_WAVES = level.waves;
  G.currentLevel = "lvl6";
  resetGame();
  G.wave = CURRENT_WAVES.length - 1;
  G.waveTotal = CURRENT_WAVES.length;
  G.wavePhase = "active";
  G.story = { phase: "battle", index: 0, lines: [], queue: [], clock: 0, mouseFinal: true };
  beginMouseBattle();
  refreshDevTools("lvl6");
}

const States = {
  menu: {
    enter() {
      const cleared = LEVELS.filter((l) => !l.tutorial && Save.data.levels?.[l.id]).length;
      view.screens.show("menu", { done: cleared, total: LEVELS.length - 1, wins: Save.data.wins, canContinue: !!Save.data.checkpoint, devMode: !!Save.data.devMode }, {
        cont: resumeCheckpoint,
        play: () => setState("levels"),
        newgame: () => {
          if (!confirm(T.menu.newConfirm)) return;
          Save.data.levels = {};
          Save.data.deck = ELF_ORDER.slice();
          Save.data.wins = 0;
          Save.data.best = 0;
          Save.data.tutorial = false;
          Save.data.comicSeen = false;
          Save.data.checkpoint = null;
          Save.write();
          startLevel(LEVELS[0].id);
        },
        settings: () => setState("settings"),
        reset: () => {
          if (!confirm(T.menu.resetConfirm)) return;
          Save.data = structuredClone(Save.defaults);
          applyLang(Save.data.lang);
          Save.write();
          view.audio.applyMute();
          view.audio.setSfxVolume(Save.data.vol.sfx);
          view.audio.setMusicVolume(Save.data.vol.music);
          States.menu.enter();
        },
      });
    },
    exit() { view.screens.hide(); view.screens.hideDevTools(); },
  },

  levels: {
    enter() {
      const items = LEVELS.map((lv, i) => {
        const prev = LEVELS.slice(0, i).reverse().find((l) => !l.tutorial);
        const info = T.levelInfo[lv.id] ?? { ...T.levelInfo.lvl5, name: `${T.levelInfo.lvl5.name} II`, subtitle: "Последняя осада" };
        const giants = ROSTER_ORDER.filter((id) => (GIANTS[id]?.unlock?.level ?? UNIT_UNLOCKS[id]) === lv.id).map((id) => T.names[id]);
        return {
          id: lv.id, name: info.name, subtitle: info.subtitle,
          locked: !Save.data.devMode && !!prev && !Save.data.levels?.[prev.id],
          unlockElf: giants.length > 0, unlockElfName: giants.join(", "),
        };
      });
      view.screens.show("levels", { items }, {
        menu: () => setState("menu"),
        lvl: (id) => startLevel(id),
      });
    },
    exit() { view.screens.hide(); },
  },

  choose: {
    enter() {
      const refresh = () => {
        const units = unlockedIds().map((id) => {
          const d = DEFS[id];
          const isGiant = !!GIANTS[id];
          return {
            id, name: T.names[id] ?? id, desc: T.desc[id] ?? "Защитник рождественской поляны",
            cost: d.cost, sprite: d.sprite, image: d.sprite ? `assets/${isGiant ? "giants" : "elves"}/${d.sprite}.png` : "",
            emoji: d.emoji, selected: G.deckDraft.includes(id),
          };
        });
        view.screens.show("choose", { units, count: G.deckDraft.length, max: 5 }, {
          pick: (id) => {
            const at = G.deckDraft.indexOf(id);
            if (at >= 0) G.deckDraft.splice(at, 1);
            else if (G.deckDraft.length < 5) G.deckDraft.push(id);
            else hint("Можно выбрать не больше пяти защитников");
            refresh();
          },
          confirm: () => {
            if (!G.deckDraft.length) { hint("Выберите хотя бы одного защитника"); return; }
            Save.data.deck = G.deckDraft.slice(0, 5);
            Save.write();
            const next = G.pendingLevel;
            G.pendingLevel = null;
            launchLevel(next);
          },
          back: () => setState("levels"),
        });
      };
      refresh();
    },
    exit() { view.screens.hide(); },
  },

  comic: {
    enter() { view.screens.hide(); },
  },

  intro: {
    enter() { view.screens.hide(); },
  },

  play: {
    enter(prev) {
      view.screens.hide();
      if (G.resumePending) { G.resumePending = false; refreshDevTools(); return; }
      if (prev !== "pause" && prev !== "intro" && prev !== "comic") resetGame();
      if (prev !== "intro" || Save.data.tutorial || G.tut) {
        refreshDevTools();
        return;
      }
      Save.data.tutorial = true;
      Save.write();
      hint(T.menu.howto, 7);
      refreshDevTools();
    },
    exit() { view.screens.hideDevTools(); },
  },

  settings: {
    enter() {
      const draw = () => view.screens.show("settings", {
        difficulty: Object.keys(DIFFICULTY).map((id) => [id, T.difficulty[id]]),
        languages: Object.entries(LANGS),
        lang: Save.data.lang,
        current: Save.data.difficulty ?? "normal",
        vol: Save.data.vol,
        muted: Save.data.muted,
        devMode: !!Save.data.devMode,
      }, {
        dev: () => {
          Save.data.devMode = !Save.data.devMode;
          Save.write();
          draw();
        },
        set: (key, val) => {
          if (key === "lang") { Save.data.lang = val; Save.write(); applyLang(val); draw(); return; }
          if (key === "difficulty") { Save.data.difficulty = val; Save.write(); draw(); return; }
          if (key === "volSfx") { view.audio.setSfxVolume(+val); return; }
          if (key === "volMusic") { view.audio.setMusicVolume(+val); return; }
          if (key !== "muted") return;
          Save.data.muted = !!val;
          Save.write();
          view.audio.applyMute();
        },
        done: () => setState("menu"),
        menu: () => setState("menu"),
      });
      draw();
    },
    exit() { view.screens.hide(); },
  },

  pause: {
    enter() {
      view.screens.show("pause", {}, {
        resume: () => setState("play"),
        restart: () => { Save.data.checkpoint = null; Save.write(); resetGame(); setState("play"); },
        menu: toMenu,
      });
    },
    exit() { view.screens.hide(); },
  },

  win: {
    enter() {
      const next = LEVELS[LEVELS.findIndex((l) => l.id === G.currentLevel) + 1];
      view.screens.show("win", { giants: G.newGiants, hasNext: !!next, parade: G.paradeWin }, {
        next: () => startLevel(next.id),
        again: () => startLevel(G.currentLevel),
        levels: () => setState("levels"),
        menu: toMenu,
      });
    },
    exit() { view.screens.hide(); },
  },

  lose: {
    enter() {
      view.screens.show("lose", { giants: G.newGiants }, {
        again: () => startLevel(G.currentLevel),
        menu: toMenu,
      });
    },
    exit() { view.screens.hide(); },
  },
};

function setState(next) {
  const prev = G.state;
  States[prev]?.exit?.(next);
  G.state = next;
  States[next].enter?.(prev);
  bus.emit("state:change", { from: prev, to: next });
}

const canvas = document.getElementById("game");
const cardKeys = Array.from({ length: 10 }, (_, i) => KEYS.cards[i] ?? (i === 9 ? "Digit0" : `Digit${i + 1}`));

function handleHud(hit, x, y) {
  if (hit.type === "card") {
    const was = G.selected === hit.id;
    selectCard(hit.id);
    if (!was) G.drag = { id: hit.id, x0: x, y0: y, moved: false };
    return;
  }
  if (hit.type === "shovel") toggleShovel();
  else if (hit.type === "mute") view.audio.toggleMute();
  else if (hit.type === "pause") pauseGame();
}

function onDown(e) {
  view.audio.unlock();
  if (G.state === "comic") {
    const skip = e.clientX > L.w - 170 && e.clientY > L.h - 90;
    advanceComic(skip);
    return;
  }
  if (G.story && G.story.phase !== "battle") {
    advanceStory();
    return;
  }
  if (G.prize && !G.transition) {
    const px = L.gx + G.prize.x * L.cellX;
    const py = L.gy + (G.prize.row + 0.55) * L.cellY;
    if (Math.hypot(e.clientX - px, e.clientY - py) < L.cell * 0.9) collectPrize();
    return;
  }
  if (G.state === "intro") {
    if (e.button !== 2) advanceIntro();
    return;
  }
  if (G.state !== "play") return;
  if (e.button === 2) return cancel();
  const x = e.clientX, y = e.clientY;
  G.pointer = { x, y };
  bus.emit("input:down", { x, y });
  const star = starAt(x, y);
  if (star) return collectStar(star);
  const hit = view.hitTest(x, y);
  if (hit) return handleHud(hit, x, y);
  const cell = cellAt(x, y);
  if (!cell) return;
  G.hover = cell;
  if (G.shovel) shovelAt(cell);
  else if (G.selected) tryPlace(cell.row, cell.col);
}
function onMove(e) {
  G.pointer = { x: e.clientX, y: e.clientY };
  G.hover = cellAt(e.clientX, e.clientY);
  if (G.drag && !G.drag.moved && Math.hypot(e.clientX - G.drag.x0, e.clientY - G.drag.y0) > 10) G.drag.moved = true;
}
function onUp(e) {
  if (G.state === "play" && G.drag?.moved) {
    const cell = cellAt(e.clientX, e.clientY);
    if (cell && G.selected === G.drag.id) tryPlace(cell.row, cell.col);
  }
  G.drag = null;
  if (e.pointerType === "touch") G.hover = null;
}

function onKey(e) {
  if (e.repeat) return;
  const c = e.code;
  view.audio.unlock();
  bus.emit("input:key", { code: c });
  if (c === KEYS.fullscreen) return document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen?.();
  if (c === KEYS.mute) return view.audio.toggleMute();
  if (c === KEYS.debug) { e.preventDefault(); return view.toggleDebug(); }

  if (G.state === "comic") {
    if (c === KEYS.cancel) advanceComic(true);
    else if (c === "Enter" || c === KEYS.pause) advanceComic();
    return;
  }
  if (G.story && G.story.phase !== "battle") {
    if (c === "Enter" || c === KEYS.pause || c === KEYS.cancel) advanceStory();
    return;
  }
  if (G.state === "intro") {
    if (c === KEYS.pause || c === "Enter") { e.preventDefault(); advanceIntro(); }
    else if (c === KEYS.cancel) setState("play");
    return;
  }
  if (G.state === "pause") {
    if (c === KEYS.pause || c === KEYS.cancel) { e.preventDefault(); setState("play"); }
    return;
  }
  if (G.state !== "play") return;

  const i = cardKeys.indexOf(c);
  if (i >= 0 && G.cardsList[i]) return selectCard(G.cardsList[i]);
  if (c === KEYS.shovel) return toggleShovel();
  if (c === KEYS.speed) { G.speed = G.speed === 1 ? 2 : 1; return bus.emit("state:speed", { speed: G.speed }); }
  if (c === KEYS.cancel) return G.selected || G.shovel ? cancel() : pauseGame();
  if (c === KEYS.pause) { e.preventDefault(); pauseGame(); }
}

addEventListener("pointerdown", () => view.audio.unlock());
addEventListener("click", () => view.audio.unlock());
canvas.addEventListener("pointerdown", onDown);
canvas.addEventListener("pointermove", onMove);
addEventListener("pointerup", onUp);
canvas.addEventListener("contextmenu", (e) => { e.preventDefault(); if (G.state === "play") cancel(); });
addEventListener("keydown", onKey);
addEventListener("resize", resize);
document.addEventListener("visibilitychange", () => { if (document.hidden && G.state === "play") pauseGame(); });
addEventListener("blur", () => { if (G.state === "play") pauseGame(); });

let last = performance.now(), acc = 0;
function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min((now - last) / 1000, L.mobile ? 0.1 : CONFIG.maxFrame);
  last = now;
  if (G.state === "intro") G.introT += dt;
  updateComic(dt);
  if (G.state === "play" && G.transition) {
    G.transition.time += dt;
    if (G.transition.time >= G.transition.duration) {
      G.transition = null;
      G.prize = null;
      endGame(true);
    }
  }
  if (G.state === "play") {
    acc += dt * G.speed;
    while (acc >= CONFIG.step) { updatePlay(CONFIG.step); acc -= CONFIG.step; }
  }
  view.update(dt);
  view.render(now / 1000, dt);
  tutSync();
}

function applyLang(code) {
  setLang(code);
  document.documentElement.lang = code;
  document.title = T.menu.title;
  document.getElementById("rotate").textContent = T.rotate;
}

async function boot() {
  Save.load();
  applyLang(Save.data.lang);
  resize();
  view.screens.show("loading");
  requestAnimationFrame(frame);
  await view.assets.load();
  resize();
  setState("menu");
}
boot();
