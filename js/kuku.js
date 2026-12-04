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

  // 4択の選択肢を生成（教育的で紛らわしい隣接値を混ぜる）
  function generateChoices(a, b) {
    const ans = a * b;
    const candidates = new Set();

    const offsets = [
      a * Math.max(1, b - 1),
      a * Math.min(9, b + 1),
      Math.max(1, a - 1) * b,
      Math.min(9, a + 1) * b,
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
      offsets.filter((v) => v > 0 && v <= 81 && v !== ans)
    );

    for (const v of validOffsets) {
      if (candidates.size >= 3) break;
      candidates.add(v);
    }

    // 万が一足りなければ補充
    let guard = 0;
    while (candidates.size < 3 && guard < 100) {
      guard++;
      const r = Math.max(1, ans + Math.floor(Math.random() * 13) - 6);
      if (r !== ans && r <= 81) candidates.add(r);
    }

    return shuffle([ans, ...Array.from(candidates)]);
  }

  App.Kuku = {
    READINGS,
    DAN_THEMES,
    ADVENTURE_COURSES,
    getKey,
    getReading,
    getQuestionReading,
    createDanQuestions,
    createCourseQuestions,
    createWeakQuestions,
    generateChoices
  };
})(window.PuniKuku);
