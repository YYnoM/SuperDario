/**
 * Super Dario multi-stage level builder:
 *   0: 1-1 Silicon Meadow (Day)
 *   1: 1-2 Sunset Canyon (Sunset)
 *   2: 1-3 Midnight Citadel (Night)
 * Grid: COLS x 15 rows, TILE = 40px.
 */
(function () {
  const TILE = 40;
  const ROWS = 15;
  const TOTAL_LEVELS = 3;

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

  function buildStageOne(characterId, itemKind) {
    const COLS = 220;
    const grid = createGrid(COLS);
    const items = [];
    const coins = [];
    const enemies = [];
    const pipes = [];
    const scenery = [];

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

    const enemyCols = [
      18, 25, 34, 43, 52, 55,
      74, 81, 94, 103, 114, 122,
      127, 146, 167, 174, 177,
    ];
    for (const c of enemyCols) {
      enemies.push(createEnemy(characterId, c, 13, 1.0));
    }

    return {
      characterId,
      levelIndex: 0,
      stageLabel: "1-1",
      theme: "day",
      timeLimit: 300,
      enemySpeedScale: 1.0,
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
      flagpoleCol: 200,
    };
  }

  function buildStageTwo(characterId, itemKind) {
    const COLS = 240;
    const grid = createGrid(COLS);
    const items = [];
    const coins = [];
    const enemies = [];
    const pipes = [];
    const scenery = [];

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

    const groundEnemyCols = [
      18, 28, 33, 50, 62, 69,
      82, 88, 95, 105, 120, 128,
      141, 148, 164, 170, 190, 198,
    ];
    for (const c of groundEnemyCols) {
      enemies.push(createEnemy(characterId, c, 13, 1.15));
    }
    for (const c of [87, 93, 123]) {
      enemies.push(createEnemy(characterId, c, 9, 1.15));
    }

    return {
      characterId,
      levelIndex: 1,
      stageLabel: "1-2",
      theme: "sunset",
      timeLimit: 300,
      enemySpeedScale: 1.15,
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
      flagpoleCol: 220,
    };
  }

  function buildStageThree(characterId, itemKind) {
    const COLS = 260;
    const grid = createGrid(COLS);
    const items = [];
    const coins = [];
    const enemies = [];
    const pipes = [];
    const scenery = [];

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

    const groundEnemyCols = [
      16, 26, 30, 41, 51, 61, 71,
      77, 88, 90, 104, 118, 134, 140,
      150, 155, 173, 184, 190, 202, 212,
    ];
    for (const c of groundEnemyCols) {
      enemies.push(createEnemy(characterId, c, 13, 1.28));
    }
    for (const c of [75, 106, 136, 182, 202]) {
      enemies.push(createEnemy(characterId, c, 9, 1.28));
    }

    return {
      characterId,
      levelIndex: 2,
      stageLabel: "1-3",
      theme: "night",
      timeLimit: 320,
      enemySpeedScale: 1.28,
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
      flagpoleCol: 240,
    };
  }

  function buildLevel(characterId = "dario", levelIndex = 0) {
    const idx = Math.max(0, Math.min(TOTAL_LEVELS - 1, levelIndex | 0));
    const itemKind = characterId === "altman" ? "ram" : (characterId === "alice" ? "gpu" : "oval");
    if (idx === 1) return buildStageTwo(characterId, itemKind);
    if (idx === 2) return buildStageThree(characterId, itemKind);
    return buildStageOne(characterId, itemKind);
  }

  window.SUPER_DARIO_TOTAL_LEVELS = TOTAL_LEVELS;
  window.buildSuperDarioLevel = buildLevel;
})();
