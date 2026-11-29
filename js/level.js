/**
 * Super Dario multi-stage, multi-difficulty level builder:
 *   Stages:
 *     0: 1-1 Silicon Meadow (Day)
 *     1: 1-2 Sunset Canyon (Sunset)
 *     2: 1-3 Midnight Citadel (Night)
 *   Difficulties:
 *     easy / normal / hard (scaled enemy density, character-specific elites, Cat Mario traps)
 * Grid: COLS x 15 rows, TILE = 40px.
 */
(function () {
  const TILE = 40;
  const ROWS = 15;
  const TOTAL_LEVELS = 3;

  const DIFF_SETTINGS = {
    easy: { speedMul: 0.85, startBalls: 2, timeBonus: 60, eliteCounts: [0, 1, 2], trapLevel: 0 },
    normal: { speedMul: 1.0, startBalls: 1, timeBonus: 0, eliteCounts: [2, 3, 4], trapLevel: 1 },
    hard: { speedMul: 1.35, startBalls: 1, timeBonus: -60, eliteCounts: [6, 8, 10], trapLevel: 2 },
  };

  function normalizeDifficulty(diff) {
    return diff === "easy" || diff === "hard" ? diff : "normal";
  }

  function createGrid(cols) {
    return Array.from({ length: ROWS }, () => Array(cols).fill("."));
  }

  function addGround(grid, cols, gaps) {
    for (let c = 0; c < cols; c++) {
      if (!gaps.has(c)) {
        grid[13][c] = "G";
        grid[14][c] = "G";
      }
    }
  }

  function addScenery(scenery, cols) {
    for (let c = 2; c < cols - 15; c += 18) {
      scenery.push({ type: "hill", x: c * TILE, y: 13 * TILE, scale: (c % 36 === 2) ? 1.15 : 0.85 });
      scenery.push({ type: "bush", x: (c + 9) * TILE, y: 13 * TILE, scale: 0.9 });
      scenery.push({ type: "cloud", x: (c + 5) * TILE, y: (2 + (c % 3)) * TILE, scale: 0.95 });
    }
  }

  function addPipes(grid, pipes, pipeDefs) {
    for (const p of pipeDefs) {
      const topRow = 13 - p.height;
      pipes.push({ col: p.col, topRow, height: p.height });
      for (let r = topRow; r < 13; r++) {
        grid[r][p.col] = "P";
        grid[r][p.col + 1] = "P";
      }
    }
  }

  function addStaircase(grid, startCol, steps, ascending = true) {
    for (let i = 0; i < steps; i++) {
      const startRow = ascending ? 12 - i : (13 - steps) + i;
      for (let r = startRow; r <= 12; r++) {
        grid[r][startCol + i] = "U";
      }
    }
  }

  function addCoinsRow(coins, startCol, endCol, row) {
    for (let c = startCol; c <= endCol; c++) {
      coins.push({ x: c * TILE + 8, y: row * TILE, collected: false, bob: c * 0.45 });
    }
  }

  function addCoinsArc(coins, startCol, endCol, baseRow, peakLift) {
    const span = Math.max(1, endCol - startCol);
    for (let c = startCol; c <= endCol; c++) {
      const t = (c - startCol) / span;
      const lift = Math.sin(t * Math.PI) * peakLift;
      coins.push({ x: c * TILE + 8, y: (baseRow - lift) * TILE, collected: false, bob: c * 0.5 });
    }
  }

  function createEnemy(characterId, col, surfaceRow, speedScale) {
    const scale = speedScale || 1;
    if (characterId === "altman") {
      return {
        kind: "crab",
        isElite: false,
        hp: 1,
        maxHp: 1,
        x: col * TILE,
        y: surfaceRow * TILE - 38,
        w: 52,
        h: 38,
        vx: -Math.round(88 * scale),
        vy: 0,
        alive: true,
        squishTimer: 0,
        pinchTimer: 0,
        pinchCooldown: 0,
        pinchHitDone: false,
        facing: -1,
        walkPhase: col * 0.4,
      };
    }
    if (characterId === "alice") {
      return {
        kind: "spy",
        isElite: false,
        hp: 1,
        maxHp: 1,
        x: col * TILE,
        y: surfaceRow * TILE - 66,
        w: 40,
        h: 66,
        vx: -Math.round(92 * scale),
        vy: 0,
        alive: true,
        squishTimer: 0,
        kissTimer: 0,
        kissCooldown: 0.4 + (col % 3) * 0.25,
        kissFired: false,
        facing: -1,
        walkPhase: col * 0.4,
      };
    }
    return {
      kind: "whale",
      isElite: false,
      hp: 1,
      maxHp: 1,
      x: col * TILE,
      y: surfaceRow * TILE - 44,
      w: 44,
      h: 44,
      vx: -Math.round(82 * scale),
      vy: 0,
      alive: true,
      squishTimer: 0,
      headbuttTimer: 0,
      facing: -1,
      walkPhase: col * 0.4,
    };
  }

  function createEliteEnemy(characterId, col, surfaceRow, speedScale, diff) {
    const scale = speedScale || 1;
    if (characterId === "altman") {
      return {
        kind: "crab_shooter",
        isElite: true,
        hp: 2,
        maxHp: 2,
        x: col * TILE,
        y: surfaceRow * TILE - 42,
        w: 58,
        h: 42,
        vx: -Math.round(70 * scale),
        vy: 0,
        alive: true,
        squishTimer: 0,
        stunTimer: 0,
        shootTimer: 0,
        shootCooldown: diff === "hard" ? 1.85 : 2.6,
        shootFired: false,
        burstLeft: 0,
        facing: -1,
        walkPhase: col * 0.35,
      };
    }
    if (characterId === "alice") {
      return {
        kind: "elite_spy",
        isElite: true,
        hp: 2,
        maxHp: 2,
        x: col * TILE,
        y: surfaceRow * TILE - 70,
        w: 44,
        h: 70,
        vx: -Math.round(74 * scale),
        vy: 0,
        alive: true,
        squishTimer: 0,
        stunTimer: 0,
        siphoning: false,
        siphonTickAccum: 0,
        kissTimer: 0,
        kissCooldown: diff === "hard" ? 2.2 : 3.0,
        kissFired: false,
        facing: -1,
        walkPhase: col * 0.35,
      };
    }
    return {
      kind: "whale_mage",
      isElite: true,
      hp: 2,
      maxHp: 2,
      x: col * TILE,
      y: surfaceRow * TILE - 50,
      w: 52,
      h: 50,
      vx: -Math.round(64 * scale),
      vy: 0,
      alive: true,
      squishTimer: 0,
      stunTimer: 0,
      castTimer: 0,
      castCooldown: diff === "hard" ? 2.4 : 3.4,
      castFired: false,
      summonCount: 0,
      facing: -1,
      walkPhase: col * 0.35,
    };
  }

  function applyTraps(grid, traps, trapDef, trapLevel, itemKind) {
    if (trapLevel <= 0) return;

    for (const h of trapDef.hidden) {
      if (h.level <= trapLevel && grid[h.r][h.c] === ".") {
        grid[h.r][h.c] = "H";
      }
    }
    for (const f of trapDef.fakeGround) {
      if (f.level <= trapLevel) {
        for (const c of f.cols) {
          if (grid[13][c] === "G") grid[13][c] = "F";
          if (grid[14] && grid[14][c] === "G") grid[14][c] = "F";
        }
      }
    }
    for (const t of trapDef.trollBlocks) {
      if (t.level <= trapLevel && grid[t.r][t.c] === ".") {
        grid[t.r][t.c] = "T";
      }
    }
    for (const sp of trapDef.spikes) {
      if (sp.level <= trapLevel) {
        traps.push({
          kind: "spike",
          col: sp.col,
          x: sp.col * TILE + 4,
          y: 13 * TILE,
          w: 32,
          h: 26,
          state: "hidden",
          timer: 0,
          cooldown: 0,
        });
      }
    }
    for (const fb of trapDef.falling) {
      if (fb.level <= trapLevel) {
        const startY = trapLevel >= 2 ? -18 : -36;
        traps.push({
          kind: "falling_block",
          col: fb.col,
          x: fb.col * TILE,
          y: startY,
          startY,
          w: 40,
          h: 40,
          vy: 0,
          state: "armed",
          triggered: false,
        });
      }
    }
    for (const pa of trapDef.pipeAmbush || []) {
      if (pa.level <= trapLevel) {
        traps.push({
          kind: "pipe_ambush",
          col: pa.col,
          x: pa.col * TILE + 20,
          y: pa.topRow * TILE,
          state: "armed",
          warnTimer: 0,
        });
      }
    }
    for (const fi of trapDef.fakeItems || []) {
      if (fi.level <= trapLevel) {
        traps.push({
          kind: "fake_item",
          x: fi.col * TILE + 4,
          y: fi.row * TILE,
          w: 34,
          h: 38,
          itemKind,
          bob: fi.col * 0.7,
          active: true,
        });
      }
    }
  }

  function thinHardPowerups(grid, items) {
    items.length = 0;
    const cols = grid[0].length;
    let eCount = 0;
    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < ROWS; r++) {
        if (grid[r][c] === "E") {
          eCount++;
          if (eCount > 2) {
            const rem = eCount - 2;
            if (rem % 2 === 1) {
              grid[r][c] = rem % 4 === 3 ? "T" : "?";
            }
          }
        }
      }
    }
  }

  function populateEnemies(enemies, characterId, speedScale, diff, cfg, stageData) {
    let groundCols = stageData.baseGroundCols;
    if (diff === "easy") {
      groundCols = groundCols.filter((_, idx) => idx % 4 !== 3);
    } else if (diff === "hard") {
      groundCols = groundCols.concat(stageData.extraHardGroundCols);
    }
    for (const c of groundCols) {
      enemies.push(createEnemy(characterId, c, 13, speedScale));
    }

    let elevated = stageData.elevatedDefs || [];
    if (diff === "hard" && stageData.extraHardElevatedDefs) {
      elevated = elevated.concat(stageData.extraHardElevatedDefs);
    }
    for (const ev of elevated) {
      enemies.push(createEnemy(characterId, ev.col, ev.row, speedScale));
    }

    const eliteCount = cfg.eliteCounts[stageData.levelIndex] || 0;
    for (let i = 0; i < Math.min(eliteCount, stageData.eliteDefs.length); i++) {
      const el = stageData.eliteDefs[i];
      enemies.push(createEliteEnemy(characterId, el.col, el.row, speedScale, diff));
    }
  }

  function buildStageOne(characterId, itemKind, diff, cfg) {
    const COLS = 220;
    const grid = createGrid(COLS);
    const items = [];
    const coins = [];
    const enemies = [];
    const pipes = [];
    const scenery = [];
    const traps = [];

    addGround(grid, COLS, new Set([69, 70, 86, 87, 88, 153, 154]));
    addScenery(scenery, COLS);

    // Opening stretch
    grid[9][12] = "E";
    grid[9][16] = "B";
    grid[9][17] = "?";
    grid[9][18] = "B";
    grid[9][19] = "E";
    grid[9][20] = "B";
    grid[5][18] = "E";
    addCoinsRow(coins, 16, 20, 7.4);

    addPipes(grid, pipes, [
      { col: 28, height: 2 },
      { col: 38, height: 3 },
      { col: 47, height: 4 },
      { col: 58, height: 4 },
      { col: 163, height: 2 },
      { col: 179, height: 2 },
    ]);

    // Mid-level platforms & powerups
    grid[9][64] = "B";
    grid[9][65] = "E";
    grid[9][66] = "B";

    for (let c = 76; c <= 84; c++) {
      grid[9][c] = (c === 79 || c === 82) ? "E" : "B";
    }
    addCoinsRow(coins, 77, 83, 7.4);

    for (let c = 92; c <= 98; c++) grid[5][c] = "B";
    grid[5][95] = "E";
    grid[9][95] = "E";

    grid[9][106] = "?";
    grid[9][109] = "E";
    grid[9][112] = "?";
    grid[5][109] = "E";

    for (let c = 118; c <= 124; c++) {
      grid[9][c] = (c % 2 === 0) ? "B" : "?";
    }
    grid[5][121] = "E";
    grid[9][129] = "B";
    grid[9][130] = "E";
    grid[9][131] = "E";
    grid[9][132] = "B";

    items.push({ x: 33 * TILE + 4, y: 11.7 * TILE, vx: 0, vy: 0, grounded: true, kind: itemKind, bob: 0 });
    items.push({ x: 100 * TILE + 4, y: 11.7 * TILE, vx: 0, vy: 0, grounded: true, kind: itemKind, bob: 1.2 });

    addStaircase(grid, 135, 4, true);
    addStaircase(grid, 141, 4, false);
    addStaircase(grid, 149, 4, true);
    addStaircase(grid, 155, 4, false);

    grid[9][169] = "B";
    grid[9][170] = "E";
    grid[9][171] = "?";
    grid[9][172] = "B";

    addStaircase(grid, 182, 8, true);

    if (diff === "hard") thinHardPowerups(grid, items);

    applyTraps(grid, traps, {
      hidden: [
        { r: 10, c: 68, level: 1 },
        { r: 9, c: 85, level: 1 },
        { r: 5, c: 152, level: 2 },
        { r: 9, c: 193, level: 2 },
        { r: 10, c: 27, level: 2 },
        { r: 9, c: 37, level: 2 },
        { r: 9, c: 57, level: 2 },
        { r: 8, c: 196, level: 2 },
      ],
      fakeGround: [
        { cols: [40, 41], level: 1 },
        { cols: [23, 24], level: 2 },
        { cols: [79, 80], level: 2 },
        { cols: [110, 111], level: 2 },
        { cols: [129, 130], level: 2 },
        { cols: [165, 166], level: 2 },
      ],
      trollBlocks: [
        { r: 9, c: 15, level: 1 },
        { r: 9, c: 50, level: 2 },
        { r: 9, c: 101, level: 2 },
        { r: 9, c: 126, level: 2 },
        { r: 9, c: 168, level: 2 },
        { r: 9, c: 175, level: 2 },
      ],
      spikes: [
        { col: 36, level: 1 },
        { col: 19, level: 2 },
        { col: 54, level: 2 },
        { col: 92, level: 2 },
        { col: 112, level: 2 },
        { col: 139, level: 2 },
        { col: 173, level: 2 },
        { col: 191, level: 2 },
      ],
      falling: [
        { col: 33, level: 2 },
        { col: 62, level: 2 },
        { col: 102, level: 2 },
        { col: 147, level: 2 },
        { col: 161, level: 2 },
        { col: 196, level: 2 },
      ],
      pipeAmbush: [
        { col: 28, topRow: 11, level: 2 },
        { col: 47, topRow: 9, level: 2 },
        { col: 163, topRow: 11, level: 2 },
      ],
      fakeItems: [
        { col: 51, row: 11.7, level: 2 },
        { col: 140, row: 11.7, level: 2 },
      ],
    }, cfg.trapLevel, itemKind);

    const speedScale = 1.0 * cfg.speedMul;
    populateEnemies(enemies, characterId, speedScale, diff, cfg, {
      levelIndex: 0,
      baseGroundCols: [
        18, 25, 34, 43, 52, 55,
        74, 81, 94, 103, 114, 122,
        127, 146, 167, 174, 177,
      ],
      extraHardGroundCols: [
        14, 21, 31, 45, 63, 72, 77,
        90, 99, 107, 125, 133, 160, 195,
      ],
      elevatedDefs: [],
      extraHardElevatedDefs: [{ col: 79, row: 9 }],
      eliteDefs: [
        { col: 60, row: 13 },
        { col: 96, row: 13 },
        { col: 119, row: 13 },
        { col: 170, row: 13 },
        { col: 35, row: 13 },
        { col: 191, row: 13 },
      ],
    });

    return {
      characterId,
      levelIndex: 0,
      stageLabel: "1-1",
      theme: "day",
      difficulty: diff,
      startBalls: cfg.startBalls,
      timeLimit: 300 + cfg.timeBonus,
      enemySpeedScale: speedScale,
      TILE,
      COLS,
      ROWS,
      width: COLS * TILE,
      height: ROWS * TILE,
      grid,
      items,
      coins,
      enemies,
      pipes,
      scenery,
      traps,
      crumblingTiles: [],
      flagpoleCol: 200,
    };
  }

  function buildStageTwo(characterId, itemKind, diff, cfg) {
    const COLS = 240;
    const grid = createGrid(COLS);
    const items = [];
    const coins = [];
    const enemies = [];
    const pipes = [];
    const scenery = [];
    const traps = [];

    addGround(grid, COLS, new Set([
      42, 43, 44,
      74, 75, 76, 77,
      112, 113, 114, 115,
      156, 157, 158, 159,
      184, 185, 186,
    ]));
    addScenery(scenery, COLS);

    // Opening canyon prep
    grid[9][12] = "E";
    grid[9][15] = "B";
    grid[9][16] = "?";
    grid[9][17] = "E";
    grid[9][18] = "?";
    grid[9][19] = "B";
    grid[5][17] = "E";
    addCoinsRow(coins, 15, 19, 7.4);

    addPipes(grid, pipes, [
      { col: 24, height: 2 },
      { col: 36, height: 3 },
      { col: 54, height: 4 },
      { col: 66, height: 3 },
      { col: 102, height: 4 },
      { col: 136, height: 5 },
      { col: 174, height: 3 },
      { col: 194, height: 2 },
    ]);

    // Pre-canyon 1 cluster & bridge over cols 42..44
    grid[9][30] = "B";
    grid[9][31] = "E";
    grid[9][32] = "B";
    for (let c = 40; c <= 46; c++) {
      grid[9][c] = (c === 43) ? "E" : ((c === 41 || c === 45) ? "?" : "B");
    }
    addCoinsArc(coins, 41, 45, 7.5, 1.8);

    // Mid-canyon plateau & sky deck over cols 74..77
    grid[9][60] = "E";
    grid[9][61] = "?";
    grid[5][61] = "?";
    grid[9][70] = "E";
    for (let c = 73; c <= 79; c++) {
      grid[8][c] = (c === 75 || c === 77) ? "E" : "B";
    }
    addCoinsArc(coins, 73, 79, 6.4, 1.5);

    // Elevated brick highway (cols 84..96) with upper tier & patrolling enemies
    for (let c = 84; c <= 96; c++) {
      grid[9][c] = (c === 90) ? "E" : "B";
    }
    grid[5][89] = "B";
    grid[5][90] = "E";
    grid[5][91] = "?";
    grid[5][92] = "B";
    addCoinsRow(coins, 85, 88, 7.4);
    addCoinsRow(coins, 93, 96, 7.4);

    // Canyon 3 & stepped pipe gauntlet
    addStaircase(grid, 107, 4, true);
    addCoinsArc(coins, 111, 116, 7.8, 2.0);
    for (let c = 119; c <= 126; c++) {
      grid[9][c] = (c === 121 || c === 125) ? "E" : ((c % 2 === 0) ? "B" : "?");
    }
    grid[5][123] = "E";
    grid[9][132] = "B";
    grid[9][133] = "?";
    grid[9][134] = "B";

    // Canyon 4 stepping pillars & skyway
    addStaircase(grid, 151, 4, true);
    addCoinsArc(coins, 155, 160, 7.6, 1.8);
    addStaircase(grid, 160, 3, false);

    // Late stretch & canyon 5
    grid[9][166] = "B";
    grid[9][167] = "E";
    grid[9][168] = "B";
    grid[9][179] = "B";
    grid[9][180] = "?";
    grid[9][181] = "E";
    grid[9][182] = "B";
    grid[6][184] = "B";
    grid[6][185] = "E";
    grid[6][186] = "B";
    addCoinsArc(coins, 183, 187, 4.6, 1.0);

    // Exposed bonus items
    items.push({ x: 63 * TILE + 4, y: 11.7 * TILE, vx: 0, vy: 0, grounded: true, kind: itemKind, bob: 0.2 });
    items.push({ x: 105 * TILE + 4, y: 11.7 * TILE, vx: 0, vy: 0, grounded: true, kind: itemKind, bob: 1.0 });
    items.push({ x: 169 * TILE + 4, y: 11.7 * TILE, vx: 0, vy: 0, grounded: true, kind: itemKind, bob: 1.8 });

    // Final staircase before flagpoleCol 220
    addStaircase(grid, 201, 8, true);

    if (diff === "hard") thinHardPowerups(grid, items);

    applyTraps(grid, traps, {
      hidden: [
        { r: 10, c: 41, level: 1 },
        { r: 10, c: 73, level: 1 },
        { r: 10, c: 155, level: 2 },
        { r: 9, c: 183, level: 2 },
        { r: 8, c: 213, level: 2 },
        { r: 10, c: 23, level: 2 },
        { r: 9, c: 35, level: 2 },
        { r: 9, c: 65, level: 2 },
        { r: 9, c: 111, level: 2 },
        { r: 7, c: 216, level: 2 },
      ],
      fakeGround: [
        { cols: [46, 47], level: 1 },
        { cols: [20, 21], level: 2 },
        { cols: [64, 65], level: 2 },
        { cols: [98, 99], level: 2 },
        { cols: [131, 132], level: 2 },
        { cols: [166, 167], level: 2 },
        { cols: [188, 189], level: 2 },
      ],
      trollBlocks: [
        { r: 9, c: 27, level: 1 },
        { r: 9, c: 57, level: 2 },
        { r: 9, c: 97, level: 2 },
        { r: 9, c: 142, level: 2 },
        { r: 9, c: 171, level: 2 },
        { r: 9, c: 192, level: 2 },
      ],
      spikes: [
        { col: 52, level: 1 },
        { col: 16, level: 2 },
        { col: 39, level: 2 },
        { col: 81, level: 2 },
        { col: 100, level: 2 },
        { col: 129, level: 2 },
        { col: 146, level: 2 },
        { col: 178, level: 2 },
        { col: 192, level: 2 },
      ],
      falling: [
        { col: 49, level: 1 },
        { col: 29, level: 2 },
        { col: 68, level: 2 },
        { col: 117, level: 2 },
        { col: 138, level: 2 },
        { col: 165, level: 2 },
        { col: 199, level: 2 },
        { col: 215, level: 2 },
      ],
      pipeAmbush: [
        { col: 24, topRow: 11, level: 2 },
        { col: 54, topRow: 9, level: 2 },
        { col: 102, topRow: 9, level: 2 },
        { col: 174, topRow: 10, level: 2 },
      ],
      fakeItems: [
        { col: 61, row: 11.7, level: 2 },
        { col: 118, row: 11.7, level: 2 },
        { col: 176, row: 11.7, level: 2 },
      ],
    }, cfg.trapLevel, itemKind);

    const speedScale = 1.15 * cfg.speedMul;
    populateEnemies(enemies, characterId, speedScale, diff, cfg, {
      levelIndex: 1,
      baseGroundCols: [
        18, 28, 33, 50, 62, 69,
        82, 88, 95, 105, 120, 128,
        141, 148, 164, 170, 190, 198,
      ],
      extraHardGroundCols: [
        14, 22, 31, 39, 58, 72, 85,
        92, 100, 125, 144, 177, 181, 192, 205,
      ],
      elevatedDefs: [
        { col: 87, row: 9 },
        { col: 93, row: 9 },
        { col: 123, row: 9 },
      ],
      extraHardElevatedDefs: [
        { col: 75, row: 8 },
        { col: 85, row: 9 },
        { col: 120, row: 9 },
        { col: 125, row: 9 },
      ],
      eliteDefs: [
        { col: 51, row: 13 },
        { col: 90, row: 9 },
        { col: 134, row: 13 },
        { col: 171, row: 13 },
        { col: 196, row: 13 },
        { col: 26, row: 13 },
        { col: 146, row: 13 },
        { col: 211, row: 13 },
      ],
    });

    return {
      characterId,
      levelIndex: 1,
      stageLabel: "1-2",
      theme: "sunset",
      difficulty: diff,
      startBalls: cfg.startBalls,
      timeLimit: 300 + cfg.timeBonus,
      enemySpeedScale: speedScale,
      TILE,
      COLS,
      ROWS,
      width: COLS * TILE,
      height: ROWS * TILE,
      grid,
      items,
      coins,
      enemies,
      pipes,
      scenery,
      traps,
      crumblingTiles: [],
      flagpoleCol: 220,
    };
  }

  function buildStageThree(characterId, itemKind, diff, cfg) {
    const COLS = 260;
    const grid = createGrid(COLS);
    const items = [];
    const coins = [];
    const enemies = [];
    const pipes = [];
    const scenery = [];
    const traps = [];

    addGround(grid, COLS, new Set([
      34, 35, 36,
      64, 65, 66, 67,
      96, 97, 98, 99,
      126, 127, 128, 129,
      162, 163, 164, 165,
      194, 195, 196, 197,
    ]));
    addScenery(scenery, COLS);

    // Opening citadel approach
    grid[9][11] = "E";
    grid[9][14] = "B";
    grid[9][15] = "E";
    grid[9][16] = "?";
    grid[9][17] = "E";
    grid[9][18] = "B";
    grid[5][16] = "E";
    addCoinsRow(coins, 14, 18, 7.4);

    addPipes(grid, pipes, [
      { col: 22, height: 3 },
      { col: 46, height: 4 },
      { col: 56, height: 5 },
      { col: 82, height: 4 },
      { col: 112, height: 4 },
      { col: 144, height: 5 },
      { col: 176, height: 3 },
      { col: 206, height: 4 },
    ]);

    // Gap 1 sky bridge (cols 32..38)
    for (let c = 32; c <= 38; c++) {
      grid[9][c] = (c === 35) ? "E" : ((c === 33 || c === 37) ? "?" : "B");
    }
    addCoinsArc(coins, 33, 37, 7.2, 1.4);

    // Gap 2 dual-tier citadel (cols 61..70)
    for (let c = 62; c <= 69; c++) {
      grid[9][c] = (c === 64 || c === 67) ? "E" : "B";
    }
    grid[5][65] = "B";
    grid[5][66] = "E";
    addCoinsRow(coins, 63, 68, 7.4);

    // Fortress deck (cols 72..80)
    for (let c = 72; c <= 79; c++) {
      grid[9][c] = (c === 76) ? "E" : ((c % 2 === 0) ? "B" : "?");
    }

    // Gap 3 ramp & upper fortress (cols 91..109)
    addStaircase(grid, 92, 3, true);
    for (let c = 95; c <= 101; c++) {
      grid[8][c] = (c === 98) ? "E" : "B";
    }
    addCoinsArc(coins, 95, 100, 6.4, 1.5);
    for (let c = 103; c <= 110; c++) {
      grid[9][c] = (c === 106) ? "E" : "B";
    }
    grid[5][106] = "E";

    // Gap 4 skyway & mid-level block gauntlet (cols 120..141)
    for (let c = 120; c <= 124; c++) {
      grid[9][c] = (c === 122) ? "E" : "B";
    }
    for (let c = 126; c <= 130; c++) {
      grid[7][c] = (c === 128) ? "E" : "B";
    }
    addCoinsArc(coins, 125, 131, 5.2, 1.4);
    for (let c = 133; c <= 141; c++) {
      grid[9][c] = (c === 137) ? "E" : ((c % 2 === 0) ? "?" : "B");
    }
    grid[5][137] = "E";

    // Gap 5 pyramid stairs & high bridge (cols 156..171)
    addStaircase(grid, 157, 4, true);
    for (let c = 162; c <= 165; c++) {
      grid[7][c] = (c === 163) ? "E" : "B";
    }
    addCoinsArc(coins, 161, 166, 5.4, 1.2);
    addStaircase(grid, 167, 4, false);

    // Gap 6 citadel finale deck (cols 180..204)
    for (let c = 180; c <= 187; c++) {
      grid[9][c] = (c === 183) ? "E" : "B";
    }
    grid[5][183] = "?";
    for (let c = 193; c <= 199; c++) {
      grid[8][c] = (c === 196) ? "E" : "B";
    }
    addCoinsArc(coins, 193, 199, 6.2, 1.5);
    grid[9][201] = "B";
    grid[9][202] = "E";
    grid[9][203] = "B";

    // Exposed bonus items
    items.push({ x: 52 * TILE + 4, y: 11.7 * TILE, vx: 0, vy: 0, grounded: true, kind: itemKind, bob: 0.1 });
    items.push({ x: 117 * TILE + 4, y: 11.7 * TILE, vx: 0, vy: 0, grounded: true, kind: itemKind, bob: 0.9 });
    items.push({ x: 189 * TILE + 4, y: 11.7 * TILE, vx: 0, vy: 0, grounded: true, kind: itemKind, bob: 1.7 });

    // Grand 9-step staircase to flagpoleCol 240
    addStaircase(grid, 221, 9, true);

    if (diff === "hard") thinHardPowerups(grid, items);

    applyTraps(grid, traps, {
      hidden: [
        { r: 10, c: 33, level: 1 },
        { r: 10, c: 63, level: 1 },
        { r: 9, c: 125, level: 2 },
        { r: 9, c: 161, level: 2 },
        { r: 9, c: 193, level: 2 },
        { r: 8, c: 233, level: 2 },
        { r: 9, c: 21, level: 2 },
        { r: 9, c: 55, level: 2 },
        { r: 9, c: 95, level: 2 },
        { r: 9, c: 143, level: 2 },
        { r: 9, c: 175, level: 2 },
        { r: 7, c: 236, level: 2 },
      ],
      fakeGround: [
        { cols: [48, 49], level: 1 },
        { cols: [28, 29], level: 2 },
        { cols: [86, 87], level: 2 },
        { cols: [110, 111], level: 2 },
        { cols: [121, 122], level: 2 },
        { cols: [146, 147], level: 2 },
        { cols: [171, 172], level: 2 },
        { cols: [199, 200], level: 2 },
      ],
      trollBlocks: [
        { r: 9, c: 28, level: 1 },
        { r: 9, c: 53, level: 2 },
        { r: 9, c: 87, level: 2 },
        { r: 9, c: 117, level: 2 },
        { r: 9, c: 154, level: 2 },
        { r: 9, c: 190, level: 2 },
        { r: 9, c: 204, level: 2 },
        { r: 9, c: 214, level: 2 },
      ],
      spikes: [
        { col: 39, level: 1 },
        { col: 74, level: 1 },
        { col: 18, level: 2 },
        { col: 50, level: 2 },
        { col: 84, level: 2 },
        { col: 116, level: 2 },
        { col: 132, level: 2 },
        { col: 142, level: 2 },
        { col: 187, level: 2 },
        { col: 204, level: 2 },
        { col: 218, level: 2 },
      ],
      falling: [
        { col: 59, level: 1 },
        { col: 25, level: 2 },
        { col: 44, level: 2 },
        { col: 79, level: 2 },
        { col: 103, level: 2 },
        { col: 138, level: 2 },
        { col: 152, level: 2 },
        { col: 181, level: 2 },
        { col: 210, level: 2 },
        { col: 235, level: 2 },
      ],
      pipeAmbush: [
        { col: 22, topRow: 10, level: 2 },
        { col: 46, topRow: 9, level: 2 },
        { col: 82, topRow: 9, level: 2 },
        { col: 144, topRow: 8, level: 2 },
        { col: 206, topRow: 9, level: 2 },
      ],
      fakeItems: [
        { col: 54, row: 11.7, level: 2 },
        { col: 119, row: 11.7, level: 2 },
        { col: 192, row: 11.7, level: 2 },
      ],
    }, cfg.trapLevel, itemKind);

    const speedScale = 1.28 * cfg.speedMul;
    populateEnemies(enemies, characterId, speedScale, diff, cfg, {
      levelIndex: 2,
      baseGroundCols: [
        16, 26, 30, 41, 51, 61, 71,
        77, 88, 90, 104, 118, 134, 140,
        150, 155, 173, 184, 190, 202, 212,
      ],
      extraHardGroundCols: [
        14, 19, 32, 37, 53, 59, 69, 74,
        84, 101, 115, 131, 148, 179, 187, 209, 219,
      ],
      elevatedDefs: [
        { col: 75, row: 9 },
        { col: 106, row: 9 },
        { col: 136, row: 9 },
        { col: 182, row: 9 },
        { col: 202, row: 9 },
      ],
      extraHardElevatedDefs: [
        { col: 64, row: 9 },
        { col: 97, row: 8 },
        { col: 122, row: 9 },
        { col: 35, row: 9 },
        { col: 195, row: 8 },
      ],
      eliteDefs: [
        { col: 43, row: 13 },
        { col: 77, row: 9 },
        { col: 108, row: 9 },
        { col: 138, row: 9 },
        { col: 185, row: 9 },
        { col: 215, row: 13 },
        { col: 24, row: 13 },
        { col: 105, row: 13 },
        { col: 152, row: 13 },
        { col: 231, row: 13 },
      ],
    });

    return {
      characterId,
      levelIndex: 2,
      stageLabel: "1-3",
      theme: "night",
      difficulty: diff,
      startBalls: cfg.startBalls,
      timeLimit: 320 + cfg.timeBonus,
      enemySpeedScale: speedScale,
      TILE,
      COLS,
      ROWS,
      width: COLS * TILE,
      height: ROWS * TILE,
      grid,
      items,
      coins,
      enemies,
      pipes,
      scenery,
      traps,
      crumblingTiles: [],
      flagpoleCol: 240,
    };
  }

  function buildLevel(characterId = "dario", levelIndex = 0, difficulty = "normal") {
    const idx = Math.max(0, Math.min(TOTAL_LEVELS - 1, levelIndex | 0));
    const diff = normalizeDifficulty(difficulty);
    const cfg = DIFF_SETTINGS[diff];
    const itemKind = characterId === "altman" ? "ram" : (characterId === "alice" ? "gpu" : "oval");
    if (idx === 1) return buildStageTwo(characterId, itemKind, diff, cfg);
    if (idx === 2) return buildStageThree(characterId, itemKind, diff, cfg);
    return buildStageOne(characterId, itemKind, diff, cfg);
  }

  window.SUPER_DARIO_TOTAL_LEVELS = TOTAL_LEVELS;
  window.buildSuperDarioLevel = buildLevel;
})();
