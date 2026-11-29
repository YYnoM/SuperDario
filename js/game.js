/**
 * Super Dario — 60fps HTML5 Canvas Retro Platformer Engine.
 */
(function () {
  const canvas = document.getElementById("gameCanvas");
  const ctx = canvas.getContext("2d");
  ctx.imageSmoothingEnabled = false;

  const hudBrand = document.getElementById("hud-brand");
  const hudItemLabel = document.getElementById("hud-item-label");
  const hudBalls = document.getElementById("hud-balls");
  const hudStage = document.getElementById("hud-stage");
  const hudCoins = document.getElementById("hud-coins");
  const hudScore = document.getElementById("hud-score");
  const hudTime = document.getElementById("hud-time");
  const btnSelect = document.getElementById("btn-select");
  const btnMute = document.getElementById("btn-mute");
  const btnRestart = document.getElementById("btn-restart");
  const btnLang = document.getElementById("btn-lang");
  const touchControls = document.getElementById("touch-controls");
  const dpadMove = document.getElementById("dpad-move");
  const btnTouchLeft = document.getElementById("touch-left");
  const btnTouchRight = document.getElementById("touch-right");
  const btnTouchJump = document.getElementById("touch-jump");
  const i18n = window.SuperDarioI18n;

  const audio = new RetroAudio();
  const VIEW_W = 960;
  const VIEW_H = 540;
  const GRAVITY = 1480;
  const TOTAL_LEVELS = window.SUPER_DARIO_TOTAL_LEVELS || 3;
  const FONT_DISPLAY = "'Courier New', 'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', Impact, sans-serif";
  const FONT_UI = "'Courier New', Consolas, 'Microsoft YaHei', 'PingFang SC', 'Noto Sans SC', monospace, sans-serif";

  const CHARACTERS = {
    dario: {
      id: "dario",
      name: "Dari00",
      hudBrand: "DARI00",
      itemLabel: "BALLS",
      accent: "#FFD43B",
      flagKey: "flag_pole_ant",
    },
    altman: {
      id: "altman",
      name: "Ram Altman",
      hudBrand: "RAM ALTMAN",
      itemLabel: "RAM",
      accent: "#47F59A",
      flagKey: "flag_pole_ram",
    },
    alice: {
      id: "alice",
      name: "Alice Huang",
      hudBrand: "ALICE HUANG",
      itemLabel: "GPU",
      accent: "#76B900",
      flagKey: "flag_pole_gpu",
    },
  };
  const CHAR_ORDER = ["dario", "altman", "alice"];

  const SELECT_CARDS = {
    dario: { x: 68, y: 112, w: 256, h: 244 },
    altman: { x: 352, y: 112, w: 256, h: 244 },
    alice: { x: 636, y: 112, w: 256, h: 244 },
    diffPills: [
      { id: "easy", x: 328, y: 372, w: 92, h: 40, accent: "#47F59A" },
      { id: "normal", x: 434, y: 372, w: 92, h: 40, accent: "#FFD43B" },
      { id: "hard", x: 540, y: 372, w: 92, h: 40, accent: "#FF5252" },
    ],
    startBtn: { x: 340, y: 432, w: 280, h: 54 },
  };

  const ASSET_PATHS = {};
  const GAME_KEYS = [
    "dario_angry_idle", "dario_angry_stride", "dario_angry_jump",
    "dario_glow_idle", "dario_glow_stride", "dario_glow_jump",
    "dario_jojo_idle", "dario_jojo_stride", "dario_jojo_jump", "sam_stride", "alice_stride",
    "dario_knight_squish", "dario_hurt_knight",
    "dario_eat1", "dario_eat2", "dario_eat_hat1", "dario_eat_hat2", "dario_eat_knight1", "dario_eat_knight2",
    "dario_hurt1", "dario_hurt2", "dario_hurt_hat1", "dario_hurt_hat2",
    "dario_death1", "dario_death2", "dario_death3", "dario_death4",
    "item_oval1", "item_oval2", "item_oval3", "hud_oval",
    "whale_walk1", "whale_walk2", "whale_squish", "whale_headbutt",
    "flag_pole_ant", "flag_pole_ram", "flag_pole_gpu",
    "tile_ground", "tile_brick", "tile_question", "tile_empty", "tile_coin", "tile_pipe",
    "bg_cloud", "bg_hill", "bg_bush",
  ];
  for (const k of GAME_KEYS) ASSET_PATHS[k] = `assets/game/${k}.png`;
  for (const k of ["mage_hat", "shooter_curls", "ban_envelope"]) ASSET_PATHS[k] = `assets/game/${k}.png`;

  const SAM_ASSETS = {
    sam_idle: "idle.png",
    sam_jump: "jump.png",
    sam_collect_ram: "collect_ram.png",
    sam_hurt_air: "hurt_air.png",
    sam_ram_6_flight: "ram_6_flight.png",
    sam_ram_item: "ram_item.png",
    sam_death1: "death_roll_1.png",
    sam_death2: "death_roll_2.png",
    sam_death3: "death_roll_3.png",
    sam_death4: "death_roll_4.png",
  };
  for (const [k, f] of Object.entries(SAM_ASSETS)) ASSET_PATHS[k] = `assets/sprites/RAM/${f}`;

  const CRAB_ASSETS = {
    crab_idle: "idle.png",
    crab_walk1: "walk_1.png",
    crab_walk2: "walk_2.png",
    crab_windup: "pinch_windup.png",
    crab_strike: "pinch_strike.png",
    crab_recover: "pinch_recover.png",
  };
  for (const [k, f] of Object.entries(CRAB_ASSETS)) ASSET_PATHS[k] = `assets/sprites/CRAB/${f}`;

  const ALICE_ASSETS = {
    alice_idle: "idle.png",
    alice_jump: "jump.png",
    alice_collect_gpu: "collect_gpu.png",
    alice_hurt_air: "hurt_air.png",
    alice_gpu_item: "gpu_item.png",
    alice_hover1: "gpu3_rtx5090_hover_1.png",
    alice_hover2: "gpu3_rtx5090_hover_2.png",
    alice_flight1: "gpu6_b300_flight_1.png",
    alice_flight2: "gpu6_b300_flight_2.png",
    alice_dissolve: "jacket_dissolve.png",
  };
  for (const [k, f] of Object.entries(ALICE_ASSETS)) ASSET_PATHS[k] = `assets/sprites/RTX/${f}`;
  for (let i = 1; i <= 6; i++) ASSET_PATHS[`alice_fall${i}`] = `assets/sprites/RTX/fall_${i}.png`;

  const SPY_ASSETS = {
    spy_idle: "idle.png",
    spy_walk1: "walk_1.png",
    spy_walk2: "walk_2.png",
    spy_listen: "listen.png",
    spy_windup: "bag_windup.png",
    spy_strike: "bag_strike.png",
  };
  for (const [k, f] of Object.entries(SPY_ASSETS)) ASSET_PATHS[k] = `assets/sprites/executive_spy/${f}`;

  const assets = {};
  const assetKeys = Object.keys(ASSET_PATHS);
  let assetsLoaded = 0;
  const cleanFlags = {};
  let flagOrbCanvas = null;
  let flagPedestalCanvas = null;

  function makeOffscreenCrop(img, sx, sy, sw, sh) {
    const c = document.createElement("canvas");
    c.width = sw;
    c.height = sh;
    c.getContext("2d").drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
    return c;
  }

  const strideFrameCount = 12;
  const dissolveDuration = 1.1;
  const animationFrames = {};

  function unpackAnimation(key, columns, rows) {
    const sheet = assets[key];
    if (!sheet.naturalWidth) return;
    const w = sheet.width / columns, h = sheet.height / rows;
    animationFrames[key] = Array.from({ length: columns * rows }, (_, i) =>
      makeOffscreenCrop(sheet, i % columns * w, Math.floor(i / columns) * h, w, h));
  }

  function strideImage(prefix) {
    const index = Math.floor(player.walkAnim * strideFrameCount) % strideFrameCount;
    return animationFrames[prefix + "_stride"]?.[index] || assets[prefix + "_idle"];
  }

  function stripSkyFringe(c) {
    const cctx = c.getContext("2d");
    try {
      const imgData = cctx.getImageData(0, 0, c.width, c.height);
      const data = imgData.data;
      for (let i = 0; i < data.length; i += 4) {
        const r = data[i];
        const g = data[i + 1];
        const b = data[i + 2];
        if (data[i + 3] > 0 && b > r + 40 && b > 165 && g > 125) {
          data[i + 3] = 0;
        }
      }
      cctx.putImageData(imgData, 0, 0);
    } catch (_) {
      // Fallback when loaded via file:// without CORS image read access.
    }
    return c;
  }

  function prepareFlagSprites() {
    for (const key of ["flag_pole_ant", "flag_pole_ram", "flag_pole_gpu"]) {
      const img = assets[key];
      if (!img || !img.complete || img.naturalWidth === 0) continue;
      cleanFlags[key] = stripSkyFringe(makeOffscreenCrop(img, 45, 38, 248, 204));
    }
    const basePole = assets.flag_pole_ant;
    if (basePole && basePole.complete && basePole.naturalWidth > 0) {
      flagOrbCanvas = stripSkyFringe(makeOffscreenCrop(basePole, 14, 0, 43, 42));
      flagPedestalCanvas = stripSkyFringe(makeOffscreenCrop(basePole, 0, 381, 71, 59));
    }
  }

  function loadAssets(onReady) {
    for (const key of assetKeys) {
      const img = new Image();
      img.onload = () => {
        assetsLoaded++;
        if (assetsLoaded === assetKeys.length) onReady();
      };
      img.onerror = () => {
        console.error("Failed to load asset:", key, ASSET_PATHS[key]);
        assetsLoaded++;
        if (assetsLoaded === assetKeys.length) onReady();
      };
      img.src = ASSET_PATHS[key];
      assets[key] = img;
    }
  }

  // Input tracking
  const keys = {};
  const touchInput = { left: false, right: false, jump: false };
  let movePointerId = null;
  const jumpPointers = new Set();
  const canvasJumpPointers = new Set();
  let jumpPressed = false;
  let selectedChar = "dario";
  let selectedDifficulty = "normal";
  let hoverTarget = null;

  function isTouchDevice() {
    return Boolean(
      (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) ||
      "ontouchstart" in window
    );
  }

  function syncJumpHeld() {
    touchInput.jump = jumpPointers.size > 0 || canvasJumpPointers.size > 0;
  }

  function clearTouchInputs() {
    movePointerId = null;
    jumpPointers.clear();
    canvasJumpPointers.clear();
    touchInput.left = false;
    touchInput.right = false;
    touchInput.jump = false;
    if (btnTouchLeft) btnTouchLeft.classList.remove("pressed");
    if (btnTouchRight) btnTouchRight.classList.remove("pressed");
    if (btnTouchJump) btnTouchJump.classList.remove("pressed");
  }

  function getCanvasPos(e) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * VIEW_W,
      y: ((e.clientY - rect.top) / rect.height) * VIEW_H,
    };
  }

  function pointInRect(pt, r) {
    return pt.x >= r.x && pt.x <= r.x + r.w && pt.y >= r.y && pt.y <= r.y + r.h;
  }

  function openCharacterSelect() {
    currentLevelIndex = 0;
    resetLevelState();
    gameState = "title";
  }

  function selectCharacter(id) {
    if (selectedChar !== id) {
      selectedChar = id;
      currentLevelIndex = 0;
      audio.bump();
      resetLevelState();
      gameState = "title";
    }
  }

  function selectDifficulty(diff) {
    const next = diff === "easy" || diff === "hard" ? diff : "normal";
    if (selectedDifficulty !== next) {
      selectedDifficulty = next;
      currentLevelIndex = 0;
      audio.bump();
      resetLevelState();
      gameState = "title";
    }
  }

  window.addEventListener("keydown", (e) => {
    audio.unlock();
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space", " "].includes(e.key)) {
      e.preventDefault();
    }
    const code = e.code;
    if (!keys[code]) {
      if (gameState === "title") {
        if (code === "ArrowLeft" || code === "KeyA") {
          const idx = CHAR_ORDER.indexOf(selectedChar);
          selectCharacter(CHAR_ORDER[(idx - 1 + CHAR_ORDER.length) % CHAR_ORDER.length]);
        } else if (code === "ArrowRight" || code === "KeyD") {
          const idx = CHAR_ORDER.indexOf(selectedChar);
          selectCharacter(CHAR_ORDER[(idx + 1) % CHAR_ORDER.length]);
        } else if (code === "Digit1" || code === "Numpad1") {
          selectDifficulty("easy");
        } else if (code === "Digit2" || code === "Numpad2") {
          selectDifficulty("normal");
        } else if (code === "Digit3" || code === "Numpad3") {
          selectDifficulty("hard");
        } else if (code === "Enter" || code === "Space") {
          startNewGame(0);
        }
      } else if (gameState === "stageClear" && (code === "Space" || code === "Enter") && stateTimer > 0.7) {
        startNextStage();
      } else if (gameState === "victory" && (code === "Space" || code === "Enter") && stateTimer > 0.7) {
        startNewGame(0);
      } else if (gameState === "lose" && code === "Space" && stateTimer > 0.7) {
        startNewGame(currentLevelIndex);
      } else if (code === "Space" || code === "KeyW" || code === "ArrowUp") {
        jumpPressed = true;
      }
      if (code === "KeyR" && gameState !== "title") {
        startNewGame(gameState === "victory" ? 0 : currentLevelIndex);
      }
      if (code === "KeyC") openCharacterSelect();
      if (code === "KeyM") toggleMute();
      if (code === "KeyL" && !e.ctrlKey && !e.metaKey && !e.altKey) toggleLanguage();
    }
    keys[code] = true;
  });

  window.addEventListener("keyup", (e) => {
    keys[e.code] = false;
  });

  window.addEventListener("blur", () => {
    for (const k of Object.keys(keys)) keys[k] = false;
    jumpPressed = false;
    clearTouchInputs();
  });

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) clearTouchInputs();
  });

  canvas.addEventListener("contextmenu", (e) => e.preventDefault());
  if (touchControls) {
    touchControls.addEventListener("contextmenu", (e) => e.preventDefault());
  }

  document.addEventListener("gesturestart", (e) => e.preventDefault());
  let lastTouchEndTs = 0;
  document.addEventListener(
    "touchend",
    (e) => {
      const now = Date.now();
      if (now - lastTouchEndTs <= 300) {
        const target = e.target;
        const isHudButton = target && typeof target.closest === "function" && target.closest(".hud-actions button");
        if (!isHudButton && !(gameState === "title" && target === canvas)) {
          e.preventDefault();
        }
      }
      lastTouchEndTs = now;
    },
    { passive: false }
  );

  function updateMoveFromClientX(clientX) {
    if (!dpadMove) return;
    const rect = dpadMove.getBoundingClientRect();
    const goLeft = clientX < rect.left + rect.width / 2;
    touchInput.left = goLeft;
    touchInput.right = !goLeft;
    if (btnTouchLeft) btnTouchLeft.classList.toggle("pressed", goLeft);
    if (btnTouchRight) btnTouchRight.classList.toggle("pressed", !goLeft);
  }

  if (dpadMove) {
    dpadMove.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      audio.unlock();
      if (gameState === "title") {
        const rect = dpadMove.getBoundingClientRect();
        const step = e.clientX < rect.left + rect.width / 2 ? -1 : 1;
        const idx = CHAR_ORDER.indexOf(selectedChar);
        selectCharacter(CHAR_ORDER[(idx + step + CHAR_ORDER.length) % CHAR_ORDER.length]);
        if (btnTouchLeft) btnTouchLeft.classList.toggle("pressed", step < 0);
        if (btnTouchRight) btnTouchRight.classList.toggle("pressed", step > 0);
        return;
      }
      movePointerId = e.pointerId;
      try { dpadMove.setPointerCapture(e.pointerId); } catch (_) {}
      updateMoveFromClientX(e.clientX);
    });
    dpadMove.addEventListener("pointermove", (e) => {
      if (e.pointerId === movePointerId && gameState === "playing") {
        updateMoveFromClientX(e.clientX);
      }
    });
    const releaseMove = (e) => {
      if (e.pointerId === movePointerId) {
        movePointerId = null;
        touchInput.left = false;
        touchInput.right = false;
        if (btnTouchLeft) btnTouchLeft.classList.remove("pressed");
        if (btnTouchRight) btnTouchRight.classList.remove("pressed");
      } else if (gameState === "title") {
        if (btnTouchLeft) btnTouchLeft.classList.remove("pressed");
        if (btnTouchRight) btnTouchRight.classList.remove("pressed");
      }
    };
    dpadMove.addEventListener("pointerup", releaseMove);
    dpadMove.addEventListener("pointercancel", releaseMove);
    dpadMove.addEventListener("lostpointercapture", releaseMove);
  }

  if (btnTouchJump) {
    btnTouchJump.addEventListener("pointerdown", (e) => {
      e.preventDefault();
      audio.unlock();
      if (gameState === "title") {
        startNewGame(0);
        return;
      }
      if (gameState === "stageClear" && stateTimer > 0.7) {
        startNextStage();
        return;
      }
      if (gameState === "victory" && stateTimer > 0.7) {
        startNewGame(0);
        return;
      }
      if (gameState === "lose" && stateTimer > 0.7) {
        startNewGame(currentLevelIndex);
        return;
      }
      if (gameState === "playing") {
        jumpPointers.add(e.pointerId);
        try { btnTouchJump.setPointerCapture(e.pointerId); } catch (_) {}
        btnTouchJump.classList.add("pressed");
        syncJumpHeld();
        jumpPressed = true;
      }
    });
    const releaseJump = (e) => {
      jumpPointers.delete(e.pointerId);
      if (jumpPointers.size === 0) btnTouchJump.classList.remove("pressed");
      syncJumpHeld();
    };
    btnTouchJump.addEventListener("pointerup", releaseJump);
    btnTouchJump.addEventListener("pointercancel", releaseJump);
    btnTouchJump.addEventListener("lostpointercapture", releaseJump);
  }

  canvas.addEventListener("pointerdown", (e) => {
    if (gameState === "stageClear" && stateTimer > 0.7) {
      audio.unlock();
      startNextStage();
      return;
    }
    if (gameState === "victory" && stateTimer > 0.7) {
      audio.unlock();
      startNewGame(0);
      return;
    }
    if (gameState === "lose" && stateTimer > 0.7) {
      audio.unlock();
      startNewGame(currentLevelIndex);
      return;
    }
    if (gameState === "playing" && e.pointerType === "touch") {
      e.preventDefault();
      audio.unlock();
      canvasJumpPointers.add(e.pointerId);
      syncJumpHeld();
      jumpPressed = true;
    }
  });
  const releaseCanvasTouch = (e) => {
    if (canvasJumpPointers.delete(e.pointerId)) {
      syncJumpHeld();
    }
  };
  canvas.addEventListener("pointerup", releaseCanvasTouch);
  canvas.addEventListener("pointercancel", releaseCanvasTouch);

  canvas.addEventListener("mousemove", (e) => {
    if (gameState !== "title") {
      canvas.style.cursor = "default";
      return;
    }
    const pt = getCanvasPos(e);
    hoverTarget = null;
    for (const id of CHAR_ORDER) {
      if (pointInRect(pt, SELECT_CARDS[id])) { hoverTarget = id; break; }
    }
    if (!hoverTarget) {
      for (const pill of SELECT_CARDS.diffPills) {
        if (pointInRect(pt, pill)) { hoverTarget = "diff_" + pill.id; break; }
      }
    }
    if (!hoverTarget && pointInRect(pt, SELECT_CARDS.startBtn)) hoverTarget = "start";
    canvas.style.cursor = hoverTarget ? "pointer" : "default";
  });

  canvas.addEventListener("click", (e) => {
    audio.unlock();
    if (gameState !== "title") return;
    const pt = getCanvasPos(e);
    for (const id of CHAR_ORDER) {
      if (pointInRect(pt, SELECT_CARDS[id])) {
        if (selectedChar === id) startNewGame(0);
        else selectCharacter(id);
        return;
      }
    }
    for (const pill of SELECT_CARDS.diffPills) {
      if (pointInRect(pt, pill)) {
        selectDifficulty(pill.id);
        return;
      }
    }
    if (pointInRect(pt, SELECT_CARDS.startBtn)) {
      startNewGame(0);
    }
  });

  btnSelect.addEventListener("click", (e) => {
    e.currentTarget.blur();
    audio.unlock();
    openCharacterSelect();
  });
  btnMute.addEventListener("click", (e) => {
    e.currentTarget.blur();
    toggleMute();
  });
  btnRestart.addEventListener("click", (e) => {
    e.currentTarget.blur();
    audio.unlock();
    startNewGame(gameState === "victory" ? 0 : currentLevelIndex);
  });
  if (btnLang) {
    btnLang.addEventListener("click", (e) => {
      e.currentTarget.blur();
      audio.unlock();
      toggleLanguage();
    });
  }

  function applyDomTranslations() {
    document.querySelectorAll("[data-i18n]").forEach((el) => {
      el.textContent = i18n.t(el.dataset.i18n);
    });
    document.querySelectorAll("[data-i18n-title]").forEach((el) => {
      el.title = i18n.t(el.dataset.i18nTitle);
    });
    if (btnMute) {
      btnMute.textContent = i18n.t(audio.muted ? "btnMuted" : "btnSfx");
    }
    if (btnLang) {
      const activeLang = i18n.getLang();
      btnLang.querySelectorAll(".lang-opt").forEach((opt) => {
        opt.classList.toggle("active", opt.dataset.lang === activeLang);
      });
      btnLang.setAttribute("aria-label", i18n.t("btnLangTitle"));
    }
    updateHud();
  }

  function toggleLanguage() {
    i18n.toggleLang();
    audio.bump();
  }

  function toggleMute() {
    const m = audio.toggleMute();
    btnMute.textContent = i18n.t(m ? "btnMuted" : "btnSfx");
  }

  // Game state
  let level = null;
  let currentLevelIndex = 0;
  let gameState = "loading"; // loading | title | playing | stageClear | victory | lose
  let stateTimer = 0;
  let stageIntroTimer = 0;
  let flagSlideY = 76;
  let flagSliding = false;
  let cameraX = 0;
  let shakeTimer = 0;
  let shakeMag = 0;
  let hitStopTimer = 0;
  let timeLeft = 300;
  let score = 0;
  let coinCount = 0;

  let player = null;
  let projectiles = [];
  let activeSiphons = [];
  let particles = [];
  let popups = [];
  let blockBounces = [];
  let banner = null;

  function resetLevelState(options = {}) {
    const keepProgress = Boolean(options.keepProgress);
    const prevBalls = player ? player.balls : 1;
    level = window.buildSuperDarioLevel(selectedChar, currentLevelIndex, selectedDifficulty);
    cameraX = 0;
    shakeTimer = 0;
    shakeMag = 0;
    hitStopTimer = 0;
    timeLeft = level.timeLimit || 300;
    if (!keepProgress) {
      score = 0;
      coinCount = 0;
    }
    projectiles = [];
    activeSiphons = [];
    particles = [];
    popups = [];
    blockBounces = [];
    stateTimer = 0;
    stageIntroTimer = 2.4;
    flagSlideY = 76;
    flagSliding = false;

    const defaultBalls = level.startBalls || 1;
    const startBalls = keepProgress ? Math.max(defaultBalls, prevBalls) : defaultBalls;
    player = {
      x: 3 * level.TILE,
      y: 13 * level.TILE - 84,
      w: 36,
      h: 84,
      vx: 0,
      vy: 0,
      facing: 1,
      grounded: false,
      jumpsUsed: 0,
      coyoteTimer: 0,
      balls: startBalls,
      hasEatenOnce: keepProgress ? startBalls >= 2 : startBalls >= 2,
      eatingTimer: 0,
      hurtKnockbackTimer: 0,
      invincibleTimer: 0,
      gpuDrainTimer: 0,
      dead: false,
      cryTimer: 0,
      tearEmitAccum: 0,
      mountedAtHit: false,
      eggStretch: 0,
      eggStretchSpeed: 0,
      walkAnim: 0,
      poleSliding: false,
      poleTargetY: 0,
    };

    banner = {
      active: false,
      y: -180,
      vy: 0,
      targetY: VIEW_H * 0.34,
      bounces: 0,
      landed: false,
    };
    updateHud();
  }

  function startNewGame(stageIdx) {
    if (typeof stageIdx === "number") {
      currentLevelIndex = Math.max(0, Math.min(TOTAL_LEVELS - 1, stageIdx | 0));
    }
    resetLevelState({ keepProgress: false });
    gameState = "playing";
  }

  function startNextStage() {
    currentLevelIndex = Math.min(TOTAL_LEVELS - 1, currentLevelIndex + 1);
    resetLevelState({ keepProgress: true });
    gameState = "playing";
  }

  function updateHud() {
    const cfg = CHARACTERS[selectedChar];
    if (hudBrand) hudBrand.textContent = cfg.hudBrand;
    if (hudItemLabel) hudItemLabel.textContent = i18n.t("item_" + selectedChar);
    if (hudStage) hudStage.textContent = level ? level.stageLabel : "1-1";
    if (!player) return;
    hudBalls.textContent = "×" + player.balls;
    hudCoins.textContent = String(coinCount).padStart(2, "0");
    hudScore.textContent = String(score).padStart(6, "0");
    hudTime.textContent = String(Math.max(0, Math.ceil(timeLeft)));
  }

  function emitTears(x, groundY) {
    for (const side of [-1, 1]) {
      for (let k = 0; k < 2; k++) {
        particles.push({
          x: x + side * 6,
          y: groundY - 14,
          vx: side * (55 + Math.random() * 115),
          vy: -(210 + Math.random() * 165),
          size: 5 + Math.floor(Math.random() * 3),
          color: Math.random() < 0.45 ? "#ECFCFF" : "#6BD1FF",
          life: 1.0,
          maxLife: 1.0,
          gravity: 780,
          kind: "tear",
          groundY,
          bounced: false,
        });
      }
    }
  }

  function addPopup(x, y, text, color = "#FFE066") {
    popups.push({ x, y, text, color, life: 0.9, vy: -55 });
  }

  function spawnSparkles(x, y, count = 8, color = "#FFE866") {
    for (let i = 0; i < count; i++) {
      const a = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 80 + Math.random() * 140;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 60,
        size: 5 + Math.random() * 4,
        color,
        life: 0.45 + Math.random() * 0.35,
        maxLife: 0.8,
        gravity: 300,
        kind: "spark",
      });
    }
  }

  function spawnHeart(x, y) {
    particles.push({
      x: x + (Math.random() - 0.5) * 34,
      y: y - 10,
      vx: (Math.random() - 0.5) * 40,
      vy: -75 - Math.random() * 45,
      size: 10,
      color: "#FF3B6F",
      life: 0.85,
      maxLife: 0.85,
      gravity: -20,
      kind: "heart",
    });
  }

  function spawnImpactBurst(x, y) {
    particles.push({ x, y, r: 8, maxR: 46, life: 0.25, maxLife: 0.25, kind: "ring", color: "#FFF5A8" });
    for (let i = 0; i < 14; i++) {
      const a = (Math.PI * 2 * i) / 14;
      const spd = 150 + Math.random() * 180;
      particles.push({
        x, y,
        vx: Math.cos(a) * spd,
        vy: Math.sin(a) * spd - 40,
        size: 6,
        color: i % 2 === 0 ? "#FF5733" : "#FFE066",
        life: 0.35,
        maxLife: 0.35,
        gravity: 420,
        kind: "spark",
      });
    }
  }

  const fallAnticipation = 0.18;

  function isSolidTile(r, c) {
    if (c < 0 || c >= level.COLS) return true;
    if (r < 0) return false;
    if (r >= level.ROWS) return false;
    const t = level.grid[r][c];
    return (
      t === "G" || t === "B" || t === "?" || t === "E" || t === "U" ||
      t === "P" || t === "F" || t === "T" || t === "K"
    );
  }

  function spawnSurpriseEnemy(bx, by, dir, vy, speedMul = 1) {
    const speed = Math.round((selectedDifficulty === "hard" ? 165 : 135) * (level.enemySpeedScale || 1) * speedMul);
    if (selectedChar === "altman") {
      level.enemies.push({
        kind: "crab",
        isElite: false,
        hp: 1,
        maxHp: 1,
        x: bx,
        y: by - 38,
        w: 44,
        h: 34,
        vx: dir * speed,
        vy,
        alive: true,
        squishTimer: 0,
        pinchTimer: 0,
        pinchCooldown: 0.4,
        pinchHitDone: false,
        facing: dir,
        walkPhase: 0,
      });
    } else if (selectedChar === "alice") {
      level.enemies.push({
        kind: "spy",
        isElite: false,
        hp: 1,
        maxHp: 1,
        x: bx + 2,
        y: by - 58,
        w: 36,
        h: 58,
        vx: dir * speed,
        vy,
        alive: true,
        squishTimer: 0,
        kissTimer: 0,
        kissCooldown: 1.0,
        kissFired: false,
        facing: dir,
        walkPhase: 0,
      });
    } else {
      level.enemies.push({
        kind: "mini_whale",
        isElite: false,
        hp: 1,
        maxHp: 1,
        x: bx + 4,
        y: by - 32,
        w: 32,
        h: 32,
        vx: dir * speed,
        vy,
        alive: true,
        squishTimer: 0,
        headbuttTimer: 0,
        hopTimer: 0.9,
        facing: dir,
        walkPhase: 0,
      });
    }
  }

  function spawnTrollBlockEnemy(bx, by) {
    if (selectedDifficulty === "hard") {
      spawnSurpriseEnemy(bx, by, -1, -260, 1.05);
      spawnSurpriseEnemy(bx, by, 1, -300, 1.05);
      return;
    }
    const dir = (player.x + player.w / 2 >= bx + 20) ? 1 : -1;
    spawnSurpriseEnemy(bx, by, dir, -255, 1.0);
  }

  function triggerBlockHit(r, c) {
    const t = level.grid[r][c];
    const bx = c * level.TILE;
    const by = r * level.TILE;

    if (t === "?" || t === "E") {
      level.grid[r][c] = "U";
      blockBounces.push({ r, c, t: 0.18 });
      if (t === "E") {
        audio.spawnBall();
        const kind = selectedChar === "altman" ? "ram" : (selectedChar === "alice" ? "gpu" : "oval");
        const sparkColor = selectedChar === "altman" ? "#47F59A" : (selectedChar === "alice" ? "#76B900" : "#FFE866");
        level.items.push({
          x: bx + 4,
          y: by - 36,
          vx: 85,
          vy: -140,
          grounded: false,
          kind,
          bob: 0,
        });
        spawnSparkles(bx + level.TILE / 2, by, 10, sparkColor);
      } else {
        audio.coin();
        coinCount++;
        score += 100;
        addPopup(bx + 12, by - 14, "+100", "#FFD43B");
        spawnSparkles(bx + level.TILE / 2, by - 10, 6, "#FFD43B");
      }
    } else if (t === "T") {
      level.grid[r][c] = "K";
      blockBounces.push({ r, c, t: 0.2 });
      audio.trollBonk();
      addPopup(bx + 20, by - 14, i18n.t("popupScam"), "#FF5252");
      spawnSparkles(bx + 20, by, 10, "#FF5252");
      spawnTrollBlockEnemy(bx, by);
    } else if (t === "B") {
      if (player.balls >= 2) {
        level.grid[r][c] = ".";
        audio.brickBreak();
        score += 50;
        spawnSparkles(bx + 20, by + 20, 10, "#D95D24");
      } else {
        audio.bump();
        blockBounces.push({ r, c, t: 0.16 });
      }
    }
  }

  function rectHitsSolid(x, y, w, h) {
    const T = level.TILE;
    const left = Math.floor(x / T);
    const right = Math.floor((x + w - 0.01) / T);
    const top = Math.floor(y / T);
    const bottom = Math.floor((y + h - 0.01) / T);
    for (let r = top; r <= bottom; r++) {
      for (let c = left; c <= right; c++) {
        if (isSolidTile(r, c)) return true;
      }
    }
    return false;
  }

  function hasSolidBetween(x1, x2, yTop, yBottom) {
    const T = level.TILE;
    const left = Math.floor(Math.min(x1, x2) / T);
    const right = Math.floor(Math.max(x1, x2) / T);
    const top = Math.floor(yTop / T);
    const bottom = Math.floor((yBottom - 0.01) / T);
    for (let r = top; r <= bottom; r++) {
      for (let c = left; c <= right; c++) {
        if (isSolidTile(r, c)) return true;
      }
    }
    return false;
  }

  function isGroundEdgeAhead(en, dir) {
    if (!en.grounded) return false;
    const T = level.TILE;
    const footRow = Math.floor((en.y + en.h + 2) / T);
    if (footRow !== 13) return false;
    const curCol = Math.floor((en.x + en.w * 0.5) / T);
    const isSafeGround = (c) => c >= 0 && c < level.COLS && isSolidTile(13, c) && level.grid[13][c] !== "F";
    if (!isSafeGround(curCol)) return false;
    const aheadCol = Math.floor((en.x + (dir > 0 ? en.w + 4 : -4)) / T);
    const behindCol = Math.floor((en.x + (dir > 0 ? -4 : en.w + 4)) / T);
    return aheadCol >= 0 && aheadCol < level.COLS && !isSafeGround(aheadCol) && isSafeGround(behindCol);
  }

  function moveAndCollideRect(ent, dt, isPlayer = false) {
    const T = level.TILE;
    const vxDir = ent.vx;
    ent.x += vxDir * dt;

    if (ent.x < 0) {
      ent.x = 0;
      ent.vx = isPlayer ? 0 : Math.abs(vxDir);
    } else if (ent.x + ent.w > level.width) {
      ent.x = level.width - ent.w;
      ent.vx = isPlayer ? 0 : -Math.abs(vxDir);
    }

    // Horizontal tile collision (resolve against first hit column without double-flipping across rows)
    let left = Math.floor(ent.x / T);
    let right = Math.floor((ent.x + ent.w - 0.01) / T);
    let top = Math.floor(ent.y / T);
    let bottom = Math.floor((ent.y + ent.h - 0.01) / T);

    if (vxDir > 0) {
      let hitCol = null;
      for (let c = left; c <= right && hitCol === null; c++) {
        for (let r = top; r <= bottom; r++) {
          if (isSolidTile(r, c)) { hitCol = c; break; }
        }
      }
      if (hitCol !== null) {
        ent.x = hitCol * T - ent.w;
        ent.vx = isPlayer ? 0 : -Math.abs(vxDir);
      }
    } else if (vxDir < 0) {
      let hitCol = null;
      for (let c = right; c >= left && hitCol === null; c--) {
        for (let r = top; r <= bottom; r++) {
          if (isSolidTile(r, c)) { hitCol = c; break; }
        }
      }
      if (hitCol !== null) {
        ent.x = (hitCol + 1) * T;
        ent.vx = isPlayer ? 0 : Math.abs(vxDir);
      }
    }

    // Vertical tile collision
    ent.y += ent.vy * dt;
    ent.grounded = false;
    left = Math.floor(ent.x / T);
    right = Math.floor((ent.x + ent.w - 0.01) / T);
    top = Math.floor(ent.y / T);
    bottom = Math.floor((ent.y + ent.h - 0.01) / T);

    // Hidden Kaizo troll blocks ('H'): reveal & bonk when player headbutts from underneath
    if (isPlayer && ent.vy < 0 && top >= 0 && top < level.ROWS) {
      const midCol = Math.floor((ent.x + ent.w * 0.5) / T);
      const checkCols = [midCol];
      for (let c = left; c <= right; c++) {
        if (c !== midCol) checkCols.push(c);
      }
      for (const c of checkCols) {
        if (c >= 0 && c < level.COLS && level.grid[top][c] === "H") {
          level.grid[top][c] = "K";
          ent.y = (top + 1) * T;
          ent.vy = 90;
          blockBounces.push({ r: top, c, t: 0.2 });
          audio.trollBonk();
          addPopup(c * T + 20, top * T - 10, i18n.t("popupGotcha"), "#FF6B6B");
          spawnSparkles(c * T + 20, top * T + 20, 10, "#FF6B6B");
          break;
        }
      }
      top = Math.floor(ent.y / T);
      bottom = Math.floor((ent.y + ent.h - 0.01) / T);
    }

    for (let r = top; r <= bottom; r++) {
      for (let c = left; c <= right; c++) {
        if (isSolidTile(r, c)) {
          if (ent.vy > 0) {
            ent.y = r * T - ent.h;
            ent.vy = 0;
            ent.grounded = true;
          } else if (ent.vy < 0) {
            ent.y = (r + 1) * T;
            ent.vy = 0;
            if (isPlayer) {
              // Hit block centered over player
              const midCol = Math.floor((ent.x + ent.w * 0.5) / T);
              if (isSolidTile(r, midCol)) triggerBlockHit(r, midCol);
              else triggerBlockHit(r, c);
            }
          }
        }
      }
    }

    // Trigger crumbling fake ground ('F') when player stands on it
    if (isPlayer && ent.grounded && level.crumblingTiles) {
      const footRow = Math.floor((ent.y + ent.h + 1) / T);
      if (footRow >= 0 && footRow < level.ROWS) {
        const fLeft = Math.floor(ent.x / T);
        const fRight = Math.floor((ent.x + ent.w - 0.01) / T);
        const maxDur = selectedDifficulty === "hard" ? 0.14 : 0.26;
        for (let c = fLeft; c <= fRight; c++) {
          if (c >= 0 && c < level.COLS && level.grid[footRow][c] === "F") {
            const exists = level.crumblingTiles.some((ct) => ct.r === footRow && ct.c === c);
            if (!exists) {
              level.crumblingTiles.push({ r: footRow, c, timer: maxDur, maxTimer: maxDur });
              audio.crumble();
            }
          }
        }
      }
    }
  }

  function triggerDeath() {
    player.dead = true;
    player.balls = 0;
    player.eatingTimer = 0;
    player.hurtKnockbackTimer = 0;
    player.invincibleTimer = 0;
    player.gpuDrainTimer = 0;
    player.vx = 0;
    player.vy = 0;
    const tile = level.TILE;
    const col = Math.floor((player.x + player.w / 2) / tile);
    let row = Math.max(0, Math.floor((player.y + player.h) / tile));
    while (row < level.ROWS && !isSolidTile(row, col)) row++;
    if (row >= level.ROWS) {
      let nearest = -1;
      for (let i = 0; i < level.COLS; i++) {
        if (level.grid[13][i] === "G" &&
            (nearest < 0 || Math.abs(i - col) < Math.abs(nearest - col))) nearest = i;
      }
      player.x = nearest * tile;
      row = 13;
    }
    player.cryGroundY = row * tile;
    gameState = "lose";
    stateTimer = 0;
    banner.active = true;
    banner.y = -180;
    banner.vy = 180;
    banner.bounces = 0;
    banner.landed = false;
    audio.deathCry();
    updateHud();
  }

  function damagePlayer(enemy) {
    const dir = player.x + player.w / 2 >= enemy.x + (enemy.w || 0) / 2 ? 1 : -1;
    if (enemy.facing !== undefined) enemy.facing = dir;
    if (enemy.kind === "crab" || enemy.kind === "crab_shooter" || enemy.kind === "ban_mail") {
      audio.crabPinch();
    } else if (enemy.kind === "spy" || enemy.kind === "elite_spy" || enemy.kind === "kiss") {
      audio.kissHit();
      for (let i = 0; i < 5; i++) spawnHeart(player.x + player.w / 2, player.y + 18);
      spawnSparkles(player.x + player.w / 2, player.y + player.h * 0.45, 10, "#FF69B4");
    } else {
      if (enemy.kind === "whale" || enemy.kind === "mini_whale") enemy.headbuttTimer = 0.38;
      audio.headbuttHurt();
    }

    // Impact crunch!
    const hitX = player.x + player.w / 2;
    const hitY = player.y + player.h * 0.68;
    spawnImpactBurst(hitX, hitY);
    shakeTimer = 0.25;
    shakeMag = 9;
    hitStopTimer = 0.065;

    player.mountedAtHit = player.balls >= 6;
    player.balls = Math.max(0, player.balls - 1);

    if (player.balls <= 0) {
      const T = level.TILE;
      player.facing = dir;
      player.x = Math.max(0, Math.min(level.width - player.w, player.x + dir * 36));
      const col = Math.floor((player.x + player.w / 2) / T);
      if (level.grid[13][col] === "." || level.grid[13][col] === "F") {
        let bestCol = col;
        for (let d = 1; d < 8; d++) {
          if (col - d >= 0 && level.grid[13][col - d] === "G") { bestCol = col - d; break; }
          if (col + d < level.COLS && level.grid[13][col + d] === "G") { bestCol = col + d; break; }
        }
        player.x = bestCol * T;
      }
      player.y = 13 * T - player.h;
      player.vy = 0;
      triggerDeath();
    } else {
      // Hurt knockback + blinking translucent invincibility (shorter in Hard mode)
      player.hurtKnockbackTimer = 0.56;
      player.invincibleTimer = selectedDifficulty === "hard" ? 1.55 : 2.05;
      player.eatingTimer = 0;
      player.vx = dir * 280;
      player.vy = -370;
      player.grounded = false;
      updateHud();
    }
  }

  function update(dt) {
    stateTimer += dt;

    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

    if (hitStopTimer > 0) {
      hitStopTimer -= dt;
      return;
    }

    // Update particles & popups even during death / victory!
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) { particles.splice(i, 1); continue; }
      if (p.kind === "ring") {
        p.r += (p.maxR - p.r) * Math.min(1, dt * 14);
      } else {
        p.vy += p.gravity * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        if (p.kind === "tear" && !p.bounced && p.y >= (p.groundY || 520) - 4) {
          p.y = (p.groundY || 520) - 4;
          p.vy = -Math.abs(p.vy) * 0.28;
          p.vx *= 0.5;
          p.bounced = true;
        }
      }
    }
    for (let i = popups.length - 1; i >= 0; i--) {
      const pop = popups[i];
      pop.life -= dt;
      pop.y += pop.vy * dt;
      if (pop.life <= 0) popups.splice(i, 1);
    }
    for (let i = blockBounces.length - 1; i >= 0; i--) {
      blockBounces[i].t -= dt;
      if (blockBounces[i].t <= 0) blockBounces.splice(i, 1);
    }

    if (gameState === "lose") {
      player.vy += GRAVITY * dt;
      player.y = Math.min(player.cryGroundY - player.h, player.y + player.vy * dt);
      if (player.y + player.h >= player.cryGroundY) {
        player.vy = 0;
        player.cryTimer += dt;
        if (selectedChar !== "alice" && player.cryTimer >= fallAnticipation) {
          player.tearEmitAccum += dt;
          if (player.tearEmitAccum >= 0.065) {
            player.tearEmitAccum = 0;
            emitTears(player.x + player.w * 0.55, player.cryGroundY);
          }
        }
      }
      // Giant "YOU LOSE" banner drops from top with gravity & elastic bounce
      if (banner.active && !banner.landed) {
        banner.vy += 2400 * dt;
        banner.y += banner.vy * dt;
        if (banner.y >= banner.targetY) {
          banner.y = banner.targetY;
          if (banner.bounces < 2) {
            banner.vy = -banner.vy * 0.36;
            banner.bounces++;
            shakeTimer = 0.22;
            shakeMag = banner.bounces === 1 ? 12 : 6;
            audio.bannerSlam();
          } else {
            banner.vy = 0;
            banner.landed = true;
          }
        }
      }
      jumpPressed = false;
      return;
    }

    if (gameState === "stageClear" || gameState === "victory") {
      if (player.poleSliding) {
        player.y += 180 * dt;
        if (player.y >= player.poleTargetY) {
          player.y = player.poleTargetY;
          player.poleSliding = false;
          spawnSparkles(player.x + 20, player.y, 18, "#FFD43B");
        }
      }
      if (flagSliding && level) {
        const flagBottomTarget = 13 * level.TILE - 40 - 86;
        flagSlideY += 220 * dt;
        if (flagSlideY >= flagBottomTarget) {
          flagSlideY = flagBottomTarget;
          flagSliding = false;
        }
      }
      jumpPressed = false;
      return;
    }

    if (gameState !== "playing") {
      jumpPressed = false;
      return;
    }

    if (stageIntroTimer > 0) {
      stageIntroTimer = Math.max(0, stageIntroTimer - dt);
    }

    // Countdown timer
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      triggerDeath();
      return;
    }

    // Player timers
    activeSiphons = [];
    if (player.eatingTimer > 0) {
      player.eatingTimer = Math.max(0, player.eatingTimer - dt);
      if (selectedChar === "dario" && Math.random() < dt * 7) {
        spawnHeart(player.x + player.w / 2, player.y);
      }
    }
    if (player.hurtKnockbackTimer > 0) {
      player.hurtKnockbackTimer = Math.max(0, player.hurtKnockbackTimer - dt);
    }
    if (player.invincibleTimer > 0) {
      player.invincibleTimer = Math.max(0, player.invincibleTimer - dt);
    }
    if (player.gpuDrainTimer > 0) {
      player.gpuDrainTimer = Math.max(0, player.gpuDrainTimer - dt);
    }

    const isKnight = player.balls >= 6;
    const sprinting = keys["ShiftLeft"] || keys["ShiftRight"];
    const drained = player.gpuDrainTimer > 0;
    const speedMul = drained ? 0.52 : 1;
    const jumpMul = drained ? 0.74 : 1;
    const baseSpeed = Math.round((isKnight ? (sprinting ? 395 : 325) : (sprinting ? 290 : 235)) * speedMul);
    const jumpVel = Math.round((isKnight ? -790 : -690) * jumpMul);
    const doubleJumpVel = Math.round((isKnight ? -710 : -610) * jumpMul);

    if (player.grounded) {
      player.jumpsUsed = 0;
      player.coyoteTimer = 0.1;
    } else if (player.coyoteTimer > 0) {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    if (player.hurtKnockbackTimer <= 0) {
      let moveDir = 0;
      if (keys["ArrowLeft"] || keys["KeyA"] || touchInput.left) moveDir -= 1;
      if (keys["ArrowRight"] || keys["KeyD"] || touchInput.right) moveDir += 1;

      if (moveDir !== 0) {
        player.facing = moveDir;
        player.vx += (moveDir * baseSpeed - player.vx) * Math.min(1, dt * 14);
      } else {
        player.vx *= Math.pow(0.0008, dt);
        if (Math.abs(player.vx) < 8) player.vx = 0;
      }

      if (jumpPressed) {
        if (player.grounded || player.coyoteTimer > 0) {
          player.vy = jumpVel;
          player.grounded = false;
          player.coyoteTimer = 0;
          player.jumpsUsed = 1;
          if (isKnight && selectedChar === "dario") player.eggStretchSpeed = 3.4;
          audio.jump(isKnight);
          if (isKnight) spawnSparkles(player.x + player.w / 2, player.y + player.h, 6, "#FFE866");
        } else if (player.jumpsUsed < 2) {
          player.vy = doubleJumpVel;
          player.jumpsUsed = 2;
          if (isKnight && selectedChar === "dario") player.eggStretchSpeed = 2.8;
          audio.doubleJump(isKnight);
          spawnSparkles(player.x + player.w / 2, player.y + player.h, 7, isKnight ? "#FFE866" : "#FFFFFF");
        }
      }
      // Soft early-release jump cut so tapping feels responsive while full hold clears high pipes & coins
      if (!keys["Space"] && !keys["KeyW"] && !keys["ArrowUp"] && !touchInput.jump && player.vy < -260) {
        player.vy += GRAVITY * 0.9 * dt;
      }
    }
    jumpPressed = false;

    player.vy = Math.min(920, player.vy + GRAVITY * dt);
    const airborne = !player.grounded;
    const impactSpeed = player.vy;
    const previousX = player.x;
    moveAndCollideRect(player, dt, true);
    // One full gait cycle covers the distance from one footfall to the next on the same foot.
    if (player.grounded) player.walkAnim = (player.walkAnim + Math.abs(player.x - previousX) / 88) % 1;
    if (selectedChar === "dario" && isKnight) {
      if (airborne && player.grounded) player.eggStretchSpeed = -Math.min(6, impactSpeed / 110);
      const target = player.grounded ? 0 : Math.min(0.13, Math.abs(player.vy) / 5500);
      // Small integration steps keep the landing rebound consistent at low frame rates.
      const steps = Math.max(1, Math.ceil(dt * 120));
      const h = dt / steps;
      for (let i = 0; i < steps; i++) {
        player.eggStretchSpeed += ((target - player.eggStretch) * 350 - player.eggStretchSpeed * 14) * h;
        player.eggStretch += player.eggStretchSpeed * h;
      }
    } else {
      player.eggStretch = 0;
      player.eggStretchSpeed = 0;
    }

    // Pit fall check
    if (player.y > VIEW_H + 40) {
      player.balls = 0;
      const col = Math.max(0, Math.min(level.COLS - 1, Math.floor(player.x / level.TILE)));
      let bestCol = col;
      for (let d = 1; d < 12; d++) {
        if (col - d >= 0 && level.grid[13][col - d] === "G") { bestCol = col - d; break; }
        if (col + d < level.COLS && level.grid[13][col + d] === "G") { bestCol = col + d; break; }
      }
      player.x = bestCol * level.TILE;
      player.y = 13 * level.TILE - player.h;
      triggerDeath();
      return;
    }

    // Camera smoothly follows Dario
    const targetCam = Math.max(0, Math.min(level.width - VIEW_W, player.x - VIEW_W * 0.36));
    cameraX += (targetCam - cameraX) * Math.min(1, dt * 10);

    // Collect coins
    for (const coin of level.coins) {
      if (coin.collected) continue;
      coin.bob += dt * 4;
      if (
        player.x < coin.x + 26 && player.x + player.w > coin.x &&
        player.y < coin.y + 26 && player.y + player.h > coin.y
      ) {
        coin.collected = true;
        coinCount++;
        score += 100;
        audio.coin();
        addPopup(coin.x, coin.y - 8, "+100", "#FFD43B");
      }
    }

    // Update & collect glowing oval items
    for (let i = level.items.length - 1; i >= 0; i--) {
      const it = level.items[i];
      it.bob += dt * 5;
      if (it.vx !== 0 || !it.grounded) {
        it.vy = Math.min(700, it.vy + GRAVITY * 0.75 * dt);
        const box = { x: it.x, y: it.y, w: 32, h: 36, vx: it.vx, vy: it.vy, grounded: it.grounded };
        moveAndCollideRect(box, dt, false);
        it.x = box.x; it.y = box.y; it.vx = box.vx; it.vy = box.vy; it.grounded = box.grounded;
      }
      if (
        player.x < it.x + 38 && player.x + player.w > it.x &&
        player.y < it.y + 38 && player.y + player.h > it.y
      ) {
        level.items.splice(i, 1);
        player.balls += 1;
        player.hasEatenOnce = true;
        player.eatingTimer = selectedChar === "dario" ? 1.5 : 1.2;
        score += 300;
        if (selectedChar === "altman") {
          audio.collectRam();
          spawnSparkles(player.x + player.w / 2, player.y + 24, 12, "#47F59A");
        } else if (selectedChar === "alice") {
          audio.collectGpu();
          spawnSparkles(player.x + player.w / 2, player.y + 24, 12, "#76B900");
        } else {
          audio.eatBall();
          spawnSparkles(player.x + player.w / 2, player.y + 24, 12, "#FFE866");
          spawnHeart(player.x + player.w / 2, player.y);
        }

        if (player.balls === 4 && selectedChar !== "altman") {
          audio.unlockJojo();
        } else if (player.balls === 6) {
          audio.unlockKnight();
        }
      }
    }

    // Update crumbling fake ground ('F')
    if (level.crumblingTiles) {
      for (let i = level.crumblingTiles.length - 1; i >= 0; i--) {
        const ct = level.crumblingTiles[i];
        ct.timer -= dt;
        if (ct.timer <= 0) {
          if (level.grid[ct.r][ct.c] === "F") {
            level.grid[ct.r][ct.c] = ".";
            for (let r = ct.r + 1; r < level.ROWS; r++) {
              if (level.grid[r][ct.c] === "F" || level.grid[r][ct.c] === "G") {
                level.grid[r][ct.c] = ".";
              }
            }
            spawnSparkles(ct.c * level.TILE + 20, ct.r * level.TILE + 12, 8, "#8B5A2B");
          }
          level.crumblingTiles.splice(i, 1);
        }
      }
    }

    // Update dynamic Cat Mario traps (spikes, falling blocks, pipe ambushes, fake items)
    if (level.traps) {
      const playerCx = player.x + player.w / 2;
      const isHard = selectedDifficulty === "hard";
      for (const tr of level.traps) {
        if (tr.kind === "spike") {
          if (tr.cooldown > 0) tr.cooldown = Math.max(0, tr.cooldown - dt);
          if (tr.state === "hidden") {
            const spikeDist = isHard ? 88 : 72;
            if (tr.cooldown <= 0 && Math.abs(playerCx - (tr.x + tr.w / 2)) < spikeDist &&
                player.y + player.h > 10 * level.TILE) {
              tr.state = "extended";
              tr.timer = 1.6;
              audio.spikePop();
              spawnSparkles(tr.x + tr.w / 2, tr.y - 10, 6, "#E2E8F0");
            }
          } else if (tr.state === "extended") {
            tr.timer -= dt;
            if (
              player.invincibleTimer <= 0 && player.hurtKnockbackTimer <= 0 &&
              player.x < tr.x + tr.w - 4 && player.x + player.w > tr.x + 4 &&
              player.y < tr.y && player.y + player.h > tr.y - tr.h + 4
            ) {
              damagePlayer(tr);
              if (gameState === "lose") return;
            }
            if (tr.timer <= 0) {
              tr.state = "hidden";
              tr.cooldown = isHard ? 1.4 : 2.0;
            }
          }
        } else if (tr.kind === "falling_block") {
          if (tr.state === "armed") {
            const fallDist = isHard ? 74 : 54;
            if (Math.abs(playerCx - (tr.x + tr.w / 2)) < fallDist && player.y > 0) {
              tr.state = "falling";
              tr.vy = isHard ? 340 : 210;
              tr.triggered = true;
              audio.trollBonk();
              addPopup(tr.x + 20, 48, i18n.t("popupTrap"), "#FF5252");
            }
          } else if (tr.state === "falling") {
            const fallGrav = isHard ? 1950 : 1550;
            const fallMax = isHard ? 980 : 880;
            tr.vy = Math.min(fallMax, tr.vy + fallGrav * dt);
            tr.y += tr.vy * dt;
            if (
              player.invincibleTimer <= 0 && player.hurtKnockbackTimer <= 0 &&
              player.x < tr.x + tr.w - 3 && player.x + player.w > tr.x + 3 &&
              player.y < tr.y + tr.h && player.y + player.h > tr.y
            ) {
              tr.state = "broken";
              spawnSparkles(tr.x + tr.w / 2, tr.y + tr.h / 2, 12, "#7C8AA6");
              damagePlayer(tr);
              if (gameState === "lose") return;
            } else if (tr.y + tr.h >= 13 * level.TILE || rectHitsSolid(tr.x + 4, tr.y + 4, tr.w - 8, tr.h - 4)) {
              tr.state = "broken";
              shakeTimer = Math.max(shakeTimer, 0.14);
              shakeMag = Math.max(shakeMag, 5);
              audio.brickBreak();
              spawnSparkles(tr.x + tr.w / 2, tr.y + tr.h / 2, 12, "#7C8AA6");
            }
          }
        } else if (tr.kind === "pipe_ambush") {
          if (tr.state === "armed") {
            if (Math.abs(playerCx - tr.x) < 120) {
              tr.state = "warning";
              tr.warnTimer = 0.30;
            }
          } else if (tr.state === "warning") {
            tr.warnTimer -= dt;
            if (tr.warnTimer <= 0) {
              tr.state = "fired";
              audio.spikePop();
              addPopup(tr.x, tr.y - 24, i18n.t("popupAmbush"), "#FF4757");
              spawnSparkles(tr.x, tr.y, 10, "#FF4757");
              const dir = playerCx >= tr.x ? 1 : -1;
              spawnSurpriseEnemy(tr.x - 16, tr.y, dir, -520, 1.12);
            }
          }
        } else if (tr.kind === "fake_item" && tr.active) {
          tr.bob += dt * 5;
          if (
            player.invincibleTimer <= 0 && player.hurtKnockbackTimer <= 0 &&
            player.x < tr.x + tr.w && player.x + player.w > tr.x &&
            player.y < tr.y + tr.h && player.y + player.h > tr.y
          ) {
            tr.active = false;
            audio.trollBonk();
            addPopup(tr.x + 16, tr.y - 14, i18n.t("popupFakeLoot"), "#FF4757");
            spawnSparkles(tr.x + 17, tr.y + 19, 14, "#FF4757");
            damagePlayer(tr);
            if (gameState === "lose") return;
          }
        }
      }
    }

    // Update Enemies & Elites
    const miniCap = selectedDifficulty === "hard" ? 9 : 6;
    const perMageCap = selectedDifficulty === "hard" ? 3 : 2;
    let totalMiniWhales = 0;
    for (const e of level.enemies) {
      if (e.alive && e.kind === "mini_whale") totalMiniWhales++;
    }

    for (let i = level.enemies.length - 1; i >= 0; i--) {
      const en = level.enemies[i];
      if (!en.alive) {
        en.squishTimer -= dt;
        if (en.squishTimer <= 0) level.enemies.splice(i, 1);
        continue;
      }
      if (en.stunTimer > 0) en.stunTimer = Math.max(0, en.stunTimer - dt);
      if (en.kind === "crab") {
        if (en.pinchCooldown > 0) en.pinchCooldown = Math.max(0, en.pinchCooldown - dt);
        if (en.pinchTimer > 0) en.pinchTimer = Math.max(0, en.pinchTimer - dt);
      } else if (en.kind === "crab_shooter") {
        if (en.shootCooldown > 0) en.shootCooldown = Math.max(0, en.shootCooldown - dt);
        if (en.shootTimer > 0) en.shootTimer = Math.max(0, en.shootTimer - dt);
      } else if (en.kind === "whale_mage") {
        if (en.castCooldown > 0) en.castCooldown = Math.max(0, en.castCooldown - dt);
        if (en.castTimer > 0) en.castTimer = Math.max(0, en.castTimer - dt);
      } else if (en.kind === "spy" || en.kind === "elite_spy") {
        if (en.kissCooldown > 0) en.kissCooldown = Math.max(0, en.kissCooldown - dt);
        if (en.kissTimer > 0) en.kissTimer = Math.max(0, en.kissTimer - dt);
        if (en.kind === "elite_spy") {
          en.siphoning = false;
          if (en.siphonTickAccum > 0) en.siphonTickAccum = Math.max(0, en.siphonTickAccum - dt);
        }
      } else if (en.headbuttTimer > 0) {
        en.headbuttTimer = Math.max(0, en.headbuttTimer - dt);
      }

      // Only activate within reasonable distance of camera
      if (en.x < cameraX - 240 || en.x > cameraX + VIEW_W + 240) continue;

      if (en.stunTimer > 0) {
        en.vy = Math.min(720, en.vy + GRAVITY * dt);
        const savedVx = en.vx;
        en.vx = 0;
        moveAndCollideRect(en, dt, false);
        en.vx = savedVx;
      } else if (en.kind === "crab" && en.pinchTimer > 0) {
        if (en.pinchTimer >= 0.14 && en.pinchTimer <= 0.36 && !en.pinchHitDone &&
            player.invincibleTimer <= 0 && player.hurtKnockbackTimer <= 0) {
          const clawX = en.facing > 0 ? en.x + en.w - 4 : en.x - 36;
          const clawW = 40;
          const blocked = hasSolidBetween(en.x + en.w / 2, player.x + player.w / 2, en.y + 4, en.y + en.h - 4) ||
            rectHitsSolid(clawX, en.y + 4, clawW, en.h - 8);
          if (
            !blocked &&
            player.x < clawX + clawW && player.x + player.w > clawX &&
            player.y < en.y + en.h && player.y + player.h > en.y + 2
          ) {
            en.pinchHitDone = true;
            damagePlayer(en);
            if (gameState === "lose") return;
          }
        }
      } else if (en.kind === "crab_shooter" && en.shootTimer > 0) {
        const shouldFire =
          !en.shootFired &&
          ((en.burstLeft >= 3 && en.shootTimer <= 0.56) ||
           (en.burstLeft === 2 && en.shootTimer <= 0.36) ||
           (en.burstLeft <= 1 && en.shootTimer <= 0.16));
        if (shouldFire) {
          const mailX = en.facing > 0 ? en.x + en.w + 2 : en.x - 32;
          const mailY = en.y + 10;
          if (!rectHitsSolid(mailX, mailY, 30, 20)) {
            projectiles.push({
              kind: "ban_mail",
              x: mailX,
              y: mailY,
              baseY: mailY,
              w: 30,
              h: 20,
              vx: en.facing * (selectedDifficulty === "hard" ? 325 : 245),
              facing: en.facing,
              age: 0,
              life: 2.2,
              trailAccum: 0,
            });
            audio.banMailFire();
            spawnSparkles(mailX + 14, mailY + 10, 6, "#FF4757");
          }
          if (en.burstLeft > 1) {
            en.burstLeft--;
          } else {
            en.shootFired = true;
          }
        }
      } else if (en.kind === "whale_mage" && en.castTimer > 0) {
        if (en.castTimer <= 0.25 && !en.castFired) {
          en.castFired = true;
          const spawnX = en.facing > 0 ? en.x + en.w + 6 : en.x - 38;
          const spawnY = en.y + en.h - 36;
          if (totalMiniWhales < miniCap && !rectHitsSolid(spawnX, spawnY, 32, 32)) {
            totalMiniWhales++;
            en.summonCount = (en.summonCount || 0) + 1;
            level.enemies.push({
              kind: "mini_whale",
              isElite: false,
              hp: 1,
              maxHp: 1,
              x: spawnX,
              y: spawnY,
              w: 32,
              h: 32,
              vx: en.facing * Math.round(125 * (selectedDifficulty === "hard" ? 1.22 : 1)),
              vy: -240,
              alive: true,
              squishTimer: 0,
              headbuttTimer: 0,
              hopTimer: 0.9,
              facing: en.facing,
              walkPhase: 0,
              summonedBy: en,
            });
            audio.mageCast();
            spawnSparkles(spawnX + 16, spawnY + 16, 12, "#C084FC");
          }
        }
      } else if ((en.kind === "spy" || en.kind === "elite_spy") && en.kissTimer > 0) {
        if (en.kissTimer <= 0.36 && !en.kissFired) {
          en.kissFired = true;
          const mouthX = en.facing > 0 ? en.x + en.w + 4 : en.x - 24;
          const mouthY = en.y + 14;
          if (!rectHitsSolid(mouthX, mouthY, 22, 20)) {
            projectiles.push({
              kind: "kiss",
              x: mouthX,
              y: mouthY,
              baseY: mouthY,
              w: 22,
              h: 20,
              vx: en.facing * 215,
              facing: en.facing,
              age: 0,
              life: 1.9,
              trailAccum: 0,
            });
            audio.kissBlow();
            spawnSparkles(mouthX + 10, mouthY + 8, 5, "#FF79B0");
          }
        }
      } else {
        const playerCx = player.x + player.w / 2;
        const enemyCx = en.x + en.w / 2;

        // Elite Spy GPU Siphon beam (slows & lowers jump without stealing GPUs!)
        let moveScale = 1;
        if (en.kind === "elite_spy") {
          const distX = Math.abs(playerCx - enemyCx);
          const vertDiff = Math.abs((player.y + player.h / 2) - (en.y + en.h / 2));
          const maxRange = selectedDifficulty === "hard" ? 380 : 290;
          if (distX < maxRange && vertDiff < 140 &&
              !hasSolidBetween(enemyCx, playerCx, en.y + 18, player.y + player.h * 0.45)) {
            en.facing = playerCx >= enemyCx ? 1 : -1;
            en.vx = en.facing * Math.abs(en.vx);
            moveScale = 0.45;
            en.siphoning = true;
            const prevDrain = player.gpuDrainTimer;
            player.gpuDrainTimer = Math.max(player.gpuDrainTimer, selectedDifficulty === "hard" ? 3.2 : 2.0);
            if (prevDrain <= 0) {
              addPopup(playerCx, player.y - 24, i18n.t("popupGpuDrain"), "#76B900");
            }
            activeSiphons.push({
              x1: playerCx,
              y1: player.y + player.h * 0.42,
              x2: enemyCx,
              y2: en.y + 26,
            });
            if (en.siphonTickAccum <= 0) {
              en.siphonTickAccum = 0.35;
              audio.siphonTick();
              spawnSparkles(
                playerCx + (enemyCx - playerCx) * 0.35,
                player.y + player.h * 0.42,
                5,
                Math.random() < 0.5 ? "#76B900" : "#FF4D94"
              );
            }
          }
        }

        en.walkPhase += dt * 7;
        en.vy = Math.min(720, en.vy + GRAVITY * dt);
        if (en.siphoning && (rectHitsSolid(en.x + en.facing * 4, en.y + 4, en.w, en.h - 8) || isGroundEdgeAhead(en, en.facing))) {
          moveScale = 0;
        }
        const origVx = en.vx;
        en.vx = origVx * moveScale;
        const scaledVx = en.vx;
        moveAndCollideRect(en, dt, false);
        if (!en.siphoning && en.vx !== scaledVx) {
          en.facing = en.vx >= 0 ? 1 : -1;
          en.vx = en.facing * Math.abs(origVx);
        } else {
          en.vx = en.siphoning ? en.facing * Math.abs(origVx) : origVx;
        }

        if (en.y > VIEW_H + 100) {
          en.alive = false;
          en.squishTimer = 0;
          if (en.summonedBy && en.summonedBy.summonCount > 0) en.summonedBy.summonCount--;
          continue;
        }

        // Aggressive mini-whale hops in Hard mode
        if (en.kind === "mini_whale" && selectedDifficulty === "hard" && en.grounded) {
          en.hopTimer = (en.hopTimer !== undefined ? en.hopTimer : 0.9) - dt;
          if (en.hopTimer <= 0) {
            en.vy = -290;
            en.grounded = false;
            en.hopTimer = 1.25;
          }
        }

        // Turn around before walking into a pit or crumbling tile (only from safe ground onto an unsafe edge)
        if (!en.siphoning && isGroundEdgeAhead(en, en.vx >= 0 ? 1 : -1)) {
          en.vx = -en.vx;
          en.facing = en.vx >= 0 ? 1 : -1;
        }

        // Whale Mage summon trigger
        if (en.kind === "whale_mage" && en.castCooldown <= 0 && totalMiniWhales < miniCap && (en.summonCount || 0) < perMageCap) {
          const distX = Math.abs(playerCx - enemyCx);
          if (distX < 430) {
            en.facing = playerCx >= enemyCx ? 1 : -1;
            en.vx = en.facing * Math.abs(en.vx);
            en.castTimer = 0.68;
            en.castCooldown = selectedDifficulty === "hard" ? 2.0 : 3.6;
            en.castFired = false;
          }
        }

        // Crab Shooter ban-mail fire trigger
        if (en.kind === "crab_shooter" && en.shootCooldown <= 0 &&
            player.invincibleTimer <= 0 && player.hurtKnockbackTimer <= 0) {
          const gap = Math.abs(playerCx - enemyCx) - (player.w + en.w) / 2;
          const vertDiff = Math.abs((player.y + player.h / 2) - (en.y + en.h / 2));
          if (gap >= 10 && gap < 460 && vertDiff < 140 &&
              !hasSolidBetween(enemyCx, playerCx, en.y + 8, en.y + en.h - 8)) {
            en.facing = playerCx >= enemyCx ? 1 : -1;
            en.vx = en.facing * Math.abs(en.vx);
            en.shootTimer = selectedDifficulty === "hard" ? 0.72 : 0.56;
            en.shootCooldown = selectedDifficulty === "hard" ? 1.55 : 2.65;
            en.shootFired = false;
            en.burstLeft = selectedDifficulty === "hard" ? 3 : 1;
          }
        }

        // Crab proximity trigger for extendo-claw pinch attack (blocked by pipes/walls)
        if (en.kind === "crab" && en.pinchCooldown <= 0 &&
            player.invincibleTimer <= 0 && player.hurtKnockbackTimer <= 0) {
          const gap = Math.abs(playerCx - enemyCx) - (player.w + en.w) / 2;
          const vertOverlap = player.y + player.h > en.y + 4 && player.y < en.y + en.h;
          if (gap >= -4 && gap < 34 && vertOverlap &&
              !hasSolidBetween(enemyCx, playerCx, en.y + 4, en.y + en.h - 4)) {
            en.facing = playerCx >= enemyCx ? 1 : -1;
            en.vx = en.facing * Math.abs(en.vx);
            en.pinchTimer = 0.50;
            en.pinchCooldown = 1.15;
            en.pinchHitDone = false;
          }
        }

        // Spy / Elite Spy blown-kiss trigger (in Hard mode Elite Spy can also kiss between siphons)
        if ((en.kind === "spy" || (en.kind === "elite_spy" && (!en.siphoning || selectedDifficulty === "hard"))) && en.kissCooldown <= 0 &&
            player.invincibleTimer <= 0 && player.hurtKnockbackTimer <= 0) {
          const gap = Math.abs(playerCx - enemyCx) - (player.w + en.w) / 2;
          const vertDiff = Math.abs((player.y + player.h / 2) - (en.y + en.h / 2));
          const maxKissRange = en.kind === "elite_spy" ? 380 : 270;
          if (gap >= 12 && gap < maxKissRange && vertDiff < 120 &&
              !hasSolidBetween(enemyCx, playerCx, en.y + 14, en.y + 34)) {
            en.facing = playerCx >= enemyCx ? 1 : -1;
            en.vx = en.facing * Math.abs(en.vx);
            en.kissTimer = 0.56;
            en.kissCooldown = en.kind === "elite_spy" ? (selectedDifficulty === "hard" ? 2.1 : 2.6) : 2.35;
            en.kissFired = false;
          }
        }
      }

      // Direct body collision with Enemy
      if (
        player.x < en.x + en.w && player.x + player.w > en.x &&
        player.y < en.y + en.h && player.y + player.h > en.y
      ) {
        const playerBottom = player.y + player.h;
        const stompZone = en.y + en.h * 0.58;
        if (player.vy > 0 && playerBottom <= stompZone + 12 && player.hurtKnockbackTimer <= 0) {
          if (en.isElite && en.hp > 1) {
            en.hp -= 1;
            en.stunTimer = 0.55;
            en.siphoning = false;
            en.castTimer = 0;
            en.shootTimer = 0;
            player.vy = -510;
            player.jumpsUsed = 1;
            score += 150;
            audio.eliteCrack();
            addPopup(en.x + en.w / 2, en.y - 14, i18n.t("popupCrack"), "#FFE066");
            spawnSparkles(en.x + en.w / 2, en.y + 8, 12, "#FFE066");
          } else {
            en.alive = false;
            en.squishTimer = 0.45;
            if (en.summonedBy && en.summonedBy.summonCount > 0) {
              en.summonedBy.summonCount--;
            }
            player.vy = -450;
            player.jumpsUsed = 1;
            const pts = en.isElite ? 500 : 200;
            score += pts;
            audio.stomp();
            addPopup(
              en.x + en.w / 2,
              en.y - 10,
              en.isElite ? i18n.t("popupEliteDown") : "+200",
              en.isElite ? "#FFD43B" : "#FFFFFF"
            );
            const spark =
              (en.kind === "crab" || en.kind === "crab_shooter") ? "#FF6B3D" :
              (en.kind === "spy" || en.kind === "elite_spy") ? "#FF79B0" :
              en.kind === "whale_mage" ? "#C084FC" : "#6BD1FF";
            spawnSparkles(en.x + en.w / 2, en.y + en.h / 2, en.isElite ? 14 : 8, spark);
          }
        } else if (player.invincibleTimer <= 0 && player.hurtKnockbackTimer <= 0) {
          if (en.kind === "crab") {
            en.pinchTimer = 0.34;
            en.pinchHitDone = true;
            en.pinchCooldown = 1.15;
          } else if (en.kind === "spy") {
            en.kissTimer = 0.36;
            en.kissFired = true;
            en.kissCooldown = 2.0;
          }
          damagePlayer(en);
          if (gameState === "lose") return;
        }
      }
    }

    // Update enemy projectiles (Spy flying kisses & Crab Shooter ban-mails)
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const proj = projectiles[i];
      proj.age += dt;
      proj.life -= dt;
      proj.x += proj.vx * dt;
      if (proj.kind === "ban_mail") {
        proj.y = proj.baseY + Math.sin(proj.age * 11) * 3;
        proj.trailAccum += dt;
        if (proj.trailAccum >= 0.09) {
          proj.trailAccum = 0;
          particles.push({
            x: proj.x + (proj.facing > 0 ? 0 : proj.w),
            y: proj.y + proj.h / 2,
            vx: -proj.facing * 32,
            vy: (Math.random() - 0.5) * 24,
            size: 4,
            color: "#FF4757",
            life: 0.25,
            maxLife: 0.25,
            gravity: 0,
            kind: "spark",
          });
        }
      } else {
        proj.y = proj.baseY + Math.sin(proj.age * 9) * 8;
        proj.trailAccum += dt;
        if (proj.trailAccum >= 0.12) {
          proj.trailAccum = 0;
          particles.push({
            x: proj.x + proj.w / 2,
            y: proj.y + proj.h / 2,
            vx: -proj.facing * 24,
            vy: -28 - Math.random() * 20,
            size: 8,
            color: "#FF79B0",
            life: 0.42,
            maxLife: 0.42,
            gravity: -15,
            kind: "heart",
          });
        }
      }
      if (proj.life <= 0 || rectHitsSolid(proj.x, proj.y, proj.w, proj.h)) {
        spawnSparkles(proj.x + proj.w / 2, proj.y + proj.h / 2, 5, proj.kind === "ban_mail" ? "#FF4757" : "#FF79B0");
        projectiles.splice(i, 1);
        continue;
      }
      if (
        player.invincibleTimer <= 0 && player.hurtKnockbackTimer <= 0 &&
        player.x < proj.x + proj.w && player.x + player.w > proj.x &&
        player.y < proj.y + proj.h && player.y + player.h > proj.y
      ) {
        const wasBanMail = proj.kind === "ban_mail";
        projectiles.splice(i, 1);
        if (wasBanMail) {
          addPopup(player.x + player.w / 2, player.y - 16, i18n.t("popupBanMail"), "#FF4757");
        }
        damagePlayer(proj);
        if (gameState === "lose") return;
      }
    }

    // Stage Clear / Victory Flagpole check
    const poleCenterWorldX = level.flagpoleCol * level.TILE + 20;
    if (player.x + player.w >= poleCenterWorldX - 12 && player.x <= poleCenterWorldX + 16) {
      const groundY = 13 * level.TILE;
      const grabRatio = Math.max(0, Math.min(1, (groundY - (player.y + player.h / 2)) / 420));
      const heightBonus = Math.round((500 + grabRatio * 1500) / 100) * 100;
      const timeBonus = Math.floor(timeLeft) * 10;
      score += heightBonus + timeBonus;
      addPopup(poleCenterWorldX, Math.max(90, player.y), "+" + heightBonus, "#FFD43B");
      stateTimer = 0;
      player.vx = 0;
      player.vy = 0;
      player.x = poleCenterWorldX - player.w / 2 - 4;
      player.poleSliding = true;
      player.poleTargetY = groundY - player.h;
      flagSliding = true;
      audio.victory();
      gameState = currentLevelIndex < TOTAL_LEVELS - 1 ? "stageClear" : "victory";
      updateHud();
      return;
    }

    updateHud();
  }

  const eggCanvas = document.createElement("canvas");
  const eggContext = eggCanvas.getContext("2d");
  const eggPadding = 24;

  function drawElasticMount(img, stretch) {
    const w = img.width, h = img.height;
    if (eggCanvas.width !== w + 2 * eggPadding || eggCanvas.height !== h + eggPadding) {
      eggCanvas.width = w + 2 * eggPadding;
      eggCanvas.height = h + eggPadding;
      eggContext.imageSmoothingEnabled = false;
    }
    eggContext.clearRect(0, 0, eggCanvas.width, eggCanvas.height);
    const seat = Math.round(h * 0.58);
    const bottom = eggCanvas.height;
    const seatY = bottom - Math.round((h - seat) * (1 + stretch));
    // Move the rider intact. Widen the egg around its middle while keeping its base planted.
    eggContext.drawImage(img, 0, 0, w, seat, eggPadding, seatY - seat, w, seat);
    for (let y = seat; y < h; y += 3) {
      const end = Math.min(y + 3, h);
      const t = (y - seat) / (h - seat);
      const inset = Math.round(w * stretch * 0.48 * Math.sin(Math.PI * t));
      const top = seatY + Math.round((bottom - seatY) * t);
      const next = seatY + Math.round((bottom - seatY) * (end - seat) / (h - seat));
      eggContext.drawImage(img, 0, y, w, end - y, eggPadding + inset, top, w - 2 * inset, next - top);
    }
    return eggCanvas;
  }

  function getPlayerSprite() {
    if (selectedChar === "alice") {
      if (player.dead) {
        const t = player.cryTimer;
        if (t === 0) return { img: assets.alice_hurt_air, drawH: 138 };
        if (t < dissolveDuration) {
          const frames = animationFrames.alice_dissolve;
          return { img: frames?.[Math.floor(t / dissolveDuration * frames.length)] || assets.alice_idle, drawH: 138 };
        }
        // Longer hesitation as the knees buckle, then a quicker drop onto the forearm.
        const phase = [0.20, 0.37, 0.51, 0.63, 0.73].findIndex(end => t - dissolveDuration < end);
        return { img: assets[`alice_fall${phase < 0 ? 6 : phase + 1}`], drawH: 138 };
      }
      if (player.hurtKnockbackTimer > 0) return { img: assets.alice_hurt_air, drawH: 138, headOffset: 56 };
      if (player.eatingTimer > 0) return { img: assets.alice_collect_gpu, drawH: 138, headOffset: 50 };
      if (player.balls >= 6) {
        const f = (Math.floor(stateTimer * 10) % 2) + 1;
        return { img: assets[`alice_flight${f}`], drawH: 148, headOffset: 42 };
      }
      if (player.balls >= 4) {
        const f = (Math.floor(stateTimer * 9) % 2) + 1;
        return { img: assets[`alice_hover${f}`], drawH: 144, headOffset: 34 };
      }
      if (!player.grounded) return { img: assets.alice_jump, drawH: 138, headOffset: 58 };
      if (Math.abs(player.vx) > 20) {
        return { img: strideImage("alice"), drawH: 138, headOffset: 54 };
      }
      return { img: assets.alice_idle, drawH: 138, headOffset: 52 };
    }

    if (selectedChar === "altman") {
      if (player.dead) {
        if (player.cryTimer < fallAnticipation) return { img: assets.sam_hurt_air, drawH: 138, headOffset: 54 };
        const phase = Math.floor((player.cryTimer - fallAnticipation) * 5) % 6;
        const frame = [4, 1, 2, 3, 2, 1][phase];
        return {
          img: assets[`sam_death${frame}`],
          drawH: 138,
          headOffset: 62,
          rollX: [-4, -2, 1, 4, 1, -2][phase],
        };
      }
      if (player.hurtKnockbackTimer > 0) return { img: assets.sam_hurt_air, drawH: 138, headOffset: 54 };
      if (player.eatingTimer > 0) return { img: assets.sam_collect_ram, drawH: 138, headOffset: 48 };
      if (player.balls >= 6) return { img: assets.sam_ram_6_flight, drawH: 148, headOffset: 28 };
      if (!player.grounded) return { img: assets.sam_jump, drawH: 138, headOffset: 54 };
      if (Math.abs(player.vx) > 20) {
        return { img: strideImage("sam"), drawH: 138, headOffset: 52 };
      }
      return { img: assets.sam_idle, drawH: 138, headOffset: 52 };
    }

    if (player.dead) {
      if (player.cryTimer < fallAnticipation) return { img: assets.dario_hurt1, drawH: 84, headOffset: 0 };
      const phase = Math.floor((player.cryTimer - fallAnticipation) * 5) % 6;
      const frame = [4, 1, 2, 3, 2, 1][phase];
      return { img: assets[`dario_death${frame}`], drawH: 76, headOffset: 0, rollX: [-4, -2, 1, 4, 1, -2][phase] };
    }
    const isKnight = player.balls >= 6;
    const hasHat = player.balls >= 4;
    const isGlowing = player.balls >= 2 || player.hasEatenOnce;

    if (player.hurtKnockbackTimer > 0) {
      if (player.mountedAtHit) return { img: assets.dario_hurt_knight, drawH: 132, headOffset: 0 };
      const f = player.hurtKnockbackTimer > 0.36 ? 1 : 2;
      const key = hasHat ? `dario_hurt_hat${f}` : `dario_hurt${f}`;
      return { img: assets[key], drawH: hasHat ? 94 : 84, headOffset: 0 };
    }

    if (player.eatingTimer > 0) {
      const f = (Math.floor((1.5 - player.eatingTimer) * 5) % 2) + 1;
      if (isKnight) return { img: assets[`dario_eat_knight${f}`], drawH: 132, headOffset: 0, mounted: true };
      if (hasHat) return { img: assets[`dario_eat_hat${f}`], drawH: 94, headOffset: 0 };
      return { img: assets[`dario_eat${f}`], drawH: 84, headOffset: 0 };
    }

    if (isKnight) return { img: assets.dario_knight_squish, drawH: 132, headOffset: 0, mounted: true };

    const prefix = hasHat ? "dario_jojo" : (isGlowing ? "dario_glow" : "dario_angry");
    const drawH = hasHat ? 94 : 84;
    if (!player.grounded) return { img: assets[`${prefix}_jump`], drawH, headOffset: 0 };
    if (Math.abs(player.vx) > 20) {
      return { img: strideImage(prefix), drawH, headOffset: 0 };
    }
    return { img: assets[`${prefix}_idle`], drawH, headOffset: 0 };
  }

  function drawOverheadCounter(centerX, headTopY, count) {
    const isRam = selectedChar === "altman";
    const isGpu = selectedChar === "alice";
    const text = "×" + count;
    ctx.save();
    ctx.font = "900 18px 'Courier New', monospace";
    const textW = ctx.measureText(text).width;
    const iconW = isRam ? 28 : (isGpu ? 28 : 16);
    const iconH = isRam ? 12 : (isGpu ? 16 : 20);
    const totalW = iconW + 4 + textW;
    const ox = Math.round(centerX - totalW / 2);
    const oy = Math.round(headTopY - Math.max(iconH, 18) - 6);

    if (isRam) {
      const ramImg = assets.sam_ram_item;
      if (ramImg) ctx.drawImage(ramImg, 40, 110, 48, 18, ox, oy + 4, iconW, iconH);
    } else if (isGpu) {
      const gpuImg = assets.alice_gpu_item;
      if (gpuImg) ctx.drawImage(gpuImg, 38, 100, 51, 28, ox, oy + 2, iconW, iconH);
    } else {
      const icon = assets.hud_oval;
      if (icon) ctx.drawImage(icon, ox, oy, iconW, iconH);
    }
    ctx.lineWidth = 4;
    ctx.strokeStyle = "#12101A";
    ctx.strokeText(text, ox + iconW + 4, oy + 15);
    ctx.fillStyle = isRam ? "#7BFFB2" : (isGpu ? "#A3FF4D" : "#FFF5A8");
    ctx.fillText(text, ox + iconW + 4, oy + 15);
    ctx.restore();
  }

  function drawPixelHeart(x, y, size) {
    const u = Math.max(1.5, size / 7);
    const ox = Math.round(x - 3.5 * u);
    const oy = Math.round(y - 3 * u);
    const rows = [
      " 11 11 ",
      "1221221",
      "1232221",
      " 12221 ",
      "  121  ",
      "   1   ",
    ];
    for (let r = 0; r < rows.length; r++) {
      for (let c = 0; c < rows[r].length; c++) {
        const ch = rows[r][c];
        if (ch === " ") continue;
        ctx.fillStyle = ch === "1" ? "#3B0A22" : (ch === "3" ? "#FFF0F6" : "#FF2E7A");
        ctx.fillRect(Math.round(ox + c * u), Math.round(oy + r * u), Math.ceil(u), Math.ceil(u));
      }
    }
  }

  function drawGiantYouLoseBanner() {
    const cx = VIEW_W / 2;
    const cy = banner.y;
    const loseText = i18n.t("youLose");
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `900 ${i18n.getLang() === "zh" ? 108 : 112}px ${FONT_DISPLAY}`;

    // Heavy 3D drop shadow + black outline + gold trim + red-orange gradient
    ctx.fillStyle = "#0A0C16";
    ctx.fillText(loseText, cx + 8, cy + 10);
    ctx.lineWidth = 14;
    ctx.strokeStyle = "#12101A";
    ctx.strokeText(loseText, cx, cy);
    ctx.lineWidth = 6;
    ctx.strokeStyle = "#FFD43B";
    ctx.strokeText(loseText, cx, cy);

    const grad = ctx.createLinearGradient(0, cy - 52, 0, cy + 52);
    grad.addColorStop(0, "#FF6B4A");
    grad.addColorStop(0.55, "#FF2E2E");
    grad.addColorStop(1, "#A80E20");
    ctx.fillStyle = grad;
    ctx.fillText(loseText, cx, cy);

    if (banner.landed || stateTimer > 1.2) {
      ctx.font = `800 20px ${FONT_UI}`;
      const sub = i18n.t(isTouchDevice() ? "loseSubTouch" : "loseSub");
      ctx.lineWidth = 5;
      ctx.strokeStyle = "#12101A";
      ctx.strokeText(sub, cx, cy + 78, 900);
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(sub, cx, cy + 78, 900);
    }
    ctx.restore();
  }

  let moonCanvas = null;
  function getCrescentMoonCanvas() {
    if (moonCanvas) return moonCanvas;
    moonCanvas = document.createElement("canvas");
    moonCanvas.width = 56;
    moonCanvas.height = 56;
    const mctx = moonCanvas.getContext("2d");
    mctx.fillStyle = "#FFF5C0";
    mctx.beginPath();
    mctx.arc(28, 28, 22, 0, Math.PI * 2);
    mctx.fill();
    mctx.globalCompositeOperation = "destination-out";
    mctx.beginPath();
    mctx.arc(37, 22, 19, 0, Math.PI * 2);
    mctx.fill();
    return moonCanvas;
  }

  function drawSkyBackdrop(theme) {
    if (theme === "sunset") {
      const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      grad.addColorStop(0, "#4A3B7C");
      grad.addColorStop(0.42, "#C95B6B");
      grad.addColorStop(0.78, "#FF9B54");
      grad.addColorStop(1, "#FFD07F");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      ctx.save();
      ctx.fillStyle = "rgba(255, 224, 102, 0.18)";
      ctx.beginPath();
      ctx.arc(760, 118, 48, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFE066";
      ctx.beginPath();
      ctx.arc(760, 118, 32, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "#FFF5C8";
      ctx.beginPath();
      ctx.arc(760, 118, 21, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    if (theme === "night") {
      const grad = ctx.createLinearGradient(0, 0, 0, VIEW_H);
      grad.addColorStop(0, "#0B1229");
      grad.addColorStop(0.55, "#16244D");
      grad.addColorStop(1, "#24396E");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, VIEW_W, VIEW_H);

      ctx.save();
      for (let i = 0; i < 42; i++) {
        const sx = ((i * 197 + 43 - cameraX * 0.08) % VIEW_W + VIEW_W) % VIEW_W;
        const sy = 18 + ((i * 89 + 17) % 240);
        const twinkle = 0.45 + 0.55 * (0.5 + 0.5 * Math.sin(stateTimer * 2.5 + i * 1.3));
        const sz = i % 5 === 0 ? 3 : 2;
        ctx.globalAlpha = twinkle;
        ctx.fillStyle = i % 4 === 0 ? "#BEE3FF" : "#FFF8D6";
        ctx.fillRect(Math.round(sx), Math.round(sy), sz, sz);
      }
      ctx.globalAlpha = 1;
      ctx.shadowColor = "#FFF2A6";
      ctx.shadowBlur = 14;
      ctx.drawImage(getCrescentMoonCanvas(), 747, 64);
      ctx.restore();
      return;
    }

    ctx.fillStyle = "#70B6FE";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);
  }

  function drawFlagpole() {
    const T = level.TILE;
    const groundY = 13 * T;
    const poleCenterX = Math.round(level.flagpoleCol * T - cameraX + 20);
    if (poleCenterX < -140 || poleCenterX > VIEW_W + 140) return;

    // 1. Sleek emerald pixel shaft (10px wide, y=66..484)
    const sx = poleCenterX - 5;
    ctx.fillStyle = "#101820";
    ctx.fillRect(sx, 66, 10, 418);
    ctx.fillStyle = "#3CC45A";
    ctx.fillRect(sx + 2, 66, 6, 418);
    ctx.fillStyle = "#B8F5BE";
    ctx.fillRect(sx + 2, 66, 2, 418);
    ctx.fillStyle = "#117A37";
    ctx.fillRect(sx + 6, 66, 2, 418);

    // 2. Brick pedestal sitting flush on ground (44x38)
    if (flagPedestalCanvas) {
      ctx.drawImage(flagPedestalCanvas, poleCenterX - 22, groundY - 38, 44, 38);
    }

    // 3. Compact clean-cropped character flag (104x86) + silver mounting rings
    const waveY = gameState === "playing" ? Math.sin(stateTimer * 3.5) * 2 : 0;
    const fy = Math.round(flagSlideY + waveY);
    const fx = poleCenterX + 3;
    const cleanFlag = cleanFlags[CHARACTERS[selectedChar].flagKey];
    if (cleanFlag) {
      ctx.drawImage(cleanFlag, fx, fy, 104, 86);
    }
    for (const ry of [fy + 3, fy + 74]) {
      ctx.fillStyle = "#101820";
      ctx.fillRect(poleCenterX - 6, ry, 14, 5);
      ctx.fillStyle = "#D8E4F0";
      ctx.fillRect(poleCenterX - 5, ry + 1, 12, 3);
    }

    // 4. Golden orb crown at pole tip
    if (flagOrbCanvas) {
      ctx.save();
      ctx.shadowColor = "#FFD43B";
      ctx.shadowBlur = 10;
      ctx.drawImage(flagOrbCanvas, poleCenterX - 13, 43, 26, 26);
      ctx.restore();
    }
  }

  function drawStageIntroBanner() {
    if (gameState !== "playing" || stageIntroTimer <= 0 || !level) return;
    const alpha = Math.min(1, stageIntroTimer / 0.45, (2.4 - stageIntroTimer) / 0.25);
    if (alpha <= 0.02) return;
    const stageName = i18n.t("stageName_" + (level.levelIndex + 1));
    const diffLabel = i18n.t("diff_" + (level.difficulty || selectedDifficulty));
    const text = i18n.t("stageIntro", { stage: level.stageLabel, name: stageName, diff: diffLabel });
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.font = `900 20px ${FONT_UI}`;
    const textW = ctx.measureText(text).width;
    const pillW = Math.max(280, Math.min(820, textW + 44));
    const pillX = Math.round((VIEW_W - pillW) / 2);
    const pillY = 20;
    ctx.fillStyle = "rgba(12, 18, 38, 0.84)";
    ctx.fillRect(pillX, pillY, pillW, 38);
    ctx.strokeStyle = CHARACTERS[selectedChar].accent;
    ctx.lineWidth = 3;
    ctx.strokeRect(pillX, pillY, pillW, 38);
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#FFD43B";
    ctx.fillText(text, VIEW_W / 2, pillY + 20, pillW - 24);
    ctx.restore();
  }

  function render() {
    ctx.save();
    // Screen shake offset
    if (shakeTimer > 0) {
      const sx = (Math.random() - 0.5) * 2 * shakeMag;
      const sy = (Math.random() - 0.5) * 2 * shakeMag;
      ctx.translate(sx, sy);
    }

    const theme = level ? level.theme : "day";
    drawSkyBackdrop(theme);

    if (gameState === "loading") {
      ctx.fillStyle = "#FFFFFF";
      ctx.font = `bold 24px ${FONT_UI}`;
      ctx.textAlign = "center";
      ctx.fillText(i18n.t("loading"), VIEW_W / 2, VIEW_H / 2);
      ctx.restore();
      return;
    }

    const T = level.TILE;
    const startCol = Math.max(0, Math.floor(cameraX / T) - 2);
    const endCol = Math.min(level.COLS - 1, Math.ceil((cameraX + VIEW_W) / T) + 2);

    // 1. Scenery (parallax hills, bushes, clouds)
    ctx.save();
    if (theme === "night") ctx.globalAlpha = 0.62;
    else if (theme === "sunset") ctx.globalAlpha = 0.88;
    for (const sc of level.scenery) {
      const sx = sc.x - cameraX * (sc.type === "cloud" ? 0.65 : 1);
      if (sx < -220 || sx > VIEW_W + 220) continue;
      const img = assets[`bg_${sc.type}`];
      if (!img) continue;
      const w = img.width * 0.9 * sc.scale;
      const h = img.height * 0.9 * sc.scale;
      ctx.drawImage(img, Math.round(sx), Math.round(sc.y - (sc.type === "cloud" ? 0 : h)), Math.round(w), Math.round(h));
    }
    ctx.restore();

    // 2. Pipes
    for (const p of level.pipes) {
      const px = Math.round(p.col * T - cameraX);
      if (px < -120 || px > VIEW_W + 120) continue;
      const py = p.topRow * T;
      const ph = p.height * T;
      ctx.drawImage(assets["tile_pipe"], px, py, T * 2, ph);
    }

    // 3. Tiles (ground, bricks, ?, empty, fake ground, troll blocks)
    for (let r = 0; r < level.ROWS; r++) {
      for (let c = startCol; c <= endCol; c++) {
        const t = level.grid[r][c];
        if (t === "." || t === "P" || t === "H") continue;
        let bounceOffset = 0;
        for (const bb of blockBounces) {
          if (bb.r === r && bb.c === c) bounceOffset = -Math.sin((bb.t / 0.18) * Math.PI) * 10;
        }
        let jitterX = 0;
        if (t === "F" && level.crumblingTiles) {
          for (const ct of level.crumblingTiles) {
            if (ct.r === r && ct.c === c) {
              jitterX = Math.sin(ct.timer * 75) * 2.5;
              break;
            }
          }
        }
        const drawX = Math.round(c * T - cameraX + jitterX);
        const drawY = Math.round(r * T + bounceOffset);
        if (t === "K") {
          ctx.fillStyle = "#2B1B3D";
          ctx.fillRect(drawX, drawY, T, T);
          ctx.strokeStyle = "#FF5252";
          ctx.lineWidth = 3;
          ctx.strokeRect(drawX + 1.5, drawY + 1.5, T - 3, T - 3);
          ctx.fillStyle = "#FFD43B";
          ctx.font = `900 22px ${FONT_UI}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("!", drawX + T / 2, drawY + T / 2 + 1);
          continue;
        }
        const imgKey =
          (t === "G" || t === "F") ? "tile_ground" :
          t === "B" ? "tile_brick" :
          (t === "?" || t === "E" || t === "T") ? "tile_question" : "tile_empty";
        ctx.drawImage(assets[imgKey], drawX, drawY, T, T);
      }
    }

    // 3.5 Cat Mario Traps (pop-up ground spikes & falling sky blocks)
    if (level.traps) {
      for (const tr of level.traps) {
        const tx = Math.round(tr.x - cameraX);
        if (tx < -80 || tx > VIEW_W + 80) continue;
        if (tr.kind === "spike") {
          if (tr.state === "extended") {
            const count = 3;
            const sw = tr.w / count;
            for (let s = 0; s < count; s++) {
              const bx = tx + s * sw;
              ctx.fillStyle = "#12101A";
              ctx.beginPath();
              ctx.moveTo(bx, tr.y);
              ctx.lineTo(bx + sw / 2, tr.y - tr.h);
              ctx.lineTo(bx + sw, tr.y);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = "#E2E8F0";
              ctx.beginPath();
              ctx.moveTo(bx + 2, tr.y);
              ctx.lineTo(bx + sw / 2, tr.y - tr.h + 4);
              ctx.lineTo(bx + sw - 2, tr.y);
              ctx.closePath();
              ctx.fill();
              ctx.fillStyle = "#FF4757";
              ctx.fillRect(Math.round(bx + sw / 2 - 2), tr.y - tr.h + 4, 4, 5);
            }
          }
        } else if (tr.kind === "falling_block" && tr.state === "falling") {
          const ty = Math.round(tr.y);
          ctx.fillStyle = "#2F3640";
          ctx.fillRect(tx, ty, tr.w, tr.h);
          ctx.strokeStyle = "#12101A";
          ctx.lineWidth = 3;
          ctx.strokeRect(tx + 1.5, ty + 1.5, tr.w - 3, tr.h - 3);
          ctx.fillStyle = "#FF4757";
          ctx.fillRect(tx + 15, ty + 15, 10, 10);
          ctx.fillStyle = "#CBD5E1";
          for (let s = 0; s < 3; s++) {
            const sx = tx + 4 + s * 12;
            ctx.beginPath();
            ctx.moveTo(sx, ty + tr.h);
            ctx.lineTo(sx + 4, ty + tr.h + 7);
            ctx.lineTo(sx + 8, ty + tr.h);
            ctx.closePath();
            ctx.fill();
          }
        } else if (tr.kind === "pipe_ambush" && tr.state === "warning") {
          ctx.save();
          ctx.fillStyle = Math.floor(stateTimer * 30) % 2 === 0 ? "#FF4757" : "#FFD43B";
          ctx.strokeStyle = "#12101A";
          ctx.lineWidth = 3;
          ctx.fillRect(tx - 11, tr.y - 26, 22, 20);
          ctx.strokeRect(tx - 11, tr.y - 26, 22, 20);
          ctx.fillStyle = "#FFFFFF";
          ctx.font = `900 15px ${FONT_UI}`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText("!", tx, tr.y - 16);
          ctx.restore();
        } else if (tr.kind === "fake_item" && tr.active) {
          const bobY = Math.sin(tr.bob) * 4;
          ctx.save();
          ctx.shadowColor = "#FF3B3B";
          ctx.shadowBlur = 12;
          if (tr.itemKind === "ram") {
            const ramImg = assets.sam_ram_item;
            if (ramImg) ctx.drawImage(ramImg, 40, 110, 48, 18, tx - 6, Math.round(tr.y + 14 + bobY), 48, 18);
          } else if (tr.itemKind === "gpu") {
            const gpuImg = assets.alice_gpu_item;
            if (gpuImg) ctx.drawImage(gpuImg, 38, 100, 51, 28, tx - 6, Math.round(tr.y + 8 + bobY), 48, 26);
          } else {
            const img = assets.item_oval2;
            if (img) ctx.drawImage(img, tx, Math.round(tr.y + bobY), 34, 40);
          }
          if (Math.sin(stateTimer * 12 + tr.bob) > 0.3) {
            ctx.fillStyle = "#FF3B3B";
            ctx.fillRect(tx + 15, Math.round(tr.y + 4 + bobY), 4, 4);
          }
          ctx.restore();
        }
      }
    }

    // 4. Tall, sleek character-specific Victory Flagpole (ANT / RAM / GPU)
    drawFlagpole();

    // 5. Coins
    for (const coin of level.coins) {
      if (coin.collected) continue;
      const cx = Math.round(coin.x - cameraX);
      if (cx < -50 || cx > VIEW_W + 50) continue;
      const cy = Math.round(coin.y + Math.sin(coin.bob) * 4);
      ctx.drawImage(assets["tile_coin"], cx, cy, 26, 28);
    }

    // 6. Collectible Power-Up Items (Glowing Balls, RAM sticks, or RTX GPUs)
    for (const it of level.items) {
      const ix = Math.round(it.x - cameraX);
      if (ix < -60 || ix > VIEW_W + 60) continue;
      const bobY = it.grounded && it.vx === 0 ? Math.sin(it.bob) * 4 : 0;
      if (it.kind === "ram") {
        const ramImg = assets.sam_ram_item;
        if (ramImg) {
          ctx.save();
          ctx.shadowColor = "#47F59A";
          ctx.shadowBlur = 10;
          ctx.drawImage(ramImg, 40, 110, 48, 18, ix - 6, Math.round(it.y + 14 + bobY), 48, 18);
          ctx.restore();
        }
      } else if (it.kind === "gpu") {
        const gpuImg = assets.alice_gpu_item;
        if (gpuImg) {
          ctx.save();
          ctx.shadowColor = "#76B900";
          ctx.shadowBlur = 10;
          ctx.drawImage(gpuImg, 38, 100, 51, 28, ix - 6, Math.round(it.y + 8 + bobY), 48, 26);
          ctx.restore();
        }
      } else {
        const f = (Math.floor(it.bob) % 3) + 1;
        const img = assets[`item_oval${f}`];
        ctx.drawImage(img, ix, Math.round(it.y + bobY), 34, 40);
      }
    }

    const drawEliteHpBar = (cx, topY, hp, maxHp, fillCol) => {
      const pipW = 12;
      const gap = 4;
      const totalW = maxHp * pipW + (maxHp - 1) * gap;
      const startX = Math.round(cx - totalW / 2);
      const y = Math.round(topY - 12);
      for (let p = 0; p < maxHp; p++) {
        ctx.fillStyle = "#12101A";
        ctx.fillRect(startX + p * (pipW + gap) - 1, y - 1, pipW + 2, 7);
        ctx.fillStyle = p < hp ? fillCol : "#334155";
        ctx.fillRect(startX + p * (pipW + gap), y, pipW, 5);
      }
    };

    // 7. Enemies & Elites
    for (const en of level.enemies) {
      const ex = Math.round(en.x - cameraX);
      if (ex < -140 || ex > VIEW_W + 140) continue;
      const stunned = en.stunTimer > 0;

      if (en.kind === "crab" || en.kind === "crab_shooter") {
        const isShooter = en.kind === "crab_shooter";
        let img;
        if (!en.alive) {
          img = assets.crab_idle;
        } else if (isShooter && en.shootTimer > 0) {
          img = en.shootTimer > 0.36 ? assets.crab_windup : assets.crab_strike;
        } else if (en.pinchTimer > 0) {
          if (en.pinchTimer > 0.36) img = assets.crab_windup;
          else if (en.pinchTimer >= 0.14) img = assets.crab_strike;
          else img = assets.crab_recover;
        } else {
          const f = (Math.floor(en.walkPhase) % 2) + 1;
          img = assets[`crab_walk${f}`];
        }
        const scale = isShooter ? 1.42 : 1.25;
        const drawW = Math.round(img.width * scale);
        const drawH = en.alive ? Math.round(img.height * scale) : 22;
        const anchorX = Math.round(27 * scale);
        const bodyCenterX = Math.round(ex + en.w / 2);
        const drawY = Math.round(en.y + en.h - drawH);
        ctx.save();
        if (stunned && Math.floor(stateTimer * 24) % 2 === 0) ctx.globalAlpha = 0.45;
        ctx.translate(bodyCenterX, drawY);
        if (en.facing < 0) ctx.scale(-1, 1);
        ctx.drawImage(img, -anchorX, 0, drawW, drawH);
        const shellTop = img === assets.crab_walk2 ? 8 : 11;
        const curlsY = Math.round((shellTop - 12) * drawH / img.height);
        if (isShooter) {
          ctx.drawImage(assets.shooter_curls, -anchorX + 2, curlsY,
            Math.round(41 * scale), Math.round(19 * drawH / img.height));
        }
        ctx.restore();
        if (isShooter && en.alive) {
          ctx.save();
          if (en.shootTimer > 0) {
            ctx.fillStyle = "#FF4757";
            ctx.shadowColor = "#FF4757";
            ctx.shadowBlur = 10;
            ctx.beginPath();
            ctx.arc(bodyCenterX + en.facing * 26, en.y + 18, 6, 0, Math.PI * 2);
            ctx.fill();
          }
          ctx.restore();
          drawEliteHpBar(bodyCenterX, drawY + curlsY, en.hp, en.maxHp, "#FF4757");
        }
        continue;
      }

      if (en.kind === "spy" || en.kind === "elite_spy") {
        const isEliteSpy = en.kind === "elite_spy";
        let img;
        if (!en.alive) {
          img = assets.spy_idle;
        } else if (en.kissTimer > 0 || en.siphoning) {
          img = assets.spy_listen;
        } else {
          const f = (Math.floor(en.walkPhase) % 2) + 1;
          img = assets[`spy_walk${f}`];
        }
        const scale = isEliteSpy ? 1.08 : 1.0;
        const drawW = Math.round(106 * scale);
        const drawH = en.alive ? Math.round(106 * scale) : 36;
        const footPad = en.alive ? Math.round(17 * scale) : 6;
        const bodyCenterX = Math.round(ex + en.w / 2);
        const drawY = Math.round(en.y + en.h - drawH + footPad);
        ctx.save();
        if (stunned && Math.floor(stateTimer * 24) % 2 === 0) ctx.globalAlpha = 0.45;
        if (isEliteSpy && en.alive && en.siphoning) {
          ctx.shadowColor = "#76B900";
          ctx.shadowBlur = 14;
        }
        if (en.facing < 0) {
          ctx.translate(bodyCenterX, 0);
          ctx.scale(-1, 1);
          ctx.drawImage(img, -drawW / 2, drawY, drawW, drawH);
        } else {
          ctx.drawImage(img, bodyCenterX - drawW / 2, drawY, drawW, drawH);
        }
        ctx.restore();
        if (isEliteSpy && en.alive) {
          // Neon cyber visor + HP bar
          ctx.save();
          ctx.fillStyle = "#12101A";
          ctx.fillRect(bodyCenterX + en.facing * 2 - 9, en.y + 8, 18, 6);
          ctx.fillStyle = "#76B900";
          ctx.fillRect(bodyCenterX + en.facing * 2 - 7, en.y + 9, 14, 4);
          ctx.restore();
          drawEliteHpBar(bodyCenterX, en.y - 4, en.hp, en.maxHp, "#76B900");
        }
        if (en.alive && en.kissTimer > 0.36) {
          const charge = 1 - (en.kissTimer - 0.36) / 0.20;
          const mx = Math.round(bodyCenterX + en.facing * 20);
          const my = Math.round(en.y + 18);
          ctx.save();
          ctx.shadowColor = "#FF4D94";
          ctx.shadowBlur = 10;
          drawPixelHeart(mx, my, 10 + charge * 10);
          ctx.restore();
        }
        continue;
      }

      const isMage = en.kind === "whale_mage";
      const isMini = en.kind === "mini_whale";
      let img;
      if (!en.alive) {
        img = assets["whale_squish"];
      } else if (en.headbuttTimer > 0 || (isMage && en.castTimer > 0)) {
        img = assets["whale_headbutt"];
      } else {
        const f = (Math.floor(en.walkPhase) % 2) + 1;
        img = assets[`whale_walk${f}`];
      }
      const drawH = !en.alive ? (isMini ? 22 : 30) : (isMini ? 34 : (isMage ? 56 : 48));
      const drawW = Math.round(img.width * (drawH / img.height));
      const drawY = en.y + en.h - drawH;
      const bodyCenterX = Math.round(ex + en.w / 2);
      ctx.save();
      if (stunned && Math.floor(stateTimer * 24) % 2 === 0) ctx.globalAlpha = 0.45;
      ctx.translate(bodyCenterX, Math.round(drawY));
      if (en.facing < 0) ctx.scale(-1, 1);
      ctx.drawImage(img, Math.round(-drawW / 2), 0, drawW, drawH);
      const castingPose = img === assets.whale_headbutt;
      const hatTop = castingPose ? -16 : -22;
      if (isMage && en.alive) {
        const crownX = Math.round(drawW * (castingPose ? 0.16 : 0.09));
        ctx.drawImage(assets.mage_hat, crownX - 21, hatTop);
      }
      ctx.restore();

      if (isMage && en.alive) {
        ctx.save();
        const orbX = Math.round(bodyCenterX + en.facing * (drawW / 2 + 4));
        const orbY = Math.round(drawY + 3 + Math.sin(stateTimer * 7) * 3);
        ctx.shadowColor = "#C084FC";
        ctx.shadowBlur = en.castTimer > 0 ? 16 : 8;
        ctx.fillStyle = en.castTimer > 0 ? "#FDE047" : "#C084FC";
        ctx.beginPath();
        ctx.arc(orbX, orbY, en.castTimer > 0 ? 7 : 5, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        drawEliteHpBar(bodyCenterX, drawY + hatTop, en.hp, en.maxHp, "#C084FC");
      }
    }

    // 7.4 Elite Spy GPU Siphon Beams
    for (const beam of activeSiphons) {
      const x1 = Math.round(beam.x1 - cameraX);
      const y1 = Math.round(beam.y1);
      const x2 = Math.round(beam.x2 - cameraX);
      const y2 = Math.round(beam.y2);
      ctx.save();
      ctx.strokeStyle = "#76B900";
      ctx.lineWidth = 4;
      ctx.shadowColor = "#76B900";
      ctx.shadowBlur = 10;
      ctx.beginPath();
      const segs = 10;
      for (let s = 0; s <= segs; s++) {
        const t = s / segs;
        const bx = x1 + (x2 - x1) * t;
        const wave = s === 0 || s === segs ? 0 : Math.sin(stateTimer * 24 + s * 1.3) * 6;
        const by = y1 + (y2 - y1) * t + wave;
        if (s === 0) ctx.moveTo(bx, by);
        else ctx.lineTo(bx, by);
      }
      ctx.stroke();
      for (let d = 0; d < 3; d++) {
        const frac = (stateTimer * 1.8 + d / 3) % 1;
        const dx = x1 + (x2 - x1) * frac;
        const dy = y1 + (y2 - y1) * frac;
        ctx.fillStyle = d % 2 === 0 ? "#B8FF4D" : "#FF4D94";
        ctx.fillRect(Math.round(dx - 3), Math.round(dy - 3), 6, 6);
      }
      ctx.restore();
    }

    // 7.5 Flying Kiss & Ban-Mail Projectiles
    for (const proj of projectiles) {
      const px = Math.round(proj.x + proj.w / 2 - cameraX);
      const py = Math.round(proj.y + proj.h / 2);
      if (px < -40 || px > VIEW_W + 40) continue;
      if (proj.kind === "ban_mail") {
        ctx.drawImage(assets.ban_envelope, px - 17, py - 11);
        continue;
      }
      const pulse = Math.sin(proj.age * 16) * 2.5;
      ctx.save();
      ctx.shadowColor = "#FF4D94";
      ctx.shadowBlur = 12;
      drawPixelHeart(px, py, 24 + pulse);
      ctx.restore();
    }

    // 8. Active Player (Dari00, Ram Altman, or Alice, with flickering invincibility when hurt)
    const spr = getPlayerSprite();
    if (spr.img) {
      const elastic = spr.mounted && Math.abs(player.eggStretch) > 0.004;
      const img = elastic ? drawElasticMount(spr.img, player.eggStretch) : spr.img;
      const scale = spr.drawH / spr.img.height;
      const drawH = Math.round(img.height * scale);
      const drawW = Math.round(img.width * scale);
      const headOffset = elastic ? (eggPadding - spr.img.height * 0.42 * player.eggStretch) * scale : (spr.headOffset || 0);
      const feetX = player.x + player.w / 2 - cameraX + (spr.rollX || 0) * player.facing;
      const feetY = player.y + player.h + (spr.rollX !== undefined ? 2 : 0);
      const dx = Math.round(feetX - drawW / 2);
      const dy = Math.round(feetY - drawH);

      ctx.save();
      const glowing = !player.dead && player.hurtKnockbackTimer <= 0 &&
        (player.hasEatenOnce || player.balls >= 2);
      if (glowing) {
        const pulse = (1 + Math.sin(stateTimer * 7)) / 2;
        const glowColor = selectedChar === "altman" ? "#47F59A" : (selectedChar === "alice" ? "#76B900" : "#ffcf31");
        const sparkCol = selectedChar === "altman" ? "#7BFFB2" : (selectedChar === "alice" ? "#A3FF4D" : "#ffea79");
        ctx.shadowColor = glowColor;
        ctx.shadowBlur = 6 + 10 * pulse;
        for (let i = 0; i < 3; i++) {
          const phase = (stateTimer * 0.8 + i / 3) % 1;
          const x = Math.round(feetX + Math.cos(stateTimer * 3 + i * 2) * (selectedChar === "dario" ? spr.img.width * scale * 0.40 : 28));
          const y = Math.round(feetY - (drawH - headOffset) * (0.18 + 0.73 * phase));
          const radius = 1 + Math.round(2 * Math.sin(phase * Math.PI));
          ctx.fillStyle = sparkCol;
          ctx.fillRect(x - radius, y, 2 * radius + 1, 1);
          ctx.fillRect(x, y - radius, 1, 2 * radius + 1);
          ctx.fillStyle = "#fffce2";
          ctx.fillRect(x, y, 1, 1);
        }
      }
      if (player.invincibleTimer > 0 && player.hurtKnockbackTimer <= 0 && !player.dead) {
        ctx.globalAlpha = Math.sin(player.invincibleTimer * 36) > 0 ? 0.24 : 0.82;
      }
      if (!player.dead && player.gpuDrainTimer > 0) {
        ctx.shadowColor = Math.sin(stateTimer * 18) > 0 ? "#76B900" : "#FF4D94";
        ctx.shadowBlur = 14;
      }
      const flip = player.facing < 0;
      if (flip) {
        ctx.translate(feetX, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(img, -drawW / 2, dy, drawW, drawH);
      } else {
        ctx.drawImage(img, dx, dy, drawW, drawH);
      }
      ctx.restore();

      if (!player.dead) {
        drawOverheadCounter(feetX, dy + headOffset, player.balls);
        if (player.gpuDrainTimer > 0) {
          ctx.save();
          ctx.font = `900 13px ${FONT_UI}`;
          ctx.textAlign = "center";
          ctx.lineWidth = 3;
          ctx.strokeStyle = "#12101A";
          const drainTag = i18n.t("popupGpuDrain");
          const ty = Math.round(dy + headOffset - 32);
          ctx.strokeText(drainTag, feetX, ty);
          ctx.fillStyle = "#A3FF4D";
          ctx.fillText(drainTag, feetX, ty);
          ctx.restore();
        }
      }
    }

    // 9. Particles & Popups
    for (const p of particles) {
      const px = Math.round(p.x - cameraX);
      const py = Math.round(p.y);
      if (p.kind === "ring") {
        ctx.save();
        ctx.globalAlpha = p.life / p.maxLife;
        ctx.strokeStyle = p.color;
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.arc(px, py, p.r, 0, Math.PI * 2);
        ctx.stroke();
        ctx.restore();
      } else if (p.kind === "heart") {
        drawPixelHeart(px, py, p.size);
      } else {
        ctx.save();
        ctx.globalAlpha = Math.min(1, p.life / (p.maxLife * 0.5));
        ctx.fillStyle = p.color;
        ctx.fillRect(px, py, p.size, p.size);
        ctx.restore();
      }
    }

    ctx.save();
    ctx.font = "900 15px 'Courier New', monospace";
    ctx.textAlign = "center";
    for (const pop of popups) {
      const px = Math.round(pop.x - cameraX);
      const py = Math.round(pop.y);
      ctx.lineWidth = 4;
      ctx.strokeStyle = "#12101A";
      ctx.strokeText(pop.text, px, py);
      ctx.fillStyle = pop.color;
      ctx.fillText(pop.text, px, py);
    }
    ctx.restore();

    drawStageIntroBanner();

    // Character Select & Title Overlay
    if (gameState === "title") {
      drawCharacterSelectScreen();
    }

    // Death Giant "YOU LOSE" Banner Drop
    if (gameState === "lose" && banner.active) {
      drawGiantYouLoseBanner();
    }

    // Stage Clear Modal (1-1 -> 1-2 -> 1-3)
    if (gameState === "stageClear") {
      const cfg = CHARACTERS[selectedChar];
      ctx.save();
      ctx.fillStyle = "rgba(12, 18, 38, 0.80)";
      ctx.fillRect(160, 125, 640, 240);
      ctx.strokeStyle = cfg.accent;
      ctx.lineWidth = 4;
      ctx.strokeRect(160, 125, 640, 240);
      ctx.textAlign = "center";
      ctx.font = `900 44px ${FONT_DISPLAY}`;
      ctx.fillStyle = cfg.accent;
      ctx.fillText(i18n.t("stageClearTitle", { stage: level.stageLabel }), VIEW_W / 2, 194, 590);
      ctx.font = `700 22px ${FONT_UI}`;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(
        i18n.t("victoryStats", { score, item: i18n.t("item_" + selectedChar), count: player.balls }),
        VIEW_W / 2,
        252,
        590
      );
      ctx.fillStyle = "#8CF79B";
      const nextLabel = `1-${currentLevelIndex + 2}`;
      ctx.fillText(
        i18n.t(isTouchDevice() ? "nextStagePromptTouch" : "nextStagePrompt", { next: nextLabel }),
        VIEW_W / 2,
        312,
        590
      );
      ctx.restore();
    }

    // Final Victory Modal (All 3 Stages Cleared)
    if (gameState === "victory") {
      const cfg = CHARACTERS[selectedChar];
      ctx.save();
      ctx.fillStyle = "rgba(12, 18, 38, 0.84)";
      ctx.fillRect(150, 102, 660, 276);
      ctx.strokeStyle = cfg.accent;
      ctx.lineWidth = 4;
      ctx.strokeRect(150, 102, 660, 276);
      ctx.textAlign = "center";
      ctx.font = `900 42px ${FONT_DISPLAY}`;
      ctx.fillStyle = cfg.accent;
      ctx.fillText(i18n.t("win_" + selectedChar), VIEW_W / 2, 162, 610);
      ctx.font = `900 22px ${FONT_UI}`;
      ctx.fillStyle = "#FFD43B";
      ctx.fillText(i18n.t("allClearBadge"), VIEW_W / 2, 206, 610);
      ctx.font = `800 18px ${FONT_UI}`;
      ctx.fillStyle = "#A9B6F0";
      ctx.fillText(
        i18n.t("victoryDiff", { diff: i18n.t("diff_" + selectedDifficulty) }),
        VIEW_W / 2,
        240,
        610
      );
      ctx.font = `700 22px ${FONT_UI}`;
      ctx.fillStyle = "#FFFFFF";
      ctx.fillText(
        i18n.t("victoryStats", { score, item: i18n.t("item_" + selectedChar), count: player.balls }),
        VIEW_W / 2,
        282,
        610
      );
      ctx.fillStyle = "#8CF79B";
      ctx.fillText(i18n.t(isTouchDevice() ? "victorySubTouch" : "victorySub"), VIEW_W / 2, 336, 610);
      ctx.restore();
    }

    ctx.restore();
  }

  function drawCharacterSelectScreen() {
    ctx.save();
    ctx.fillStyle = "rgba(8, 12, 26, 0.78)";
    ctx.fillRect(0, 0, VIEW_W, VIEW_H);

    const selectTitle = i18n.t("selectTitle");
    ctx.textAlign = "center";
    ctx.font = `900 46px ${FONT_DISPLAY}`;
    ctx.lineWidth = 9;
    ctx.strokeStyle = "#12101A";
    ctx.strokeText(selectTitle, VIEW_W / 2, 68);
    ctx.fillStyle = "#FFD43B";
    ctx.fillText(selectTitle, VIEW_W / 2, 68);

    const drawCard = (cfg, rect, isSelected, isHovered) => {
      const bob = isSelected ? Math.sin(stateTimer * 6) * 4 : 0;
      ctx.save();
      ctx.fillStyle = isSelected ? "rgba(26, 38, 76, 0.96)" : "rgba(17, 24, 48, 0.88)";
      ctx.strokeStyle = isSelected ? cfg.accent : (isHovered ? "#7F97D6" : "#354778");
      ctx.lineWidth = isSelected ? 5 : 3;
      ctx.fillRect(rect.x, rect.y, rect.w, rect.h);
      ctx.strokeRect(rect.x, rect.y, rect.w, rect.h);

      const cx = rect.x + rect.w / 2;
      // Show ONLY character + item + character name (no extra descriptions!)
      if (cfg.id === "dario") {
        const dImg = assets.dario_angry_idle;
        if (dImg) {
          const h = 112;
          const w = Math.round(dImg.width * (h / dImg.height));
          ctx.drawImage(dImg, Math.round(cx - w / 2 - 28), Math.round(rect.y + 34 + bob), w, h);
        }
        const oImg = assets.item_oval2;
        if (oImg) ctx.drawImage(oImg, Math.round(cx + 24), Math.round(rect.y + 66 - bob * 0.5), 40, 46);
      } else if (cfg.id === "altman") {
        const sImg = assets.sam_idle;
        if (sImg) {
          ctx.drawImage(sImg, 32, 42, 64, 86, Math.round(cx - 72), Math.round(rect.y + 34 + bob), 82, 110);
        }
        const rImg = assets.sam_ram_item;
        if (rImg) ctx.drawImage(rImg, 40, 110, 48, 18, Math.round(cx + 16), Math.round(rect.y + 78 - bob * 0.5), 60, 22);
      } else {
        const aImg = assets.alice_idle;
        if (aImg) {
          ctx.drawImage(aImg, 32, 42, 64, 86, Math.round(cx - 72), Math.round(rect.y + 34 + bob), 82, 110);
        }
        const gImg = assets.alice_gpu_item;
        if (gImg) ctx.drawImage(gImg, 38, 100, 51, 28, Math.round(cx + 16), Math.round(rect.y + 70 - bob * 0.5), 60, 32);
      }

      ctx.font = "900 28px 'Courier New', monospace";
      ctx.fillStyle = isSelected ? cfg.accent : "#FFFFFF";
      ctx.fillText(cfg.name, cx, rect.y + 206, rect.w - 20);
      ctx.restore();
    };

    for (const id of CHAR_ORDER) {
      drawCard(CHARACTERS[id], SELECT_CARDS[id], selectedChar === id, hoverTarget === id);
    }

    // Difficulty Selector Pills (Easy / Normal / Hard)
    const sbAccent = CHARACTERS[selectedChar].accent;
    const activeDiffPill = SELECT_CARDS.diffPills.find((p) => p.id === selectedDifficulty) || SELECT_CARDS.diffPills[1];
    ctx.save();
    ctx.textBaseline = "middle";
    ctx.font = `800 18px ${FONT_UI}`;
    ctx.textAlign = "right";
    ctx.fillStyle = "#B8C7EE";
    ctx.fillText(i18n.t("diffSelectLabel"), 312, 392);

    ctx.textAlign = "center";
    for (const pill of SELECT_CARDS.diffPills) {
      const isActive = selectedDifficulty === pill.id;
      const isHovered = hoverTarget === "diff_" + pill.id;
      ctx.fillStyle = isActive ? "rgba(38, 54, 104, 0.98)" : "rgba(17, 24, 48, 0.88)";
      ctx.strokeStyle = isActive ? pill.accent : (isHovered ? "#7F97D6" : "#354778");
      ctx.lineWidth = isActive ? 3 : 2;
      ctx.fillRect(pill.x, pill.y, pill.w, pill.h);
      ctx.strokeRect(pill.x, pill.y, pill.w, pill.h);
      ctx.font = `900 18px ${FONT_UI}`;
      ctx.fillStyle = isActive ? pill.accent : "#DCE5FF";
      ctx.fillText(i18n.t("diff_" + pill.id), pill.x + pill.w / 2, pill.y + pill.h / 2 + 1, pill.w - 12);
    }

    ctx.textAlign = "left";
    ctx.font = `800 16px ${FONT_UI}`;
    ctx.fillStyle = activeDiffPill.accent;
    ctx.fillText(i18n.t("diffDesc_" + selectedDifficulty), 648, 392, 290);
    ctx.restore();

    // Start Button
    const sb = SELECT_CARDS.startBtn;
    ctx.fillStyle = hoverTarget === "start" ? sbAccent : "#243462";
    ctx.strokeStyle = sbAccent;
    ctx.lineWidth = 4;
    ctx.fillRect(sb.x, sb.y, sb.w, sb.h);
    ctx.strokeRect(sb.x, sb.y, sb.w, sb.h);
    ctx.font = `900 24px ${FONT_UI}`;
    ctx.fillStyle = hoverTarget === "start" ? "#12101A" : "#FFFFFF";
    ctx.fillText(i18n.t("startBtn"), sb.x + sb.w / 2, sb.y + 35);

    ctx.restore();
  }

  let lastTs = 0;
  function loop(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    update(dt);
    render();
    requestAnimationFrame(loop);
  }

  // Expose debug hook for automated browser testing (optional non-intrusive inspection)
  window.__SUPER_DARIO__ = {
    get state() { return gameState; },
    get player() { return player; },
    get banner() { return banner; },
    get lang() { return i18n.getLang(); },
    get stage() { return level ? level.stageLabel : "1-1"; },
    get levelIndex() { return currentLevelIndex; },
    get difficulty() { return selectedDifficulty; },
    get elites() { return level ? level.enemies.filter((e) => e.isElite).length : 0; },
    get traps() { return level && level.traps ? level.traps.length : 0; },
    setLang: (l) => i18n.setLang(l),
    setDifficulty: (d) => selectDifficulty(d),
    setStage: (idx) => {
      currentLevelIndex = Math.max(0, Math.min(TOTAL_LEVELS - 1, idx | 0));
      resetLevelState();
    },
    warpNearFlag: () => {
      if (player && level) {
        player.x = (level.flagpoleCol - 4) * level.TILE;
        player.y = 13 * level.TILE - player.h;
        cameraX = Math.max(0, level.width - VIEW_W);
      }
    },
  };

  i18n.onChange(applyDomTranslations);
  document.body.classList.toggle("is-touch", isTouchDevice());
  window.addEventListener(
    "pointerdown",
    (e) => {
      if (e.pointerType === "touch") document.body.classList.add("is-touch");
    },
    { passive: true }
  );
  resetLevelState();
  applyDomTranslations();
  gameState = "loading";
  loadAssets(() => {
    for (const prefix of ["dario_angry", "dario_glow", "dario_jojo", "sam", "alice"]) {
      unpackAnimation(prefix + "_stride", strideFrameCount, 1);
    }
    unpackAnimation("alice_dissolve", 8, 3);
    prepareFlagSprites();
    gameState = "title";
    requestAnimationFrame(loop);
  });
})();
