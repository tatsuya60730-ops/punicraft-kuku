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

  function createDefaultRoom() {
    // 初期の小さくてかわいいお庭（6x6, レイヤー0に少し草とお花を配置）
    const blocks = [];
    for (let x = 0; x < 6; x++) {
      for (let z = 0; z < 6; z++) {
        blocks.push({ x, y: 0, z, type: (x + z) % 2 === 0 ? 'grass' : 'grass' });
      }
    }
    // ちょこっと可愛い初期デコ
    blocks.push({ x: 1, y: 1, z: 1, type: 'pink_brick' });
    blocks.push({ x: 2, y: 1, z: 1, type: 'pink_brick' });
    blocks.push({ x: 1, y: 2, z: 1, type: 'star_lamp' });
    blocks.push({ x: 4, y: 1, z: 1, type: 'flower' });
    blocks.push({ x: 4, y: 1, z: 4, type: 'cake' });
    blocks.push({ x: 2, y: 1, z: 3, type: 'squishy:strawberry_cake' });
    return blocks;
  }

  function createDefaultState() {
    return {
      gems: 20, // あと10こで最初のガチャができるワクワク設計！
      stars: 0, // むずかしい問題クリアで貯まる「プレミアムスター」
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
      partnerSquishyId: 'strawberry_cake',
      blocks: Object.assign({}, DEFAULT_BLOCKS),
      mastery: {}, // key: '3x4' -> { correct, wrong, streak, lastAt }
      room: createDefaultRoom(),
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
      if (!Array.isArray(merged.room) || merged.room.length === 0) {
        merged.room = createDefaultRoom();
      }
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

  App.Storage = {
    load,
    save,
    reset,
    createDefaultRoom,
    recordAnswer,
    getMasteryLevel,
    getDanProgress
  };
})(window.PuniKuku);
