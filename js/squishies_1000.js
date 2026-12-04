// =============================================================================
// ぷにクラ九九 — 全1000種コンプリート拡張エンジン (js/squishies_1000.js)
// 通常 930種 / むずかしい限定 50種 / ノーミス超プレミアム 20種 (合計 1000種)
// =============================================================================
window.PuniKuku = window.PuniKuku || {};

(function (App) {
  if (!App.Squishies || !Array.isArray(App.Squishies.LIST)) return;

  // 24種類のゆめかわ・フレーバーカラーパレット
  const FLAVORS = [
    { key: 'ichigo', label: 'いちご', c1: '#FFB3D4', c2: '#FF7EB3', acc: '#FF5A87', feel: 'あまふわ・もちもち' },
    { key: 'momo', label: 'もも', c1: '#FFC8D6', c2: '#FF9AB3', acc: '#FF6F91', feel: 'とろける・ぷにゅん' },
    { key: 'melon', label: 'メロン', c1: '#A7F3C0', c2: '#6EE79E', acc: '#34D399', feel: 'しっとり・ふわぷに' },
    { key: 'lemon', label: 'レモン', c1: '#FFF08A', c2: '#FFE04D', acc: '#F59E0B', feel: 'きゅんっと・やわらか' },
    { key: 'soda', label: 'ソーダ', c1: '#A5E8FF', c2: '#67D4FA', acc: '#38BDF8', feel: 'しゅわぷる・ひんやり' },
    { key: 'grape', label: 'ぶどう', c1: '#D8B4FE', c2: '#B784FA', acc: '#9333EA', feel: 'ぷるんぷるんゼリー' },
    { key: 'sakura', label: 'さくら', c1: '#FFD9EB', c2: '#FFA8D2', acc: '#F472B6', feel: 'はるいろ・超低反発' },
    { key: 'lavender', label: 'ラベンダー', c1: '#E0CEFF', c2: '#C09EFF', acc: '#8B5CF6', feel: 'ゆめかわ・もちぷに' },
    { key: 'chocomint', label: 'チョコミント', c1: '#99F6DC', c2: '#5EEAD4', acc: '#7C4D34', feel: 'さわやか・もっちり' },
    { key: 'honey', label: 'はちみつ', c1: '#FDE68A', c2: '#FBBF24', acc: '#D97706', feel: 'とろ〜り・低反発' },
    { key: 'vanilla', label: 'バニラ', c1: '#FFFDF0', c2: '#FDECC8', acc: '#FF85B3', feel: 'まっしろ・ふわふわ' },
    { key: 'milktea', label: 'ミルクティー', c1: '#F2D6B8', c2: '#E0B488', acc: '#8D583B', feel: 'ほっこり・もっちり' },
    { key: 'matcha', label: 'まっちゃ', c1: '#BBF7C8', c2: '#86EF9E', acc: '#22C55E', feel: '和ふう・むにむに' },
    { key: 'caramel', label: 'キャラメル', c1: '#F7C992', c2: '#E59F55', acc: '#9A5B25', feel: 'こんがり・もちもち' },
    { key: 'orange', label: 'みかん', c1: '#FFD19A', c2: '#FFA852', acc: '#F97316', feel: 'ジューシー・ぷにっ' },
    { key: 'blueberry', label: 'ブルーベリー', c1: '#C7D2FE', c2: '#818CF8', acc: '#4F46E5', feel: 'つぶつぶ・ぷるぷに' },
    { key: 'cotton', label: 'わたあめ', c1: '#F5D0FE', c2: '#BAE6FD', acc: '#F472B6', feel: 'くもみたいに ふわっ' },
    { key: 'yumekawa', label: 'ゆめかわ', c1: '#FBCFE8', c2: '#DDD6FE', acc: '#7DD3FC', feel: 'ゆめいろ・ふわとろ' },
    { key: 'marine', label: 'マリン', c1: '#99F6E4', c2: '#7DD3FC', acc: '#0284C7', feel: 'うみいろ・つやつや' },
    { key: 'starry', label: 'ほしぞら', c1: '#A5B4FC', c2: '#818CF8', acc: '#FFE066', feel: 'きらめき・低反発' },
    { key: 'pudding', label: 'プリン', c1: '#FEF08A', c2: '#FCD34D', acc: '#9A5532', feel: 'ぷるるん・ぷにぷに' },
    { key: 'apple', label: 'りんご', c1: '#FFB3C1', c2: '#FF758F', acc: '#58D69D', feel: 'つやつや・もちぷに' },
    { key: 'rainbow', label: 'にじいろ', c1: '#FBCFE8', c2: '#A5F3FC', acc: '#FFE066', feel: 'カラフル・きせき感' },
    { key: 'rose', label: 'ローズ', c1: '#FECDD3', c2: '#FB7185', acc: '#E11D48', feel: 'おひめさま・ふわもち' }
  ];

  // 18種類のベース形状
  const BASE_SHAPES = [
    { key: 'macaron', label: 'マカロン' },
    { key: 'cupcake', label: 'カップケーキ' },
    { key: 'ice', label: 'ソフト' },
    { key: 'donut', label: 'ドーナツ' },
    { key: 'pudding', label: 'プリン' },
    { key: 'cake', label: 'ショート' },
    { key: 'boba', label: 'タピオカ' },
    { key: 'crepe', label: 'クレープ' },
    { key: 'taiyaki', label: 'たいやき' },
    { key: 'bunny', label: 'うさぎ' },
    { key: 'cat', label: 'ねこ' },
    { key: 'bear', label: 'くま' },
    { key: 'puppy', label: 'こいぬ' },
    { key: 'pancake', label: 'パンケーキ' },
    { key: 'candy', label: 'キャンディ' },
    { key: 'fruit', label: 'フルーツ' },
    { key: 'voxel', label: 'ブロック' },
    { key: 'gem', label: 'ほうせき' }
  ];

  // 8種類のトッピング・デコレーション（色違いだけに見えない立体パーツ！）
  const TOPPINGS = [
    {
      key: 'ribbon',
      prefix: 'りぼん',
      svg: (acc) => `<path d="M46 22 L60 28 L74 22 L68 32 L60 28 L52 32 Z" fill="${acc}" stroke="#5A3E4C" stroke-width="2.4" stroke-linejoin="round"/><circle cx="60" cy="27" r="3.5" fill="#FFF"/>`
    },
    {
      key: 'star',
      prefix: 'きらきら',
      svg: () => `<path d="M96 16 L99 22 L105 25 L99 28 L96 34 L93 28 L87 25 L93 22 Z" fill="#FFE066" stroke="#8F6300" stroke-width="1.5"/>`
    },
    {
      key: 'heart',
      prefix: 'ハート',
      svg: (acc) => `<path d="M94 34 C86 27 83 22 86 18 C89 15 92 17 94 20 C96 17 99 15 102 18 C105 22 102 27 94 34 Z" fill="${acc}" stroke="#5A3E4C" stroke-width="2"/>`
    },
    {
      key: 'flower',
      prefix: 'おはな',
      svg: (acc) => `<g transform="translate(88 26)"><circle cx="-5" cy="0" r="5" fill="${acc}"/><circle cx="5" cy="0" r="5" fill="${acc}"/><circle cx="0" cy="-5" r="5" fill="${acc}"/><circle cx="0" cy="5" r="5" fill="${acc}"/><circle cx="0" cy="0" r="3.5" fill="#FFE066"/></g>`
    },
    {
      key: 'crown',
      prefix: 'おうかん',
      svg: () => `<path d="M48 24 L51 11 L60 18 L69 11 L72 24 Z" fill="#FFE066" stroke="#6B4C1E" stroke-width="2.4" stroke-linejoin="round"/>`
    },
    {
      key: 'whip',
      prefix: 'ほいっぷ',
      svg: (acc) => `<path d="M48 28 C48 16 72 16 72 28 Z" fill="#FFF" stroke="#5A3E4C" stroke-width="2.4"/><circle cx="60" cy="17" r="5" fill="${acc}" stroke="#5A3E4C" stroke-width="2"/>`
    },
    {
      key: 'wings',
      prefix: 'てんし',
      svg: () => `<path d="M18 66 C4 58 6 40 20 46 Z" fill="#FFF" stroke="#5A3E4C" stroke-width="2.5"/><path d="M102 66 C116 58 114 40 100 46 Z" fill="#FFF" stroke="#5A3E4C" stroke-width="2.5"/>`
    },
    {
      key: 'pearl',
      prefix: 'ぷるるん',
      svg: () => `<circle cx="26" cy="24" r="5" fill="#FFF" stroke="#5A3E4C" stroke-width="2" opacity="0.9"/><circle cx="94" cy="24" r="4" fill="#FFE066" opacity="0.9"/>`
    }
  ];

  const PHRASES = [
    'ぷにゅっ♡ きもちいい〜！',
    'もちもち〜♪ あそぼう！',
    '九九 がんばって えらいね✨',
    'ふわふわ だいすき♡',
    'おへやに かざってね🏠',
    'きらきら ぷにぷに〜🌟',
    'ぎゅーって おしてみて♪',
    'いっしょに ぼうけんしよう！'
  ];

  function drawFace(cx, cy, style, col = '#4A3548', gap = 13) {
    const lx = cx - gap;
    const rx = cx + gap;
    const wink = style === 3;
    const eyes = wink
      ? `<circle cx="${lx}" cy="${cy}" r="3.8" fill="${col}"/><circle cx="${lx - 1.2}" cy="${cy - 1.2}" r="1.4" fill="#FFF"/><path d="M${rx - 4.5} ${cy} Q${rx} ${cy - 4.5} ${rx + 4.5} ${cy}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>`
      : `<circle cx="${lx}" cy="${cy}" r="3.8" fill="${col}"/><circle cx="${lx - 1.2}" cy="${cy - 1.2}" r="1.4" fill="#FFF"/><circle cx="${rx}" cy="${cy}" r="3.8" fill="${col}"/><circle cx="${rx - 1.2}" cy="${cy - 1.2}" r="1.4" fill="#FFF"/>`;
    let mouth = `<path d="M${cx - 4.5} ${cy + 5} Q${cx} ${cy + 9.5} ${cx + 4.5} ${cy + 5}" fill="none" stroke="${col}" stroke-width="2.5" stroke-linecap="round"/>`;
    if (style === 1) {
      mouth = `<path d="M${cx - 5} ${cy + 4} Q${cx} ${cy + 11.5} ${cx + 5} ${cy + 4} Z" fill="#FF6B9D" stroke="${col}" stroke-width="1.9" stroke-linejoin="round"/>`;
    } else if (style === 2) {
      mouth = `<path d="M${cx - 6} ${cy + 5} Q${cx - 3} ${cy + 8.5} ${cx} ${cy + 5.5} Q${cx + 3} ${cy + 8.5} ${cx + 6} ${cy + 5}" fill="none" stroke="${col}" stroke-width="2.3" stroke-linecap="round"/>`;
    }
    return `${eyes}<ellipse cx="${lx - 5}" cy="${cy + 4.5}" rx="4.5" ry="2.5" fill="#FF7EB3" opacity="0.52"/><ellipse cx="${rx + 5}" cy="${cy + 4.5}" rx="4.5" ry="2.5" fill="#FF7EB3" opacity="0.52"/>${mouth}`;
  }

  function renderShapeSvg(shapeKey, fl, topObj, faceStyle, aura = null) {
    const { c1, c2, acc } = fl;
    const topSvg = topObj ? topObj.svg(acc) : '';
    const auraBg =
      aura === 'miracle'
        ? '<circle cx="60" cy="60" r="52" fill="#FFF0FA" opacity="0.7"/><path d="M16 18 L18 23 L23 25 L18 27 L16 32 L14 27 L9 25 L14 23 Z" fill="#FFE066"/><path d="M104 92 L106 97 L111 99 L106 101 L104 106 L102 101 L97 99 L102 97 Z" fill="#7DD3FC"/>'
        : aura === 'legend'
        ? '<circle cx="60" cy="60" r="50" fill="#FFFBEB" opacity="0.65"/>'
        : '';

    let body = '';
    switch (shapeKey) {
      case 'macaron':
        body = `<rect x="16" y="70" width="88" height="26" rx="13" fill="${c2}" stroke="#5A3E4C" stroke-width="3.8"/><path d="M16 68 Q30 58 44 68 Q60 58 76 68 Q90 58 104 68 Q90 78 76 74 Q60 80 44 74 Q30 80 16 68 Z" fill="#FFFDF5" stroke="#5A3E4C" stroke-width="2.8"/><rect x="16" y="34" width="88" height="36" rx="18" fill="${c1}" stroke="#5A3E4C" stroke-width="3.8"/><ellipse cx="44" cy="44" rx="14" ry="4" fill="#FFF" opacity="0.65"/>${drawFace(60, 54, faceStyle)}`;
        break;
      case 'cupcake':
        body = `<path d="M28 62 L92 62 L83 102 Q81 106 60 106 Q39 106 37 102 Z" fill="${c2}" stroke="#5A3E4C" stroke-width="3.8" stroke-linejoin="round"/><path d="M22 64 C16 44 36 32 50 34 C54 18 76 18 78 34 C94 34 104 48 98 64 Z" fill="${c1}" stroke="#5A3E4C" stroke-width="3.8" stroke-linejoin="round"/><ellipse cx="46" cy="44" rx="11" ry="4" fill="#FFF" opacity="0.65"/>${drawFace(60, 80, faceStyle, '#4A3548', 11)}`;
        break;
      case 'ice':
        body = `<path d="M36 62 L84 62 L60 108 Z" fill="#F2C48D" stroke="#6B4A2B" stroke-width="3.8" stroke-linejoin="round"/><circle cx="60" cy="48" r="29" fill="${c1}" stroke="#5A3E4C" stroke-width="3.8"/><path d="M33 46 C35 18 85 18 87 46 C79 53 71 42 63 49 C55 55 47 42 39 49 Z" fill="${c2}" stroke="#5A3E4C" stroke-width="2.8"/>${drawFace(60, 54, faceStyle, '#4A3548', 11)}`;
        break;
      case 'donut':
        body = `<circle cx="60" cy="64" r="40" fill="#F5C98E" stroke="#5A3E4C" stroke-width="3.8"/><path d="M21 62 C21 28 99 28 99 62 C91 71 82 60 74 68 C66 74 54 74 46 68 C38 60 29 71 21 62 Z" fill="${c1}" stroke="#5A3E4C" stroke-width="3.4"/><circle cx="60" cy="68" r="11" fill="#FFF8FC" stroke="#5A3E4C" stroke-width="3.2"/><rect x="38" y="36" width="8" height="3.5" rx="1.7" fill="${acc}" transform="rotate(20 38 36)"/><rect x="74" y="36" width="8" height="3.5" rx="1.7" fill="#FFF" transform="rotate(-20 74 36)"/>${drawFace(60, 54, faceStyle, '#4A3548', 18)}`;
        break;
      case 'pudding':
        body = `<path d="M28 46 Q30 32 60 32 Q90 32 92 46 L101 92 Q102 102 60 102 Q18 102 19 92 Z" fill="${c1}" stroke="#5A3E4C" stroke-width="3.8"/><path d="M27 50 C29 30 91 30 93 50 C86 58 78 46 71 54 C64 60 56 48 48 55 C40 60 33 47 27 50 Z" fill="${c2}" stroke="#5A3E4C" stroke-width="3"/>${drawFace(60, 74, faceStyle)}`;
        break;
      case 'cake':
        body = `<rect x="20" y="42" width="80" height="58" rx="16" fill="${c1}" stroke="#5A3E4C" stroke-width="3.8"/><path d="M22 68 H98" stroke="${c2}" stroke-width="9"/><path d="M20 52 C20 38 100 38 100 52 C92 60 84 48 76 55 C68 62 60 48 52 55 C44 62 34 48 26 55 Z" fill="#FFF" stroke="#5A3E4C" stroke-width="3"/>${drawFace(60, 78, faceStyle)}`;
        break;
      case 'boba':
        body = `<rect x="55" y="10" width="10" height="30" rx="4" fill="${acc}" stroke="#5A3E4C" stroke-width="2.8" transform="rotate(10 60 25)"/><path d="M28 42 L92 42 L84 102 Q83 108 60 108 Q37 108 36 102 Z" fill="${c1}" stroke="#5A3E4C" stroke-width="3.8"/><path d="M24 44 C24 32 96 32 96 44 C86 52 76 44 66 50 C54 56 42 46 34 50 Z" fill="#FFF" stroke="#5A3E4C" stroke-width="3.2"/><circle cx="46" cy="96" r="4.5" fill="${c2}"/><circle cx="60" cy="98" r="4.5" fill="${c2}"/><circle cx="74" cy="95" r="4.5" fill="${c2}"/>${drawFace(60, 72, faceStyle, '#4A3548', 11)}`;
        break;
      case 'crepe':
        body = `<path d="M26 50 L94 50 L60 108 Z" fill="#FFF3D6" stroke="#6B4A2B" stroke-width="3.8" stroke-linejoin="round"/><path d="M24 52 C22 28 98 28 96 52 C84 62 72 50 60 58 C48 64 36 50 24 52 Z" fill="${c1}" stroke="#5A3E4C" stroke-width="3.5"/><circle cx="46" cy="40" r="8" fill="${c2}"/><circle cx="74" cy="40" r="8" fill="${acc}"/>${drawFace(60, 74, faceStyle, '#5A3E4C', 10)}`;
        break;
      case 'taiyaki':
        body = `<path d="M22 64 C22 36 74 30 88 54 L106 42 L102 64 L106 86 L88 74 C74 98 22 92 22 64 Z" fill="${c1}" stroke="#5A3E4C" stroke-width="3.8" stroke-linejoin="round"/><path d="M56 46 Q68 64 56 82" fill="none" stroke="${c2}" stroke-width="4" opacity="0.7"/>${drawFace(46, 62, faceStyle, '#4A3548', 10)}`;
        break;
      case 'bunny':
        body = `<ellipse cx="42" cy="25" rx="9" ry="19" fill="${c1}" stroke="#5A3E4C" stroke-width="3.5" transform="rotate(-12 42 25)"/><ellipse cx="78" cy="25" rx="9" ry="19" fill="${c1}" stroke="#5A3E4C" stroke-width="3.5" transform="rotate(12 78 25)"/><ellipse cx="42" cy="25" rx="4.5" ry="11" fill="${c2}" transform="rotate(-12 42 25)"/><ellipse cx="78" cy="25" rx="4.5" ry="11" fill="${c2}" transform="rotate(12 78 25)"/><ellipse cx="60" cy="68" rx="42" ry="34" fill="${c1}" stroke="#5A3E4C" stroke-width="3.8"/><ellipse cx="46" cy="48" rx="13" ry="4.5" fill="#FFF" opacity="0.6"/>${drawFace(60, 68, faceStyle)}`;
        break;
      case 'cat':
        body = `<path d="M26 48 L30 20 L52 38 Z" fill="${c1}" stroke="#5A3E4C" stroke-width="3.6" stroke-linejoin="round"/><path d="M94 48 L90 20 L68 38 Z" fill="${c1}" stroke="#5A3E4C" stroke-width="3.6" stroke-linejoin="round"/><path d="M32 42 L35 29 L46 39 Z" fill="${c2}"/><path d="M88 42 L85 29 L74 39 Z" fill="${c2}"/><ellipse cx="60" cy="68" rx="42" ry="34" fill="${c1}" stroke="#5A3E4C" stroke-width="3.8"/>${drawFace(60, 68, 2)}`;
        break;
      case 'bear':
        body = `<circle cx="30" cy="36" r="14" fill="${c1}" stroke="#5A3E4C" stroke-width="3.6"/><circle cx="90" cy="36" r="14" fill="${c1}" stroke="#5A3E4C" stroke-width="3.6"/><circle cx="30" cy="36" r="7" fill="${c2}"/><circle cx="90" cy="36" r="7" fill="${c2}"/><rect x="20" y="34" width="80" height="68" rx="30" fill="${c1}" stroke="#5A3E4C" stroke-width="3.8"/><ellipse cx="60" cy="76" rx="16" ry="11" fill="#FFF8F0"/>${drawFace(60, 66, faceStyle)}`;
        break;
      case 'puppy':
        body = `<ellipse cx="22" cy="58" rx="12" ry="22" fill="${c2}" stroke="#5A3E4C" stroke-width="3.6" transform="rotate(14 22 58)"/><ellipse cx="98" cy="58" rx="12" ry="22" fill="${c2}" stroke="#5A3E4C" stroke-width="3.6" transform="rotate(-14 98 58)"/><ellipse cx="60" cy="66" rx="40" ry="35" fill="${c1}" stroke="#5A3E4C" stroke-width="3.8"/><ellipse cx="60" cy="76" rx="14" ry="9" fill="#FFF"/>${drawFace(60, 64, faceStyle)}`;
        break;
      case 'pancake':
        body = `<ellipse cx="60" cy="84" rx="44" ry="18" fill="${c2}" stroke="#5A3E4C" stroke-width="3.6"/><ellipse cx="60" cy="66" rx="44" ry="18" fill="${c1}" stroke="#5A3E4C" stroke-width="3.6"/><ellipse cx="60" cy="48" rx="42" ry="17" fill="${c1}" stroke="#5A3E4C" stroke-width="3.6"/><rect x="48" y="36" width="24" height="12" rx="4" fill="#FFE066" stroke="#6B4C1E" stroke-width="2.4"/>${drawFace(60, 68, faceStyle)}`;
        break;
      case 'candy':
        body = `<path d="M14 44 L36 60 L14 76 Z" fill="${c2}" stroke="#5A3E4C" stroke-width="3.4" stroke-linejoin="round"/><path d="M106 44 L84 60 L106 76 Z" fill="${c2}" stroke="#5A3E4C" stroke-width="3.4" stroke-linejoin="round"/><circle cx="60" cy="60" r="33" fill="${c1}" stroke="#5A3E4C" stroke-width="3.8"/><path d="M33 44 Q60 28 87 44" fill="none" stroke="#FFF" stroke-width="6" stroke-linecap="round" opacity="0.6"/>${drawFace(60, 62, faceStyle, '#4A3548', 11)}`;
        break;
      case 'fruit':
        body = `<path d="M60 32 C62 16 78 14 82 24 C74 30 66 32 60 32 Z" fill="#6EE7A8" stroke="#365947" stroke-width="2.8"/><ellipse cx="60" cy="68" rx="41" ry="37" fill="${c1}" stroke="#5A3E4C" stroke-width="3.8"/><ellipse cx="45" cy="48" rx="12" ry="4.5" fill="#FFF" opacity="0.6" transform="rotate(-20 45 48)"/>${drawFace(60, 68, faceStyle)}`;
        break;
      case 'voxel':
        body = `<rect x="18" y="22" width="84" height="80" rx="18" fill="${c1}" stroke="#46354C" stroke-width="3.8"/><rect x="26" y="30" width="16" height="16" rx="4" fill="${c2}" opacity="0.7"/><rect x="78" y="76" width="16" height="16" rx="4" fill="${c2}" opacity="0.7"/><ellipse cx="48" cy="34" rx="15" ry="4.5" fill="#FFF" opacity="0.6"/>${drawFace(60, 62, faceStyle, '#46354C', 15)}`;
        break;
      case 'gem':
      default:
        body = `<path d="M60 16 L104 38 L60 60 L16 38 Z" fill="${c1}" stroke="#44334A" stroke-width="3.8" stroke-linejoin="round"/><path d="M16 38 L60 60 L60 104 L16 82 Z" fill="${c2}" stroke="#44334A" stroke-width="3.8" stroke-linejoin="round"/><path d="M104 38 L60 60 L60 104 L104 82 Z" fill="${acc}" stroke="#44334A" stroke-width="3.8" stroke-linejoin="round" opacity="0.9"/><polygon points="60,25 80,38 60,50 40,38" fill="#FFF" opacity="0.45"/><circle cx="33" cy="68" r="3.4" fill="#3B2B40"/><circle cx="47" cy="75" r="3.4" fill="#3B2B40"/><path d="M37 76 Q41 80 45 78" fill="none" stroke="#3B2B40" stroke-width="2.4" stroke-linecap="round"/>`;
        break;
    }

    return `<svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">${auraBg}${body}${topSvg}</svg>`;
  }

  // 既存件数を数えて、ちょうど 930 / 50 / 20（合計1000）になるように生成！
  const existingNormal = App.Squishies.getNormalList().length;
  const existingPremium = App.Squishies.getPremiumList().length;
  const existingMiracle = App.Squishies.getMiracleList().length;

  const needNormal = Math.max(0, 930 - existingNormal);
  const needPremium = Math.max(0, 50 - existingPremium);
  const needMiracle = Math.max(0, 20 - existingMiracle);

  // 1. 通常ガチャ追加（目標930種）
  // 24フレーバー × 18シェイプ × 2バリエーション = 864種（ちょうど 66 + 864 = 930！）
  const raritiesCycle = ['common', 'common', 'common', 'rare', 'rare', 'super', 'common', 'rare', 'super', 'rainbow'];
  let addedN = 0;
  for (let v = 0; v < 3 && addedN < needNormal; v++) {
    for (let s = 0; s < BASE_SHAPES.length && addedN < needNormal; s++) {
      for (let f = 0; f < FLAVORS.length && addedN < needNormal; f++) {
        const fl = FLAVORS[f];
        const sh = BASE_SHAPES[s];
        const topIdx = (f + s * 3 + v * 4) % TOPPINGS.length;
        const topObj = v === 0 ? null : TOPPINGS[topIdx];
        const faceStyle = (f + s + v) % 4;
        const rarity = raritiesCycle[(f * 7 + s * 3 + v) % raritiesCycle.length];
        const name = topObj ? `${topObj.prefix}${fl.label}${sh.label}` : `${fl.label}${sh.label}ぷに`;
        const id = `n1k_${v}_${fl.key}_${sh.key}`;
        const phrase = PHRASES[(f + s + v) % PHRASES.length];

        App.Squishies.LIST.push({
          id,
          name,
          rarity,
          color: fl.c2,
          feel: fl.feel,
          phrase,
          svg: () => renderShapeSvg(sh.key, fl, topObj, faceStyle, null)
        });
        addedN++;
      }
    }
  }

  // 2. むずかしい限定 追加（目標50種）
  const HARD_TITLES = [
    'エンダー', 'ネザー', 'アメジスト', 'ダイヤ', 'エメラルド',
    'クリスタル', 'ギャラクシー', 'ムーン', 'オーロラ', 'ロイヤル',
    'プリズム', 'マジック', 'スター', 'フェニックス', 'ルビー',
    'サファイア', 'パール', 'フェアリー', 'ユニコーン', 'ドラゴン',
    'プリンセス', 'マーメイド', 'エンジェル', 'ホシゾラ', 'ジュエリー',
    'ドリーム', 'トワイライト', 'サンシャイン', 'フローラル', 'コスモ'
  ];
  for (let i = 0; i < needPremium; i++) {
    const fl = FLAVORS[(i * 5 + 3) % FLAVORS.length];
    const sh = BASE_SHAPES[(i * 3 + 2) % BASE_SHAPES.length];
    const topObj = TOPPINGS[(i + 4) % TOPPINGS.length];
    const title = HARD_TITLES[i % HARD_TITLES.length];
    const faceStyle = i % 4;
    App.Squishies.LIST.push({
      id: `p50_${i}_${sh.key}`,
      name: `${title}${sh.label}ぷに`,
      rarity: 'legend',
      exclusive: 'hard',
      color: fl.c2,
      feel: `プレミアム・${fl.feel}`,
      phrase: `むずかしい問題クリア おめでとう👑`,
      svg: () => renderShapeSvg(sh.key, fl, topObj, faceStyle, 'legend')
    });
  }

  // 3. ノーミス超プレミアム 追加（目標20種）
  const MIRACLE_TITLES = [
    'きせきの虹', 'てんくうの星', 'でんせつの花', 'しんぴの月', 'かがやきの海', 'さいこうの王冠'
  ];
  for (let i = 0; i < needMiracle; i++) {
    const fl = FLAVORS[(i * 4 + 17) % FLAVORS.length];
    const sh = BASE_SHAPES[(i * 2 + 10) % BASE_SHAPES.length];
    const topObj = TOPPINGS[4]; // 王冠トッピング
    const title = MIRACLE_TITLES[i % MIRACLE_TITLES.length];
    App.Squishies.LIST.push({
      id: `m20_${i}_${sh.key}`,
      name: `${title}${sh.label}ぷに`,
      rarity: 'miracle',
      exclusive: 'perfect',
      color: fl.c2,
      feel: `超プレミアム・${fl.feel}✨`,
      phrase: `ノーミスの きせきだよ🌈✨`,
      svg: () => renderShapeSvg(sh.key, fl, topObj, 3, 'miracle')
    });
  }
})(window.PuniKuku);
