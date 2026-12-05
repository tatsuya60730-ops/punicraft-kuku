// =============================================================================
// ぷにクラ九九 — データ保存・進捗管理 (js/storage.js)
// =============================================================================
window.PuniKuku = window.PuniKuku || {};

(function (App) {
  const STORAGE_KEY = 'punicraft_kuku_save_v1';

  const DEFAULT_BLOCKS = {
    grass: 12,
    pink_brick: 10,
    wood: 8,
    flower: 6,
    cake: 4,
    water: 6,
    glass: 4,
    amethyst: 3,
    diamond: 2,
    star_lamp: 3,
    gold: 2
  };

  // ノーミス達成回数に応じた おへや拡張レベル定義
  const ROOM_LEVELS = [
    { level: 1, minPerfect: 0, grid: 6, maxY: 4, label: 'はじめの しま' },
    { level: 2, minPerfect: 1, grid: 7, maxY: 5, label: 'ひろい しま' },
    { level: 3, minPerfect: 3, grid: 8, maxY: 5, label: 'おおきな しま' },
    { level: 4, minPerfect: 6, grid: 9, maxY: 6, label: 'おしろの しま' },
    { level: 5, minPerfect: 10, grid: 10, maxY: 6, label: 'でんせつの だいしま' }
  ];

  function getRoomLevelInfo(perfectClears = 0) {
    let cur = ROOM_LEVELS[0];
    let next = null;
    for (let i = 0; i < ROOM_LEVELS.length; i++) {
      if (perfectClears >= ROOM_LEVELS[i].minPerfect) {
        cur = ROOM_LEVELS[i];
        next = ROOM_LEVELS[i + 1] || null;
      }
    }
    return { current: cur, next };
  }

  function createDefaultRoom(gridSize = 6) {
    // 初期の小さくてかわいいお庭（6x6, レイヤー0に草を敷いて少しデコ）
    const blocks = [];
    for (let x = 0; x < gridSize; x++) {
      for (let z = 0; z < gridSize; z++) {
        blocks.push({ x, y: 0, z, type: 'grass' });
      }
    }
    // ちょこっと可愛い初期デコ
    blocks.push({ x: 1, y: 1, z: 1, type: 'pink_brick' });
    blocks.push({ x: 2, y: 1, z: 1, type: 'pink_brick' });
    blocks.push({ x: 1, y: 2, z: 1, type: 'star_lamp' });
    blocks.push({ x: 4, y: 1, z: 1, type: 'flower' });
    blocks.push({ x: 4, y: 1, z: 4, type: 'cake' });
    blocks.push({ x: 2, y: 1, z: 3, type: 'squishy:strawberry_cake' });
    blocks.push({ x: 3, y: 1, z: 2, type: 'mc:mc_wolf' });
    return blocks;
  }

  function createDefaultOwnedMcItems() {
    const map = {};
    const starters = App.CraftItems ? App.CraftItems.getStarterIds() : ['mc_wolf', 'mc_pink_sheep', 'mc_cat', 'mc_crafting_table', 'mc_chest', 'mc_bed', 'mc_torch', 'mc_bookshelf'];
    for (const id of starters) map[id] = true;
    return map;
  }

  // おへやが広がったとき、新しく増えた外周マスに草ブロックを自動で敷く（既存の配置はそのまま維持！）
  function syncRoomExpansion(state) {
    const info = getRoomLevelInfo(state.perfectClears || 0);
    const oldSize = state.roomSize || 6;
    const newSize = info.current.grid;
    if (newSize > oldSize) {
      const existing = new Set((state.room || []).map((b) => `${b.x},${b.y},${b.z}`));
      for (let x = 0; x < newSize; x++) {
        for (let z = 0; z < newSize; z++) {
          if ((x >= oldSize || z >= oldSize) && !existing.has(`${x},0,${z}`)) {
            state.room.push({ x, y: 0, z, type: 'grass' });
          }
        }
      }
      state.roomSize = newSize;
      return { expanded: true, oldSize, newSize, levelInfo: info.current };
    }
    state.roomSize = Math.max(oldSize, newSize);
    return { expanded: false, oldSize, newSize: state.roomSize, levelInfo: info.current };
  }

  function createDefaultState() {
    return {
      gems: 20, // あと10こで最初のガチャができるワクワク設計！
      stars: 0, // むずかしい問題クリアで貯まる「プレミアムスター」
      perfectTickets: 0, // ノーミスクリア専用「ノーミスチケット🏆」
      perfectClears: 0, // 対象コースでのノーミス達成回数（おへや拡張カウント）
      claimedDanPerfect: {}, // 3〜9のだん(ばらばら)で初回ノーミス済みの段を記録
      danClears: {}, // dan -> { asc: { cleared, master, best }, desc: {...}, random: {...} }
      roomSize: 6, // 6x6 からスタート → ノーミスで最大 10x10 に拡張！
      totalAnswered: 0,
      totalCorrect: 0,
      bestCombo: 0,
      hardClears: 0,
      daysPlayed: 1,
      lastPlayedDate: new Date().toISOString().slice(0, 10),
      ownedSquishies: {
        strawberry_cake: 1,
        pastel_creeper: 1
      },
      ownedMcItems: createDefaultOwnedMcItems(),
      partnerSquishyId: 'strawberry_cake',
      blocks: Object.assign({}, DEFAULT_BLOCKS),
      mastery: {}, // key: '3x4' -> { correct, wrong, streak, lastAt }
      room: createDefaultRoom(6),
      settings: {
        sound: true,
        bgm: true,
        voice: false,
        inputMode: 'choice', // 'choice' | 'keypad'
        showReadingHint: true
      }
    };
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return createDefaultState();
      const parsed = JSON.parse(raw);
      const base = createDefaultState();
      const merged = Object.assign(base, parsed);
      merged.settings = Object.assign(base.settings, parsed.settings || {});
      merged.blocks = Object.assign(base.blocks, parsed.blocks || {});
      merged.ownedSquishies = Object.assign({}, base.ownedSquishies, parsed.ownedSquishies || {});
      merged.ownedMcItems = Object.assign({}, base.ownedMcItems, parsed.ownedMcItems || {});
      merged.claimedDanPerfect = Object.assign({}, parsed.claimedDanPerfect || {});
      merged.danClears = Object.assign({}, parsed.danClears || {});
      if (!Array.isArray(merged.room) || merged.room.length === 0) {
        merged.room = createDefaultRoom(merged.roomSize || 6);
      }
      syncRoomExpansion(merged);
      // 日数更新
      const today = new Date().toISOString().slice(0, 10);
      if (merged.lastPlayedDate !== today) {
        merged.daysPlayed = (merged.daysPlayed || 1) + 1;
        merged.lastPlayedDate = today;
      }
      return merged;
    } catch (e) {
      return createDefaultState();
    }
  }

  function save(state) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (e) {
      // ignore quota error
    }
  }

  function reset() {
    const fresh = createDefaultState();
    save(fresh);
    return fresh;
  }

  function recordAnswer(state, a, b, isCorrect) {
    state.totalAnswered++;
    if (isCorrect) state.totalCorrect++;
    // 1〜9の範囲は九九ひょうの習熟度に記録
    if (a >= 1 && a <= 9 && b >= 1 && b <= 9) {
      const key = App.Kuku.getKey(a, b);
      if (!state.mastery[key]) {
        state.mastery[key] = { correct: 0, wrong: 0, streak: 0, lastAt: 0 };
      }
      const entry = state.mastery[key];
      if (isCorrect) {
        entry.correct++;
        entry.streak++;
      } else {
        entry.wrong++;
        entry.streak = 0;
      }
      entry.lastAt = Date.now();
    }
    save(state);
  }

  function getMasteryLevel(state, a, b) {
    // 0: まだ, 1: れんしゅうちゅう, 2: できた, 3: キラキラマスター(連続3回以上)
    const entry = state.mastery[App.Kuku.getKey(a, b)];
    if (!entry || (entry.correct === 0 && entry.wrong === 0)) return 0;
    if (entry.streak >= 3) return 3;
    if (entry.correct > 0 && entry.streak >= 1) return 2;
    return 1;
  }

  function getDanProgress(state, dan) {
    let mastered = 0;
    for (let b = 1; b <= 9; b++) {
      if (getMasteryLevel(state, dan, b) >= 2) mastered++;
    }
    return mastered;
  }

  function recordDanClear(state, dan, order, correctCount, totalCount) {
    if (!dan || !order) return { newlyMastered: false, newlyAllMastered: false };
    state.danClears = state.danClears || {};
    if (!state.danClears[dan]) {
      state.danClears[dan] = {};
    }
    const prev = state.danClears[dan][order] || { cleared: false, master: false, best: 0 };
    const wasAll = isDanAllMastered(state, dan);
    const isMaster = correctCount >= totalCount && totalCount > 0;
    const newlyMastered = isMaster && !prev.master;

    state.danClears[dan][order] = {
      cleared: true,
      master: prev.master || isMaster,
      best: Math.max(prev.best || 0, correctCount)
    };

    const nowAll = isDanAllMastered(state, dan);
    save(state);
    return { newlyMastered, newlyAllMastered: nowAll && !wasAll };
  }

  function getDanOrderStatus(state, dan, order) {
    const entry = state.danClears && state.danClears[dan] && state.danClears[dan][order];
    if (!entry) return { cleared: false, master: false, best: 0 };
    return { cleared: !!entry.cleared, master: !!entry.master, best: entry.best || 0 };
  }

  function isDanAllMastered(state, dan) {
    return (
      getDanOrderStatus(state, dan, 'asc').master &&
      getDanOrderStatus(state, dan, 'desc').master &&
      getDanOrderStatus(state, dan, 'random').master
    );
  }

  App.Storage = {
    ROOM_LEVELS,
    getRoomLevelInfo,
    syncRoomExpansion,
    load,
    save,
    reset,
    createDefaultRoom,
    recordAnswer,
    recordDanClear,
    getDanOrderStatus,
    isDanAllMastered,
    getMasteryLevel,
    getDanProgress
  };
})(window.PuniKuku);
