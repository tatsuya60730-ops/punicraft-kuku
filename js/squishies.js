// =============================================================================
// ぷにクラ九九 — スクイーズ図鑑アート & ぷにぷに物理エンジン (js/squishies.js)
// =============================================================================
window.PuniKuku = window.PuniKuku || {};

(function (App) {
  // 共通のかわいいお顔パーツ生成
  function kawaiiFace(cx = 60, cy = 66, opts = {}) {
    const {
      eyeGap = 15,
      eyeR = 4.2,
      cheekColor = '#FF7EB3',
      mouth = 'smile',
      eyeColor = '#463344',
      wink = false
    } = opts;
    const lx = cx - eyeGap;
    const rx = cx + eyeGap;
    let eyes = '';
    if (wink) {
      eyes = `
        <circle cx="${lx}" cy="${cy}" r="${eyeR}" fill="${eyeColor}"/>
        <circle cx="${lx - 1.4}" cy="${cy - 1.4}" r="1.6" fill="#FFF"/>
        <path d="M${rx - 5} ${cy} Q${rx} ${cy - 5} ${rx + 5} ${cy}" fill="none" stroke="${eyeColor}" stroke-width="3" stroke-linecap="round"/>
      `;
    } else {
      eyes = `
        <circle cx="${lx}" cy="${cy}" r="${eyeR}" fill="${eyeColor}"/>
        <circle cx="${lx - 1.4}" cy="${cy - 1.5}" r="1.6" fill="#FFF"/>
        <circle cx="${rx}" cy="${cy}" r="${eyeR}" fill="${eyeColor}"/>
        <circle cx="${rx - 1.4}" cy="${cy - 1.5}" r="1.6" fill="#FFF"/>
      `;
    }
    let mouthSvg = `<path d="M${cx - 5} ${cy + 5} Q${cx} ${cy + 11} ${cx + 5} ${cy + 5}" fill="none" stroke="${eyeColor}" stroke-width="2.8" stroke-linecap="round"/>`;
    if (mouth === 'cat') {
      mouthSvg = `<path d="M${cx - 7} ${cy + 5} Q${cx - 3.5} ${cy + 9.5} ${cx} ${cy + 5.5} Q${cx + 3.5} ${cy + 9.5} ${cx + 7} ${cy + 5}" fill="none" stroke="${eyeColor}" stroke-width="2.6" stroke-linecap="round"/>`;
    } else if (mouth === 'happy') {
      mouthSvg = `<path d="M${cx - 6} ${cy + 4} Q${cx} ${cy + 13} ${cx + 6} ${cy + 4} Z" fill="#FF6B9D" stroke="${eyeColor}" stroke-width="2.2" stroke-linejoin="round"/>`;
    }
    return `
      ${eyes}
      <ellipse cx="${lx - 6}" cy="${cy + 5}" rx="5.2" ry="3" fill="${cheekColor}" opacity="0.55"/>
      <ellipse cx="${rx + 6}" cy="${cy + 5}" rx="5.2" ry="3" fill="${cheekColor}" opacity="0.55"/>
      ${mouthSvg}
    `;
  }

  // レアリティ表示
  const RARITIES = {
    common: { label: '★ ふつう', color: '#58D69D', bg: '#E6FBF1', weight: 45 },
    rare: { label: '★★ レア', color: '#4CC3F7', bg: '#E5F7FF', weight: 32 },
    super: { label: '★★★ スーパーレア', color: '#A78BFA', bg: '#F2ECFF', weight: 16 },
    rainbow: { label: '🌈 レインボー', color: '#FF6FA8', bg: '#FFF0F7', weight: 7 },
    legend: { label: '👑 むずかしい限定', color: '#B45309', bg: '#FEF3C7', weight: 20 },
    miracle: { label: '🌈✨ 超プレミアム', color: '#BE185D', bg: 'linear-gradient(135deg,#FCE7F3,#FEF3C7,#DBEAFE)', weight: 20 }
  };

  // 20種類のオリジナル「マイクラ × スクイーズ」コレクション
  const LIST = [
    {
      id: 'strawberry_cake',
      name: 'いちごショートぷに',
      rarity: 'common',
      color: '#FF8FB8',
      feel: 'ふわふわ・もちもち',
      phrase: 'ぷにっ♡ あま〜い！',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <rect x="20" y="42" width="80" height="58" rx="18" fill="#FFF7E8" stroke="#5A3E4C" stroke-width="4"/>
          <path d="M22 68 H98" stroke="#FF85B3" stroke-width="9"/>
          <path d="M20 52 C20 38 100 38 100 52 C92 60 84 48 76 55 C68 62 60 48 52 55 C44 62 34 48 26 55 Z" fill="#FFFFFF" stroke="#5A3E4C" stroke-width="3.5" stroke-linejoin="round"/>
          <!-- いちご -->
          <path d="M60 16 C73 16 76 34 60 44 C44 34 47 16 60 16 Z" fill="#FF5C8D" stroke="#5A3E4C" stroke-width="3.5"/>
          <path d="M51 20 Q60 12 69 20 Q60 25 51 20 Z" fill="#63D492" stroke="#5A3E4C" stroke-width="2.5"/>
          <ellipse cx="55" cy="28" rx="2.5" ry="4" fill="#FFF" opacity="0.55" transform="rotate(-18 55 28)"/>
          <ellipse cx="42" cy="48" rx="10" ry="3.5" fill="#FFF" opacity="0.8"/>
          ${kawaiiFace(60, 77, { mouth: 'happy' })}
        </svg>`
    },
    {
      id: 'pastel_creeper',
      name: 'みどりブロックぷに',
      rarity: 'common',
      color: '#6BE2A2',
      feel: 'ぷるぷる・スクエア',
      phrase: 'ぼくは ばくはつしないよ♪',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <rect x="18" y="20" width="84" height="82" rx="20" fill="#7BE8AC" stroke="#365947" stroke-width="4"/>
          <!-- ピクセル模様 -->
          <rect x="26" y="28" width="16" height="16" rx="4" fill="#5ED192" opacity="0.7"/>
          <rect x="78" y="28" width="16" height="16" rx="4" fill="#9AF4C2" opacity="0.8"/>
          <rect x="76" y="76" width="18" height="18" rx="4" fill="#5ED192" opacity="0.6"/>
          <rect x="26" y="78" width="14" height="14" rx="4" fill="#9AF4C2" opacity="0.7"/>
          <!-- ツヤ -->
          <ellipse cx="45" cy="33" rx="16" ry="5" fill="#FFF" opacity="0.65"/>
          <!-- マイクラ風だけど超かわいい顔 -->
          <rect x="35" y="50" width="14" height="14" rx="4" fill="#2E4C3E"/>
          <rect x="71" y="50" width="14" height="14" rx="4" fill="#2E4C3E"/>
          <circle cx="40" cy="55" r="2.8" fill="#FFF"/>
          <circle cx="76" cy="55" r="2.8" fill="#FFF"/>
          <ellipse cx="32" cy="69" rx="6" ry="3.5" fill="#FF85B3" opacity="0.6"/>
          <ellipse cx="88" cy="69" rx="6" ry="3.5" fill="#FF85B3" opacity="0.6"/>
          <path d="M51 70 Q60 79 69 70" fill="none" stroke="#2E4C3E" stroke-width="3.5" stroke-linecap="round"/>
          <!-- ハートお花かざり -->
          <circle cx="88" cy="24" r="8" fill="#FF85B3" stroke="#365947" stroke-width="3"/>
          <circle cx="88" cy="24" r="3" fill="#FFE066"/>
        </svg>`
    },
    {
      id: 'cat_macaron',
      name: 'ねこマカロンぷに',
      rarity: 'common',
      color: '#FFB3D9',
      feel: 'しっとり・ふわぷに',
      phrase: 'にゃ〜ん ぷにぷに♪',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- ねこみみ -->
          <path d="M26 48 L32 20 L52 38 Z" fill="#FFB3D9" stroke="#5A3E4C" stroke-width="4" stroke-linejoin="round"/>
          <path d="M94 48 L88 20 L68 38 Z" fill="#FFB3D9" stroke="#5A3E4C" stroke-width="4" stroke-linejoin="round"/>
          <path d="M32 42 L35 28 L45 38 Z" fill="#FFE4F0"/>
          <path d="M88 42 L85 28 L75 38 Z" fill="#FFE4F0"/>
          <!-- 下マカロン -->
          <rect x="16" y="72" width="88" height="26" rx="13" fill="#FF9BC9" stroke="#5A3E4C" stroke-width="4"/>
          <!-- クリーム -->
          <path d="M16 70 Q28 60 40 70 Q52 60 64 70 Q76 60 88 70 Q96 64 104 70 Q96 80 88 76 Q76 82 64 76 Q52 82 40 76 Q28 82 16 70 Z" fill="#FFFDF5" stroke="#5A3E4C" stroke-width="3"/>
          <!-- 上マカロン -->
          <rect x="16" y="34" width="88" height="36" rx="18" fill="#FFB3D9" stroke="#5A3E4C" stroke-width="4"/>
          <ellipse cx="44" cy="44" rx="15" ry="4.5" fill="#FFF" opacity="0.65"/>
          ${kawaiiFace(60, 54, { mouth: 'cat', eyeGap: 16 })}
        </svg>`
    },
    {
      id: 'melonpan',
      name: 'さくふわメロンパン',
      rarity: 'common',
      color: '#FFD97D',
      feel: 'もっちり・低反発',
      phrase: 'やきたて ふわふわ〜！',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="60" cy="64" rx="46" ry="38" fill="#FFE18D" stroke="#6E4E2E" stroke-width="4"/>
          <path d="M30 40 L84 88 M48 30 L96 72 M22 58 L64 96" stroke="#E8B954" stroke-width="3" opacity="0.65"/>
          <path d="M90 40 L36 88 M72 30 L24 72 M98 58 L56 96" stroke="#E8B954" stroke-width="3" opacity="0.65"/>
          <ellipse cx="46" cy="41" rx="18" ry="6" fill="#FFF9E0" opacity="0.7"/>
          ${kawaiiFace(60, 64, { eyeColor: '#5C3D24', mouth: 'smile' })}
        </svg>`
    },
    {
      id: 'pudding',
      name: 'ぷるぷるプリンちゃん',
      rarity: 'common',
      color: '#FFE36E',
      feel: 'ぷるんぷるん！',
      phrase: 'ぷるる〜ん♪',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <path d="M28 44 Q30 30 60 30 Q90 30 92 44 L102 92 Q103 102 60 102 Q17 102 18 92 Z" fill="#FFE87C" stroke="#5E432C" stroke-width="4" stroke-linejoin="round"/>
          <!-- カラメル -->
          <path d="M27 48 C29 28 91 28 93 48 C87 56 80 44 73 53 C66 60 58 46 50 54 C42 60 34 45 27 48 Z" fill="#A05A37" stroke="#5E432C" stroke-width="3.5"/>
          <!-- ホイップ＆さくらんぼ -->
          <circle cx="60" cy="26" r="10" fill="#FFF" stroke="#5E432C" stroke-width="3"/>
          <circle cx="67" cy="20" r="7" fill="#FF5A79" stroke="#5E432C" stroke-width="2.5"/>
          <ellipse cx="44" cy="40" rx="10" ry="3.5" fill="#FFF" opacity="0.45"/>
          ${kawaiiFace(60, 74, { eyeColor: '#5E432C', mouth: 'happy' })}
        </svg>`
    },
    {
      id: 'pink_paw',
      name: 'にくきゅうぷに',
      rarity: 'common',
      color: '#FFA6C9',
      feel: 'むにむに・やわらか',
      phrase: 'むにゅっ♪ いやされる〜',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <circle cx="60" cy="64" r="44" fill="#FFF4F8" stroke="#5A3E4C" stroke-width="4"/>
          <ellipse cx="34" cy="45" rx="10" ry="13" fill="#FF92BC" stroke="#5A3E4C" stroke-width="3" transform="rotate(-18 34 45)"/>
          <ellipse cx="52" cy="36" rx="10" ry="13" fill="#FF92BC" stroke="#5A3E4C" stroke-width="3" transform="rotate(-5 52 36)"/>
          <ellipse cx="70" cy="36" rx="10" ry="13" fill="#FF92BC" stroke="#5A3E4C" stroke-width="3" transform="rotate(5 70 36)"/>
          <ellipse cx="87" cy="46" rx="10" ry="13" fill="#FF92BC" stroke="#5A3E4C" stroke-width="3" transform="rotate(18 87 46)"/>
          <path d="M36 74 C36 58 84 58 84 74 C84 92 70 96 60 92 C50 96 36 92 36 74 Z" fill="#FF85B3" stroke="#5A3E4C" stroke-width="3.5"/>
          <ellipse cx="52" cy="66" rx="9" ry="3.5" fill="#FFF" opacity="0.5"/>
          ${kawaiiFace(60, 76, { eyeGap: 11, eyeR: 3.5, cheekColor: '#FF4F8B', mouth: 'cat' })}
        </svg>`
    },
    {
      id: 'panda_bun',
      name: 'パンダまんぷに',
      rarity: 'common',
      color: '#E5E7EB',
      feel: 'もっちもち！',
      phrase: 'もっちもち ぱんだ♪',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <circle cx="30" cy="34" r="15" fill="#463E47" stroke="#362F38" stroke-width="4"/>
          <circle cx="90" cy="34" r="15" fill="#463E47" stroke="#362F38" stroke-width="4"/>
          <ellipse cx="60" cy="66" rx="44" ry="38" fill="#FFFFFF" stroke="#463E47" stroke-width="4"/>
          <ellipse cx="42" cy="64" rx="11" ry="13" fill="#463E47" transform="rotate(-15 42 64)"/>
          <ellipse cx="78" cy="64" rx="11" ry="13" fill="#463E47" transform="rotate(15 78 64)"/>
          <circle cx="43" cy="61" r="4" fill="#FFF"/>
          <circle cx="77" cy="61" r="4" fill="#FFF"/>
          <circle cx="44" cy="61" r="2" fill="#2A242B"/>
          <circle cx="76" cy="61" r="2" fill="#2A242B"/>
          <ellipse cx="60" cy="70" rx="5" ry="3.5" fill="#463E47"/>
          <path d="M53 76 Q60 82 67 76" fill="none" stroke="#463E47" stroke-width="3" stroke-linecap="round"/>
          <ellipse cx="32" cy="76" rx="6" ry="3.5" fill="#FF8FB8" opacity="0.65"/>
          <ellipse cx="88" cy="76" rx="6" ry="3.5" fill="#FF8FB8" opacity="0.65"/>
          <ellipse cx="48" cy="40" rx="14" ry="5" fill="#E8F6FF" opacity="0.9"/>
        </svg>`
    },
    {
      id: 'strawberry_milk',
      name: 'いちごミルクパック',
      rarity: 'rare',
      color: '#FF9EC7',
      feel: 'もっちり・キューブ',
      phrase: 'ごくごく おいしいよ♡',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <path d="M32 42 L60 22 L88 42 Z" fill="#FFE0EE" stroke="#5A3E4C" stroke-width="4" stroke-linejoin="round"/>
          <rect x="48" y="15" width="24" height="10" rx="4" fill="#FF85B3" stroke="#5A3E4C" stroke-width="3.5"/>
          <rect x="28" y="42" width="64" height="62" rx="12" fill="#FFB3D4" stroke="#5A3E4C" stroke-width="4"/>
          <rect x="36" y="54" width="48" height="38" rx="8" fill="#FFF7FA"/>
          <ellipse cx="40" cy="48" rx="8" ry="2.5" fill="#FFF" opacity="0.7"/>
          ${kawaiiFace(60, 72, { eyeGap: 12, mouth: 'wink', wink: true })}
        </svg>`
    },
    {
      id: 'cotton_cloud',
      name: 'わたあめくもぷに',
      rarity: 'rare',
      color: '#B5E8FF',
      feel: 'ふわっふわ〜',
      phrase: 'そらを とべるきぶん☁️',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="cloudG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#D6F3FF"/>
              <stop offset="50%" stop-color="#FFE6F4"/>
              <stop offset="100%" stop-color="#EFE2FF"/>
            </linearGradient>
          </defs>
          <path d="M32 90 C16 90 12 70 24 60 C22 42 42 32 56 40 C66 26 90 32 92 50 C108 52 108 82 92 88 Z" fill="url(#cloudG)" stroke="#5C4D7D" stroke-width="4" stroke-linejoin="round"/>
          <ellipse cx="50" cy="47" rx="12" ry="4.5" fill="#FFF" opacity="0.8"/>
          ${kawaiiFace(60, 68, { eyeColor: '#5C4D7D', mouth: 'happy' })}
        </svg>`
    },
    {
      id: 'cake_block',
      name: 'マイクラケーキぷに',
      rarity: 'rare',
      color: '#FF9E9E',
      feel: 'ブロックなのにぷにぷに！',
      phrase: 'おたんじょうび みたい🎂',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- 等角3D風マイクラケーキ -->
          <path d="M60 20 L104 42 L60 64 L16 42 Z" fill="#FFFFFF" stroke="#5A3E4C" stroke-width="4" stroke-linejoin="round"/>
          <path d="M16 42 L60 64 L60 98 L16 76 Z" fill="#F8D29D" stroke="#5A3E4C" stroke-width="4" stroke-linejoin="round"/>
          <path d="M104 42 L60 64 L60 98 L104 76 Z" fill="#EEBE81" stroke="#5A3E4C" stroke-width="4" stroke-linejoin="round"/>
          <!-- たれるクリーム -->
          <path d="M16 42 L60 64 L104 42 L104 54 L92 58 L84 68 L72 64 L60 76 L46 64 L34 66 L26 56 L16 54 Z" fill="#FFF" stroke="#5A3E4C" stroke-width="3" stroke-linejoin="round"/>
          <!-- ピクセルいちご -->
          <rect x="52" y="32" width="14" height="10" rx="2" fill="#FF5A79" stroke="#5A3E4C" stroke-width="2.5"/>
          <rect x="36" y="40" width="10" height="8" rx="2" fill="#FF5A79" stroke="#5A3E4C" stroke-width="2"/>
          <rect x="74" y="40" width="10" height="8" rx="2" fill="#FF5A79" stroke="#5A3E4C" stroke-width="2"/>
          <!-- 側面にかわいい顔 -->
          <circle cx="32" cy="70" r="3.2" fill="#5A3E4C"/>
          <circle cx="46" cy="77" r="3.2" fill="#5A3E4C"/>
          <path d="M36 77 Q39 81 43 79" fill="none" stroke="#5A3E4C" stroke-width="2.5" stroke-linecap="round"/>
        </svg>`
    },
    {
      id: 'bunny_donut',
      name: 'うさぎドーナツぷに',
      rarity: 'rare',
      color: '#FFB8D2',
      feel: 'しっとり・もちぷに',
      phrase: 'ぴょんぴょん ドーナツ🐰',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <ellipse cx="42" cy="28" rx="10" ry="22" fill="#FFF6FA" stroke="#5A3E4C" stroke-width="4" transform="rotate(-12 42 28)"/>
          <ellipse cx="78" cy="28" rx="10" ry="22" fill="#FFF6FA" stroke="#5A3E4C" stroke-width="4" transform="rotate(12 78 28)"/>
          <ellipse cx="42" cy="28" rx="5" ry="13" fill="#FFB3D4" transform="rotate(-12 42 28)"/>
          <ellipse cx="78" cy="28" rx="5" ry="13" fill="#FFB3D4" transform="rotate(12 78 28)"/>
          <circle cx="60" cy="68" r="38" fill="#F7C78C" stroke="#5A3E4C" stroke-width="4"/>
          <path d="M23 66 C23 36 97 36 97 66 C90 74 82 64 74 72 C66 78 54 78 46 72 C38 64 30 74 23 66 Z" fill="#FF9EC7" stroke="#5A3E4C" stroke-width="3.5"/>
          <circle cx="60" cy="72" r="11" fill="#FFF6FA" stroke="#5A3E4C" stroke-width="3.5"/>
          <!-- スプリンクル -->
          <rect x="38" y="44" width="8" height="3.5" rx="1.7" fill="#FFE066" transform="rotate(20 38 44)"/>
          <rect x="74" y="45" width="8" height="3.5" rx="1.7" fill="#7DD3FC" transform="rotate(-25 74 45)"/>
          <rect x="57" y="38" width="8" height="3.5" rx="1.7" fill="#FFF"/>
          <circle cx="42" cy="60" r="3.6" fill="#5A3E4C"/>
          <circle cx="78" cy="60" r="3.6" fill="#5A3E4C"/>
          <circle cx="41" cy="59" r="1.3" fill="#FFF"/>
          <circle cx="77" cy="59" r="1.3" fill="#FFF"/>
        </svg>`
    },
    {
      id: 'bear_waffle',
      name: 'くまちゃんワッフル',
      rarity: 'rare',
      color: '#E5B278',
      feel: 'こんがり・もちもち',
      phrase: 'はちみつ たっぷり🐻',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <circle cx="30" cy="36" r="15" fill="#E9B472" stroke="#5E3E22" stroke-width="4"/>
          <circle cx="90" cy="36" r="15" fill="#E9B472" stroke="#5E3E22" stroke-width="4"/>
          <circle cx="30" cy="36" r="7" fill="#F9D5A2"/>
          <circle cx="90" cy="36" r="7" fill="#F9D5A2"/>
          <rect x="20" y="32" width="80" height="72" rx="28" fill="#F2BF7C" stroke="#5E3E22" stroke-width="4"/>
          <path d="M40 36 V100 M60 36 V100 M80 36 V100 M24 54 H96 M24 76 H96" stroke="#D99C54" stroke-width="2.5" opacity="0.5"/>
          <ellipse cx="60" cy="75" rx="16" ry="12" fill="#FFF2DC"/>
          <ellipse cx="60" cy="70" rx="5.5" ry="4" fill="#5E3E22"/>
          <path d="M54 78 Q60 83 66 78" fill="none" stroke="#5E3E22" stroke-width="2.6" stroke-linecap="round"/>
          <circle cx="43" cy="62" r="4" fill="#5E3E22"/>
          <circle cx="77" cy="62" r="4" fill="#5E3E22"/>
          <circle cx="42" cy="60.5" r="1.5" fill="#FFF"/>
          <circle cx="76" cy="60.5" r="1.5" fill="#FFF"/>
          <ellipse cx="34" cy="70" rx="5.5" ry="3" fill="#FF85A2" opacity="0.6"/>
          <ellipse cx="86" cy="70" rx="5.5" ry="3" fill="#FF85A2" opacity="0.6"/>
        </svg>`
    },
    {
      id: 'star_squishy',
      name: 'おほしさまぷに',
      rarity: 'rare',
      color: '#FFE066',
      feel: 'きらきら・ぷにぷに',
      phrase: 'ねがいが かなうよ⭐',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <path d="M60 12 L74 42 L107 46 L82 68 L89 101 L60 85 L31 101 L38 68 L13 46 L46 42 Z" fill="#FFE66D" stroke="#6B5220" stroke-width="4" stroke-linejoin="round"/>
          <ellipse cx="53" cy="40" rx="12" ry="5" fill="#FFF" opacity="0.7" transform="rotate(-18 53 40)"/>
          ${kawaiiFace(60, 64, { eyeColor: '#6B5220', eyeGap: 13, mouth: 'happy' })}
        </svg>`
    },
    {
      id: 'diamond_block',
      name: 'ダイヤブロックぷに',
      rarity: 'super',
      color: '#5CE1FF',
      feel: 'ひんやり・ぷるぷに',
      phrase: 'マイクラの たからもの💎',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <path d="M60 14 L106 38 L60 62 L14 38 Z" fill="#9AF0FF" stroke="#225B73" stroke-width="4" stroke-linejoin="round"/>
          <path d="M14 38 L60 62 L60 106 L14 82 Z" fill="#5CE1FF" stroke="#225B73" stroke-width="4" stroke-linejoin="round"/>
          <path d="M106 38 L60 62 L60 106 L106 82 Z" fill="#32C8F0" stroke="#225B73" stroke-width="4" stroke-linejoin="round"/>
          <!-- キラキラカット -->
          <polygon points="60,24 84,38 60,52 36,38" fill="#D4FAFF" opacity="0.8"/>
          <circle cx="31" cy="68" r="3.8" fill="#1D4B5E"/>
          <circle cx="47" cy="76" r="3.8" fill="#1D4B5E"/>
          <circle cx="30" cy="66.5" r="1.4" fill="#FFF"/>
          <circle cx="46" cy="74.5" r="1.4" fill="#FFF"/>
          <path d="M35 76 Q39 81 43 79" fill="none" stroke="#1D4B5E" stroke-width="2.6" stroke-linecap="round"/>
          <path d="M98 18 L101 25 L108 28 L101 31 L98 38 L95 31 L88 28 L95 25 Z" fill="#FFE66D"/>
        </svg>`
    },
    {
      id: 'amethyst_puni',
      name: 'アメジストぷに',
      rarity: 'super',
      color: '#C084FC',
      feel: 'きらきら・ぷるん',
      phrase: 'ちりん♪ きれいな おと！',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <polygon points="60,12 96,36 96,84 60,108 24,84 24,36" fill="#C99BFF" stroke="#4D2D7A" stroke-width="4" stroke-linejoin="round"/>
          <polygon points="60,12 96,36 60,52 24,36" fill="#E6CCFF" opacity="0.85"/>
          <polygon points="60,52 96,36 96,84 60,108" fill="#B176F7" opacity="0.65"/>
          <ellipse cx="47" cy="34" rx="11" ry="4" fill="#FFF" opacity="0.7" transform="rotate(-25 47 34)"/>
          ${kawaiiFace(60, 68, { eyeColor: '#4D2D7A', cheekColor: '#FF85C0', mouth: 'smile' })}
          <path d="M22 22 L24 27 L29 29 L24 31 L22 36 L20 31 L15 29 L20 27 Z" fill="#FFE66D"/>
        </svg>`
    },
    {
      id: 'unicorn_bread',
      name: 'ユニコーンパンぷに',
      rarity: 'super',
      color: '#F5B8FF',
      feel: 'ゆめかわ・超低反発',
      phrase: 'ゆめいろ ふわふわ🦄',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- つの -->
          <polygon points="60,8 50,36 70,36" fill="#FFE066" stroke="#5E3D6E" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M54 24 L66 20 M52 31 L68 27" stroke="#F59E0B" stroke-width="2.5"/>
          <!-- みみ -->
          <path d="M32 42 L26 20 L46 34 Z" fill="#FFF" stroke="#5E3D6E" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M88 42 L94 20 L74 34 Z" fill="#FFF" stroke="#5E3D6E" stroke-width="3.5" stroke-linejoin="round"/>
          <!-- 本体 -->
          <ellipse cx="60" cy="68" rx="44" ry="36" fill="#FFF7FD" stroke="#5E3D6E" stroke-width="4"/>
          <!-- たてがみ -->
          <path d="M34 42 Q44 30 56 38 Q66 28 76 38 Q86 32 88 44 Q76 48 64 44 Q50 50 34 42 Z" fill="#FF9ED2" stroke="#5E3D6E" stroke-width="3"/>
          <circle cx="48" cy="40" r="6" fill="#8EE3FF"/>
          <circle cx="72" cy="40" r="6" fill="#D2A8FF"/>
          ${kawaiiFace(60, 72, { eyeColor: '#5E3D6E', mouth: 'happy', wink: true })}
        </svg>`
    },
    {
      id: 'mermaid_shell',
      name: 'マーメイドシェルぷに',
      rarity: 'super',
      color: '#7CE8E8',
      feel: 'つやつや・ぷにゅん',
      phrase: 'うみの おひめさま🐚',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="shellG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#A5F3FC"/>
              <stop offset="55%" stop-color="#FBCFE8"/>
              <stop offset="100%" stop-color="#DDD6FE"/>
            </linearGradient>
          </defs>
          <path d="M60 100 C24 100 14 70 20 44 C26 24 44 20 60 22 C76 20 94 24 100 44 C106 70 96 100 60 100 Z" fill="url(#shellG)" stroke="#4C446E" stroke-width="4"/>
          <path d="M60 96 L36 30 M60 96 L60 24 M60 96 L84 30" stroke="#FFF" stroke-width="3" opacity="0.6"/>
          <circle cx="60" cy="34" r="9" fill="#FFFDF5" stroke="#4C446E" stroke-width="2.5"/>
          <circle cx="57" cy="31" r="2.5" fill="#FFF"/>
          ${kawaiiFace(60, 68, { eyeColor: '#4C446E', mouth: 'smile' })}
        </svg>`
    },
    {
      id: 'rainbow_heart',
      name: 'レインボーハートぷに',
      rarity: 'rainbow',
      color: '#FF7EB3',
      feel: 'きせきの ふわもち！',
      phrase: 'ぜんぶ にじいろ🌈',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="rainH" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FF85B3"/>
              <stop offset="30%" stop-color="#FFE066"/>
              <stop offset="60%" stop-color="#7AF0B8"/>
              <stop offset="85%" stop-color="#7DD3FC"/>
              <stop offset="100%" stop-color="#D8B4FE"/>
            </linearGradient>
          </defs>
          <path d="M60 102 C26 78 14 56 18 38 C22 20 44 16 60 34 C76 16 98 20 102 38 C106 56 94 78 60 102 Z" fill="url(#rainH)" stroke="#5A3E5E" stroke-width="4" stroke-linejoin="round"/>
          <ellipse cx="40" cy="38" rx="11" ry="5" fill="#FFF" opacity="0.7" transform="rotate(-28 40 38)"/>
          ${kawaiiFace(60, 60, { eyeColor: '#4A2F52', mouth: 'happy' })}
          <path d="M100 18 L103 24 L109 27 L103 30 L100 36 L97 30 L91 27 L97 24 Z" fill="#FFE066"/>
        </svg>`
    },
    {
      id: 'sparkle_crown',
      name: 'キラキラおうかんぷに',
      rarity: 'rainbow',
      color: '#FFD43B',
      feel: 'ぷりぷり・ゴージャス',
      phrase: '九九の プリンセス👑',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <path d="M18 88 L14 38 L42 58 L60 22 L78 58 L106 38 L102 88 Q102 100 60 100 Q18 100 18 88 Z" fill="#FFE066" stroke="#6B4C1E" stroke-width="4" stroke-linejoin="round"/>
          <circle cx="14" cy="34" r="6" fill="#FF85B3" stroke="#6B4C1E" stroke-width="3"/>
          <circle cx="60" cy="18" r="7" fill="#7DD3FC" stroke="#6B4C1E" stroke-width="3"/>
          <circle cx="106" cy="34" r="6" fill="#C4B5FD" stroke="#6B4C1E" stroke-width="3"/>
          <rect x="20" y="82" width="80" height="12" rx="6" fill="#FF85B3" stroke="#6B4C1E" stroke-width="3"/>
          ${kawaiiFace(60, 68, { eyeColor: '#6B4C1E', mouth: 'happy' })}
        </svg>`
    },
    {
      id: 'unicorn_diamond',
      name: 'にじのユニコーンダイヤ',
      rarity: 'rainbow',
      color: '#B58CFF',
      feel: 'でんせつの ぷにぷに✨',
      phrase: 'さいきょうの きらめき🦄💎',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="uniDia" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#9AF0FF"/>
              <stop offset="50%" stop-color="#FFB3E6"/>
              <stop offset="100%" stop-color="#D4B8FF"/>
            </linearGradient>
          </defs>
          <!-- ツノ -->
          <polygon points="60,4 51,26 69,26" fill="#FFE066" stroke="#4A356B" stroke-width="3.5" stroke-linejoin="round"/>
          <!-- はね -->
          <path d="M22 64 C6 54 6 38 22 44 C14 32 28 28 36 44 Z" fill="#FFF" stroke="#4A356B" stroke-width="3"/>
          <path d="M98 64 C114 54 114 38 98 44 C106 32 92 28 84 44 Z" fill="#FFF" stroke="#4A356B" stroke-width="3"/>
          <!-- ダイヤ本体 -->
          <polygon points="60,22 96,46 84,96 60,108 36,96 24,46" fill="url(#uniDia)" stroke="#4A356B" stroke-width="4" stroke-linejoin="round"/>
          <polygon points="60,22 96,46 60,58 24,46" fill="#FFF" opacity="0.45"/>
          ${kawaiiFace(60, 72, { eyeColor: '#4A356B', mouth: 'happy', wink: true })}
          <path d="M18 16 L20 21 L25 23 L20 25 L18 30 L16 25 L11 23 L16 21 Z" fill="#FFE066"/>
          <path d="M102 16 L104 21 L109 23 L104 25 L102 30 L100 25 L95 23 L100 21 Z" fill="#7DD3FC"/>
        </svg>`
    },

    // ========= 👑 むずかしい問題専用 プレミアム限定スクイーズ (8種類) =========
    {
      id: 'axolotl_puni',
      name: 'ウーパールーパーぷに',
      rarity: 'legend',
      exclusive: 'hard',
      color: '#FF9ECF',
      feel: 'つるぷに・みずみずしい！',
      phrase: 'うぱっ♡ マイクラのアイドル！',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- えら（ピンクのひらひら） -->
          <path d="M22 46 L6 34 M20 60 L4 60 M22 74 L8 84" stroke="#FF5C9E" stroke-width="7" stroke-linecap="round"/>
          <path d="M98 46 L114 34 M100 60 L116 60 M98 74 L112 84" stroke="#FF5C9E" stroke-width="7" stroke-linecap="round"/>
          <!-- 本体 -->
          <rect x="20" y="26" width="80" height="72" rx="28" fill="#FFC2E2" stroke="#6B3755" stroke-width="4"/>
          <ellipse cx="48" cy="38" rx="18" ry="6" fill="#FFF" opacity="0.65"/>
          <!-- かわいい顔 -->
          <circle cx="43" cy="60" r="5" fill="#46253A"/>
          <circle cx="77" cy="60" r="5" fill="#46253A"/>
          <circle cx="41.5" cy="58.2" r="2" fill="#FFF"/>
          <circle cx="75.5" cy="58.2" r="2" fill="#FFF"/>
          <ellipse cx="34" cy="69" rx="6" ry="3.5" fill="#FF6EA8" opacity="0.55"/>
          <ellipse cx="86" cy="69" rx="6" ry="3.5" fill="#FF6EA8" opacity="0.55"/>
          <path d="M48 68 Q60 77 72 68" fill="none" stroke="#46253A" stroke-width="3.2" stroke-linecap="round"/>
          <!-- きらきら王冠 -->
          <path d="M46 25 L49 12 L57 20 L60 10 L63 20 L71 12 L74 25 Z" fill="#FFE066" stroke="#6B4C1E" stroke-width="2.5" stroke-linejoin="round"/>
        </svg>`
    },
    {
      id: 'ender_dragon_puni',
      name: 'エンダードラゴンぷに',
      rarity: 'legend',
      exclusive: 'hard',
      color: '#A855F7',
      feel: 'ふわもち・きらめきエンダー',
      phrase: 'がお〜♡ でも超やさしいよ🐉',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- つばさ -->
          <path d="M24 66 L4 44 L10 74 L24 78 Z" fill="#7E5BEF" stroke="#31204D" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M96 66 L116 44 L110 74 L96 78 Z" fill="#7E5BEF" stroke="#31204D" stroke-width="3.5" stroke-linejoin="round"/>
          <!-- ツノ -->
          <polygon points="34,26 26,8 46,22" fill="#C4B5FD" stroke="#31204D" stroke-width="3.5" stroke-linejoin="round"/>
          <polygon points="86,26 94,8 74,22" fill="#C4B5FD" stroke="#31204D" stroke-width="3.5" stroke-linejoin="round"/>
          <!-- キューブ顔 -->
          <rect x="24" y="24" width="72" height="76" rx="20" fill="#4B3B6B" stroke="#251A3B" stroke-width="4"/>
          <rect x="34" y="64" width="52" height="28" rx="12" fill="#63508A"/>
          <ellipse cx="48" cy="34" rx="14" ry="4.5" fill="#FFF" opacity="0.35"/>
          <!-- キラキラピンクのエンダーアイ -->
          <rect x="34" y="46" width="16" height="10" rx="4" fill="#FF79E6"/>
          <rect x="70" y="46" width="16" height="10" rx="4" fill="#FF79E6"/>
          <circle cx="42" cy="51" r="3" fill="#FFF"/>
          <circle cx="78" cy="51" r="3" fill="#FFF"/>
          <path d="M51 76 Q60 83 69 76" fill="none" stroke="#FFE0FF" stroke-width="3" stroke-linecap="round"/>
          <path d="M98 18 L101 23 L106 26 L101 29 L98 34 L95 29 L90 26 L95 23 Z" fill="#FFE066"/>
        </svg>`
    },
    {
      id: 'diamond_pickaxe_puni',
      name: 'ダイヤのつるはしぷに',
      rarity: 'legend',
      exclusive: 'hard',
      color: '#4CE0FF',
      feel: 'しゃきっ・もちぷに！',
      phrase: 'どんなブロックも ほれるよ⛏️',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- 持ち手（パステルウッド） -->
          <rect x="52" y="44" width="16" height="62" rx="8" fill="#E9B882" stroke="#5A3D28" stroke-width="4"/>
          <!-- ダイヤ刃 -->
          <path d="M16 48 C18 22 42 16 60 16 C78 16 102 22 104 48 C96 56 84 42 74 42 L46 42 C36 42 24 56 16 48 Z" fill="#6BE8FF" stroke="#1E5D75" stroke-width="4" stroke-linejoin="round"/>
          <ellipse cx="52" cy="26" rx="18" ry="4.5" fill="#FFF" opacity="0.65"/>
          <!-- かわいいお顔 -->
          <circle cx="48" cy="34" r="3.5" fill="#1E5D75"/>
          <circle cx="72" cy="34" r="3.5" fill="#1E5D75"/>
          <circle cx="47" cy="32.8" r="1.3" fill="#FFF"/>
          <circle cx="71" cy="32.8" r="1.3" fill="#FFF"/>
          <path d="M55 36 Q60 41 65 36" fill="none" stroke="#1E5D75" stroke-width="2.5" stroke-linecap="round"/>
          <path d="M96 14 L99 20 L105 23 L99 26 L96 32 L93 26 L87 23 L93 20 Z" fill="#FFE066"/>
          <path d="M22 72 L24 77 L29 79 L24 81 L22 86 L20 81 L15 79 L20 77 Z" fill="#FF85B3"/>
        </svg>`
    },
    {
      id: 'rainbow_slime_puni',
      name: 'にじいろスライムぷに',
      rarity: 'legend',
      exclusive: 'hard',
      color: '#7CE8C0',
      feel: 'ぷるっぷる・とうめいゼリー',
      phrase: 'ぽよよ〜ん🌈 まほうのスライム！',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="slimeG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#A5F3FC"/>
              <stop offset="35%" stop-color="#BBF7D0"/>
              <stop offset="70%" stop-color="#FDE68A"/>
              <stop offset="100%" stop-color="#FBCFE8"/>
            </linearGradient>
          </defs>
          <!-- 外側ぷるぷるキューブ -->
          <rect x="16" y="20" width="88" height="82" rx="22" fill="url(#slimeG)" stroke="#4C446E" stroke-width="4"/>
          <!-- 内側の透けコア -->
          <rect x="28" y="32" width="64" height="58" rx="14" fill="#FFFFFF" opacity="0.38"/>
          <ellipse cx="44" cy="34" rx="16" ry="5" fill="#FFF" opacity="0.8"/>
          <!-- 中に浮いているキラキラ -->
          <circle cx="84" cy="40" r="4" fill="#FFF" opacity="0.85"/>
          <circle cx="34" cy="82" r="3.5" fill="#FF85B3" opacity="0.7"/>
          ${kawaiiFace(60, 62, { eyeColor: '#3E335C', mouth: 'happy' })}
        </svg>`
    },
    {
      id: 'galaxy_unicorn_puni',
      name: 'ギャラクシーユニコーン',
      rarity: 'legend',
      exclusive: 'hard',
      color: '#818CF8',
      feel: 'ほしぞら・ふわとろ低反発',
      phrase: 'うちゅうの かがやき🌌🦄',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="galG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#312E81"/>
              <stop offset="50%" stop-color="#9333EA"/>
              <stop offset="100%" stop-color="#EC4899"/>
            </linearGradient>
          </defs>
          <polygon points="60,6 51,32 69,32" fill="#FFE066" stroke="#312E81" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M30 40 L24 18 L44 32 Z" fill="#C4B5FD" stroke="#312E81" stroke-width="3.5" stroke-linejoin="round"/>
          <path d="M90 40 L96 18 L76 32 Z" fill="#C4B5FD" stroke="#312E81" stroke-width="3.5" stroke-linejoin="round"/>
          <ellipse cx="60" cy="68" rx="44" ry="36" fill="url(#galG)" stroke="#231D54" stroke-width="4"/>
          <!-- 星空の星つぶ -->
          <circle cx="34" cy="52" r="2.2" fill="#FFE066"/>
          <circle cx="86" cy="48" r="2.5" fill="#A5F3FC"/>
          <circle cx="44" cy="88" r="2" fill="#FFF"/>
          <circle cx="80" cy="84" r="2" fill="#FFE066"/>
          <path d="M38 42 Q50 30 62 38 Q74 28 84 42 Q70 48 56 44 Q44 50 38 42 Z" fill="#7DD3FC" stroke="#231D54" stroke-width="2.5"/>
          <!-- キラキラ白い瞳 -->
          <circle cx="45" cy="68" r="4.8" fill="#FFF"/>
          <circle cx="75" cy="68" r="4.8" fill="#FFF"/>
          <circle cx="46" cy="68" r="2.2" fill="#312E81"/>
          <circle cx="76" cy="68" r="2.2" fill="#312E81"/>
          <path d="M54 76 Q60 83 66 76" fill="none" stroke="#FFE6FF" stroke-width="3" stroke-linecap="round"/>
        </svg>`
    },
    {
      id: 'princess_parfait_puni',
      name: 'プリンセスパフェぷに',
      rarity: 'legend',
      exclusive: 'hard',
      color: '#FF85B3',
      feel: 'あまふわ・ゴージャス',
      phrase: 'がんばった ごほうびパフェ🍨👑',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- グラス足 -->
          <path d="M44 98 L76 98 L66 84 L54 84 Z" fill="#DDF6FF" stroke="#5A3E4C" stroke-width="3.5" stroke-linejoin="round"/>
          <!-- パフェグラス -->
          <path d="M26 54 L94 54 L80 88 L40 88 Z" fill="#FFE0F0" stroke="#5A3E4C" stroke-width="4" stroke-linejoin="round"/>
          <!-- アイス＆ホイップ -->
          <circle cx="44" cy="46" r="18" fill="#FFB3D4" stroke="#5A3E4C" stroke-width="3.5"/>
          <circle cx="76" cy="46" r="18" fill="#FFF5C2" stroke="#5A3E4C" stroke-width="3.5"/>
          <circle cx="60" cy="36" r="20" fill="#FFFFFF" stroke="#5A3E4C" stroke-width="3.5"/>
          <!-- ミニ王冠 -->
          <path d="M49 20 L52 10 L60 16 L68 10 L71 20 Z" fill="#FFE066" stroke="#6B4C1E" stroke-width="2.5" stroke-linejoin="round"/>
          ${kawaiiFace(60, 68, { eyeGap: 12, mouth: 'happy' })}
        </svg>`
    },
    {
      id: 'magic_wand_puni',
      name: 'まほうのステッキぷに',
      rarity: 'legend',
      exclusive: 'hard',
      color: '#F472B6',
      feel: 'きらきら・ぷにゅふわ',
      phrase: 'ちちんぷいぷい！ 九九マスター🪄',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- ステッキの棒 -->
          <rect x="54" y="64" width="12" height="44" rx="6" fill="#FFB3D9" stroke="#5A3E4C" stroke-width="3.5"/>
          <!-- はね -->
          <path d="M30 48 C10 38 10 20 30 28 C20 14 38 14 44 34 Z" fill="#FFF" stroke="#5A3E4C" stroke-width="3"/>
          <path d="M90 48 C110 38 110 20 90 28 C100 14 82 14 76 34 Z" fill="#FFF" stroke="#5A3E4C" stroke-width="3"/>
          <!-- ハート星トップ -->
          <circle cx="60" cy="44" r="28" fill="#FF85C0" stroke="#5A3E4C" stroke-width="4"/>
          <path d="M60 24 L65 36 L78 38 L68 46 L71 58 L60 52 L49 58 L52 46 L42 38 L55 36 Z" fill="#FFE066" stroke="#6B4C1E" stroke-width="2.5" stroke-linejoin="round"/>
          <circle cx="54" cy="43" r="2.6" fill="#5A3E4C"/>
          <circle cx="66" cy="43" r="2.6" fill="#5A3E4C"/>
          <path d="M57 47 Q60 50 63 47" fill="none" stroke="#5A3E4C" stroke-width="2.2" stroke-linecap="round"/>
          <!-- リボン -->
          <path d="M44 74 L60 68 L76 74 L68 82 L60 74 L52 82 Z" fill="#7DD3FC" stroke="#5A3E4C" stroke-width="2.5" stroke-linejoin="round"/>
        </svg>`
    },
    {
      id: 'crystal_castle_puni',
      name: 'クリスタルキャッスルぷに',
      rarity: 'legend',
      exclusive: 'hard',
      color: '#67E8F9',
      feel: 'ゆめの おしろ・ぷにぷに🏰',
      phrase: '九九の じょおうさまの おしろ✨',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="casG" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#E0F2FE"/>
              <stop offset="100%" stop-color="#FBCFE8"/>
            </linearGradient>
          </defs>
          <!-- 左右の塔 -->
          <rect x="18" y="46" width="22" height="54" rx="6" fill="url(#casG)" stroke="#4C3B6E" stroke-width="3.5"/>
          <rect x="80" y="46" width="22" height="54" rx="6" fill="url(#casG)" stroke="#4C3B6E" stroke-width="3.5"/>
          <polygon points="29,22 15,48 43,48" fill="#A5F3FC" stroke="#4C3B6E" stroke-width="3.5" stroke-linejoin="round"/>
          <polygon points="91,22 77,48 105,48" fill="#A5F3FC" stroke="#4C3B6E" stroke-width="3.5" stroke-linejoin="round"/>
          <!-- 中央のおしろ -->
          <rect x="34" y="40" width="52" height="62" rx="12" fill="#FFF7FD" stroke="#4C3B6E" stroke-width="4"/>
          <polygon points="60,10 38,42 82,42" fill="#FF9ED2" stroke="#4C3B6E" stroke-width="3.5" stroke-linejoin="round"/>
          <!-- 旗＆キラキラ -->
          <path d="M60 4 L62 9 L67 11 L62 13 L60 18 L58 13 L53 11 L58 9 Z" fill="#FFE066"/>
          ${kawaiiFace(60, 68, { eyeColor: '#4C3B6E', mouth: 'happy' })}
        </svg>`
    },

    // ========= 🌈✨ ノーミスクリア専用 超プレミアム（ミラクル）スクイーズ (6種類) =========
    {
      id: 'miracle_angel_cat',
      name: 'エンジェルねこぷに',
      rarity: 'miracle',
      exclusive: 'perfect',
      color: '#FF9AD5',
      feel: 'てんしの ふわもち・超プレミアム✨',
      phrase: 'ノーミス すごすぎるにゃん👼💖',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="angWing" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FFFFFF"/>
              <stop offset="100%" stop-color="#FFE0F5"/>
            </linearGradient>
          </defs>
          <!-- 天使の輪 -->
          <ellipse cx="60" cy="14" rx="18" ry="5.5" fill="none" stroke="#FFD43B" stroke-width="4.5"/>
          <!-- はね -->
          <path d="M26 70 C4 62 4 38 24 44 C12 28 32 24 38 46 Z" fill="url(#angWing)" stroke="#6B4C6E" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M94 70 C116 62 116 38 96 44 C108 28 88 24 82 46 Z" fill="url(#angWing)" stroke="#6B4C6E" stroke-width="3.2" stroke-linejoin="round"/>
          <!-- ねこみみ -->
          <path d="M32 48 L36 22 L54 38 Z" fill="#FFF8FD" stroke="#6B4C6E" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M88 48 L84 22 L66 38 Z" fill="#FFF8FD" stroke="#6B4C6E" stroke-width="3.8" stroke-linejoin="round"/>
          <path d="M37 42 L39 30 L48 39 Z" fill="#FFB8DF"/>
          <path d="M83 42 L81 30 L72 39 Z" fill="#FFB8DF"/>
          <!-- もちもち本体 -->
          <ellipse cx="60" cy="68" rx="38" ry="34" fill="#FFF9FE" stroke="#6B4C6E" stroke-width="4"/>
          <ellipse cx="47" cy="46" rx="14" ry="4.5" fill="#FFF" opacity="0.9"/>
          <!-- ハート宝石 -->
          <path d="M60 98 C52 92 49 87 52 83 C55 80 58 82 60 85 C62 82 65 80 68 83 C71 87 68 92 60 98 Z" fill="#FF6FA8" stroke="#6B4C6E" stroke-width="2.2"/>
          ${kawaiiFace(60, 64, { eyeColor: '#5B3A5E', mouth: 'cat' })}
          <path d="M102 18 L104 23 L109 25 L104 27 L102 32 L100 27 L95 25 L100 23 Z" fill="#FFE066"/>
        </svg>`
    },
    {
      id: 'miracle_beacon',
      name: 'ゆめかわビーコンぷに',
      rarity: 'miracle',
      exclusive: 'perfect',
      color: '#67E8F9',
      feel: 'きらめきガラス＆ぷるぷに✨',
      phrase: 'にじいろビーム 発射ー！！🌈',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="beamG" x1="0" y1="1" x2="0" y2="0">
              <stop offset="0%" stop-color="#9AF0FF" stop-opacity="0.95"/>
              <stop offset="50%" stop-color="#FFB3E6" stop-opacity="0.75"/>
              <stop offset="100%" stop-color="#FFE066" stop-opacity="0.1"/>
            </linearGradient>
          </defs>
          <!-- レインボービーコン光柱 -->
          <rect x="46" y="4" width="28" height="46" rx="10" fill="url(#beamG)"/>
          <!-- 外側ガラスキューブ -->
          <rect x="20" y="32" width="80" height="72" rx="18" fill="#DDF9FF" stroke="#2D6A87" stroke-width="4"/>
          <!-- 内側ネザースターコア -->
          <rect x="33" y="44" width="54" height="44" rx="12" fill="#80EDFF" stroke="#2D6A87" stroke-width="3"/>
          <!-- 土台（パステル黒曜石風） -->
          <rect x="26" y="88" width="68" height="14" rx="6" fill="#6D4C9E" stroke="#2D2047" stroke-width="3"/>
          <ellipse cx="44" cy="40" rx="14" ry="4" fill="#FFF" opacity="0.8"/>
          ${kawaiiFace(60, 64, { eyeColor: '#1E4C63', mouth: 'happy' })}
          <path d="M18 16 L20 21 L25 23 L20 25 L18 30 L16 25 L11 23 L16 21 Z" fill="#FFE066"/>
          <path d="M102 18 L104 23 L109 25 L104 27 L102 32 L100 27 L95 25 L100 23 Z" fill="#FF85B3"/>
        </svg>`
    },
    {
      id: 'miracle_diamond_princess',
      name: 'ダイヤプリンセスぷに',
      rarity: 'miracle',
      exclusive: 'perfect',
      color: '#7DD3FC',
      feel: 'うるつや宝石・ぷにぷに💎👑',
      phrase: 'パーフェクトの プリンセスだよ👑',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="diaPri" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#E0F7FF"/>
              <stop offset="45%" stop-color="#8CE9FF"/>
              <stop offset="100%" stop-color="#FBCFE8"/>
            </linearGradient>
          </defs>
          <!-- キラキラティアラ -->
          <path d="M36 32 L40 12 L52 24 L60 8 L68 24 L80 12 L84 32 Z" fill="#FFE066" stroke="#7A5218" stroke-width="3.2" stroke-linejoin="round"/>
          <circle cx="60" cy="20" r="4.5" fill="#FF6FA8"/>
          <!-- ダイヤキューブ本体 -->
          <polygon points="60,28 100,48 92,94 60,110 28,94 20,48" fill="url(#diaPri)" stroke="#2A5878" stroke-width="4" stroke-linejoin="round"/>
          <polygon points="60,28 100,48 60,60 20,48" fill="#FFF" opacity="0.5"/>
          <!-- サイドリボン -->
          <circle cx="24" cy="46" r="8" fill="#FF85B3" stroke="#5A3E4C" stroke-width="2.5"/>
          <circle cx="96" cy="46" r="8" fill="#FF85B3" stroke="#5A3E4C" stroke-width="2.5"/>
          ${kawaiiFace(60, 72, { eyeColor: '#244A66', mouth: 'happy', wink: true })}
        </svg>`
    },
    {
      id: 'miracle_pegasus',
      name: 'ほしぞらペガサスぷに',
      rarity: 'miracle',
      exclusive: 'perfect',
      color: '#C4B5FD',
      feel: '雲みたいに ふわぷに〜☁️🌟',
      phrase: 'にじのそらへ とびだそう🦄✨',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="pegG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FFF5FD"/>
              <stop offset="50%" stop-color="#E9D5FF"/>
              <stop offset="100%" stop-color="#BAE6FD"/>
            </linearGradient>
          </defs>
          <!-- 大きな虹色の翼 -->
          <path d="M26 70 C2 58 6 28 28 38 C16 20 38 18 44 42 Z" fill="#FFE8F6" stroke="#5C447A" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M94 70 C118 58 114 28 92 38 C104 20 82 18 76 42 Z" fill="#E0F7FF" stroke="#5C447A" stroke-width="3.2" stroke-linejoin="round"/>
          <!-- ゴールデンツノ -->
          <polygon points="60,6 52,30 68,30" fill="#FFD84D" stroke="#5C447A" stroke-width="3.2" stroke-linejoin="round"/>
          <!-- 本体 -->
          <ellipse cx="60" cy="68" rx="38" ry="34" fill="url(#pegG)" stroke="#5C447A" stroke-width="4"/>
          <!-- カラフルたてがみ -->
          <path d="M36 42 Q48 28 60 38 Q72 28 84 42 Q72 50 60 44 Q48 50 36 42 Z" fill="#FF85C0" stroke="#5C447A" stroke-width="2.6"/>
          <circle cx="48" cy="40" r="5.5" fill="#FFE066"/>
          <circle cx="72" cy="40" r="5.5" fill="#7DD3FC"/>
          ${kawaiiFace(60, 70, { eyeColor: '#483269', mouth: 'happy' })}
        </svg>`
    },
    {
      id: 'miracle_cake_palace',
      name: 'レインボーケーキ城ぷに',
      rarity: 'miracle',
      exclusive: 'perfect',
      color: '#FF85B3',
      feel: '3だん重ねの ふわとろケーキ🎂',
      phrase: 'ノーミス おいわいパーティー🎉',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- 下段ケーキ -->
          <rect x="16" y="72" width="88" height="32" rx="14" fill="#B5E8FF" stroke="#5A3E4C" stroke-width="3.8"/>
          <!-- 中段ケーキ -->
          <rect x="26" y="46" width="68" height="30" rx="12" fill="#FFE49E" stroke="#5A3E4C" stroke-width="3.8"/>
          <!-- 上段ケーキ -->
          <rect x="38" y="24" width="44" height="26" rx="10" fill="#FFB3D9" stroke="#5A3E4C" stroke-width="3.8"/>
          <!-- クリーム -->
          <path d="M26 52 Q36 58 46 52 Q56 58 66 52 Q76 58 94 52" fill="none" stroke="#FFF" stroke-width="6" stroke-linecap="round"/>
          <path d="M16 78 Q30 85 44 78 Q58 85 72 78 Q88 85 104 78" fill="none" stroke="#FFF" stroke-width="6" stroke-linecap="round"/>
          <!-- てっぺんの星＆いちご -->
          <path d="M60 4 L64 14 L74 16 L66 22 L68 30 L60 25 L52 30 L54 22 L46 16 L56 14 Z" fill="#FFE066" stroke="#6B4C1E" stroke-width="2.4" stroke-linejoin="round"/>
          ${kawaiiFace(60, 86, { eyeGap: 14, mouth: 'happy' })}
        </svg>`
    },
    {
      id: 'miracle_crystal_dragon',
      name: 'クリスタルドラゴンぷに',
      rarity: 'miracle',
      exclusive: 'perfect',
      color: '#D8B4FE',
      feel: 'でんせつの オーロラぷにぷに🐉✨',
      phrase: 'さいきょうの 九九マスターだね🌈',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="crysDr" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#A5F3FC"/>
              <stop offset="50%" stop-color="#F5D0FE"/>
              <stop offset="100%" stop-color="#FDE68A"/>
            </linearGradient>
          </defs>
          <!-- ちょうちょみたいなオーロラ翼 -->
          <path d="M26 66 C2 50 4 22 28 38 C18 68 8 88 28 84 Z" fill="#9AF0FF" stroke="#4A356B" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M94 66 C118 50 116 22 92 38 C102 68 112 88 92 84 Z" fill="#FFB3E6" stroke="#4A356B" stroke-width="3.2" stroke-linejoin="round"/>
          <!-- クリスタルツノ -->
          <polygon points="36,28 28,8 48,24" fill="#FFE066" stroke="#4A356B" stroke-width="3.2" stroke-linejoin="round"/>
          <polygon points="84,28 92,8 72,24" fill="#FFE066" stroke="#4A356B" stroke-width="3.2" stroke-linejoin="round"/>
          <!-- ドラゴン本体 -->
          <rect x="24" y="24" width="72" height="76" rx="26" fill="url(#crysDr)" stroke="#4A356B" stroke-width="4"/>
          <ellipse cx="48" cy="36" rx="16" ry="5" fill="#FFF" opacity="0.7"/>
          <!-- 星クラウン -->
          <path d="M60 12 L63 19 L70 21 L63 23 L60 30 L57 23 L50 21 L57 19 Z" fill="#FFE066" stroke="#6B4C1E" stroke-width="1.8"/>
          ${kawaiiFace(60, 66, { eyeColor: '#3E275E', mouth: 'happy', wink: true })}
        </svg>`
    }
  ];

  function getById(id) {
    return LIST.find((s) => s.id === id) || LIST[0];
  }

  function getNormalList() {
    return LIST.filter((s) => !s.exclusive);
  }

  function getPremiumList() {
    return LIST.filter((s) => s.exclusive === 'hard');
  }

  function getMiracleList() {
    return LIST.filter((s) => s.exclusive === 'perfect');
  }

  // 通常ガチャ抽選（通常930種のみ・持っていないスクイーズが出やすい優しさ設計）
  function rollGacha(ownedMap) {
    const normal = getNormalList();
    const unowned = normal.filter((s) => !ownedMap[s.id]);
    const pool = unowned.length > 0 && Math.random() < 0.92 ? unowned : normal;
    const totalWeight = pool.reduce((sum, s) => sum + RARITIES[s.rarity].weight, 0);
    let r = Math.random() * totalWeight;
    for (const item of pool) {
      r -= RARITIES[item.rarity].weight;
      if (r <= 0) return item;
    }
    return pool[pool.length - 1];
  }

  // 👑 むずかしい問題専用 プレミアムガチャ（限定8種のみ・未所持をほぼ確定で優遇！）
  function rollPremiumGacha(ownedMap) {
    const prem = getPremiumList();
    const unowned = prem.filter((s) => !ownedMap[s.id]);
    const pool = unowned.length > 0 ? unowned : prem;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // 🌈✨ ノーミスクリア専用 ミラクルガチャ（超プレミアム6種のみ・未所持を優先！）
  function rollMiracleGacha(ownedMap) {
    const mir = getMiracleList();
    const unowned = mir.filter((s) => !ownedMap[s.id]);
    const pool = unowned.length > 0 ? unowned : mir;
    return pool[Math.floor(Math.random() * pool.length)];
  }

  // パーティクル生成（ぷにぷにしたときにハートや星が飛び出す）
  function spawnSquishParticles(container, x, y, color = '#FF85B3') {
    const emojis = ['✨', '💖', '⭐', '🌸', '💎'];
    const count = 6;
    for (let i = 0; i < count; i++) {
      const p = document.createElement('span');
      p.className = 'puni-particle';
      p.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.5;
      const dist = 36 + Math.random() * 34;
      p.style.left = `${x}px`;
      p.style.top = `${y}px`;
      p.style.setProperty('--dx', `${Math.cos(angle) * dist}px`);
      p.style.setProperty('--dy', `${Math.sin(angle) * dist - 18}px`);
      p.style.color = color;
      container.appendChild(p);
      setTimeout(() => p.remove(), 750);
    }
  }

  // 任意のDOM要素に「リアルぷにぷに物理」をくっつける
  function attachSquishyPhysics(el, opts = {}) {
    let pressing = false;
    let startX = 0;
    let startY = 0;

    function onDown(e) {
      if (e.button !== undefined && e.button !== 0) return;
      pressing = true;
      const pt = e.touches ? e.touches[0] : e;
      startX = pt.clientX;
      startY = pt.clientY;
      el.classList.remove('squish-bounce');
      el.style.transition = 'transform 0.14s cubic-bezier(0.2, 0.9, 0.3, 1)';
      el.style.transform = 'scale(1.26, 0.72) translateY(8%)';
      if (App.Sound) App.Sound.playSquish();
    }

    function onMove(e) {
      if (!pressing) return;
      const pt = e.touches ? e.touches[0] : e;
      const dx = Math.max(-24, Math.min(24, pt.clientX - startX));
      const dy = Math.max(-16, Math.min(24, pt.clientY - startY));
      const skew = dx * 0.45;
      const sy = Math.max(0.62, Math.min(0.88, 0.72 - dy * 0.004));
      const sx = Math.max(1.12, Math.min(1.36, 1.26 + dy * 0.004));
      el.style.transform = `scale(${sx}, ${sy}) skewX(${skew}deg) translateY(8%)`;
    }

    function onUp() {
      if (!pressing) return;
      pressing = false;
      el.style.transition = '';
      el.style.transform = '';
      el.classList.remove('squish-bounce');
      // reflow
      void el.offsetWidth;
      el.classList.add('squish-bounce');
      if (App.Sound) App.Sound.playPop();

      const parent = el.parentElement;
      if (parent) {
        const rect = el.getBoundingClientRect();
        const pRect = parent.getBoundingClientRect();
        spawnSquishParticles(
          parent,
          rect.left - pRect.left + rect.width / 2,
          rect.top - pRect.top + rect.height / 2,
          opts.color || '#FF85B3'
        );
      }
      if (typeof opts.onSquish === 'function') {
        opts.onSquish();
      }
    }

    el.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    return () => {
      el.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }

  // SVGをImage化（3DクラフトルームのCanvas上にスクイーズを描くため）
  const imageCache = {};
  function getSquishyImage(id, onLoad) {
    if (imageCache[id]) return imageCache[id];
    const item = getById(id);
    const svgStr = item.svg();
    const img = new Image();
    img.onload = () => {
      if (onLoad) onLoad();
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgStr);
    imageCache[id] = img;
    return img;
  }

  App.Squishies = {
    LIST,
    RARITIES,
    getNormalList,
    getPremiumList,
    getMiracleList,
    getById,
    rollGacha,
    rollPremiumGacha,
    rollMiracleGacha,
    attachSquishyPhysics,
    spawnSquishParticles,
    getSquishyImage
  };
})(window.PuniKuku);
