/**
 * Classic Super Mario Bros World 1-1 inspired level layout for Super Dario.
 * Grid: 220 columns x 15 rows, TILE = 40px.
 */
(function () {
  const TILE = 40;
  const COLS = 220;
  const ROWS = 15;

  function buildLevel(characterId = "dario") {
    const itemKind = characterId === "altman" ? "ram" : (characterId === "alice" ? "gpu" : "oval");
    // Tile types: '.' empty, 'G' ground, 'B' brick, '?' question (coin), 'E' question (powerup),
    // 'U' empty/used block, 'P' pipe body (2 cols wide handled via objects)
    const grid = Array.from({ length: ROWS }, () => Array(COLS).fill("."));
    const items = []; // Exposed floating glowing balls or coins if any
    const coins = []; // { x, y, collected }
    const enemies = []; // { x, y, vx }
    const pipes = []; // { col, topRow, height }
    const scenery = []; // { type: 'cloud'|'hill'|'bush', x, y, scale }

    // 1. Ground rows 13..14 with classic jump gaps
    const gaps = new Set([
      69, 70,
      86, 87, 88,
      153, 154,
    ]);
    for (let c = 0; c < COLS; c++) {
      if (!gaps.has(c)) {
        grid[13][c] = "G";
        grid[14][c] = "G";
      }
    }

    // 2. Scenery repeating nicely like World 1-1
    for (let c = 2; c < 205; c += 18) {
      scenery.push({ type: "hill", x: c * TILE, y: 13 * TILE, scale: (c % 36 === 2) ? 1.15 : 0.85 });
      scenery.push({ type: "bush", x: (c + 9) * TILE, y: 13 * TILE, scale: 0.9 });
      scenery.push({ type: "cloud", x: (c + 5) * TILE, y: (2 + (c % 3)) * TILE, scale: 0.95 });
    }

    // 3. Opening stretch: first ? block spawns a Glowing Ball immediately at col 12!
    grid[9][12] = "E"; // First ball! Angry -> 😋 Eating -> ×2 Normal!
    grid[9][16] = "B";
    grid[9][17] = "?";
    grid[9][18] = "B";
    grid[9][19] = "E"; // Second ball!
    grid[9][20] = "B";
    grid[5][18] = "E"; // Third ball high up!

    // Floating starter coins
    for (let c = 16; c <= 20; c++) {
      coins.push({ x: c * TILE + 8, y: 7.4 * TILE, collected: false, bob: c * 0.5 });
    }

    // 4. Classic Green Warp Pipes
    const pipeDefs = [
      { col: 28, height: 2 },
      { col: 38, height: 3 },
      { col: 47, height: 4 },
      { col: 58, height: 4 },
      { col: 163, height: 2 },
      { col: 179, height: 2 },
    ];
    for (const p of pipeDefs) {
      const topRow = 13 - p.height;
      pipes.push({ col: p.col, topRow, height: p.height });
      for (let r = topRow; r < 13; r++) {
        grid[r][p.col] = "P";
        grid[r][p.col + 1] = "P";
      }
    }

    // 5. Mid-level brick platforms, ? blocks & plenty of Glowing Balls (reach ×4 JoJo Hat & ×6 Egg Knight!)
    // Cluster around cols 64..98
    grid[9][64] = "B";
    grid[9][65] = "E"; // Ball #4 (Eating 3rd -> ×4 JoJo Part 8 Hat!)
    grid[9][66] = "B";

    // High bridge over first gap (cols 75..85)
    for (let c = 76; c <= 84; c++) {
      grid[9][c] = (c === 79 || c === 82) ? "E" : "B"; // Balls #5 & #6!
    }
    for (let c = 77; c <= 83; c++) {
      coins.push({ x: c * TILE + 8, y: 7.4 * TILE, collected: false, bob: c * 0.4 });
    }

    // Second high sky bridge (cols 91..99)
    for (let c = 92; c <= 98; c++) {
      grid[5][c] = "B";
    }
    grid[5][95] = "E"; // Ball #7!
    grid[9][95] = "E"; // Ball #8 right below!

    // 6. Brick & Ball combo section (cols 104..138)
    grid[9][106] = "?";
    grid[9][109] = "E"; // Ball #9
    grid[9][112] = "?";
    grid[5][109] = "E"; // Ball #10

    for (let c = 118; c <= 124; c++) {
      grid[9][c] = (c % 2 === 0) ? "B" : "?";
    }
    grid[5][121] = "E"; // Ball #11
    grid[9][129] = "B";
    grid[9][130] = "E"; // Ball #12
    grid[9][131] = "E"; // Ball #13
    grid[9][132] = "B";

    // Exposed bonus items on easy platforms so players can comfortably stack 6+
    items.push({ x: 33 * TILE + 4, y: 11.7 * TILE, vx: 0, vy: 0, grounded: true, kind: itemKind, bob: 0 });
    items.push({ x: 100 * TILE + 4, y: 11.7 * TILE, vx: 0, vy: 0, grounded: true, kind: itemKind, bob: 1.2 });

    // 7. Classic World 1-1 Pyramid Staircases before gap & flagpole
    // Ascending stairs cols 135..138
    for (let i = 0; i < 4; i++) {
      for (let r = 12 - i; r <= 12; r++) {
        grid[r][135 + i] = "U";
      }
    }
    // Descending stairs cols 141..144
    for (let i = 0; i < 4; i++) {
      for (let r = 9 + i; r <= 12; r++) {
        grid[r][141 + i] = "U";
      }
    }
    // Stairs before pit cols 149..152
    for (let i = 0; i < 4; i++) {
      for (let r = 12 - i; r <= 12; r++) {
        grid[r][149 + i] = "U";
      }
    }
    // Landing stairs cols 155..158
    for (let i = 0; i < 4; i++) {
      for (let r = 9 + i; r <= 12; r++) {
        grid[r][155 + i] = "U";
      }
    }

    // Late stretch ? blocks
    grid[9][169] = "B";
    grid[9][170] = "E";
    grid[9][171] = "?";
    grid[9][172] = "B";

    // Final grand staircase to ANT victory flagpole! (cols 182..190)
    for (let i = 0; i < 8; i++) {
      for (let r = 12 - i; r <= 12; r++) {
        grid[r][182 + i] = "U";
      }
    }

    // 8. Enemies patrolling along the level (Whales for Dari00, Crabs for Ram Altman, Spies for Alice)
    const enemyCols = [
      18, 25, 34, 43, 52, 55,
      74, 81, 94, 103, 114, 122,
      127, 146, 167, 174, 177,
    ];
    for (const c of enemyCols) {
      if (characterId === "altman") {
        enemies.push({
          kind: "crab",
          x: c * TILE,
          y: 13 * TILE - 38,
          w: 52,
          h: 38,
          vx: -88,
          vy: 0,
          alive: true,
          squishTimer: 0,
          pinchTimer: 0,
          pinchCooldown: 0,
          pinchHitDone: false,
          facing: -1,
          walkPhase: c * 0.4,
        });
      } else if (characterId === "alice") {
        enemies.push({
          kind: "spy",
          x: c * TILE,
          y: 13 * TILE - 66,
          w: 40,
          h: 66,
          vx: -92,
          vy: 0,
          alive: true,
          squishTimer: 0,
          kissTimer: 0,
          kissCooldown: 0.4 + (c % 3) * 0.25,
          kissFired: false,
          facing: -1,
          walkPhase: c * 0.4,
        });
      } else {
        enemies.push({
          kind: "whale",
          x: c * TILE,
          y: 13 * TILE - 44,
          w: 44,
          h: 44,
          vx: -82,
          vy: 0,
          alive: true,
          squishTimer: 0,
          headbuttTimer: 0,
          facing: -1,
          walkPhase: c * 0.4,
        });
      }
    }

    return {
      characterId,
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

  window.buildSuperDarioLevel = buildLevel;
})();
