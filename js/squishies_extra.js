// =============================================================================
// ぷにクラ九九 — 追加スクイーズ66種（合計100種類コンプリート！） (js/squishies_extra.js)
// =============================================================================
window.PuniKuku = window.PuniKuku || {};

(function (App) {
  if (!App.Squishies || !Array.isArray(App.Squishies.LIST)) return;

  function face(cx = 60, cy = 66, opts = {}) {
    const gap = opts.gap || 14;
    const col = opts.col || '#4A3548';
    const cheek = opts.cheek || '#FF85B3';
    const mouth = opts.mouth || 'smile';
    const wink = !!opts.wink;
    const lx = cx - gap;
    const rx = cx + gap;
    const eyes = wink
      ? `<circle cx="${lx}" cy="${cy}" r="4" fill="${col}"/><circle cx="${lx - 1.3}" cy="${cy - 1.3}" r="1.5" fill="#FFF"/><path d="M${rx - 5} ${cy} Q${rx} ${cy - 5} ${rx + 5} ${cy}" fill="none" stroke="${col}" stroke-width="2.8" stroke-linecap="round"/>`
      : `<circle cx="${lx}" cy="${cy}" r="4" fill="${col}"/><circle cx="${lx - 1.3}" cy="${cy - 1.4}" r="1.5" fill="#FFF"/><circle cx="${rx}" cy="${cy}" r="4" fill="${col}"/><circle cx="${rx - 1.3}" cy="${cy - 1.4}" r="1.5" fill="#FFF"/>`;
    let m = `<path d="M${cx - 5} ${cy + 5} Q${cx} ${cy + 10} ${cx + 5} ${cy + 5}" fill="none" stroke="${col}" stroke-width="2.6" stroke-linecap="round"/>`;
    if (mouth === 'happy') {
      m = `<path d="M${cx - 5.5} ${cy + 4} Q${cx} ${cy + 12} ${cx + 5.5} ${cy + 4} Z" fill="#FF6B9D" stroke="${col}" stroke-width="2" stroke-linejoin="round"/>`;
    } else if (mouth === 'cat') {
      m = `<path d="M${cx - 6.5} ${cy + 5} Q${cx - 3.2} ${cy + 9} ${cx} ${cy + 5.5} Q${cx + 3.2} ${cy + 9} ${cx + 6.5} ${cy + 5}" fill="none" stroke="${col}" stroke-width="2.4" stroke-linecap="round"/>`;
    }
    return `
      ${eyes}
      <ellipse cx="${lx - 5.5}" cy="${cy + 4.5}" rx="4.8" ry="2.7" fill="${cheek}" opacity="0.55"/>
      <ellipse cx="${rx + 5.5}" cy="${cy + 4.5}" rx="4.8" ry="2.7" fill="${cheek}" opacity="0.55"/>
      ${m}
    `;
  }

  // 12種類の多彩な立体SVGシルエットジェネレーター
  const SHAPES = {
    // 1. マカロン
    macaron: (c1, c2, cream, topAcc = '') => `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <rect x="16" y="70" width="88" height="28" rx="14" fill="${c2}" stroke="#5A3E4C" stroke-width="4"/>
        <path d="M16 68 Q28 58 40 68 Q52 58 64 68 Q76 58 88 68 Q96 62 104 68 Q96 78 88 74 Q76 80 64 74 Q52 80 40 74 Q28 80 16 68 Z" fill="${cream}" stroke="#5A3E4C" stroke-width="3"/>
        <rect x="16" y="32" width="88" height="38" rx="19" fill="${c1}" stroke="#5A3E4C" stroke-width="4"/>
        <ellipse cx="44" cy="43" rx="15" ry="4.5" fill="#FFF" opacity="0.65"/>
        ${topAcc}
        ${face(60, 52, { mouth: 'happy' })}
      </svg>`,

    // 2. カップケーキ
    cupcake: (cup, frost, top) => `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <path d="M26 62 L94 62 L84 102 Q82 106 60 106 Q38 106 36 102 Z" fill="${cup}" stroke="#5A3E4C" stroke-width="4" stroke-linejoin="round"/>
        <path d="M44 64 L48 102 M60 64 V104 M76 64 L72 102" stroke="#5A3E4C" stroke-width="2" opacity="0.25"/>
        <path d="M22 64 C16 44 34 32 48 34 C52 18 76 18 78 34 C94 34 104 48 98 64 Z" fill="${frost}" stroke="#5A3E4C" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="60" cy="22" r="9" fill="${top}" stroke="#5A3E4C" stroke-width="3"/>
        <ellipse cx="45" cy="42" rx="11" ry="4" fill="#FFF" opacity="0.6"/>
        ${face(60, 80, { mouth: 'happy', gap: 12 })}
      </svg>`,

    // 3. ソフトクリーム / アイス
    icecream: (scoop, sauce, cone) => `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <path d="M36 62 L84 62 L60 110 Z" fill="${cone}" stroke="#6B4A2B" stroke-width="4" stroke-linejoin="round"/>
        <path d="M44 74 L70 86 M48 88 L66 96 M74 72 L52 86" stroke="#C8935A" stroke-width="2.5" opacity="0.6"/>
        <circle cx="60" cy="48" r="30" fill="${scoop}" stroke="#5A3E4C" stroke-width="4"/>
        <path d="M32 46 C34 16 86 16 88 46 C80 54 72 42 64 50 C56 56 48 42 40 50 Z" fill="${sauce}" stroke="#5A3E4C" stroke-width="3"/>
        <ellipse cx="47" cy="30" rx="10" ry="4" fill="#FFF" opacity="0.65"/>
        ${face(60, 54, { mouth: 'smile', gap: 11 })}
      </svg>`,

    // 4. もちもち動物
    mochi: (body, earCol, earStyle, extra = '') => {
      let ears = '';
      if (earStyle === 'round') {
        ears = `<circle cx="30" cy="34" r="14" fill="${earCol}" stroke="#5A3E4C" stroke-width="3.8"/><circle cx="90" cy="34" r="14" fill="${earCol}" stroke="#5A3E4C" stroke-width="3.8"/>`;
      } else if (earStyle === 'long') {
        ears = `<ellipse cx="40" cy="24" rx="10" ry="20" fill="${earCol}" stroke="#5A3E4C" stroke-width="3.8" transform="rotate(-14 40 24)"/><ellipse cx="80" cy="24" rx="10" ry="20" fill="${earCol}" stroke="#5A3E4C" stroke-width="3.8" transform="rotate(14 80 24)"/>`;
      } else if (earStyle === 'pointy') {
        ears = `<path d="M26 48 L30 18 L52 38 Z" fill="${earCol}" stroke="#5A3E4C" stroke-width="3.8" stroke-linejoin="round"/><path d="M94 48 L90 18 L68 38 Z" fill="${earCol}" stroke="#5A3E4C" stroke-width="3.8" stroke-linejoin="round"/>`;
      } else if (earStyle === 'floppy') {
        ears = `<ellipse cx="20" cy="60" rx="12" ry="20" fill="${earCol}" stroke="#5A3E4C" stroke-width="3.8" transform="rotate(15 20 60)"/><ellipse cx="100" cy="60" rx="12" ry="20" fill="${earCol}" stroke="#5A3E4C" stroke-width="3.8" transform="rotate(-15 100 60)"/>`;
      }
      return `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          ${ears}
          <ellipse cx="60" cy="68" rx="44" ry="36" fill="${body}" stroke="#5A3E4C" stroke-width="4"/>
          <ellipse cx="46" cy="46" rx="15" ry="5" fill="#FFF" opacity="0.6"/>
          ${extra}
          ${face(60, 68, { mouth: earStyle === 'pointy' ? 'cat' : 'smile' })}
        </svg>`;
    },

    // 5. ドーナツ
    donut: (dough, glaze, spr1, spr2) => `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <circle cx="60" cy="62" r="42" fill="${dough}" stroke="#5A3E4C" stroke-width="4"/>
        <path d="M19 60 C19 26 101 26 101 60 C93 69 84 58 76 66 C68 72 52 72 44 66 C36 58 27 69 19 60 Z" fill="${glaze}" stroke="#5A3E4C" stroke-width="3.5"/>
        <circle cx="60" cy="66" r="12" fill="#FFF7FB" stroke="#5A3E4C" stroke-width="3.5"/>
        <rect x="36" y="34" width="9" height="3.8" rx="1.8" fill="${spr1}" transform="rotate(24 36 34)"/>
        <rect x="74" y="36" width="9" height="3.8" rx="1.8" fill="${spr2}" transform="rotate(-22 74 36)"/>
        <rect x="56" y="28" width="9" height="3.8" rx="1.8" fill="#FFF"/>
        <circle cx="40" cy="54" r="3.8" fill="#5A3E4C"/>
        <circle cx="80" cy="54" r="3.8" fill="#5A3E4C"/>
        <circle cx="39" cy="52.8" r="1.4" fill="#FFF"/>
        <circle cx="79" cy="52.8" r="1.4" fill="#FFF"/>
      </svg>`,

    // 6. タピオカ / クリームソーダ
    drink: (liquid, foam, straw, pearls = true) => `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <rect x="55" y="10" width="10" height="32" rx="4" fill="${straw}" stroke="#5A3E4C" stroke-width="3" transform="rotate(10 60 26)"/>
        <path d="M28 42 L92 42 L84 102 Q83 108 60 108 Q37 108 36 102 Z" fill="${liquid}" stroke="#5A3E4C" stroke-width="4" stroke-linejoin="round"/>
        <path d="M24 44 C24 32 96 32 96 44 C88 52 78 44 68 50 C58 56 44 46 34 50 Z" fill="${foam}" stroke="#5A3E4C" stroke-width="3.5"/>
        ${pearls ? '<circle cx="44" cy="96" r="5" fill="#4A3548"/><circle cx="56" cy="98" r="5" fill="#4A3548"/><circle cx="68" cy="96" r="5" fill="#4A3548"/><circle cx="77" cy="92" r="4.5" fill="#4A3548"/>' : ''}
        ${face(60, 72, { mouth: 'happy', gap: 12 })}
      </svg>`,

    // 7. フルーツぷに
    fruit: (body, leaf, extra = '') => `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <path d="M60 32 C62 16 78 14 82 24 C74 30 66 32 60 32 Z" fill="${leaf}" stroke="#3E5C45" stroke-width="3"/>
        <ellipse cx="60" cy="68" rx="42" ry="38" fill="${body}" stroke="#5A3E4C" stroke-width="4"/>
        <ellipse cx="44" cy="48" rx="12" ry="5" fill="#FFF" opacity="0.6" transform="rotate(-22 44 48)"/>
        ${extra}
        ${face(60, 68, { mouth: 'happy' })}
      </svg>`,

    // 8. 3D宝石・鉱石マイクラブロックぷに
    gemCube: (top, left, right, sparkle = '#FFE066') => `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <path d="M60 16 L104 38 L60 60 L16 38 Z" fill="${top}" stroke="#44334A" stroke-width="4" stroke-linejoin="round"/>
        <path d="M16 38 L60 60 L60 104 L16 82 Z" fill="${left}" stroke="#44334A" stroke-width="4" stroke-linejoin="round"/>
        <path d="M104 38 L60 60 L60 104 L104 82 Z" fill="${right}" stroke="#44334A" stroke-width="4" stroke-linejoin="round"/>
        <polygon points="60,25 82,38 60,50 38,38" fill="#FFF" opacity="0.45"/>
        <circle cx="32" cy="68" r="3.6" fill="#3B2B40"/>
        <circle cx="47" cy="76" r="3.6" fill="#3B2B40"/>
        <circle cx="31" cy="66.5" r="1.4" fill="#FFF"/>
        <circle cx="46" cy="74.5" r="1.4" fill="#FFF"/>
        <path d="M36 76 Q40 81 44 79" fill="none" stroke="#3B2B40" stroke-width="2.6" stroke-linecap="round"/>
        <path d="M98 18 L101 24 L107 27 L101 30 L98 36 L95 30 L89 27 L95 24 Z" fill="${sparkle}"/>
      </svg>`,

    // 9. マイクラ風キューブモブぷに
    voxelMob: (body, accent, detail = '') => `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <rect x="18" y="20" width="84" height="82" rx="20" fill="${body}" stroke="#46354C" stroke-width="4"/>
        <rect x="26" y="28" width="16" height="16" rx="4" fill="${accent}" opacity="0.65"/>
        <rect x="78" y="76" width="16" height="16" rx="4" fill="${accent}" opacity="0.65"/>
        <ellipse cx="48" cy="32" rx="16" ry="4.5" fill="#FFF" opacity="0.65"/>
        ${detail}
        ${face(60, 62, { mouth: 'smile', gap: 16 })}
      </svg>`,

    // 10. パン・パンケーキ・トースト
    bread: (crust, inside, top) => `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <path d="M24 52 C14 36 30 20 60 20 C90 20 106 36 96 52 L96 92 Q96 102 60 102 Q24 102 24 92 Z" fill="${crust}" stroke="#6B4828" stroke-width="4" stroke-linejoin="round"/>
        <path d="M32 52 C26 40 38 30 60 30 C82 30 94 40 88 52 L88 88 Q88 94 60 94 Q32 94 32 88 Z" fill="${inside}"/>
        <rect x="46" y="34" width="28" height="14" rx="5" fill="${top}" stroke="#6B4828" stroke-width="2.5"/>
        ${face(60, 68, { col: '#5E3D22', mouth: 'happy' })}
      </svg>`,

    // 11. スイーツ・キャンディ・リボン
    candy: (c1, c2, ribbon) => `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <path d="M14 44 L36 60 L14 76 Z" fill="${ribbon}" stroke="#5A3E4C" stroke-width="3.5" stroke-linejoin="round"/>
        <path d="M106 44 L84 60 L106 76 Z" fill="${ribbon}" stroke="#5A3E4C" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="60" cy="60" r="34" fill="${c1}" stroke="#5A3E4C" stroke-width="4"/>
        <path d="M32 44 Q60 28 88 44" fill="none" stroke="${c2}" stroke-width="8" stroke-linecap="round" opacity="0.65"/>
        <ellipse cx="48" cy="40" rx="12" ry="4" fill="#FFF" opacity="0.7"/>
        ${face(60, 62, { mouth: 'happy', gap: 12 })}
      </svg>`,

    // 12. ファンタジーオーラ（限定＆超プレミアム向け！）
    fantasy: (c1, c2, crown, wings) => `
      <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
        <path d="M26 68 C4 58 4 32 28 40 C16 24 38 22 44 44 Z" fill="${wings}" stroke="#4E3869" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M94 68 C116 58 116 32 92 40 C104 24 82 22 76 44 Z" fill="${wings}" stroke="#4E3869" stroke-width="3.2" stroke-linejoin="round"/>
        <path d="M44 30 L48 12 L60 22 L72 12 L76 30 Z" fill="${crown}" stroke="#6B4C1E" stroke-width="3" stroke-linejoin="round"/>
        <circle cx="60" cy="66" r="36" fill="${c1}" stroke="#4E3869" stroke-width="4"/>
        <circle cx="60" cy="66" r="26" fill="${c2}" opacity="0.4"/>
        <ellipse cx="46" cy="46" rx="12" ry="4.5" fill="#FFF" opacity="0.75"/>
        ${face(60, 68, { col: '#3E2859', mouth: 'happy', wink: true })}
        <path d="M100 16 L103 22 L109 25 L103 28 L100 34 L97 28 L91 25 L97 22 Z" fill="#FFE066"/>
      </svg>`
  };

  // ========= 1. 通常ガチャ追加 46種類 (既存20 + 46 = 66種類) =========
  const NORMAL_EXTRA = [
    ['macaron_mint', 'チョコミントマカロン', 'common', '#7CE8C8', 'さわやか・ふわぷに', 'すーっと おいしいよ🌿', () => SHAPES.macaron('#8BF0D2', '#64D9B6', '#6E4A3A')],
    ['macaron_lavender', 'ラベンダーマカロン', 'common', '#C4B5FD', 'ゆめかわ・もちぷに', 'いいかおり〜💜', () => SHAPES.macaron('#D6C4FF', '#B89EFF', '#FFFDF5')],
    ['macaron_lemon', 'はちみつレモンマカロン', 'common', '#FFE066', 'きゅんっと・やわらか', 'れもん ぷにゅっ🍋', () => SHAPES.macaron('#FFEE88', '#FFD84D', '#FFF9E0')],
    ['macaron_peach', 'ももマカロンぷに', 'common', '#FFB8C6', 'とろける・ももぷに', 'あまーい もも🍑', () => SHAPES.macaron('#FFC4D0', '#FFA3B5', '#FFF5F8')],
    ['cupcake_berry', 'べりーカップケーキ', 'common', '#FF8FB8', 'ふわしゅわクリーム', 'いちご いっぱい🍓', () => SHAPES.cupcake('#FFD1E3', '#FFF5FA', '#FF5A87')],
    ['cupcake_choco', 'ちょこミントカップケーキ', 'common', '#7DE8C4', 'しっとり・もちもち', 'ちょこっと ぷにっ🍫', () => SHAPES.cupcake('#A67153', '#8EF0CE', '#FF85B3')],
    ['cupcake_star', 'ほしぞらカップケーキ', 'rare', '#818CF8', 'きらきらホイップ', 'おほしさまの あじ⭐', () => SHAPES.cupcake('#C4B5FD', '#93C5FD', '#FFE066')],
    ['cupcake_matcha', 'まっちゃカップケーキ', 'common', '#86EFAC', 'ほっこり・低反発', 'おちゃの じかんだよ🍵', () => SHAPES.cupcake('#F5D5A8', '#8EE6A8', '#FF85B3')],
    ['ice_strawberry', 'いちごソフトぷに', 'common', '#FFA3C7', 'ひんやり・ふわぷに', 'とけない アイスだよ🍦', () => SHAPES.icecream('#FFB8D4', '#FF7EB3', '#F5C98E')],
    ['ice_soda', 'そらいろソーダアイス', 'common', '#7DD3FC', 'しゅわしゅわ・ぷるん', 'なつの そらみたい☁️', () => SHAPES.icecream('#99E2FF', '#FFFDF5', '#F5C98E')],
    ['ice_rainbow', 'ゆめいろアイスぷに', 'rare', '#E879F9', 'カラフル・もちもち', '3つの あじが するよ🌈', () => SHAPES.icecream('#F5C2FF', '#FFE066', '#F5C98E')],
    ['mochi_shiba', 'もちもちシバイヌぷに', 'common', '#F4B878', 'むにゅむにゅ・もっちり', 'わんっ！ なでて〜🐕', () => SHAPES.mochi('#F7C588', '#E8A55C', 'pointy', '<ellipse cx="60" cy="78" rx="22" ry="14" fill="#FFF7EB"/>')],
    ['mochi_bunny', 'しらたまうさぎぷに', 'common', '#FFF0F7', 'しらたま・ぷにぷに', 'ぴょんぴょん♪🐰', () => SHAPES.mochi('#FFFFFF', '#FFE0EE', 'long')],
    ['mochi_hamster', 'ころころハムスター', 'common', '#FFD6A5', 'ころころ・もちもち', 'ひまわりの たね♡🐹', () => SHAPES.mochi('#FFE0B5', '#F4B878', 'round', '<ellipse cx="60" cy="80" rx="20" ry="12" fill="#FFF9F0"/>')],
    ['mochi_penguin', 'ぷにぷにペンギン', 'common', '#93C5FD', 'つるもち・ひんやり', 'ぺたぺた あるくよ🐧', () => SHAPES.mochi('#8EC5FC', '#60A5FA', 'floppy', '<ellipse cx="60" cy="76" rx="26" ry="20" fill="#FFF"/>')],
    ['mochi_seal', 'あざらし大福ぷに', 'common', '#E2E8F0', 'だいふく・超もちもち', 'ぷかぷか〜🦭', () => SHAPES.mochi('#F4F8FB', '#DCE6F0', 'floppy')],
    ['mochi_koala', 'ねむねむコアラぷに', 'common', '#CBD5E1', 'ふわふわ・いやし系', 'ぎゅーって して🐨', () => SHAPES.mochi('#D8E0EB', '#B8C4D4', 'round', '<ellipse cx="60" cy="68" rx="6" ry="9" fill="#5A6373"/>')],
    ['mochi_chick', 'ひよこまんじゅうぷに', 'common', '#FFE066', 'ぽよぽよ・やわらか', 'ぴよぴよっ🐥', () => SHAPES.mochi('#FFE875', '#FFD036', 'round', '<polygon points="60,72 54,78 66,78" fill="#FF8A3D"/>')],
    ['mochi_frog', 'けろけろカエルぷに', 'common', '#86EFAC', 'ぷるるん・もっちり', 'けろっ♪ あめだいすき🐸', () => SHAPES.mochi('#8EF0B0', '#6EE79E', 'round')],
    ['mochi_alpaca', 'もこもこアルパカぷに', 'rare', '#FDE2F3', 'わたあめ・もこもこ', 'もふもふだよ🦙', () => SHAPES.mochi('#FFF0F8', '#FFC9E6', 'long')],
    ['donut_choco', 'ちょこくまドーナツ', 'common', '#C68B59', 'しっとり・あまぷに', 'ちょこたっぷり🍩', () => SHAPES.donut('#F5C98E', '#8D583B', '#FF85B3', '#FFE066')],
    ['donut_mint', 'みんとチョコドーナツ', 'common', '#7CE8C8', 'すっきり・もちぷに', 'おしゃれ ドーナツ💚', () => SHAPES.donut('#F5C98E', '#85F0CE', '#6B4226', '#FFF')],
    ['donut_galaxy', 'ほしぞらドーナツ', 'super', '#818CF8', 'きらきら・低反発', 'ぎんがの ドーナツ🌌', () => SHAPES.donut('#D8B4FE', '#6366F1', '#FFE066', '#A5F3FC')],
    ['boba_strawberry', 'いちごタピオカぷに', 'rare', '#FF99C8', 'ぷるぷるタピオカ入り！', 'もちもち タピオカ🧋', () => SHAPES.drink('#FFB8D8', '#FFF', '#FF5C8D', true)],
    ['boba_milk', 'くろみつミルクティー', 'common', '#E6BE9A', 'あまふわ・もっちり', 'カフェの じかんだよ🧋', () => SHAPES.drink('#EBC9A6', '#FFF8EC', '#8D583B', true)],
    ['soda_melon', 'めろんソーダぷに', 'rare', '#6EE7B7', 'しゅわぷるゼリー', 'アイスが のってるよ🍈', () => SHAPES.drink('#78F0BC', '#FFF9E0', '#FF6FA8', false)],
    ['soda_sky', 'ブルークリームソーダ', 'rare', '#7DD3FC', 'きらきらソーダ', 'しゅわしゅわ〜💙', () => SHAPES.drink('#8CE3FF', '#FFF', '#FF85B3', false)],
    ['fruit_peach', 'ももいろピーチぷに', 'common', '#FFA8C5', 'みずみずしい・ぷにゅん', 'もも ぷるんっ🍑', () => SHAPES.fruit('#FFB3CC', '#6EE7A8')],
    ['fruit_melon', 'あまーいメロンぷに', 'common', '#8EF0A8', 'ずっしり・もちもち', 'おうさまメロン🍈', () => SHAPES.fruit('#96F2B0', '#48B870')],
    ['fruit_apple', 'りんごあめぷに', 'common', '#FF758F', 'つやつや・ぷにっ', 'おまつり みたい🍎', () => SHAPES.fruit('#FF7A94', '#58D69D')],
    ['fruit_lemon', 'きらきらレモンぷに', 'common', '#FFE866', 'さっぱり・ぷにぷに', 'げんきが でるよ🍋', () => SHAPES.fruit('#FFEB75', '#63D492')],
    ['fruit_grape', 'ぶどうゼリーぷに', 'rare', '#C084FC', 'ぷるんぷるん！', 'ぶどう いっぱい🍇', () => SHAPES.fruit('#C99BFF', '#63D492')],
    ['bread_toast', 'バターしょくぱんぷに', 'common', '#F7D29C', '超低反発・ふかふか', 'あさごはん だよ🍞', () => SHAPES.bread('#E2A765', '#FFF7E4', '#FFE066')],
    ['bread_pancake', 'ふわふわパンケーキ', 'rare', '#F9C97C', 'とろふわ・はちみつ', 'メープル たっぷり🥞', () => SHAPES.bread('#F2B863', '#FFE9B8', '#FFF3A8')],
    ['bread_strawberry', 'いちごサンドぷに', 'rare', '#FF94BD', 'ふわもちクリーム', 'ピクニック いこう🥪', () => SHAPES.bread('#FFF5EC', '#FFFFFF', '#FF6B9D')],
    ['candy_ribbon', 'ゆめかわキャンディ', 'common', '#FF9ED2', 'つるつる・ぷにっ', 'あまーい あめちゃん🍬', () => SHAPES.candy('#FFB8DF', '#FFF', '#7DD3FC')],
    ['candy_rainbow', 'にじいろキャンディ', 'super', '#A78BFA', 'きらきら・ぷるん', 'いろんな あじ🌈🍬', () => SHAPES.candy('#C4B5FD', '#FFE066', '#FF85B3')],
    ['gem_emerald', 'エメラルドぷに', 'super', '#34D399', 'マイクラ宝石・ぷにっ', 'むらびと だいすき💚', () => SHAPES.gemCube('#A7F3D0', '#4ADE80', '#22C55E')],
    ['gem_lapis', 'ラピスラズリぷに', 'rare', '#60A5FA', 'うみいろ・ひんやり', 'エンチャントに つかうよ💙', () => SHAPES.gemCube('#93C5FD', '#3B82F6', '#2563EB')],
    ['gem_redstone', 'レッドストーンぷに', 'rare', '#FB7185', 'ぴかぴか・エネルギー', 'そうちが うごくよ❤️', () => SHAPES.gemCube('#FDA4AF', '#F43F5E', '#E11D48')],
    ['gem_rose', 'ローズクォーツぷに', 'super', '#F9A8D4', 'うるつやピンク宝石', 'キラキラ ピンク水晶💗', () => SHAPES.gemCube('#FDE2F3', '#F9A8D4', '#F472B6')],
    ['gem_honey', 'はちみつブロックぷに', 'rare', '#FBBF24', 'ねばぷに・あまーい', 'くっつく マイクラブロック🍯', () => SHAPES.gemCube('#FEF08A', '#FBBF24', '#F59E0B')],
    ['mob_pig', 'ピンクぶたブロックぷに', 'common', '#FFA8C8', 'ころころ・スクエア', 'ぶひっ♡ マイクラぶた🐷', () => SHAPES.voxelMob('#FFB8D4', '#FF94BE', '<rect x="46" y="70" width="28" height="14" rx="5" fill="#FF85B3" stroke="#5A3E4C" stroke-width="2.5"/>')],
    ['mob_mooshroom', 'きのこウシぷに', 'super', '#FF7A8A', 'レアモブ・もちもち', 'きのこ しまの アイドル🍄', () => SHAPES.voxelMob('#FF8A98', '#FFFFFF', '<circle cx="36" cy="24" r="9" fill="#FF5A72" stroke="#5A3E4C" stroke-width="2.5"/>')],
    ['mob_enderman', 'やさしいエンダーマン', 'super', '#7C3AED', 'ふわくろ・きらめき', 'ブロック はこぶよ💜', () => SHAPES.voxelMob('#5B4B78', '#3E3059', '<rect x="34" y="54" width="16" height="8" rx="3" fill="#FF85F0"/><rect x="70" y="54" width="16" height="8" rx="3" fill="#FF85F0"/>')],
    ['rainbow_butterfly', 'にじいろバタフライぷに', 'rainbow', '#F472B6', 'ひらひら・ゆめかわ🦋', 'ちょうちょ みたいに とぶよ🦋', () => SHAPES.fantasy('#FFB3E6', '#A5F3FC', '#FFE066', '#E9D5FF')]
  ];

  // ========= 2. むずかしい専用 プレミアム限定 追加12種類 (既存8 + 12 = 20種類) =========
  const PREMIUM_EXTRA = [
    ['prem_warden', 'ゆめかわウォーデンぷに', 'legend', '#38BDF8', 'ぴかぴか・ぷにぷに', 'おとが きこえるよ💙', () => SHAPES.voxelMob('#365E7D', '#5CE1FF', '<circle cx="60" cy="86" r="10" fill="#67E8F9" opacity="0.8"/>')],
    ['prem_golem', 'おはなゴーレムぷに', 'legend', '#E2E8F0', 'やさしい・ちからもち', 'おはなを あげるね🌸', () => SHAPES.voxelMob('#EDF2F7', '#CBD5E1', '<circle cx="88" cy="24" r="9" fill="#FF6FA8" stroke="#4A3548" stroke-width="2.5"/>')],
    ['prem_ghast', 'にこにこガストぷに', 'legend', '#F8FAFC', 'マシュマロ・ふわふわ', 'なかないで わらうよ👻', () => SHAPES.voxelMob('#FFFFFF', '#E2E8F0', '<path d="M30 100 L30 112 M50 100 L50 114 M70 100 L70 114 M90 100 L90 112" stroke="#CBD5E1" stroke-width="6" stroke-linecap="round"/>')],
    ['prem_sniffer', 'おはなスニッファーぷに', 'legend', '#FB7185', 'もこもこ・こだいモブ', 'たねを みつけたよ🌺', () => SHAPES.voxelMob('#FF8C9E', '#58D69D', '<rect x="26" y="20" width="68" height="16" rx="8" fill="#58D69D" stroke="#365947" stroke-width="3"/>')],
    ['prem_prismarine', 'うみの神殿ぷに', 'legend', '#2DD4BF', 'きらめく・海の宝石', 'マーメイドの ブロック🐚', () => SHAPES.gemCube('#99F6E4', '#2DD4BF', '#0D9488', '#FFF')],
    ['prem_glowstone', 'グロウストーンぷに', 'legend', '#FDE047', 'ぽかぽか・ひかるぷに', 'よるでも ピカピカ✨', () => SHAPES.gemCube('#FEF9C3', '#FDE047', '#EAB308', '#FFF')],
    ['prem_moon_bunny', 'おつきさまうさぎぷに', 'legend', '#FDE68A', 'ほしぞら・ふわもち🌙', 'つきで おもち ついてるよ🌙', () => SHAPES.mochi('#FFF7C2', '#FDE047', 'long', '<path d="M90 18 L93 24 L99 27 L93 30 L90 36 L87 30 L81 27 L87 24 Z" fill="#FFE066"/>')],
    ['prem_sakura_fox', 'さくらキツネぷに', 'legend', '#FBCFE8', 'はるいろ・もふぷに🌸', 'さくらふぶき きれいだよ🌸', () => SHAPES.mochi('#FFD6EB', '#FF9AC8', 'pointy', '<circle cx="88" cy="30" r="8" fill="#FF6FA8"/>')],
    ['prem_dream_ice', 'ゆめかわ3だんアイス', 'legend', '#F0ABFC', 'ごうか・ひんやり🍨', 'ぜんぶ のせちゃった！🍦', () => SHAPES.icecream('#F5B8FF', '#7DD3FC', '#FFE066')],
    ['prem_aurora_macaron', 'オーロラマカロンぷに', 'legend', '#67E8F9', 'なないろ・とろぷに', 'きせきの マカロン🌈', () => SHAPES.macaron('#9AF0FF', '#FBCFE8', '#FEF08A')],
    ['prem_fairy_bottle', 'ようせいのソーダぷに', 'legend', '#A78BFA', 'きらめき・しゅわぷる', 'まほうの ドリンクだよ🧚', () => SHAPES.drink('#D8B4FE', '#FFF5FB', '#FFE066', true)],
    ['prem_royal_bear', 'おうさまクマぷに', 'legend', '#FCD34D', 'ロイヤル・もちもち👑', 'むずかしい問題 すごいね🐻', () => SHAPES.fantasy('#FFE09E', '#FFF7D6', '#FFD43B', '#FFF0F7')]
  ];

  // ========= 3. ノーミス専用 超プレミアム 追加8種類 (既存6 + 8 = 14種類) =========
  const MIRACLE_EXTRA = [
    ['miracle_sakura_dragon', 'さくらドラゴンぷに', 'miracle', '#F9A8D4', 'はるかぜ・超プレミアム🌸', 'ノーミス まんかいだよ🐉🌸', () => SHAPES.fantasy('#FFC2E2', '#FFF0F7', '#FFE066', '#A5F3FC')],
    ['miracle_nebula_cat', 'ぎんがのねこ姫ぷに', 'miracle', '#818CF8', 'ほしぞら・超もちもち🌌', 'うちゅう一の ノーミス🐱✨', () => SHAPES.fantasy('#A5B4FC', '#F5D0FE', '#FFE066', '#E0F2FE')],
    ['miracle_aurora_cube', 'オーロラダイヤぷに', 'miracle', '#38BDF8', 'でんせつの 宝石キューブ💎', 'まぶしすぎる かがやき🌈', () => SHAPES.gemCube('#F5D0FE', '#7DD3FC', '#C084FC', '#FFE066')],
    ['miracle_dream_unicorn', 'でんせつの虹ユニコーン', 'miracle', '#F472B6', 'ゆめの なかの ふわぷに🦄', 'きせきを おこしたね🌈🦄', () => SHAPES.fantasy('#FFE4F5', '#FEF08A', '#7DD3FC', '#D8B4FE')],
    ['miracle_pearl_mermaid', 'しんじゅのマーメイドぷに', 'miracle', '#5EEAD4', 'しんじゅ・うるつや🐚', 'うみの たからものだよ🫧', () => SHAPES.fantasy('#99F6E4', '#FBCFE8', '#FFE066', '#E0F7FF')],
    ['miracle_star_parfait', 'ほしぞらパフェ王冠ぷに', 'miracle', '#FBBF24', 'てんしの ごほうび🍨👑', 'パーフェクト おめでとう！🎉', () => SHAPES.cupcake('#FBCFE8', '#A5F3FC', '#FFE066')],
    ['miracle_angel_bunny', 'エンジェルうさぎぷに', 'miracle', '#FDA4AF', 'てんしの 羽・超低反発🐰', 'ぴょんっと せかい一！👼', () => SHAPES.fantasy('#FFF0F5', '#FFE4E6', '#FFE066', '#FFFFFF')],
    ['miracle_rainbow_queen', 'にじのクイーンぷに', 'miracle', '#E879F9', 'さいこうきゅう ぷにぷに👑', '九九の じょおうさま！！🌈👑', () => SHAPES.fantasy('#F0ABFC', '#BAE6FD', '#FFE066', '#FEF08A')]
  ];

  function pushBatch(rows, exclusive) {
    for (const [id, name, rarity, color, feel, phrase, svg] of rows) {
      const obj = { id, name, rarity, color, feel, phrase, svg };
      if (exclusive) obj.exclusive = exclusive;
      App.Squishies.LIST.push(obj);
    }
  }

  pushBatch(NORMAL_EXTRA, null);
  pushBatch(PREMIUM_EXTRA, 'hard');
  pushBatch(MIRACLE_EXTRA, 'perfect');
})(window.PuniKuku);
