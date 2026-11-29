<div align="center">

# Super Dario

*An Alternative Universe of AI Giants — 16-Bit Retro Platformer*

**[▶ Play Live in Browser](https://yynom.github.io/SuperDario/)** · **English** | [简体中文](./README.zh-CN.md)

</div>

---

## 🌍 What Is This?

Welcome to **Super Dario** — a completely unhinged, zero-dependency 16-bit side-scrolling platformer set in an alternate Silicon Valley where **Scaling Laws are literal**, **compute is physical**, and **nobody's dignity is safe**.

Pick your favorite AI titan, double-jump across **3 themed stages** (`1-1` Silicon Meadow, `1-2` Sunset Canyon, `1-3` Midnight Citadel), stomp rival mascots, hoard your signature resource until you transcend mortal form, and sprint for your corporate victory flagpole — before your stash hits `×0` and you suffer a *catastrophic* wipeout.

👉 **Play directly in your browser:** **https://yynom.github.io/SuperDario/**

---

## 🎭 Choose Your AI Giant

| Character | Signature Loot | Arch-Nemesis | Victory Flag | Playstyle & Lore |
| :---: | :---: | :---: | :---: | :--- |
| <img src="assets/game/dario_angry_idle.png" height="72" alt="Dari00" /><br>**Dari00** | <img src="assets/game/item_oval1.png" height="36" alt="Balls" /><br>**BALLS** | <img src="assets/game/whale_walk1.png" height="44" alt="Blue Whale" /><br>**Blue Whale** | <img src="assets/game/flag_pole_ant.png" height="64" alt="ANT Flag" /><br>**ANT Flag** | Starts with **×1** (handle with care). Watch out for the Blue Whale's devastating **crotch-headbutt**. |
| <img src="assets/sprites/RAM/idle.png" height="72" alt="Ram Altman" /><br>**Ram Altman** | <img src="assets/sprites/RAM/ram_item.png" height="28" alt="RAM" /><br>**RAM** | <img src="assets/sprites/CRAB/idle.png" height="36" alt="Claude Crab" /><br>**Claude Crab** | <img src="assets/game/flag_pole_ram.png" height="64" alt="RAM Flag" /><br>**RAM Flag** | Context windows are hungry and $7T won't allocate itself. Dodge the Crab's **extendo-claw pinch**. |
| <img src="assets/sprites/RTX/idle.png" height="72" alt="Alice" /><br>**Alice** | <img src="assets/sprites/RTX/gpu_item.png" height="32" alt="GPU" /><br>**GPU** | <img src="assets/sprites/executive_spy/idle.png" height="64" alt="Chinese Female Spy" /><br>**Chinese Female Spy** | <img src="assets/game/flag_pole_gpu.png" height="64" alt="GPU Flag" /><br>**GPU Flag** | *The more you buy, the more you save.* Stay focused and **don't get seduced by the Chinese female spy's flying kisses**. |

---

## ⚡ Scaling Laws (Power-Up Transformations)

Hoarding resources doesn't just boost your ego — it mutates your sprite and acts as your HP bar (each hit deducts `1` from your counter; hitting `×0` triggers an iconic **YOU LOSE** meltdown):

- **🟡 Dari00 (`BALLS`)**
  - **`×2+`**: Golden glow aura unlocked.
  - **`×4+`**: *JoJolion* Sailor Hat form — four balls, zero hesitation.
  - **`×6+`**: **Ball-Rider Knight Mode** — riding colossal balls straight toward AGI safety.
  - **`×0` (Game Over)**: Collapses clutching the danger zone, rolling on the floor in a pressurized fountain of tears while a massive **`YOU LOSE`** slams down from the sky.

- **🟢 Ram Altman (`RAM`)**
  - **`×6+`**: **RAM Flight Mode** — leaves gravity behind on pure memory bandwidth.
  - **`×0` (Game Over)**: Out-of-Memory (`OOM`) full-body floor roll.

- **🟩 Alice (`GPU`)**
  - **`×4+`**: **RTX 5090 Hover Mode** — levitating on questionable TDP and green rays.
  - **`×6+`**: **B300 Flight Mode** — vertical Blackwell takeoff; shareholders rejoice.
  - **`×0` (Game Over)**: Iconic leather jacket literally turns to ash (`death_1` → `death_4`). *Mr. Moore, I don't feel so good.*

---

## 🎮 Controls

| Key | Action |
| :--- | :--- |
| `A` / `D` or `←` / `→` | Move Left / Right (or switch characters on the select screen) |
| `Space` / `W` / `↑` | Jump & **Double Jump** |
| `Shift` | Sprint |
| `C` | Open Character Select (`Dari00` / `Ram Altman` / `Alice`) |
| `R` | Instant Restart |
| `M` | Mute / Unmute Retro Chiptune SFX |
| `L` | Switch Language (Chinese / English) |

> 📱 **Mobile Support:** Open directly in your phone browser — supports multi-touch on-screen `◀` / `▶` + `▲` controls as well as tapping the screen to jump or retry in both portrait and landscape layouts.

> 💡 **Pro Tip:** Stomp enemies from above to bounce and clear the path — don't try to face-tank a Blue Whale headbutt, a Crab claw, or get seduced by a Chinese female spy's flying kiss.

---

## 🛠️ Tech Stack & Project Layout

Pure vanilla web engineering — **zero frameworks, zero bundlers, zero `node_modules` black holes**:

```text
SuperDario/
├── index.html          # Arcade cabinet shell, HUD & controls bar
├── style.css           # Retro cabinet styling
├── js/
│   ├── game.js         # 60 FPS Canvas loop, physics, double-jump, AI & character states
│   ├── i18n.js         # Chinese / English bilingual dictionary & persistence
│   ├── level.js        # Tilemap, blocks, collectibles & character-specific enemy spawns
│   └── audio.js        # Procedural Web Audio API 8-bit / 16-bit synthesizer (no MP3s!)
└── assets/
    ├── game/           # Tiles, Dari00, Blue Whale & ANT / RAM / GPU victory flags
    └── sprites/        # CRAB/, RAM/, RTX/, executive_spy/ sprite packs
```

### Run Locally

```bash
git clone https://github.com/YYnoM/SuperDario.git
cd SuperDario
python -m http.server 8765
```

Then open `http://localhost:8765` in your browser and start grinding.

---

## ⚠️ Disclaimer

This game is an affectionate parody made purely for laughs, pixel-art vibes, and retro platforming fun. No actual GPUs, memory sticks, whales, crabs, or silicon billionaires were harmed during development.
