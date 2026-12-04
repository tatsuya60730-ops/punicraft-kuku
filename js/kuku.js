// =============================================================================
// ぷにクラ九九 — 九九データ & 学習ロジック (js/kuku.js)
// =============================================================================
window.PuniKuku = window.PuniKuku || {};

(function (App) {
  // 日本の標準的な九九のよみかた（低学年がリズムよく読めるひらがな表記）
  const READINGS = {
    1: [
      '', 'いんいち が いち', 'いんに が に', 'いんさん が さん',
      'いんし が し', 'いんご が ご', 'いんろく が ろく',
      'いんしち が しち', 'いんはち が はち', 'いんく が く'
    ],
    2: [
      '', 'にいち が に', 'ににん が し', 'にさん が ろく',
      'にし が はち', 'にご じゅう', 'にろく じゅうに',
      'にしち じゅうし', 'にはち じゅうろく', 'にく じゅうはち'
    ],
    3: [
      '', 'さんいち が さん', 'さんに が ろく', 'さざん が く',
      'さんし じゅうに', 'さんご じゅうご', 'さぶろく じゅうはち',
      'さんしち にじゅういち', 'さんぱ にじゅうし', 'さんく にじゅうしち'
    ],
    4: [
      '', 'しいち が し', 'しに が はち', 'しさん じゅうに',
      'しし じゅうろく', 'しご にじゅう', 'しろく にじゅうし',
      'ししち にじゅうはち', 'しは さんじゅうに', 'しく さんじゅうろく'
    ],
    5: [
      '', 'ごいち が ご', 'ごに じゅう', 'ごさん じゅうご',
      'ごし にじゅう', 'ごご にじゅうご', 'ごろく さんじゅう',
      'ごしち さんじゅうご', 'ごは しじゅう', 'ごっく しじゅうご'
    ],
    6: [
      '', 'ろくいち が ろく', 'ろくに じゅうに', 'ろくさん じゅうはち',
      'ろくし にじゅうし', 'ろくご さんじゅう', 'ろくろく さんじゅうろく',
      'ろくしち しじゅうに', 'ろくは しじゅうはち', 'ろっく ごじゅうし'
    ],
    7: [
      '', 'しちいち が しち', 'しちに じゅうし', 'しちさん にじゅういち',
      'しちし にじゅうはち', 'しちご さんじゅうご', 'しちろく しじゅうに',
      'しちしち しじゅうく', 'しちは ごじゅうろく', 'しちく ろくじゅうさん'
    ],
    8: [
      '', 'はちいち が はち', 'はちに じゅうろく', 'はちさん にじゅうし',
      'はちし さんじゅうに', 'はちご しじゅう', 'はちろく しじゅうはち',
      'はちしち ごじゅうろく', 'はっぱ ろくじゅうし', 'はっく しちじゅうに'
    ],
    9: [
      '', 'くいち が く', 'くに じゅうはち', 'くさん にじゅうしち',
      'くし さんじゅうろく', 'くご しじゅうご', 'くろく ごじゅうし',
      'くしち ろくじゅうさん', 'くは しちじゅうに', 'くく はちじゅういち'
    ]
  };

  // 各段のテーマカラー・ブロックテーマ（マイクラ×ゆめかわ）
  const DAN_THEMES = {
    1: { name: '1のだん', sub: 'くさブロックのもり', color: '#58D69D', bg: '#E6FBF1', block: 'grass', icon: '🌿' },
    2: { name: '2のだん', sub: 'いちごピンクのまち', color: '#FF7EB3', bg: '#FFE8F2', block: 'pink_brick', icon: '🍓' },
    3: { name: '3のだん', sub: 'そらいろダイヤのうみ', color: '#4CC3F7', bg: '#E5F7FF', block: 'water', icon: '💎' },
    4: { name: '4のだん', sub: 'はちみつレモンのにわ', color: '#FFB830', bg: '#FFF7DF', block: 'gold', icon: '🍯' },
    5: { name: '5のだん', sub: 'アメジストのどうくつ', color: '#A78BFA', bg: '#F2ECFF', block: 'amethyst', icon: '🔮' },
    6: { name: '6のだん', sub: 'ケーキとクリームのむら', color: '#FF8A65', bg: '#FFF0EA', block: 'cake', icon: '🎂' },
    7: { name: '7のだん', sub: 'おはなばたけのしま', color: '#F472B6', bg: '#FDECF6', block: 'flower', icon: '🌸' },
    8: { name: '8のだん', sub: 'ほしぞらのしろ', color: '#60A5FA', bg: '#EAF3FF', block: 'star_lamp', icon: '⭐' },
    9: { name: '9のだん', sub: 'にじのダイヤおうこく', color: '#C084FC', bg: '#F6EAFF', block: 'diamond', icon: '🌈' }
  };

  // ぼうけんコース（ミックスチャレンジ用）
  const ADVENTURE_COURSES = [
    {
      id: 'meadow',
      name: 'はじまりの そうげん',
      desc: '1〜3のだん から 10もん',
      dans: [1, 2, 3],
      count: 10,
      rewardGems: 25,
      rewardBlock: 'grass',
      color: '#58D69D',
      icon: '🌱'
    },
    {
      id: 'berry',
      name: 'いちごの おかしのもり',
      desc: '4〜6のだん から 10もん',
      dans: [4, 5, 6],
      count: 10,
      rewardGems: 35,
      rewardBlock: 'cake',
      color: '#FF7EB3',
      icon: '🍰'
    },
    {
      id: 'rainbow',
      name: 'にじの ダイヤのおしろ',
      desc: '7〜9のだん から 10もん',
      dans: [7, 8, 9],
      count: 10,
      rewardGems: 45,
      rewardBlock: 'amethyst',
      color: '#A78BFA',
      icon: '🏰'
    },
    {
      id: 'all',
      name: 'ぜんぶミックス だいぼうけん',
      desc: '1〜9のだん から 12もん',
      dans: [1, 2, 3, 4, 5, 6, 7, 8, 9],
      count: 12,
      rewardGems: 60,
      rewardBlock: 'diamond',
      color: '#F59E0B',
      icon: '👑'
    }
  ];

  // 🔥 むずかしい もんだいコース（プレミアムスター🌟が手に入る！）
  const HARD_COURSES = [
    {
      id: 'speed_hard',
      name: 'スピード 6〜9のだん',
      desc: 'むずかしい段を 1もん10びょうで 10もん！',
      badge: '⚡ タイムアタック',
      count: 10,
      timeLimitSec: 10,
      rewardGems: 55,
      rewardStars: 2,
      rewardBlock: 'diamond',
      color: '#FF5C8D',
      icon: '⚡'
    },
    {
      id: 'mushikui',
      name: 'はてなブロック 虫くい九九',
      desc: '「□ × 7 = 42」みたいにかくされた数をあてよう！',
      badge: '🧩 ぎゃくざん',
      count: 10,
      timeLimitSec: 0,
      rewardGems: 60,
      rewardStars: 2,
      rewardBlock: 'amethyst',
      color: '#8B5CF6',
      icon: '🧩'
    },
    {
      id: 'super_12',
      name: '10〜12のだん ちょうせん！',
      desc: '九九をこえた 10・11・12のだん にチャレンジ！',
      badge: '👑 ちょうむずかしい',
      count: 10,
      timeLimitSec: 0,
      rewardGems: 75,
      rewardStars: 3,
      rewardBlock: 'star_lamp',
      color: '#F59E0B',
      icon: '🦄'
    }
  ];

  function getKey(a, b) {
    return `${a}x${b}`;
  }

  function getReading(a, b) {
    return (READINGS[a] && READINGS[a][b]) || `${a} かける ${b} は ${a * b}`;
  }

  function getQuestionReading(a, b) {
    // 問題部分だけ（答えなし）の読みヒント
    const full = getReading(a, b);
    const parts = full.split(' ');
    if (parts.length >= 2) {
      return parts.slice(0, -1).join(' ') + ' …？';
    }
    return `${a} × ${b} は…？`;
  }

  function shuffle(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  // だんべつ問題リスト作成 (order: 'asc' | 'desc' | 'random')
  function createDanQuestions(dan, order) {
    let bs = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    if (order === 'desc') bs.reverse();
    if (order === 'random') bs = shuffle(bs);
    return bs.map((b) => ({ a: dan, b, answer: dan * b }));
  }

  // ミックス冒険問題作成
  function createCourseQuestions(courseId) {
    const course = ADVENTURE_COURSES.find((c) => c.id === courseId) || ADVENTURE_COURSES[0];
    const pool = [];
    for (const a of course.dans) {
      for (let b = 1; b <= 9; b++) {
        pool.push({ a, b, answer: a * b });
      }
    }
    return shuffle(pool).slice(0, course.count);
  }

  // にがてレスキュー問題作成
  function createWeakQuestions(masteryMap, limit = 9) {
    const scored = [];
    for (let a = 1; a <= 9; a++) {
      for (let b = 1; b <= 9; b++) {
        const st = masteryMap[getKey(a, b)];
        if (!st) continue;
        const mistakeScore = (st.wrong || 0) * 3 - (st.streak || 0);
        if ((st.wrong || 0) > 0 && (st.streak || 0) < 3) {
          scored.push({ a, b, answer: a * b, score: mistakeScore });
        }
      }
    }
    scored.sort((x, y) => y.score - x.score);
    return scored.slice(0, limit).map(({ a, b, answer }) => ({ a, b, answer }));
  }

  // むずかしい問題リスト作成
  function createHardQuestions(courseId) {
    if (courseId === 'speed_hard') {
      // 6〜9のだん × 3〜9（特に間違いやすい高難度ペア中心）
      const pool = [];
      for (const a of [6, 7, 8, 9]) {
        for (let b = 3; b <= 9; b++) {
          pool.push({ a, b, answer: a * b, kind: 'normal' });
        }
      }
      return shuffle(pool).slice(0, 10);
    }

    if (courseId === 'mushikui') {
      // 虫くい九九: blank = 'a' (□ × b = p) or 'b' (a × □ = p)
      const pool = [];
      for (let a = 3; a <= 9; a++) {
        for (let b = 2; b <= 9; b++) {
          const blank = Math.random() < 0.5 ? 'a' : 'b';
          pool.push({
            a,
            b,
            product: a * b,
            blank,
            answer: blank === 'a' ? a : b,
            kind: 'mushikui'
          });
        }
      }
      return shuffle(pool).slice(0, 10);
    }

    // super_12: 10・11・12のだん × 2〜9
    const pool = [];
    for (const a of [10, 11, 12]) {
      for (let b = 2; b <= 9; b++) {
        pool.push({ a, b, answer: a * b, kind: 'super12' });
      }
    }
    return shuffle(pool).slice(0, 10);
  }

  // 4択の選択肢を生成（通常・虫くい・10〜12のだん全対応）
  function generateChoices(a, b, q = null) {
    if (q && q.kind === 'mushikui') {
      const ans = q.answer;
      const cands = new Set();
      const near = shuffle([ans - 2, ans - 1, ans + 1, ans + 2, ans + 3, ans - 3].filter((v) => v >= 1 && v <= 9 && v !== ans));
      for (const v of near) {
        if (cands.size >= 3) break;
        cands.add(v);
      }
      for (let v = 1; v <= 9 && cands.size < 3; v++) {
        if (v !== ans) cands.add(v);
      }
      return shuffle([ans, ...Array.from(cands)]);
    }

    const ans = a * b;
    const maxVal = a > 9 ? 120 : 81;
    const candidates = new Set();

    const offsets = [
      a * Math.max(1, b - 1),
      a * Math.min(9, b + 1),
      Math.max(1, a - 1) * b,
      Math.min(a > 9 ? 12 : 9, a + 1) * b,
      ans + a,
      ans - a,
      ans + b,
      ans - b,
      ans + 1,
      ans - 1,
      ans + 2,
      ans - 2,
      ans + 10,
      ans - 10
    ];

    const validOffsets = shuffle(
      offsets.filter((v) => v > 0 && v <= maxVal && v !== ans)
    );

    for (const v of validOffsets) {
      if (candidates.size >= 3) break;
      candidates.add(v);
    }

    let guard = 0;
    while (candidates.size < 3 && guard < 100) {
      guard++;
      const r = Math.max(1, ans + Math.floor(Math.random() * 15) - 7);
      if (r !== ans && r <= maxVal) candidates.add(r);
    }

    return shuffle([ans, ...Array.from(candidates)]);
  }

  App.Kuku = {
    READINGS,
    DAN_THEMES,
    ADVENTURE_COURSES,
    HARD_COURSES,
    getKey,
    getReading,
    getQuestionReading,
    createDanQuestions,
    createCourseQuestions,
    createHardQuestions,
    createWeakQuestions,
    generateChoices
  };
})(window.PuniKuku);
