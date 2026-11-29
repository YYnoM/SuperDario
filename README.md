<div align="center">

# Super Dario

*An Alternative Universe of AI Giants — 16-Bit Retro Platformer*

**[▶ Play Live in Browser](https://yynom.github.io/SuperDario/)** · **English** | [简体中文](./README.zh-CN.md)

</div>

---

## 🌍 What Is This?

Welcome to **Super Dario** — a completely unhinged, zero-dependency 16-bit side-scrolling platformer set in an alternate Silicon Valley where **Scaling Laws are literal**, **compute is physical**, and **nobody's dignity is safe**.

Pick your favorite AI titan, choose **Easy / Normal / Hard** difficulty, battle through **3 themed stages** (`1-1` Silicon Meadow, `1-2` Sunset Canyon, `1-3` Midnight Citadel), hoard your signature resource until you transcend mortal form, and sprint for your corporate victory flagpole — before your stash hits `×0` and you suffer a *catastrophic* wipeout.

👉 **Play directly in your browser:** **https://yynom.github.io/SuperDario/**

---

## 🆕 What's New in This Major Update

- **🗺️ 3 Progressive Themed Stages & Redesigned Flagpoles**: Play sequentially through **`1-1` Silicon Meadow (Day)** → **`1-2` Sunset Canyon (Sunset)** → **`1-3` Midnight Citadel (Night)**, complete with redesigned tall corporate victory flagpoles (`ANT` / `RAM` / `GPU`).
- **🎚️ 3 Difficulty Tiers (`Easy` / `Normal` / `Hard`)**: Choose your challenge right on the title screen, ranging from a chill exploration run (`Easy`) to a classic arcade clear (`Normal`) and an unforgiving challenge built for brave veterans (`Hard`).
- **📱 Mobile & Polish**: Tap-to-play start/retry, enlarged portrait and landscape multi-touch controls (`◀` / `▶` + `▲`), and **`Alice`** renamed to **`Alice Huang`**.

---

## 🎭 Choose Your AI Giant

| Character | Signature Loot | Arch-Nemesis | Victory Flag | Playstyle & Lore |
| :---: | :---: | :---: | :---: | :--- |
| <img src="assets/game/dario_angry_idle.png" height="72" alt="Dari00" /><br>**Dari00** | <img src="assets/game/item_oval1.png" height="36" alt="Balls" /><br>**BALLS** | <img src="assets/game/whale_walk1.png" height="44" alt="Blue Whale" /><br>**Blue Whale** | <img src="assets/game/flag_pole_ant.png" height="64" alt="ANT Flag" /><br>**ANT Flag** | Starts with **×1** (`×2` on Easy). Watch out for the Blue Whale's devastating **crotch-headbutt**. |
| <img src="assets/sprites/RAM/idle.png" height="72" alt="Ram Altman" /><br>**Ram Altman** | <img src="assets/sprites/RAM/ram_item.png" height="28" alt="RAM" /><br>**RAM** | <img src="assets/sprites/CRAB/idle.png" height="36" alt="Claude Crab" /><br>**Claude Crab** | <img src="assets/game/flag_pole_ram.png" height="64" alt="RAM Flag" /><br>**RAM Flag** | Context windows are hungry and $7T won't allocate itself. Dodge the Crab's **extendo-claw pinch**. |
| <img src="assets/sprites/RTX/idle.png" height="72" alt="Alice Huang" /><br>**Alice Huang** | <img src="assets/sprites/RTX/gpu_item.png" height="32" alt="GPU" /><br>**GPU** | <img src="assets/sprites/executive_spy/idle.png" height="64" alt="Chinese Female Spy" /><br>**Chinese Female Spy** | <img src="assets/game/flag_pole_gpu.png" height="64" alt="GPU Flag" /><br>**GPU Flag** | *The more you buy, the more you save.* Stay focused and **don't get seduced by the Chinese female spy's flying kisses**. |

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

- **🟩 Alice Huang (`GPU`)**
  - **`×4+`**: **RTX 5090 Hover Mode** — levitating on questionable TDP and green rays.
  - **`×6+`**: **B300 Flight Mode** — vertical Blackwell takeoff; shareholders rejoice.
  - **`×0` (Game Over)**: Iconic leather jacket literally turns to ash (`death_1` → `death_4`). *Mr. Moore, I don't feel so good.*

---

## 🎮 Controls

| Key | Action |
| :--- | :--- |
| `A` / `D` or `←` / `→` | Move Left / Right (or switch characters on the select screen) |
| `1` / `2` / `3` | Choose Difficulty (`Easy` / `Normal` / `Hard`) on the title screen |
| `Space` / `W` / `↑` | Jump & **Double Jump** |
| `Shift` | Sprint |
| `C` | Open Character & Difficulty Select (`Dari00` / `Ram Altman` / `Alice Huang`) |
| `R` | Instant Restart |
| `M` | Mute / Unmute Retro Chiptune SFX |
| `L` | Switch Language (Chinese / English) |

> 📱 **Mobile Support:** Open directly in your phone browser — tap anywhere to start/retry and use enlarged portrait/landscape multi-touch `◀` / `▶` + `▲` controls without accidental zoom.

> 💡 **Pro Tip:** Stomp enemies from above to bounce and clear the path — don't try to face-tank a Blue Whale headbutt, a Crab claw, or get seduced by a Chinese female spy's flying kiss (and stay sharp if you pick Hard!).

---

## 🛠️ Tech Stack & Project Layout

Pure vanilla web engineering — **zero frameworks, zero bundlers, zero `node_modules` black holes**:

```text
SuperDario/
├── index.html          # Arcade cabinet shell, HUD & mobile multi-touch controls
├── style.css           # Retro cabinet & mobile responsive touch button styling
├── js/
│   ├── game.js         # 60 FPS Canvas loop, physics, tall flagpoles, AI & transformations
│   ├── i18n.js         # Chinese / English bilingual dictionary & persistence
│   ├── level.js        # 3 themed stages, 3 difficulty presets & enemy/item placement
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
