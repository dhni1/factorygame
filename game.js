(() => {
  "use strict";

  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d", { alpha: false });

  const els = {
    playerId: document.getElementById("playerId"),
    playerLevel: document.getElementById("playerLevel"),
    xpText: document.getElementById("xpText"),
    xpFill: document.getElementById("xpFill"),
    goldAmount: document.getElementById("goldAmount"),
    energyAmount: document.getElementById("energyAmount"),
    saveButton: document.getElementById("saveButton"),
    profileButton: document.getElementById("profileButton"),
    questStack: document.getElementById("questStack"),
    buildDock: document.getElementById("buildDock"),
    playButton: document.getElementById("playButton"),
    toastStack: document.getElementById("toastStack"),
    modalBackdrop: document.getElementById("modalBackdrop"),
    modalEyebrow: document.getElementById("modalEyebrow"),
    modalTitle: document.getElementById("modalTitle"),
    modalBody: document.getElementById("modalBody"),
    modalClose: document.getElementById("modalClose"),
    adventureScreen: document.getElementById("adventureScreen"),
    adventureCards: document.getElementById("adventureCards"),
    adventureGold: document.getElementById("adventureGold"),
    adventureEnergy: document.getElementById("adventureEnergy"),
    adventureSubtitle: document.getElementById("adventureSubtitle"),
    closeAdventure: document.getElementById("closeAdventure"),
  };

  const SAVE_KEY = "lineworks-factory-app-v1";
  const TILE = 36;
  const MAP_W = 58;
  const MAP_H = 40;
  const RESOURCES = ["wood", "stone", "coal", "copperOre", "ironOre", "goldOre", "diamond"];
  const keys = new Set();

  const itemDefs = {
    wood: { name: "나무", color: "#87d76a", price: 2, tag: "WD" },
    stone: { name: "돌", color: "#b8c0cc", price: 3, tag: "ST" },
    coal: { name: "석탄", color: "#666d79", price: 6, tag: "CO" },
    copperOre: { name: "구리광석", color: "#f59b5b", price: 9, tag: "CUO" },
    copperIngot: { name: "구리괴", color: "#ffc18b", price: 20, tag: "CU" },
    ironOre: { name: "철광석", color: "#80aaff", price: 15, tag: "FEO" },
    ironIngot: { name: "철괴", color: "#d2dcea", price: 34, tag: "FE" },
    goldOre: { name: "금광석", color: "#ffd15c", price: 28, tag: "AUO" },
    goldIngot: { name: "금괴", color: "#ffe58f", price: 64, tag: "AU" },
    diamond: { name: "다이아", color: "#72efff", price: 120, tag: "DI" },
    lumberjack: { name: "벌목기", color: "#80d66b", tag: "LM" },
    miner: { name: "채굴기", color: "#79a9ff", tag: "MN" },
    furnace: { name: "용광로", color: "#ff8c4c", tag: "FR" },
  };

  const toolDefs = {
    basicAxe: { name: "기본도끼", type: "axe", tier: 1, power: 0.55, note: "무한 내구도" },
    stoneAxe: {
      name: "돌도끼",
      type: "axe",
      tier: 2,
      power: 1.05,
      note: "석탄 채집",
      recipe: { stone: 10, wood: 6 },
      requiresTool: "basicAxe",
    },
    copperAxe: {
      name: "구리도끼",
      type: "axe",
      tier: 3,
      power: 1.55,
      note: "벌목기 효율 상승",
      recipe: { copperIngot: 6, coal: 4, wood: 10 },
      requiresTool: "stoneAxe",
    },
    ironAxe: {
      name: "철도끼",
      type: "axe",
      tier: 4,
      power: 2.2,
      note: "고성능 벌목",
      recipe: { ironIngot: 8, coal: 8, wood: 14 },
      requiresTool: "copperAxe",
      level: 2,
    },
    basicPickaxe: { name: "기본곡괭이", type: "pickaxe", tier: 1, power: 0.5, note: "돌 채굴" },
    stonePickaxe: {
      name: "돌곡괭이",
      type: "pickaxe",
      tier: 2,
      power: 1,
      note: "구리 채굴",
      recipe: { stone: 12, coal: 3, wood: 8 },
      requiresTool: "basicPickaxe",
    },
    copperPickaxe: {
      name: "구리곡괭이",
      type: "pickaxe",
      tier: 3,
      power: 1.55,
      note: "철 채굴",
      recipe: { copperIngot: 8, coal: 6, stone: 10 },
      requiresTool: "stonePickaxe",
    },
    ironPickaxe: {
      name: "철곡괭이",
      type: "pickaxe",
      tier: 4,
      power: 2.15,
      note: "금/다이아 채굴",
      recipe: { ironIngot: 10, coal: 10, copperIngot: 4 },
      requiresTool: "copperPickaxe",
      level: 2,
    },
  };

  const resourceDefs = {
    wood: { name: "나무", output: "wood", toolType: "axe", requiredTier: 1, xp: 3, rate: 0.26, yield: 1 },
    stone: { name: "돌", output: "stone", toolType: "pickaxe", requiredTier: 1, xp: 4, rate: 0.2, yield: 1 },
    coal: { name: "석탄", output: "coal", toolType: "axe", requiredTier: 2, xp: 6, rate: 0.16, yield: 1 },
    copperOre: { name: "구리", output: "copperOre", toolType: "pickaxe", requiredTier: 2, xp: 8, rate: 0.13, yield: 1 },
    ironOre: { name: "철", output: "ironOre", toolType: "pickaxe", requiredTier: 3, level: 2, xp: 11, rate: 0.11, yield: 1 },
    goldOre: { name: "금", output: "goldOre", toolType: "pickaxe", requiredTier: 4, level: 3, xp: 15, rate: 0.085, yield: 1 },
    diamond: { name: "다이아", output: "diamond", toolType: "pickaxe", requiredTier: 4, level: 4, xp: 24, rate: 0.06, yield: 1 },
  };

  const buildingRecipes = [
    { id: "lumberjack", name: "벌목기", recipe: { wood: 20, stone: 8 }, toolType: "axe", note: "장착 도끼 성능 적용" },
    { id: "miner", name: "채굴기", recipe: { wood: 24, stone: 14, coal: 4 }, toolType: "pickaxe", note: "장착 곡괭이 성능 적용" },
    { id: "furnace", name: "용광로", recipe: { stone: 26, coal: 8 }, note: "광석을 괴로 재련" },
  ];

  const smeltRecipes = [
    { id: "copperIngot", name: "구리괴", input: "copperOre", output: "copperIngot", recipe: { copperOre: 2, coal: 1 }, xp: 8 },
    { id: "ironIngot", name: "철괴", input: "ironOre", output: "ironIngot", recipe: { ironOre: 2, coal: 1 }, xp: 11, level: 2 },
    { id: "goldIngot", name: "금괴", input: "goldOre", output: "goldIngot", recipe: { goldOre: 2, coal: 2 }, xp: 15, level: 3 },
  ];

  const buildModes = [
    { id: "gather", name: "채집", icon: "gather", key: "1" },
    { id: "lumberjack", name: "벌목기", icon: "lumber", key: "2" },
    { id: "miner", name: "채굴기", icon: "miner", key: "3" },
    { id: "furnace", name: "용광로", icon: "furnace", key: "4" },
    { id: "erase", name: "철거", icon: "erase", key: "5" },
  ];

  const questDefs = [
    { title: "벌목 캠프", req: { wood: 12 }, reward: { gold: 80, xp: 45 } },
    { title: "돌 작업대", req: { stone: 20, wood: 10 }, reward: { gold: 130, xp: 70 } },
    { title: "석탄 연료", req: { coal: 16 }, reward: { gold: 180, xp: 95 } },
    { title: "구리 재련", req: { copperIngot: 8, coal: 6 }, reward: { gold: 280, xp: 130 } },
    { title: "철 라인", req: { ironIngot: 8, copperIngot: 4 }, reward: { gold: 430, xp: 180 } },
    { title: "금 생산", req: { goldIngot: 5, ironIngot: 6 }, reward: { gold: 620, xp: 240 } },
    { title: "다이아 샘플", req: { diamond: 3, goldIngot: 3 }, reward: { gold: 900, xp: 340 } },
  ];

  const adventureDefs = [
    {
      id: "world",
      cardClass: "world-card",
      title: "월드 탐험",
      desc: "숲과 폐광을 돌며 자원 상자를 회수합니다.",
      cost: 10,
      level: 1,
      rewards: { gold: 55, xp: 28, items: { wood: 8, stone: 5, coal: 2 } },
    },
    {
      id: "boss",
      cardClass: "boss-card",
      title: "광산 보스",
      desc: "보스를 때려 광석과 큰 보상을 얻습니다.",
      cost: 16,
      level: 2,
      rewards: { gold: 105, xp: 52, items: { coal: 5, copperOre: 5, ironOre: 2 } },
    },
    {
      id: "bounty",
      cardClass: "bounty-card",
      title: "현상수배",
      desc: "하루 3회 고가 자원을 노리는 토벌입니다.",
      cost: 12,
      level: 1,
      rewards: { gold: 90, xp: 38, items: { copperOre: 4, coal: 4 } },
    },
  ];

  const xpTable = [0, 80, 210, 420, 700, 1060, 1500, 2040, 2680, 3420, 4260];
  let seed = 487213;
  let dpr = 1;
  let lastTime = 0;
  let activeModal = "";

  const state = {
    id: `Operator-${Math.floor(100 + Math.random() * 900)}`,
    xp: 0,
    gold: 120,
    energy: 70,
    maxEnergy: 70,
    mode: "gather",
    systems: { mining: false, crafting: false, coalFuel: false, furnace: false },
    inventory: {
      wood: 0,
      stone: 0,
      coal: 0,
      copperOre: 0,
      copperIngot: 0,
      ironOre: 0,
      ironIngot: 0,
      goldOre: 0,
      goldIngot: 0,
      diamond: 0,
      lumberjack: 0,
      miner: 0,
      furnace: 0,
    },
    tools: { axe: "basicAxe", pickaxe: "basicPickaxe" },
    quests: questDefs.map((_, index) => ({ index, claimed: false })),
    adventure: { bossHp: 160, bossMax: 160, bountyLeft: 3, worldRuns: 0 },
    map: [],
    buildings: [],
    player: { x: 18.5, y: 18.5, tx: 18.5, ty: 18.5 },
    selected: null,
    hover: null,
  };

  function rng() {
    seed = (seed * 1664525 + 1013904223) >>> 0;
    return seed / 4294967296;
  }

  function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
  }

  function levelFromXp(xp) {
    let level = 1;
    for (let i = 1; i < xpTable.length; i += 1) {
      if (xp >= xpTable[i]) level = i + 1;
    }
    return level;
  }

  function levelInfo() {
    const level = levelFromXp(state.xp);
    const start = xpTable[level - 1] || 0;
    const next = xpTable[level] || start + level * 520;
    return {
      level,
      start,
      next,
      current: state.xp - start,
      needed: next - start,
      pct: clamp(((state.xp - start) / (next - start)) * 100, 0, 100),
    };
  }

  function init() {
    createMap();
    loadGame();
    setupEvents();
    renderDock();
    renderAll();
    resize();
    requestAnimationFrame(loop);
    setInterval(() => {
      state.energy = clamp(state.energy + 1, 0, state.maxEnergy);
      renderHud();
    }, 18000);
    setInterval(saveGame, 7000);
  }

  function createMap() {
    seed = 487213;
    state.map = Array.from({ length: MAP_H }, (_, y) =>
      Array.from({ length: MAP_W }, (_, x) => ({
        x,
        y,
        ground: rng() > 0.18 ? "grass" : "soil",
        resource: null,
        amount: 0,
      })),
    );
    seedBlob(18, 18, 6, "wood", 18, 36, 0.94);
    seedBlob(25, 18, 4, "stone", 18, 42, 0.82);
    seedBlob(30, 21, 4, "coal", 14, 34, 0.78);
    seedBlob(36, 18, 4, "copperOre", 14, 30, 0.76);
    seedBlob(14, 28, 5, "ironOre", 10, 26, 0.68);
    seedBlob(46, 31, 4, "goldOre", 8, 22, 0.62);
    seedBlob(48, 8, 3, "diamond", 5, 12, 0.55);
    seedBlob(42, 28, 7, "wood", 16, 32, 0.82);
  }

  function seedBlob(cx, cy, radius, resource, minAmount, maxAmount, density) {
    for (let y = 0; y < MAP_H; y += 1) {
      for (let x = 0; x < MAP_W; x += 1) {
        const dx = x - cx;
        const dy = y - cy;
        const dist = Math.sqrt(dx * dx + dy * dy);
        if (dist <= radius && rng() < density - dist * 0.055) {
          const tile = tileAt(x, y);
          tile.resource = resource;
          tile.amount = Math.floor(minAmount + rng() * (maxAmount - minAmount));
        }
      }
    }
  }

  function setupEvents() {
    window.addEventListener("resize", resize);
    window.addEventListener("keydown", (event) => {
      const key = event.key.toLowerCase();
      keys.add(key);
      const hot = buildModes.find((mode) => mode.key === event.key);
      if (hot) {
        setMode(hot.id);
        event.preventDefault();
      }
      if (key === "i") openModal("inventory");
      if (key === "c") openModal("craft");
      if (key === "q") openModal("quests");
      if (key === "s") openModal("shop");
      if (key === "e") gatherNearest();
      if (event.key === "Escape") {
        closeModal();
        closeAdventure();
      }
    });
    window.addEventListener("keyup", (event) => keys.delete(event.key.toLowerCase()));

    canvas.addEventListener("pointermove", (event) => {
      const world = screenToWorld(event.clientX, event.clientY);
      state.hover = { x: Math.floor(world.x), y: Math.floor(world.y) };
      if (!activeModal && els.adventureScreen.hidden) renderSelectionOnly();
    });

    canvas.addEventListener("pointerdown", (event) => {
      if (!els.modalBackdrop.hidden || !els.adventureScreen.hidden) return;
      const world = screenToWorld(event.clientX, event.clientY);
      const tile = tileAt(Math.floor(world.x), Math.floor(world.y));
      if (!tile) return;
      state.selected = { x: tile.x, y: tile.y };
      handleWorldClick(tile);
    });

    document.querySelectorAll("[data-modal]").forEach((button) => {
      button.addEventListener("click", () => openModal(button.dataset.modal));
    });
    els.profileButton.addEventListener("click", () => openModal("profile"));
    els.playButton.addEventListener("click", openAdventure);
    els.closeAdventure.addEventListener("click", closeAdventure);
    els.saveButton.addEventListener("click", () => {
      saveGame();
      toast("저장 완료");
    });
    els.modalClose.addEventListener("click", closeModal);
    els.modalBackdrop.addEventListener("click", (event) => {
      if (event.target === els.modalBackdrop) closeModal();
    });
    els.modalBody.addEventListener("click", handleModalAction);
    els.adventureCards.addEventListener("click", handleAdventureAction);
  }

  function resize() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * dpr);
    canvas.height = Math.floor(window.innerHeight * dpr);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    draw(performance.now());
  }

  function loop(time) {
    const dt = Math.min(0.05, (time - lastTime) / 1000 || 0);
    lastTime = time;
    update(dt);
    draw(time);
    requestAnimationFrame(loop);
  }

  function update(dt) {
    let dx = 0;
    let dy = 0;
    if (keys.has("w") || keys.has("arrowup")) dy -= 1;
    if (keys.has("s") || keys.has("arrowdown")) dy += 1;
    if (keys.has("a") || keys.has("arrowleft")) dx -= 1;
    if (keys.has("d") || keys.has("arrowright")) dx += 1;
    if (dx || dy) {
      const mag = Math.hypot(dx, dy) || 1;
      state.player.x = clamp(state.player.x + (dx / mag) * dt * 5.3, 1, MAP_W - 2);
      state.player.y = clamp(state.player.y + (dy / mag) * dt * 5.3, 1, MAP_H - 2);
      state.player.tx = state.player.x;
      state.player.ty = state.player.y;
    } else if (Math.hypot(state.player.tx - state.player.x, state.player.ty - state.player.y) > 0.05) {
      const mx = state.player.tx - state.player.x;
      const my = state.player.ty - state.player.y;
      const mag = Math.hypot(mx, my) || 1;
      const step = Math.min(dt * 4.2, mag);
      state.player.x += (mx / mag) * step;
      state.player.y += (my / mag) * step;
    }

    let changed = false;
    state.buildings.forEach((building) => {
      building.progress = (building.progress || 0) + dt * buildingRate(building);
      if (building.progress < 1) return;
      building.progress -= 1;
      if (building.type === "furnace") {
        changed = autoSmelt() || changed;
        return;
      }
      const tile = tileAt(building.x, building.y);
      if (!tile?.resource || tile.amount <= 0 || !isResourceUnlocked(tile.resource)) return;
      const output = resourceDefs[tile.resource].output;
      tile.amount -= 1;
      addItem(output, 1, false);
      addXp(Math.max(1, Math.floor(resourceDefs[tile.resource].xp / 3)), false);
      changed = true;
    });
    if (changed) renderAll(false);
  }

  function buildingRate(building) {
    if (building.type === "furnace") return 0.16 + state.buildings.filter((entry) => entry.type === "furnace").length * 0.015;
    return (resourceDefs[building.resource]?.rate || 0.08) * (building.power || 1);
  }

  function autoSmelt() {
    if (!hasFurnace()) return false;
    const recipe = smeltRecipes.find((entry) => canSmelt(entry, false));
    if (!recipe) return false;
    spend(recipe.recipe);
    addItem(recipe.output, 1, false);
    addXp(recipe.xp, false);
    return true;
  }

  function draw(time) {
    const w = window.innerWidth;
    const h = window.innerHeight;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, w, h);
    const sky = ctx.createLinearGradient(0, 0, 0, h);
    sky.addColorStop(0, "#9ee98f");
    sky.addColorStop(0.48, "#65c96f");
    sky.addColorStop(1, "#4faa64");
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, w, h);

    const cam = camera();
    ctx.save();
    ctx.translate(-cam.x, -cam.y);
    drawGround();
    drawDecor(time);
    drawResources(time);
    drawBuildings();
    drawPlayer(time);
    ctx.restore();

    const vignette = ctx.createRadialGradient(w * 0.52, h * 0.48, h * 0.12, w * 0.52, h * 0.48, h * 0.9);
    vignette.addColorStop(0, "rgba(255,255,255,0)");
    vignette.addColorStop(1, "rgba(39,62,35,0.28)");
    ctx.fillStyle = vignette;
    ctx.fillRect(0, 0, w, h);
  }

  function camera() {
    const x = state.player.x * TILE - window.innerWidth * 0.5;
    const y = state.player.y * TILE - window.innerHeight * 0.52;
    return {
      x: clamp(x, 0, MAP_W * TILE - window.innerWidth),
      y: clamp(y, 0, MAP_H * TILE - window.innerHeight),
    };
  }

  function drawGround() {
    for (let y = 0; y < MAP_H; y += 1) {
      for (let x = 0; x < MAP_W; x += 1) {
        const tile = tileAt(x, y);
        const road = roadAmount(x, y);
        const tint = (x * 17 + y * 31) % 7;
        if (road > 0) {
          ctx.fillStyle = road > 0.55 ? "#d7b273" : "#b7c66b";
        } else if (tile.ground === "soil") {
          ctx.fillStyle = tint > 3 ? "#75c869" : "#68be64";
        } else {
          ctx.fillStyle = tint > 4 ? "#82d875" : "#73cd6f";
        }
        ctx.fillRect(x * TILE, y * TILE, TILE, TILE);
        if (road <= 0) {
          ctx.fillStyle = "rgba(255,255,255,0.08)";
          ctx.fillRect(x * TILE + 3, y * TILE + 3, 7, 4);
        }
      }
    }
  }

  function roadAmount(x, y) {
    const main = 23 + Math.sin(x * 0.24) * 2.8;
    const branch = 18 + Math.sin((x + 4) * 0.18) * 2;
    const mainDist = Math.abs(y - main);
    const branchDist = x > 10 && x < 38 ? Math.abs(y - branch - (x - 18) * 0.12) : 99;
    if (mainDist < 1.4 || branchDist < 1.05) return 0.75;
    if (mainDist < 2.1 || branchDist < 1.65) return 0.35;
    return 0;
  }

  function drawDecor(time) {
    drawPond(9, 11, time);
    drawHouse(12, 20, "#fff1b6", "#e95d5d");
    drawHouse(15, 23, "#ffe5a4", "#f0794a");
    drawHouse(22, 14, "#dff4ff", "#4d8ee8");
    drawHouse(34, 23, "#fff0b0", "#e35268");
    drawHouse(40, 20, "#ffe4b9", "#d78538");
    drawTent(20, 22, "#ff6b7d");
    drawTent(28, 25, "#6bc4ff");
    drawSignpost(19, 20);
    drawSignpost(31, 22);
  }

  function drawPond(tx, ty, time) {
    const x = tx * TILE;
    const y = ty * TILE;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(30, 74, 76, 0.22)";
    ctx.beginPath();
    ctx.ellipse(0, 0, TILE * 2.6, TILE * 1.45, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#65cde2";
    ctx.beginPath();
    ctx.ellipse(0, 0, TILE * 2.4, TILE * 1.25, -0.18, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "rgba(255,255,255,0.38)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.ellipse(Math.sin(time / 900) * 5, -4, TILE * 1.2, TILE * 0.32, -0.18, 0, Math.PI * 2);
    ctx.stroke();
    ctx.restore();
  }

  function drawHouse(tx, ty, body, roof) {
    const x = tx * TILE;
    const y = ty * TILE;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(54, 36, 20, 0.22)";
    ctx.beginPath();
    ctx.ellipse(TILE * 0.5, TILE * 0.92, TILE * 0.58, TILE * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = body;
    ctx.strokeStyle = "rgba(91, 55, 30, 0.62)";
    ctx.lineWidth = 3;
    roundRect(7, 19, TILE - 2, TILE - 8, 5, true, true);
    ctx.fillStyle = roof;
    ctx.beginPath();
    ctx.moveTo(2, 21);
    ctx.lineTo(TILE * 0.55, 2);
    ctx.lineTo(TILE + 10, 21);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#7d5131";
    ctx.fillRect(19, 31, 10, 16);
    ctx.fillStyle = "#8bd6ff";
    ctx.fillRect(10, 28, 8, 7);
    ctx.fillRect(31, 27, 8, 8);
    ctx.restore();
  }

  function drawTent(tx, ty, color) {
    const x = tx * TILE;
    const y = ty * TILE;
    ctx.save();
    ctx.translate(x, y);
    ctx.fillStyle = "rgba(54, 36, 20, 0.2)";
    ctx.beginPath();
    ctx.ellipse(TILE * 0.5, TILE * 0.9, TILE * 0.56, TILE * 0.18, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = color;
    ctx.strokeStyle = "rgba(80, 42, 28, 0.58)";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(4, 42);
    ctx.lineTo(20, 8);
    ctx.lineTo(41, 42);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,255,255,0.52)";
    ctx.beginPath();
    ctx.moveTo(20, 10);
    ctx.lineTo(26, 42);
    ctx.lineTo(15, 42);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawSignpost(tx, ty) {
    const x = tx * TILE;
    const y = ty * TILE;
    ctx.fillStyle = "#7a4c2a";
    ctx.fillRect(x + 15, y + 18, 6, 27);
    ctx.fillStyle = "#ffe18a";
    ctx.strokeStyle = "rgba(80,42,24,0.55)";
    ctx.lineWidth = 2;
    roundRect(x + 4, y + 12, 29, 13, 4, true, true);
  }

  function drawResources(time) {
    for (let y = 0; y < MAP_H; y += 1) {
      for (let x = 0; x < MAP_W; x += 1) {
        const tile = tileAt(x, y);
        if (!tile.resource || tile.amount <= 0) continue;
        const cx = x * TILE + TILE / 2;
        const cy = y * TILE + TILE / 2;
        if (tile.resource === "wood") {
          drawTree(cx, cy, time, x + y);
        } else {
          drawOre(cx, cy, itemDefs[resourceDefs[tile.resource].output].color, tile.resource);
        }
      }
    }
  }

  function drawTree(cx, cy, time, phase) {
    const sway = Math.sin(time / 650 + phase) * 1.1;
    ctx.fillStyle = "rgba(55, 37, 20, 0.19)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 16, 15, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#765332";
    ctx.fillRect(cx - 4 + sway * 0.2, cy + 4, 8, 18);
    ctx.beginPath();
    ctx.arc(cx + sway, cy - 2, 15, 0, Math.PI * 2);
    ctx.fillStyle = "#94e46e";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx - 7 + sway, cy + 3, 10, 0, Math.PI * 2);
    ctx.arc(cx + 8 + sway, cy + 4, 10, 0, Math.PI * 2);
    ctx.fillStyle = "#5fb65f";
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.28)";
    ctx.beginPath();
    ctx.arc(cx - 5 + sway, cy - 8, 4, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawOre(cx, cy, color, resource) {
    ctx.fillStyle = "rgba(54,36,20,0.2)";
    ctx.beginPath();
    ctx.ellipse(cx, cy + 10, 16, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    const count = resource === "diamond" ? 4 : 5;
    for (let i = 0; i < count; i += 1) {
      const angle = (i / count) * Math.PI * 2;
      const px = cx + Math.cos(angle) * (5 + (i % 2) * 4);
      const py = cy + Math.sin(angle) * 4;
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(px, py, resource === "diamond" ? 5 : 6, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = "rgba(58,37,26,0.34)";
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.fillStyle = "rgba(255,255,255,0.34)";
      ctx.beginPath();
      ctx.arc(px - 2, py - 2, 2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawBuildings() {
    state.buildings.forEach((building) => {
      const x = building.x * TILE;
      const y = building.y * TILE;
      ctx.fillStyle = "rgba(54,36,20,0.24)";
      ctx.beginPath();
      ctx.ellipse(x + TILE / 2, y + 29, 18, 8, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = building.type === "furnace" ? "#8d503a" : building.type === "miner" ? "#3f6ca9" : "#4ba956";
      ctx.strokeStyle = "rgba(71,42,26,0.62)";
      ctx.lineWidth = 3;
      roundRect(x + 4, y + 7, TILE - 8, TILE - 11, 6, true, true);
      ctx.fillStyle = "rgba(255,255,255,0.24)";
      roundRect(x + 8, y + 10, TILE - 16, 7, 4, true, false);
      ctx.fillStyle = building.type === "furnace" ? "#ffb05a" : "#edf8ff";
      const width = clamp((building.progress || 0) * (TILE - 14), 0, TILE - 14);
      roundRect(x + 7, y + TILE - 9, width, 5, 3, true, false);
    });
  }

  function drawPlayer(time) {
    const px = state.player.x * TILE;
    const py = state.player.y * TILE;
    ctx.fillStyle = "rgba(54,36,20,0.28)";
    ctx.beginPath();
    ctx.ellipse(px, py + 14, 15, 7, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = "#78e6ce";
    ctx.beginPath();
    ctx.arc(px, py + Math.sin(time / 180) * 1.2, 12, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#fff8d7";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.fillStyle = "#15323d";
    ctx.fillRect(px - 6, py - 3, 4, 4);
    ctx.fillRect(px + 2, py - 3, 4, 4);
    ctx.fillStyle = "#ffffff";
    ctx.font = "900 10px sans-serif";
    ctx.textAlign = "center";
    ctx.fillText("YOU", px, py - 18);
  }

  function roundRect(x, y, w, h, r, fill, stroke) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    if (fill) ctx.fill();
    if (stroke) ctx.stroke();
  }

  function screenToWorld(x, y) {
    const cam = camera();
    return { x: (x + cam.x) / TILE, y: (y + cam.y) / TILE };
  }

  function tileAt(x, y) {
    if (x < 0 || y < 0 || x >= MAP_W || y >= MAP_H) return null;
    return state.map[y][x];
  }

  function buildingAt(x, y) {
    return state.buildings.find((building) => building.x === x && building.y === y);
  }

  function handleWorldClick(tile) {
    if (state.mode === "gather") {
      if (distanceToPlayer(tile) > 4.5) {
        state.player.tx = tile.x + 0.5;
        state.player.ty = tile.y + 0.5;
        toast("목표 지점으로 이동");
        return;
      }
      gatherTile(tile);
      return;
    }
    if (state.mode === "erase") {
      eraseBuilding(tile);
      return;
    }
    placeBuilding(state.mode, tile);
  }

  function distanceToPlayer(tile) {
    return Math.hypot(tile.x + 0.5 - state.player.x, tile.y + 0.5 - state.player.y);
  }

  function gatherNearest() {
    let best = null;
    let bestDistance = Infinity;
    RESOURCES.forEach((resource) => {
      state.map.flat().forEach((tile) => {
        if (tile.resource !== resource || tile.amount <= 0) return;
        const dist = distanceToPlayer(tile);
        if (dist < bestDistance && dist <= 4.5) {
          best = tile;
          bestDistance = dist;
        }
      });
    });
    if (best) gatherTile(best);
  }

  function gatherTile(tile) {
    if (!tile.resource || tile.amount <= 0) {
      toast("자원 없음");
      return;
    }
    if (!isResourceUnlocked(tile.resource)) {
      toast(lockReason(tile.resource));
      return;
    }
    const def = resourceDefs[tile.resource];
    const tool = toolDefs[state.tools[def.toolType]];
    const amount = Math.max(1, Math.floor(def.yield * tool.power + 0.55));
    const gained = Math.min(amount, tile.amount);
    tile.amount -= gained;
    addItem(def.output, gained);
    addXp(def.xp * gained);
    if (def.output === "wood" && !state.systems.crafting) {
      state.systems.crafting = true;
      state.systems.mining = true;
      toast("채굴/제작 시스템 해금");
    }
    if (def.output === "coal" && !state.systems.coalFuel) {
      state.systems.coalFuel = true;
      state.systems.furnace = true;
      toast("석탄 연료와 용광로 제작 해금");
    }
    toast(`${itemDefs[def.output].name} +${gained}`);
    renderAll();
  }

  function isResourceUnlocked(resource) {
    const def = resourceDefs[resource];
    if (resource === "wood") return true;
    if (!state.systems.mining) return false;
    if (def.level && levelInfo().level < def.level) return false;
    const tool = toolDefs[state.tools[def.toolType]];
    return tool.tier >= def.requiredTier;
  }

  function lockReason(resource) {
    const def = resourceDefs[resource];
    if (resource !== "wood" && !state.systems.mining) return "첫 나무 필요";
    if (def.level && levelInfo().level < def.level) return `Lv.${def.level} 필요`;
    const tool = toolDefs[state.tools[def.toolType]];
    if (tool.tier < def.requiredTier) return `${def.toolType === "axe" ? "도끼" : "곡괭이"} T${def.requiredTier} 필요`;
    return "잠김";
  }

  function placeBuilding(type, tile) {
    const recipe = buildingRecipes.find((entry) => entry.id === type);
    if (!recipe) return;
    if (distanceToPlayer(tile) > 5.5) {
      toast("너무 멀리 있음");
      return;
    }
    if ((state.inventory[type] || 0) <= 0) {
      openModal("craft");
      toast(`${recipe.name} 제작 필요`);
      return;
    }
    if (buildingAt(tile.x, tile.y)) {
      toast("이미 설비 있음");
      return;
    }
    if (type === "lumberjack" && tile.resource !== "wood") {
      toast("나무 위에 배치");
      return;
    }
    if (type === "miner" && (!tile.resource || tile.resource === "wood")) {
      toast("광물 위에 배치");
      return;
    }
    if (type === "furnace" && tile.resource) {
      toast("빈 땅에 배치");
      return;
    }
    state.inventory[type] -= 1;
    const toolId = type === "lumberjack" ? state.tools.axe : type === "miner" ? state.tools.pickaxe : "";
    const building = {
      id: `${type}-${Date.now()}-${Math.random().toString(16).slice(2)}`,
      type,
      resource: tile.resource,
      x: tile.x,
      y: tile.y,
      tool: toolId,
      power: toolId ? toolDefs[toolId].power : 1,
      progress: 0,
    };
    state.buildings.push(building);
    if (type === "furnace") state.systems.furnace = true;
    toast(`${recipe.name} 배치`);
    renderAll();
  }

  function eraseBuilding(tile) {
    const index = state.buildings.findIndex((building) => building.x === tile.x && building.y === tile.y);
    if (index === -1) {
      toast("철거할 설비 없음");
      return;
    }
    const [building] = state.buildings.splice(index, 1);
    state.inventory[building.type] = (state.inventory[building.type] || 0) + 1;
    toast(`${itemDefs[building.type].name} 회수`);
    renderAll();
  }

  function setMode(mode) {
    state.mode = mode;
    renderDock();
  }

  function renderDock() {
    els.buildDock.innerHTML = buildModes
      .map(
        (mode) => `<button type="button" class="${state.mode === mode.id ? "active" : ""}" data-mode="${mode.id}" title="${mode.name}">
          <span class="dock-icon ${mode.icon}" aria-hidden="true"></span>
          <span>${mode.name}</span>
        </button>`,
      )
      .join("");
    els.buildDock.querySelectorAll("[data-mode]").forEach((button) => {
      button.addEventListener("click", () => setMode(button.dataset.mode));
    });
  }

  function renderAll(includeModal = true) {
    renderHud();
    renderQuestStack();
    renderDock();
    if (includeModal && activeModal) renderCurrentModal();
    if (!els.adventureScreen.hidden) renderAdventure();
  }

  function renderHud() {
    const info = levelInfo();
    els.playerId.textContent = state.id;
    els.playerLevel.textContent = `Lv.${info.level}`;
    els.xpText.textContent = `${info.current}/${info.needed} XP`;
    els.xpFill.style.width = `${info.pct}%`;
    els.goldAmount.textContent = `${state.gold.toLocaleString()}G`;
    els.energyAmount.textContent = `${state.energy}/${state.maxEnergy}`;
  }

  function renderQuestStack() {
    const active = state.quests.filter((quest) => !quest.claimed).slice(0, 3);
    els.questStack.innerHTML = active
      .map((quest) => {
        const def = questDefs[quest.index];
        const pct = questProgress(def);
        return `<button class="quest-badge" type="button" data-modal="quests">
          <span class="badge-icon" aria-hidden="true"></span>
          <strong>${def.title}</strong>
          <small>${Math.floor(pct)}%</small>
        </button>`;
      })
      .join("");
    els.questStack.querySelectorAll("[data-modal]").forEach((button) => {
      button.addEventListener("click", () => openModal(button.dataset.modal));
    });
  }

  function renderSelectionOnly() {
    if (activeModal === "profile") renderCurrentModal();
  }

  function openModal(type) {
    activeModal = type;
    renderCurrentModal();
    els.modalBackdrop.hidden = false;
  }

  function closeModal() {
    activeModal = "";
    els.modalBackdrop.hidden = true;
  }

  function renderCurrentModal() {
    const renderers = {
      inventory: renderInventoryModal,
      craft: renderCraftModal,
      shop: renderShopModal,
      quests: renderQuestModal,
      profile: renderProfileModal,
    };
    (renderers[activeModal] || renderInventoryModal)();
  }

  function renderInventoryModal() {
    els.modalEyebrow.textContent = "BAG";
    els.modalTitle.textContent = "인벤토리";
    const itemCards = Object.keys(itemDefs)
      .map((id) => {
        const def = itemDefs[id];
        const count = state.inventory[id] || 0;
        return `<article class="item-card">
          <div class="item-swatch" style="--swatch:${def.color}"></div>
          <strong>${def.name}</strong>
          <span>${count.toLocaleString()}개</span>
        </article>`;
      })
      .join("");
    const toolCards = ["axe", "pickaxe"]
      .map((type) => {
        const tool = toolDefs[state.tools[type]];
        return `<article class="profile-stat">
          <strong>${tool.name}</strong>
          <span>T${tool.tier} · 성능 ${tool.power.toFixed(2)} · ${tool.note}</span>
        </article>`;
      })
      .join("");
    els.modalBody.innerHTML = `
      <div class="section-title">자원과 설비 <span>${inventoryCount()}개</span></div>
      <div class="modal-grid">${itemCards}</div>
      <div class="section-title">장비 <span>기본도구 무한 내구도</span></div>
      <div class="profile-grid">${toolCards}</div>`;
  }

  function renderCraftModal() {
    els.modalEyebrow.textContent = "WORKSHOP";
    els.modalTitle.textContent = "제작창";
    if (!state.systems.crafting) {
      els.modalBody.innerHTML = `<article class="selected-card" style="padding:18px">
        <strong>제작 잠김</strong>
        <p class="muted">나무를 하나 얻으면 제작창이 활성화됩니다.</p>
      </article>`;
      return;
    }
    const toolIds = ["stoneAxe", "copperAxe", "ironAxe", "stonePickaxe", "copperPickaxe", "ironPickaxe"];
    const toolCards = toolIds.map(renderToolRecipe).join("");
    const buildingCards = buildingRecipes.map(renderBuildingRecipe).join("");
    const smeltCards = smeltRecipes.map(renderSmeltRecipe).join("");
    els.modalBody.innerHTML = `
      <div class="section-title">도구 제작 <span>${toolDefs[state.tools.axe].name} / ${toolDefs[state.tools.pickaxe].name}</span></div>
      <div class="recipe-grid">${toolCards}</div>
      <div class="section-title">설비 제작 <span>제작 후 맵에 배치</span></div>
      <div class="recipe-grid">${buildingCards}</div>
      <div class="section-title">용광로 재련 <span>${hasFurnace() ? "가동 가능" : "용광로 필요"}</span></div>
      <div class="recipe-grid">${smeltCards}</div>`;
  }

  function renderToolRecipe(id) {
    const tool = toolDefs[id];
    const available = canCraftTool(id);
    const owned = toolDefs[state.tools[tool.type]].tier >= tool.tier;
    const label = owned ? "보유중" : available ? "제작" : toolLockReason(id);
    return `<article class="recipe-card">
      <strong>${tool.name}</strong>
      <span>T${tool.tier} · 성능 ${tool.power.toFixed(2)} · ${tool.note}</span>
      <div class="cost-line">${costChips(tool.recipe)}</div>
      <button class="game-button" type="button" data-action="craft-tool" data-id="${id}" ${available && !owned ? "" : "disabled"}>${label}</button>
    </article>`;
  }

  function renderBuildingRecipe(recipe) {
    const available = canAfford(recipe.recipe);
    return `<article class="recipe-card">
      <strong>${recipe.name}</strong>
      <span>${recipe.note}</span>
      <div class="cost-line">${costChips(recipe.recipe)}</div>
      <button class="game-button" type="button" data-action="craft-building" data-id="${recipe.id}" ${available ? "" : "disabled"}>제작</button>
    </article>`;
  }

  function renderSmeltRecipe(recipe) {
    const available = canSmelt(recipe);
    return `<article class="recipe-card">
      <strong>${recipe.name}</strong>
      <span>${itemDefs[recipe.input].name}을 재련</span>
      <div class="cost-line">${costChips(recipe.recipe)}</div>
      <button class="game-button" type="button" data-action="smelt" data-id="${recipe.id}" ${available ? "" : "disabled"}>${hasFurnace() ? "재련" : "용광로 필요"}</button>
    </article>`;
  }

  function renderShopModal() {
    els.modalEyebrow.textContent = "MARKET";
    els.modalTitle.textContent = "상점";
    const cards = Object.entries(itemDefs)
      .filter(([, def]) => def.price)
      .map(([id, def]) => {
        const count = state.inventory[id] || 0;
        return `<article class="shop-card">
          <div class="item-swatch" style="--swatch:${def.color}"></div>
          <strong>${def.name}</strong>
          <span>보유 ${count.toLocaleString()}개 · 판매가 ${def.price}G</span>
          <div class="button-row" style="margin-top:12px">
            <button class="game-button sell" type="button" data-action="sell-one" data-id="${id}" ${count ? "" : "disabled"}>1개 판매</button>
            <button class="game-button secondary" type="button" data-action="sell-all" data-id="${id}" ${count ? "" : "disabled"}>전체 판매</button>
          </div>
        </article>`;
      })
      .join("");
    els.modalBody.innerHTML = `
      <div class="section-title">보유 재화 <span>${state.gold.toLocaleString()}G</span></div>
      <div class="shop-grid">${cards}</div>`;
  }

  function renderQuestModal() {
    els.modalEyebrow.textContent = "QUEST";
    els.modalTitle.textContent = "퀘스트";
    const cards = state.quests
      .map((quest) => {
        const def = questDefs[quest.index];
        const complete = canAfford(def.req);
        const pct = questProgress(def);
        return `<article class="quest-card">
          <strong>${quest.claimed ? "완료: " : ""}${def.title}</strong>
          <span>보상 ${def.reward.gold}G · ${def.reward.xp}XP</span>
          <div class="cost-line">${costChips(def.req)}</div>
          <div class="progress-bar"><i style="width:${pct}%"></i></div>
          <button class="game-button" type="button" data-action="claim-quest" data-index="${quest.index}" ${complete && !quest.claimed ? "" : "disabled"}>${quest.claimed ? "수령 완료" : "보상 받기"}</button>
        </article>`;
      })
      .join("");
    els.modalBody.innerHTML = `<div class="quest-grid">${cards}</div>`;
  }

  function renderProfileModal() {
    els.modalEyebrow.textContent = "PROFILE";
    els.modalTitle.textContent = "프로필";
    const info = levelInfo();
    const selected = state.selected ? tileAt(state.selected.x, state.selected.y) : null;
    const selectedText = selected?.resource
      ? `${resourceDefs[selected.resource].name} · 매장량 ${selected.amount}`
      : selected
        ? `빈 땅 · ${selected.x}, ${selected.y}`
        : "선택 없음";
    els.modalBody.innerHTML = `
      <div class="profile-grid">
        <article class="profile-stat"><strong>${state.id}</strong><span>플레이어 ID</span></article>
        <article class="profile-stat"><strong>Lv.${info.level}</strong><span>${info.current}/${info.needed} XP</span><div class="progress-bar"><i style="width:${info.pct}%"></i></div></article>
        <article class="profile-stat"><strong>${state.gold.toLocaleString()}G</strong><span>상점 판매 재화</span></article>
        <article class="profile-stat"><strong>${state.energy}/${state.maxEnergy}</strong><span>모험 에너지</span></article>
        <article class="profile-stat"><strong>${state.buildings.length}</strong><span>배치 설비</span></article>
        <article class="profile-stat"><strong>${selectedText}</strong><span>선택 타일</span></article>
      </div>`;
  }

  function openAdventure() {
    closeModal();
    renderAdventure();
    els.adventureScreen.hidden = false;
  }

  function closeAdventure() {
    els.adventureScreen.hidden = true;
  }

  function renderAdventure() {
    els.adventureGold.textContent = `${state.gold.toLocaleString()}G`;
    els.adventureEnergy.textContent = `${state.energy}/${state.maxEnergy}`;
    els.adventureSubtitle.textContent = `보스 HP ${state.adventure.bossHp}/${state.adventure.bossMax}`;
    els.adventureCards.innerHTML = adventureDefs.map(renderAdventureCard).join("");
  }

  function renderAdventureCard(def) {
    const level = levelInfo().level;
    const locked = level < def.level;
    const noEnergy = state.energy < def.cost;
    const disabled = locked || noEnergy || (def.id === "bounty" && state.adventure.bountyLeft <= 0);
    const progress = def.id === "boss" ? clamp((state.adventure.bossHp / state.adventure.bossMax) * 100, 0, 100) : def.id === "bounty" ? (state.adventure.bountyLeft / 3) * 100 : clamp((state.adventure.worldRuns % 5) * 20, 0, 100);
    const label = locked ? `Lv.${def.level} 필요` : noEnergy ? "에너지 부족" : def.id === "bounty" && state.adventure.bountyLeft <= 0 ? "오늘 완료" : "입장";
    return `<article class="adventure-card ${def.cardClass}">
      <h3>${def.title}</h3>
      <p>${def.desc}</p>
      <div class="reward-line">
        <span class="chip">${def.cost} 에너지</span>
        <span class="chip">${def.rewards.gold}G</span>
        <span class="chip">${def.rewards.xp}XP</span>
      </div>
      <div class="progress-bar"><i style="width:${progress}%"></i></div>
      <button class="game-button ${def.id === "boss" ? "danger" : ""}" type="button" data-adventure="${def.id}" ${disabled ? "disabled" : ""}>${label}</button>
    </article>`;
  }

  function handleModalAction(event) {
    const button = event.target.closest("[data-action]");
    if (!button) return;
    const action = button.dataset.action;
    const id = button.dataset.id;
    if (action === "craft-tool") craftTool(id);
    if (action === "craft-building") craftBuilding(id);
    if (action === "smelt") smelt(id);
    if (action === "sell-one") sellItem(id, 1);
    if (action === "sell-all") sellItem(id, state.inventory[id] || 0);
    if (action === "claim-quest") claimQuest(Number(button.dataset.index));
  }

  function handleAdventureAction(event) {
    const button = event.target.closest("[data-adventure]");
    if (!button) return;
    runAdventure(button.dataset.adventure);
  }

  function craftTool(id) {
    const tool = toolDefs[id];
    if (!tool || !canCraftTool(id)) return;
    const owned = toolDefs[state.tools[tool.type]].tier >= tool.tier;
    if (owned) return;
    spend(tool.recipe);
    state.tools[tool.type] = id;
    addXp(22);
    toast(`${tool.name} 제작`);
    renderAll();
  }

  function craftBuilding(id) {
    const recipe = buildingRecipes.find((entry) => entry.id === id);
    if (!recipe || !canAfford(recipe.recipe)) return;
    spend(recipe.recipe);
    state.inventory[id] = (state.inventory[id] || 0) + 1;
    addXp(18);
    toast(`${recipe.name} 제작`);
    renderAll();
  }

  function smelt(id) {
    const recipe = smeltRecipes.find((entry) => entry.id === id);
    if (!recipe || !canSmelt(recipe)) return;
    spend(recipe.recipe);
    addItem(recipe.output, 1);
    addXp(recipe.xp);
    toast(`${recipe.name} +1`);
    renderAll();
  }

  function sellItem(id, amount) {
    const def = itemDefs[id];
    const count = state.inventory[id] || 0;
    const sold = Math.min(amount, count);
    if (!def?.price || sold <= 0) return;
    state.inventory[id] -= sold;
    state.gold += sold * def.price;
    toast(`${def.name} 판매 +${sold * def.price}G`);
    renderAll();
  }

  function claimQuest(index) {
    const quest = state.quests.find((entry) => entry.index === index);
    const def = questDefs[index];
    if (!quest || !def || quest.claimed || !canAfford(def.req)) return;
    spend(def.req);
    quest.claimed = true;
    state.gold += def.reward.gold;
    addXp(def.reward.xp);
    toast(`퀘스트 완료 +${def.reward.gold}G`);
    renderAll();
  }

  function runAdventure(id) {
    const def = adventureDefs.find((entry) => entry.id === id);
    if (!def) return;
    if (levelInfo().level < def.level || state.energy < def.cost) return;
    if (id === "bounty" && state.adventure.bountyLeft <= 0) return;
    state.energy -= def.cost;
    const rewards = cloneRewards(def.rewards);
    if (id === "world") {
      state.adventure.worldRuns += 1;
      if (levelInfo().level >= 2) rewards.items.copperOre = (rewards.items.copperOre || 0) + 2;
      if (state.adventure.worldRuns % 5 === 0) rewards.items.diamond = (rewards.items.diamond || 0) + 1;
    }
    if (id === "boss") {
      const damage = Math.floor(34 + levelInfo().level * 10 + toolDefs[state.tools.pickaxe].power * 8);
      state.adventure.bossHp -= damage;
      toast(`보스 피해 ${damage}`);
      if (state.adventure.bossHp <= 0) {
        rewards.gold += 240;
        rewards.xp += 115;
        rewards.items.ironOre = (rewards.items.ironOre || 0) + 6;
        rewards.items.diamond = (rewards.items.diamond || 0) + 1;
        state.adventure.bossMax += 55;
        state.adventure.bossHp = state.adventure.bossMax;
      }
    }
    if (id === "bounty") {
      state.adventure.bountyLeft -= 1;
      if (levelInfo().level >= 3) rewards.items.goldOre = (rewards.items.goldOre || 0) + 2;
    }
    applyRewards(rewards);
    toast(`${def.title} 보상 획득`);
    renderAll();
    saveGame();
  }

  function cloneRewards(rewards) {
    return {
      gold: rewards.gold || 0,
      xp: rewards.xp || 0,
      items: { ...(rewards.items || {}) },
    };
  }

  function applyRewards(rewards) {
    state.gold += rewards.gold || 0;
    Object.entries(rewards.items || {}).forEach(([id, amount]) => addItem(id, amount, false));
    addXp(rewards.xp || 0);
  }

  function canCraftTool(id) {
    const tool = toolDefs[id];
    if (!tool) return false;
    if (tool.level && levelInfo().level < tool.level) return false;
    const required = toolDefs[tool.requiresTool];
    if (required && toolDefs[state.tools[tool.type]].tier < required.tier) return false;
    return canAfford(tool.recipe);
  }

  function toolLockReason(id) {
    const tool = toolDefs[id];
    if (tool.level && levelInfo().level < tool.level) return `Lv.${tool.level} 필요`;
    const required = toolDefs[tool.requiresTool];
    if (required && toolDefs[state.tools[tool.type]].tier < required.tier) return `${required.name} 필요`;
    return "재료 부족";
  }

  function canSmelt(recipe, checkFurnace = true) {
    if (recipe.level && levelInfo().level < recipe.level) return false;
    if (checkFurnace && !hasFurnace()) return false;
    return canAfford(recipe.recipe);
  }

  function hasFurnace() {
    return (state.inventory.furnace || 0) > 0 || state.buildings.some((building) => building.type === "furnace");
  }

  function canAfford(recipe = {}) {
    return Object.entries(recipe).every(([id, count]) => (state.inventory[id] || 0) >= count);
  }

  function spend(recipe = {}) {
    Object.entries(recipe).forEach(([id, count]) => {
      state.inventory[id] = Math.max(0, (state.inventory[id] || 0) - count);
    });
  }

  function addItem(id, amount, rerender = true) {
    state.inventory[id] = (state.inventory[id] || 0) + amount;
    if (rerender) renderAll();
  }

  function addXp(amount, showToast = true) {
    const before = levelInfo().level;
    state.xp += Math.max(0, Math.floor(amount));
    const after = levelInfo().level;
    if (after > before && showToast) {
      toast(`레벨 업 Lv.${after}`);
    }
  }

  function costChips(recipe = {}) {
    return Object.entries(recipe)
      .map(([id, count]) => {
        const have = state.inventory[id] || 0;
        return `<span class="chip ${have < count ? "missing" : ""}">${itemDefs[id].name} ${have}/${count}</span>`;
      })
      .join("");
  }

  function questProgress(def) {
    const entries = Object.entries(def.req);
    if (!entries.length) return 100;
    const total = entries.reduce((sum, [id, count]) => sum + clamp((state.inventory[id] || 0) / count, 0, 1), 0);
    return clamp((total / entries.length) * 100, 0, 100);
  }

  function inventoryCount() {
    return Object.values(state.inventory).reduce((sum, value) => sum + value, 0);
  }

  function itemName(id) {
    return itemDefs[id]?.name || id;
  }

  function toast(message) {
    const node = document.createElement("div");
    node.className = "toast";
    node.textContent = message;
    els.toastStack.prepend(node);
    window.setTimeout(() => node.remove(), 2600);
    while (els.toastStack.children.length > 4) els.toastStack.lastElementChild.remove();
  }

  function saveGame() {
    const data = {
      id: state.id,
      xp: state.xp,
      gold: state.gold,
      energy: state.energy,
      maxEnergy: state.maxEnergy,
      systems: state.systems,
      inventory: state.inventory,
      tools: state.tools,
      quests: state.quests,
      adventure: state.adventure,
      buildings: state.buildings,
      player: state.player,
      map: state.map.map((row) => row.map((tile) => ({ resource: tile.resource, amount: tile.amount, ground: tile.ground }))),
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(data));
  }

  function loadGame() {
    try {
      const raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return;
      const data = JSON.parse(raw);
      state.id = data.id || state.id;
      state.xp = Number(data.xp || 0);
      state.gold = Number(data.gold || 120);
      state.energy = Number(data.energy || 70);
      state.maxEnergy = Number(data.maxEnergy || 70);
      state.systems = { ...state.systems, ...(data.systems || {}) };
      state.inventory = { ...state.inventory, ...(data.inventory || {}) };
      state.tools = { ...state.tools, ...(data.tools || {}) };
      state.quests = Array.isArray(data.quests) ? data.quests : state.quests;
      state.adventure = { ...state.adventure, ...(data.adventure || {}) };
      state.buildings = Array.isArray(data.buildings) ? data.buildings : [];
      state.player = { ...state.player, ...(data.player || {}) };
      if (Array.isArray(data.map) && data.map.length === MAP_H) {
        data.map.forEach((row, y) => {
          if (!Array.isArray(row) || row.length !== MAP_W) return;
          row.forEach((saved, x) => {
            state.map[y][x].resource = saved.resource || null;
            state.map[y][x].amount = Number(saved.amount || 0);
            state.map[y][x].ground = saved.ground || state.map[y][x].ground;
          });
        });
      }
    } catch (error) {
      console.warn("Save load failed", error);
    }
  }

  init();
})();
