// =============================================================================
// ぷにクラ九九 — マイクラ風キャラクター＆アイテム定義 (js/craft_items.js)
// =============================================================================
window.PuniKuku = window.PuniKuku || {};

(function (App) {
  const LIST = [
    // -------- 🐾 マイクラ風キャラクター --------
    {
      id: 'mc_wolf',
      name: 'しろオオカミ',
      category: 'mob',
      starter: true,
      phrase: 'わんっ！ いっしょに ぼうけんしよう🐾',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- みみ -->
          <rect x="26" y="18" width="16" height="20" rx="3" fill="#EAE6EC" stroke="#4A3E4E" stroke-width="3.5"/>
          <rect x="78" y="18" width="16" height="20" rx="3" fill="#EAE6EC" stroke="#4A3E4E" stroke-width="3.5"/>
          <!-- からだ -->
          <rect x="30" y="68" width="60" height="36" rx="8" fill="#F4F2F6" stroke="#4A3E4E" stroke-width="3.8"/>
          <!-- ピンクの首輪 -->
          <rect x="30" y="66" width="60" height="10" rx="3" fill="#FF6FA8" stroke="#4A3E4E" stroke-width="3"/>
          <!-- かお -->
          <rect x="24" y="28" width="72" height="44" rx="10" fill="#FFFFFF" stroke="#4A3E4E" stroke-width="3.8"/>
          <!-- マズル -->
          <rect x="44" y="48" width="32" height="20" rx="5" fill="#EDE9F0" stroke="#4A3E4E" stroke-width="3"/>
          <rect x="53" y="50" width="14" height="8" rx="3" fill="#3B313E"/>
          <!-- め -->
          <rect x="34" y="42" width="10" height="10" rx="2" fill="#3B313E"/>
          <rect x="76" y="42" width="10" height="10" rx="2" fill="#3B313E"/>
          <rect x="36" y="44" width="3.5" height="3.5" fill="#FFF"/>
          <rect x="78" y="44" width="3.5" height="3.5" fill="#FFF"/>
          <!-- しっぽ -->
          <rect x="86" y="76" width="20" height="12" rx="5" fill="#EAE6EC" stroke="#4A3E4E" stroke-width="3.2" transform="rotate(-22 96 82)"/>
        </svg>`
    },
    {
      id: 'mc_pink_sheep',
      name: 'ピンクひつじ',
      category: 'mob',
      starter: true,
      phrase: 'めぇ〜♪ レアな ピンクひつじだよ🐑',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- もこもこピンク羊毛 -->
          <rect x="18" y="22" width="84" height="74" rx="18" fill="#FFB3D9" stroke="#5A3E4C" stroke-width="4"/>
          <rect x="26" y="30" width="14" height="14" rx="3" fill="#FF94C8" opacity="0.7"/>
          <rect x="78" y="28" width="14" height="14" rx="3" fill="#FFD1E8" opacity="0.8"/>
          <!-- あし -->
          <rect x="30" y="92" width="16" height="14" rx="4" fill="#F2D2B6" stroke="#5A3E4C" stroke-width="3.2"/>
          <rect x="74" y="92" width="16" height="14" rx="4" fill="#F2D2B6" stroke="#5A3E4C" stroke-width="3.2"/>
          <!-- かお -->
          <rect x="34" y="42" width="52" height="40" rx="9" fill="#FFE6D0" stroke="#5A3E4C" stroke-width="3.5"/>
          <rect x="40" y="54" width="11" height="9" rx="2" fill="#FFF"/>
          <rect x="44" y="54" width="7" height="9" rx="2" fill="#463344"/>
          <rect x="69" y="54" width="11" height="9" rx="2" fill="#FFF"/>
          <rect x="69" y="54" width="7" height="9" rx="2" fill="#463344"/>
          <rect x="52" y="66" width="16" height="9" rx="3" fill="#FF92BC"/>
        </svg>`
    },
    {
      id: 'mc_cat',
      name: 'みけねこ',
      category: 'mob',
      starter: true,
      phrase: 'にゃ〜♡ おさかな ちょうだい🐱',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <rect x="28" y="20" width="16" height="18" rx="3" fill="#FFBE76" stroke="#5A3E36" stroke-width="3.5"/>
          <rect x="76" y="20" width="16" height="18" rx="3" fill="#6D534B" stroke="#5A3E36" stroke-width="3.5"/>
          <rect x="28" y="68" width="64" height="36" rx="10" fill="#FFF8EC" stroke="#5A3E36" stroke-width="3.8"/>
          <rect x="24" y="30" width="72" height="44" rx="10" fill="#FFF8EC" stroke="#5A3E36" stroke-width="3.8"/>
          <!-- 三毛ぶち -->
          <rect x="26" y="32" width="24" height="18" rx="5" fill="#FFBE76"/>
          <rect x="70" y="32" width="24" height="16" rx="5" fill="#7D6259"/>
          <!-- 目（エメラルドグリーン） -->
          <rect x="34" y="46" width="12" height="10" rx="2" fill="#58D69D" stroke="#365947" stroke-width="2"/>
          <rect x="74" y="46" width="12" height="10" rx="2" fill="#58D69D" stroke="#365947" stroke-width="2"/>
          <rect x="38" y="48" width="4" height="6" fill="#223D30"/>
          <rect x="78" y="48" width="4" height="6" fill="#223D30"/>
          <rect x="54" y="56" width="12" height="7" rx="3" fill="#FF8FB8"/>
        </svg>`
    },
    {
      id: 'mc_bee',
      name: 'ミツバチ',
      category: 'mob',
      starter: false,
      phrase: 'ぶんぶ〜ん🍯 おはな だいすき🐝',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- はね -->
          <rect x="28" y="14" width="28" height="22" rx="8" fill="#E0F7FF" stroke="#4A4A6A" stroke-width="3" opacity="0.9"/>
          <rect x="64" y="14" width="28" height="22" rx="8" fill="#E0F7FF" stroke="#4A4A6A" stroke-width="3" opacity="0.9"/>
          <!-- ころころキューブ本体 -->
          <rect x="18" y="30" width="84" height="66" rx="16" fill="#FFE055" stroke="#4D3722" stroke-width="4"/>
          <!-- しましま -->
          <rect x="64" y="32" width="14" height="62" fill="#5E412A"/>
          <rect x="86" y="34" width="14" height="58" rx="6" fill="#5E412A"/>
          <!-- きらきら青い目 -->
          <rect x="26" y="50" width="13" height="16" rx="3" fill="#3B2B20"/>
          <rect x="28" y="52" width="5" height="6" fill="#7DD3FC"/>
          <rect x="48" y="50" width="13" height="16" rx="3" fill="#3B2B20"/>
          <rect x="50" y="52" width="5" height="6" fill="#7DD3FC"/>
          <ellipse cx="43" cy="72" rx="6" ry="3.5" fill="#FF85B3" opacity="0.6"/>
        </svg>`
    },
    {
      id: 'mc_fox',
      name: 'ちびキツネ',
      category: 'mob',
      starter: false,
      phrase: 'こんこん♪ ベリー たべたいな🦊',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <rect x="26" y="16" width="16" height="22" rx="4" fill="#FF9248" stroke="#5A331C" stroke-width="3.5"/>
          <rect x="78" y="16" width="16" height="22" rx="4" fill="#FF9248" stroke="#5A331C" stroke-width="3.5"/>
          <rect x="26" y="68" width="68" height="36" rx="12" fill="#FF9248" stroke="#5A331C" stroke-width="3.8"/>
          <rect x="22" y="30" width="76" height="44" rx="12" fill="#FFA45B" stroke="#5A331C" stroke-width="3.8"/>
          <!-- 白いほっぺ -->
          <rect x="24" y="54" width="72" height="18" rx="6" fill="#FFF7F0"/>
          <rect x="44" y="50" width="32" height="20" rx="6" fill="#FFFFFF" stroke="#5A331C" stroke-width="3"/>
          <rect x="54" y="52" width="12" height="7" rx="3" fill="#3B2820"/>
          <rect x="33" y="44" width="10" height="9" rx="2" fill="#3B2820"/>
          <rect x="77" y="44" width="10" height="9" rx="2" fill="#3B2820"/>
          <rect x="35" y="46" width="3" height="3" fill="#FFF"/>
          <rect x="79" y="46" width="3" height="3" fill="#FFF"/>
        </svg>`
    },
    {
      id: 'mc_allay',
      name: 'ちびアレイ',
      category: 'mob',
      starter: false,
      phrase: 'るるる〜♪ うたうのだいすき🧚',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- 光るはね -->
          <path d="M28 60 L6 38 L12 72 L30 74 Z" fill="#A5F3FC" stroke="#226882" stroke-width="3" stroke-linejoin="round"/>
          <path d="M92 60 L114 38 L108 72 L90 74 Z" fill="#A5F3FC" stroke="#226882" stroke-width="3" stroke-linejoin="round"/>
          <!-- ふわふわ体 -->
          <path d="M38 66 H82 L76 102 L60 94 L44 102 Z" fill="#7DD3FC" stroke="#226882" stroke-width="3.5" stroke-linejoin="round"/>
          <!-- キューブ頭 -->
          <rect x="28" y="22" width="64" height="48" rx="12" fill="#67E8F9" stroke="#226882" stroke-width="3.8"/>
          <ellipse cx="48" cy="31" rx="12" ry="4" fill="#FFF" opacity="0.6"/>
          <!-- 光る白い目 -->
          <rect x="38" y="42" width="12" height="12" rx="3" fill="#FFFFFF"/>
          <rect x="70" y="42" width="12" height="12" rx="3" fill="#FFFFFF"/>
          <!-- 持ってる音符 -->
          <text x="60" y="88" font-size="18" text-anchor="middle" fill="#FFF">♪</text>
        </svg>`
    },

    // -------- ⚔️🪑 マイクラ風アイテム＆家具 --------
    {
      id: 'mc_crafting_table',
      name: 'さぎょうだい',
      category: 'item',
      starter: true,
      phrase: 'トントン！ なにを クラフトしよう？🔨',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <rect x="18" y="20" width="84" height="84" rx="14" fill="#D9A066" stroke="#5A3921" stroke-width="4"/>
          <rect x="18" y="20" width="84" height="28" rx="10" fill="#B87A45" stroke="#5A3921" stroke-width="4"/>
          <!-- 3x3 クラフトグリッド -->
          <path d="M46 22 V46 M74 22 V46 M22 34 H98" stroke="#5A3921" stroke-width="2.5" opacity="0.7"/>
          <!-- のこぎり・ハンマー風アイコン -->
          <rect x="30" y="58" width="22" height="30" rx="5" fill="#9E6234" stroke="#5A3921" stroke-width="2.5"/>
          <rect x="66" y="58" width="22" height="30" rx="5" fill="#E8C293" stroke="#5A3921" stroke-width="2.5"/>
        </svg>`
    },
    {
      id: 'mc_chest',
      name: 'たからばこ',
      category: 'item',
      starter: true,
      phrase: 'パカッ✨ たからものが いっぱい！',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <rect x="16" y="28" width="88" height="72" rx="14" fill="#E2A45B" stroke="#5A3921" stroke-width="4"/>
          <rect x="16" y="28" width="88" height="28" rx="12" fill="#F0B973" stroke="#5A3921" stroke-width="4"/>
          <!-- 金のかぎ -->
          <rect x="52" y="46" width="16" height="22" rx="4" fill="#FFE066" stroke="#5A3921" stroke-width="3.2"/>
          <circle cx="60" cy="56" r="3" fill="#5A3921"/>
        </svg>`
    },
    {
      id: 'mc_bed',
      name: 'ピンクベッド',
      category: 'item',
      starter: true,
      phrase: 'ふかふか〜💤 おやすみなさい🛏️',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- 木のフレーム -->
          <rect x="14" y="68" width="92" height="26" rx="8" fill="#D9A066" stroke="#5A3921" stroke-width="3.8"/>
          <rect x="18" y="88" width="14" height="16" rx="4" fill="#B87A45" stroke="#5A3921" stroke-width="3"/>
          <rect x="88" y="88" width="14" height="16" rx="4" fill="#B87A45" stroke="#5A3921" stroke-width="3"/>
          <!-- まくら -->
          <rect x="18" y="40" width="32" height="30" rx="10" fill="#FFFFFF" stroke="#5A3E4C" stroke-width="3.5"/>
          <!-- ピンクおふとん -->
          <rect x="44" y="42" width="60" height="32" rx="10" fill="#FF85B3" stroke="#5A3E4C" stroke-width="3.5"/>
          <rect x="44" y="42" width="16" height="32" rx="6" fill="#FFD1E8" stroke="#5A3E4C" stroke-width="3"/>
        </svg>`
    },
    {
      id: 'mc_torch',
      name: 'たいまつ',
      category: 'item',
      starter: true,
      phrase: 'ぽかぽか あかるいね🔥',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <circle cx="60" cy="36" r="30" fill="#FFF3A0" opacity="0.55"/>
          <rect x="48" y="44" width="24" height="62" rx="6" fill="#C78A52" stroke="#5A3921" stroke-width="3.8"/>
          <rect x="44" y="24" width="32" height="26" rx="8" fill="#FF9233" stroke="#7A3600" stroke-width="3.5"/>
          <rect x="51" y="29" width="18" height="16" rx="5" fill="#FFE666"/>
        </svg>`
    },
    {
      id: 'mc_bookshelf',
      name: 'ほんだな',
      category: 'item',
      starter: true,
      phrase: '九九の ほんが ならんでるよ📚',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <rect x="16" y="18" width="88" height="86" rx="12" fill="#E3B378" stroke="#5A3921" stroke-width="4"/>
          <rect x="24" y="28" width="72" height="28" rx="4" fill="#6E472B"/>
          <rect x="24" y="64" width="72" height="28" rx="4" fill="#6E472B"/>
          <!-- カラフルな本 -->
          <rect x="28" y="32" width="12" height="24" rx="2" fill="#FF85B3"/>
          <rect x="42" y="34" width="12" height="22" rx="2" fill="#7DD3FC"/>
          <rect x="56" y="30" width="14" height="26" rx="2" fill="#FFE066"/>
          <rect x="72" y="34" width="18" height="22" rx="2" fill="#8EF0C0"/>
          <rect x="28" y="68" width="16" height="24" rx="2" fill="#C4B5FD"/>
          <rect x="46" y="70" width="14" height="22" rx="2" fill="#FF9E7D"/>
          <rect x="62" y="66" width="14" height="26" rx="2" fill="#FF85B3"/>
          <rect x="78" y="70" width="14" height="22" rx="2" fill="#7DD3FC"/>
        </svg>`
    },
    {
      id: 'mc_diamond_sword',
      name: 'ダイヤのけん',
      category: 'item',
      starter: false,
      phrase: 'シャキーン⚔️ むずかしい問題も まかせて！',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <g transform="rotate(45 60 60)">
            <!-- 刃 -->
            <rect x="50" y="12" width="20" height="62" rx="5" fill="#67E8F9" stroke="#1E5D75" stroke-width="3.8"/>
            <rect x="55" y="16" width="6" height="54" fill="#D4FAFF" opacity="0.8"/>
            <!-- つば -->
            <rect x="34" y="70" width="52" height="14" rx="5" fill="#2DD4BF" stroke="#1E5D75" stroke-width="3.5"/>
            <!-- 持ち手 -->
            <rect x="52" y="84" width="16" height="24" rx="5" fill="#C78A52" stroke="#5A3921" stroke-width="3.5"/>
          </g>
          <path d="M26 22 L28 28 L34 30 L28 32 L26 38 L24 32 L18 30 L24 28 Z" fill="#FFE066"/>
        </svg>`
    },
    {
      id: 'mc_enchant_table',
      name: 'まほうテーブル',
      category: 'item',
      starter: false,
      phrase: 'キラキラ〜📖 まほうの ちから！',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <!-- 黒曜石ベース -->
          <rect x="18" y="58" width="84" height="44" rx="12" fill="#4C366B" stroke="#251A3B" stroke-width="4"/>
          <!-- 赤いクロス -->
          <rect x="22" y="56" width="76" height="16" rx="6" fill="#FF5C8D" stroke="#251A3B" stroke-width="3.2"/>
          <!-- ダイヤ装飾 -->
          <rect x="24" y="58" width="10" height="10" rx="2" fill="#67E8F9"/>
          <rect x="86" y="58" width="10" height="10" rx="2" fill="#67E8F9"/>
          <!-- 浮いている魔法の本 -->
          <path d="M36 32 Q48 24 60 32 Q72 24 84 32 L80 50 Q70 44 60 50 Q50 44 40 50 Z" fill="#FFF5D6" stroke="#5A3E4C" stroke-width="3.2" stroke-linejoin="round"/>
          <path d="M60 32 V50" stroke="#5A3E4C" stroke-width="2.5"/>
          <path d="M60 8 L62 14 L68 16 L62 18 L60 24 L58 18 L52 16 L58 14 Z" fill="#FFE066"/>
        </svg>`
    },
    {
      id: 'mc_portal',
      name: 'ゆめゲート',
      category: 'item',
      starter: false,
      phrase: 'びゅーん🌀 べつの せかいへ いけそう！',
      svg: () => `
        <svg viewBox="0 0 120 120" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="portG" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#D8B4FE"/>
              <stop offset="50%" stop-color="#A855F7"/>
              <stop offset="100%" stop-color="#F472B6"/>
            </linearGradient>
          </defs>
          <!-- パステル黒曜石ゲート枠 -->
          <rect x="20" y="14" width="80" height="92" rx="14" fill="#4C366B" stroke="#251A3B" stroke-width="4"/>
          <!-- ゆらめく魔法のポータル中面 -->
          <rect x="34" y="28" width="52" height="64" rx="8" fill="url(#portG)"/>
          <circle cx="54" cy="48" r="7" fill="#FFF" opacity="0.45"/>
          <circle cx="68" cy="70" r="9" fill="#FFF" opacity="0.35"/>
          <path d="M60 36 L63 44 L71 47 L63 50 L60 58 L57 50 L49 47 L57 44 Z" fill="#FFE066"/>
        </svg>`
    }
  ];

  function getById(id) {
    return LIST.find((item) => item.id === id) || LIST[0];
  }

  function getStarterIds() {
    return LIST.filter((i) => i.starter).map((i) => i.id);
  }

  function getLockedList(ownedMap) {
    return LIST.filter((i) => !ownedMap[i.id]);
  }

  const imageCache = {};
  function getItemImage(id, onLoad) {
    if (imageCache[id]) return imageCache[id];
    const item = getById(id);
    const img = new Image();
    img.onload = () => {
      if (onLoad) onLoad();
    };
    img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(item.svg());
    imageCache[id] = img;
    return img;
  }

  App.CraftItems = {
    LIST,
    getById,
    getStarterIds,
    getLockedList,
    getItemImage
  };
})(window.PuniKuku);
