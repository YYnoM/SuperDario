/**
 * Bilingual i18n module (Chinese / English) for Super Dario.
 */
(function () {
  const STORAGE_KEY = "superDario.lang";
  const SUPPORTED_LANGS = ["zh", "en"];

  const MESSAGES = {
    zh: {
      pageTitle: "Super Dario — 16-Bit 复古像素横版冒险",
      hudStage: "关卡",
      hudCoins: "金币",
      hudScore: "分数",
      hudTime: "时间",
      stageName_1: "硅谷草原",
      stageName_2: "日落算力峡谷",
      stageName_3: "午夜 AGI 要塞",
      stageIntro: "第 {stage} 关 · {name} [{diff}]",
      diffSelectLabel: "难度",
      diff_easy: "简单",
      diff_normal: "普通",
      diff_hard: "困难",
      diffDesc_easy: "轻松整活 · 无阴间陷阱",
      diffDesc_normal: "精英怪出没 · 轻度整活陷阱",
      diffDesc_hard: "猫里奥地狱 · 约30%首通率",
      stageClearTitle: "第 {stage} 关通关！",
      nextStagePrompt: "按 空格键 或 点击 进入第 {next} 关 →",
      nextStagePromptTouch: "点击屏幕或按 跳跃键 进入第 {next} 关 →",
      allClearBadge: "全 3 关完美通关！",
      victoryDiff: "通关难度: {diff}",
      popupCrack: "破防!",
      popupEliteDown: "精英击破 +500",
      popupBanMail: "账号已封禁!",
      popupGpuDrain: "显卡被吸·迟滞!",
      popupGotcha: "哈哈哈!",
      popupScam: "上当了!",
      popupTrap: "阴间陷阱!",
      popupFakeLoot: "假货！",
      popupAmbush: "水管偷袭！",
      banMailTag: "封号",
      item_dario: "蛋蛋",
      item_altman: "内存条",
      item_alice: "显卡",
      btnSelect: "👤 换角色",
      btnSelectTitle: "选择角色 (C)",
      btnSfx: "🔊 音效",
      btnMuted: "🔇 静音",
      btnMuteTitle: "开关音效 (M)",
      btnRestart: "↻ 重开",
      btnRestartTitle: "重新开始 (R)",
      btnLangTitle: "切换语言 中/EN (L)",
      ctrlMove: "移动",
      ctrlJump: "跳跃 / 二段跳",
      ctrlSprint: "冲刺",
      ctrlChar: "换角色",
      ctrlRestart: "重开",
      ctrlMute: "静音",
      ctrlLang: "中/英",
      touchJump: "跳跃",
      loading: "正在加载 SUPER DARIO...",
      selectTitle: "选择角色",
      startBtn: "开始游戏",
      youLose: "你输了",
      loseSub: "按 R 或 空格键 再来一局",
      loseSubTouch: "点击屏幕或按 跳跃键 再来一局",
      win_dario: "ANT IPO 胜利！",
      win_altman: "RAM ALTMAN 胜利！",
      win_alice: "ALICE HUANG 胜利！",
      victoryStats: "最终得分: {score}   |   {item}: ×{count}",
      victorySub: "按 R 或 空格键 再玩一局",
      victorySubTouch: "点击屏幕或按 跳跃键 再玩一局",
    },
    en: {
      pageTitle: "Super Dario — 16-Bit Retro Platformer",
      hudStage: "STAGE",
      hudCoins: "COINS",
      hudScore: "SCORE",
      hudTime: "TIME",
      stageName_1: "SILICON MEADOW",
      stageName_2: "SUNSET CANYON",
      stageName_3: "MIDNIGHT CITADEL",
      stageIntro: "STAGE {stage} · {name} [{diff}]",
      diffSelectLabel: "DIFFICULTY",
      diff_easy: "EASY",
      diff_normal: "NORMAL",
      diff_hard: "HARD",
      diffDesc_easy: "Chill Run · No Troll Traps",
      diffDesc_normal: "Elites · Light Troll Traps",
      diffDesc_hard: "Cat Mario Hell · ~30% Clear Rate",
      stageClearTitle: "STAGE {stage} CLEAR!",
      nextStagePrompt: "PRESS SPACE OR TAP FOR STAGE {next} →",
      nextStagePromptTouch: "TAP SCREEN OR JUMP FOR STAGE {next} →",
      allClearBadge: "ALL 3 STAGES CLEARED!",
      victoryDiff: "DIFFICULTY: {diff}",
      popupCrack: "CRACK!",
      popupEliteDown: "ELITE KO +500",
      popupBanMail: "ACCOUNT BANNED!",
      popupGpuDrain: "GPU THROTTLED!",
      popupGotcha: "GOTCHA!",
      popupScam: "SCAM!",
      popupTrap: "TRAP!",
      popupFakeLoot: "FAKE LOOT!",
      popupAmbush: "AMBUSH!",
      banMailTag: "BAN",
      item_dario: "BALLS",
      item_altman: "RAM",
      item_alice: "GPU",
      btnSelect: "👤 CHAR",
      btnSelectTitle: "Select Character (C)",
      btnSfx: "🔊 SFX",
      btnMuted: "🔇 MUTED",
      btnMuteTitle: "Toggle Sound (M)",
      btnRestart: "↻ RESET",
      btnRestartTitle: "Restart (R)",
      btnLangTitle: "Switch Language 中/EN (L)",
      ctrlMove: "Move",
      ctrlJump: "Jump / Double Jump",
      ctrlSprint: "Sprint",
      ctrlChar: "Character",
      ctrlRestart: "Restart",
      ctrlMute: "Mute",
      ctrlLang: "Lang",
      touchJump: "JUMP",
      loading: "LOADING SUPER DARIO...",
      selectTitle: "SELECT CHARACTER",
      startBtn: "START",
      youLose: "YOU LOSE",
      loseSub: "PRESS R OR SPACE TO TRY AGAIN",
      loseSubTouch: "TAP SCREEN OR JUMP TO TRY AGAIN",
      win_dario: "ANT IPO VICTORY!",
      win_altman: "RAM ALTMAN VICTORY!",
      win_alice: "ALICE HUANG VICTORY!",
      victoryStats: "FINAL SCORE: {score}   |   {item}: ×{count}",
      victorySub: "PRESS R OR SPACE TO PLAY AGAIN",
      victorySubTouch: "TAP SCREEN OR JUMP TO PLAY AGAIN",
    },
  };

  function normalizeLang(value) {
    if (typeof value !== "string") return null;
    const lower = value.trim().toLowerCase();
    if (lower === "zh" || lower.startsWith("zh-") || lower.startsWith("zh_")) return "zh";
    if (lower === "en" || lower.startsWith("en-") || lower.startsWith("en_")) return "en";
    return null;
  }

  function readUrlLang() {
    try {
      const params = new URLSearchParams(window.location.search);
      return normalizeLang(params.get("lang"));
    } catch (_) {
      return null;
    }
  }

  function readStoredLang() {
    try {
      return normalizeLang(window.localStorage.getItem(STORAGE_KEY));
    } catch (_) {
      return null;
    }
  }

  function detectInitialLang() {
    const fromUrl = readUrlLang();
    if (fromUrl) return fromUrl;

    const fromStorage = readStoredLang();
    if (fromStorage) return fromStorage;

    const navLang = typeof navigator !== "undefined" ? navigator.language || "" : "";
    return /^zh/i.test(navLang) ? "zh" : "en";
  }

  let currentLang = detectInitialLang();
  const listeners = new Set();

  function t(key, params) {
    const dict = MESSAGES[currentLang] || MESSAGES.en;
    let text = Object.prototype.hasOwnProperty.call(dict, key)
      ? dict[key]
      : Object.prototype.hasOwnProperty.call(MESSAGES.en, key)
        ? MESSAGES.en[key]
        : key;
    if (params && typeof text === "string") {
      text = text.replace(/\{(\w+)\}/g, (_, token) =>
        Object.prototype.hasOwnProperty.call(params, token) ? String(params[token]) : `{${token}}`
      );
    }
    return text;
  }

  function applyDocumentMeta() {
    if (typeof document === "undefined") return;
    document.documentElement.lang = currentLang === "zh" ? "zh-CN" : "en";
    document.title = t("pageTitle");
  }

  function setLang(lang) {
    const normalized = normalizeLang(lang);
    if (!normalized || !SUPPORTED_LANGS.includes(normalized)) return currentLang;

    const changed = normalized !== currentLang;
    currentLang = normalized;
    try {
      window.localStorage.setItem(STORAGE_KEY, currentLang);
    } catch (_) {
      // Ignore storage quota/access errors (e.g. private browsing).
    }
    applyDocumentMeta();
    if (changed) {
      for (const fn of listeners) {
        try {
          fn(currentLang);
        } catch (err) {
          console.error("i18n listener error:", err);
        }
      }
    }
    return currentLang;
  }

  function toggleLang() {
    return setLang(currentLang === "zh" ? "en" : "zh");
  }

  function getLang() {
    return currentLang;
  }

  function onChange(fn) {
    if (typeof fn !== "function") return () => {};
    listeners.add(fn);
    return () => {
      listeners.delete(fn);
    };
  }

  applyDocumentMeta();

  window.SuperDarioI18n = {
    getLang,
    setLang,
    toggleLang,
    t,
    onChange,
  };
})();
