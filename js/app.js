// =============================================================================
// ぷにクラ九九 — メインアプリコントローラ (js/app.js)
// =============================================================================
window.PuniKuku = window.PuniKuku || {};

(function (App) {
  let state = App.Storage.load();
  let currentTab = 'home';
  let selectedOrder = 'asc'; // 'asc' | 'desc' | 'random'
  let craftRoom = null;
  let craftPaletteTab = 'blocks';

  // クイズ実行中の状態
  let quiz = null;
  let toastTimer = null;
  let detachPartnerPhysics = null;
  let detachDetailPhysics = null;
  let detachGachaPhysics = null;
  let lastGachaSquishy = null;
  let currentDetailSquishyId = null;

  const $ = (id) => document.getElementById(id);

  // ================= トースト通知 =================
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2400);
  }

  // ================= 画面切り替え =================
  function switchTab(tab) {
    currentTab = tab;
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    const target = $(`screen-${tab}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-pill, .bnav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    // クイズ中だけスマホのボトムナビを隠して誤タップ防止
    const bnav = $('bottom-nav');
    bnav.classList.toggle('hidden', tab === 'quiz');

    if (tab === 'home') renderHome();
    if (tab === 'craft') {
      ensureCraftRoom();
      renderCraftPalette();
      setTimeout(() => craftRoom && craftRoom.render(), 40);
    }
    if (tab === 'collection') renderCollection();
    if (tab === 'chart') renderChart();
  }

  // ================= ヘッダー更新 =================
  function syncHeader() {
    $('gem-count').textContent = state.gems;
    $('sound-toggle-btn').textContent = state.settings.sound ? '🔊' : '🔇';
    App.Sound.setEnabled(state.settings.sound);
    App.Sound.setVoiceEnabled(state.settings.voice);
  }

  // ================= ホーム画面描画 =================
  function renderHome() {
    syncHeader();

    // マスター数＆スクイーズ数
    let mastered = 0;
    for (let a = 1; a <= 9; a++) {
      for (let b = 1; b <= 9; b++) {
        if (App.Storage.getMasteryLevel(state, a, b) >= 2) mastered++;
      }
    }
    $('home-mastered').textContent = `${mastered} / 81`;
    $('home-squishies').textContent = `${Object.keys(state.ownedSquishies).length} / ${App.Squishies.LIST.length}`;

    // パートナースクイーズ描画 & ぷにぷに物理
    const partner = App.Squishies.getById(state.partnerSquishyId);
    const wrap = $('partner-squishy');
    wrap.innerHTML = partner.svg();
    if (detachPartnerPhysics) detachPartnerPhysics();
    const cheers = [
      partner.phrase,
      'きょうも ぷにっと がんばろう♡',
      'ブロック あつめて おへや つくろう！',
      'ぷにぷに〜♪ だいすき！'
    ];
    detachPartnerPhysics = App.Squishies.attachSquishyPhysics(wrap, {
      color: partner.color,
      onSquish() {
        $('partner-speech').textContent = cheers[Math.floor(Math.random() * cheers.length)];
      }
    });

    // 入力モードボタン同期
    document.querySelectorAll('#input-mode-segmented .seg-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.input === state.settings.inputMode);
    });

    // 段別カード (1〜9のだん)
    const danGrid = $('dan-grid');
    danGrid.innerHTML = '';
    for (let d = 1; d <= 9; d++) {
      const theme = App.Kuku.DAN_THEMES[d];
      const prog = App.Storage.getDanProgress(state, d);
      const btn = document.createElement('button');
      btn.className = 'dan-card';
      btn.style.setProperty('--dan-color', theme.color);
      btn.style.setProperty('--dan-bg', theme.bg);
      btn.innerHTML = `
        <span class="dan-icon">${theme.icon}</span>
        <span class="dan-title">${theme.name}</span>
        <span class="dan-sub">${theme.sub}</span>
        <span class="dan-prog">${prog === 9 ? '👑 マスター！' : `${prog} / 9`}</span>
      `;
      btn.addEventListener('click', () => {
        App.Sound.playPop();
        startQuiz({
          mode: 'dan',
          dan: d,
          order: selectedOrder,
          title: `${theme.icon} ${theme.name}（${selectedOrder === 'asc' ? 'じゅんばん' : selectedOrder === 'desc' ? 'ぎゃく' : 'ばらばら'}）`,
          blockKey: theme.block,
          questions: App.Kuku.createDanQuestions(d, selectedOrder),
          rewardGemsBase: 18
        });
      });
      danGrid.appendChild(btn);
    }

    // 冒険コース＋にがてレスキュー
    const courseGrid = $('course-grid');
    courseGrid.innerHTML = '';

    // にがてレスキューカード
    const weakList = App.Kuku.createWeakQuestions(state.mastery, 9);
    const weakBtn = document.createElement('button');
    weakBtn.className = 'course-card';
    weakBtn.style.setProperty('--course-color', '#FF6FA8');
    weakBtn.innerHTML = `
      <div class="course-icon">💖</div>
      <div class="course-info">
        <div class="course-title">にがて レスキュー</div>
        <div class="course-desc">${weakList.length > 0 ? `まちがえた ${weakList.length}もん を たすけよう！` : 'いま にがてな 九九は ないよ✨'}</div>
      </div>
      <div class="course-reward">💎+25</div>
    `;
    weakBtn.addEventListener('click', () => {
      if (weakList.length === 0) {
        App.Sound.playPop();
        showToast('すごい！いま にがてな 九九は ゼロだよ✨');
        return;
      }
      App.Sound.playPop();
      startQuiz({
        mode: 'weak',
        title: '💖 にがて レスキュー',
        blockKey: 'pink_brick',
        questions: weakList,
        rewardGemsBase: 25
      });
    });
    courseGrid.appendChild(weakBtn);

    // 冒険コース群
    for (const c of App.Kuku.ADVENTURE_COURSES) {
      const btn = document.createElement('button');
      btn.className = 'course-card';
      btn.style.setProperty('--course-color', c.color);
      btn.innerHTML = `
        <div class="course-icon">${c.icon}</div>
        <div class="course-info">
          <div class="course-title">${c.name}</div>
          <div class="course-desc">${c.desc}</div>
        </div>
        <div class="course-reward">💎+${c.rewardGems}</div>
      `;
      btn.addEventListener('click', () => {
        App.Sound.playPop();
        startQuiz({
          mode: 'course',
          courseId: c.id,
          title: `${c.icon} ${c.name}`,
          blockKey: c.rewardBlock,
          questions: App.Kuku.createCourseQuestions(c.id),
          rewardGemsBase: c.rewardGems
        });
      });
      courseGrid.appendChild(btn);
    }
  }

  // ================= クイズ / ほりほりバトル =================
  function startQuiz(config) {
    quiz = {
      config,
      index: 0,
      combo: 0,
      maxCombo: 0,
      firstTryCorrect: 0,
      hadMistakeThisQ: false,
      locked: false,
      typed: '',
      currentChoices: []
    };
    switchTab('quiz');
    renderQuizQuestion();
  }

  function renderVisualHint(container, a, b) {
    container.innerHTML = '';
    for (let r = 1; r <= a; r++) {
      const row = document.createElement('div');
      row.className = 'hint-row';
      for (let c = 0; c < b; c++) {
        const dot = document.createElement('span');
        dot.className = 'hint-dot';
        row.appendChild(dot);
      }
      const sum = document.createElement('span');
      sum.className = 'hint-row-sum';
      sum.textContent = r * b;
      row.appendChild(sum);
      container.appendChild(row);
    }
  }

  function renderQuizQuestion() {
    if (!quiz) return;
    const q = quiz.config.questions[quiz.index];
    const total = quiz.config.questions.length;
    const theme = App.Kuku.DAN_THEMES[q.a];
    const blockDef = App.Craft.BLOCK_TYPES[quiz.config.blockKey] || App.Craft.BLOCK_TYPES[theme.block];

    quiz.hadMistakeThisQ = false;
    quiz.locked = false;
    quiz.typed = '';

    $('quiz-progress-fill').style.width = `${(quiz.index / total) * 100}%`;
    $('quiz-progress-text').textContent = `${quiz.index + 1} / ${total}`;
    $('quiz-biome-badge').textContent = quiz.config.title;
    updateComboUI();

    // ブロック見た目更新
    const voxel = $('voxel-block-visual');
    voxel.style.setProperty('--block-top', blockDef.top);
    voxel.style.setProperty('--block-side', blockDef.left);
    $('voxel-icon').textContent = blockDef.icon;

    // 数式
    $('eq-a').textContent = q.a;
    $('eq-b').textContent = q.b;
    const ansEl = $('eq-ans');
    ansEl.textContent = '？';
    ansEl.classList.remove('correct');

    // よみかたヒント
    const readingEl = $('reading-hint');
    if (state.settings.showReadingHint) {
      readingEl.textContent = App.Kuku.getQuestionReading(q.a, q.b);
      readingEl.classList.remove('hidden');
    } else {
      readingEl.classList.add('hidden');
    }

    // フィードバック＆ビジュアルヒント初期化
    const fb = $('quiz-feedback');
    fb.textContent = 'ブロックを ほって こたえよう！';
    fb.className = 'quiz-feedback';
    $('visual-hint-box').classList.add('hidden');
    $('visual-hint-title').textContent = `${q.b}こ の ブロックが ${q.a}れつ あるよ！（あわせて いくつ？）`;
    renderVisualHint($('visual-hint-rows'), q.a, q.b);

    // 音声自動読み上げ（設定ON時）
    App.Sound.speak(`${q.a} かける ${q.b} は？`);

    // 入力モードに応じたコントロール描画
    const isKeypad = state.settings.inputMode === 'keypad';
    $('choices-grid').classList.toggle('hidden', isKeypad);
    $('keypad-wrap').classList.toggle('hidden', !isKeypad);

    if (!isKeypad) {
      const choices = App.Kuku.generateChoices(q.a, q.b);
      quiz.currentChoices = choices;
      const grid = $('choices-grid');
      grid.innerHTML = '';
      choices.forEach((val, idx) => {
        const btn = document.createElement('button');
        btn.className = 'choice-btn';
        btn.innerHTML = `<span class="key-badge">${idx + 1}</span>${val}`;
        btn.addEventListener('click', () => submitAnswer(val, btn));
        grid.appendChild(btn);
      });
    }
  }

  function updateComboUI() {
    const pill = $('combo-pill');
    pill.textContent = quiz.combo >= 3 ? `🔥 ${quiz.combo}コンボ！` : `✨ ${quiz.combo}コンボ`;
    pill.classList.toggle('hot', quiz.combo >= 3);
  }

  function submitAnswer(val, clickedBtn = null) {
    if (!quiz || quiz.locked) return;
    const q = quiz.config.questions[quiz.index];
    const voxel = $('voxel-block-visual');
    const fb = $('quiz-feedback');

    if (val === q.answer) {
      quiz.locked = true;
      if (!quiz.hadMistakeThisQ) {
        quiz.firstTryCorrect++;
        quiz.combo++;
        if (quiz.combo > quiz.maxCombo) quiz.maxCombo = quiz.combo;
        if (quiz.combo > state.bestCombo) state.bestCombo = quiz.combo;
        App.Storage.recordAnswer(state, q.a, q.b, true);
      }

      App.Sound.playCorrect(Math.max(1, quiz.combo));
      App.Sound.speak(App.Kuku.getReading(q.a, q.b));

      const ansEl = $('eq-ans');
      ansEl.textContent = q.answer;
      ansEl.classList.add('correct');
      $('reading-hint').textContent = `🎵 ${App.Kuku.getReading(q.a, q.b)}！`;
      $('reading-hint').classList.remove('hidden');

      if (clickedBtn) clickedBtn.classList.add('correct');

      voxel.classList.remove('mine-hit', 'mine-wobble');
      void voxel.offsetWidth;
      voxel.classList.add('mine-hit');

      // 採掘ドロップ演出
      const loot = $('loot-pop');
      loot.textContent = quiz.combo >= 3 ? '💎+3 キラキラ！' : '💎+2 ゲット！';
      loot.classList.remove('animate');
      void loot.offsetWidth;
      loot.classList.add('animate');

      const praises = ['せいかい！ ぷにっと ゲット✨', 'やったね！ マイクラ名人！', 'すごいすごい！ キラキラ💎', 'かんぺき！ ばっちりだよ♡'];
      fb.textContent = praises[Math.floor(Math.random() * praises.length)];
      fb.className = 'quiz-feedback good';
      updateComboUI();

      // 次の問題へ
      setTimeout(() => {
        if (!quiz) return;
        quiz.index++;
        if (quiz.index >= quiz.config.questions.length) {
          finishQuiz();
        } else {
          renderQuizQuestion();
        }
      }, 880);
    } else {
      // まちがえた時（やさしく励まし＋自動でブロック図ヒントを表示）
      if (!quiz.hadMistakeThisQ) {
        App.Storage.recordAnswer(state, q.a, q.b, false);
      }
      quiz.hadMistakeThisQ = true;
      quiz.combo = 0;
      quiz.typed = '';
      if (state.settings.inputMode === 'keypad') {
        $('eq-ans').textContent = '？';
      }
      updateComboUI();
      App.Sound.playWrong();

      if (clickedBtn) clickedBtn.classList.add('wrong');
      voxel.classList.remove('mine-hit', 'mine-wobble');
      void voxel.offsetWidth;
      voxel.classList.add('mine-wobble');

      fb.textContent = 'ぷにょ〜？ おしい！ 下のブロックを かぞえて もういっかい！';
      fb.className = 'quiz-feedback try-again';
      $('visual-hint-box').classList.remove('hidden');
    }
  }

  function finishQuiz() {
    const total = quiz.config.questions.length;
    const correct = quiz.firstTryCorrect;
    const rate = Math.round((correct / total) * 100);
    const stars = rate === 100 ? '⭐⭐⭐' : rate >= 70 ? '⭐⭐' : '⭐';

    // 報酬計算（ダイヤ＋マイクラブロック）
    const gemBonus = Math.round(quiz.config.rewardGemsBase * (0.5 + 0.5 * (correct / total))) + quiz.maxCombo;
    const blockKeys = Object.keys(App.Craft.BLOCK_TYPES);
    const mainBlock = quiz.config.blockKey || blockKeys[Math.floor(Math.random() * blockKeys.length)];
    const bonusBlock = blockKeys[Math.floor(Math.random() * blockKeys.length)];
    const mainBlockQty = rate === 100 ? 4 : 3;
    const bonusBlockQty = 2;

    state.gems += gemBonus;
    state.blocks[mainBlock] = (state.blocks[mainBlock] || 0) + mainBlockQty;
    state.blocks[bonusBlock] = (state.blocks[bonusBlock] || 0) + bonusBlockQty;
    App.Storage.save(state);
    syncHeader();

    App.Sound.playFanfare();

    $('quiz-progress-fill').style.width = '100%';
    $('result-stars').textContent = stars;
    $('result-title').textContent = rate === 100 ? 'パーフェクト！ だいせいこう👑' : 'よく がんばったね！✨';
    $('result-sub').textContent = `${total}もんちゅう ${correct}もん いっぱつ せいかい！（さいだい ${quiz.maxCombo}コンボ）`;

    const mbDef = App.Craft.BLOCK_TYPES[mainBlock];
    const bbDef = App.Craft.BLOCK_TYPES[bonusBlock];
    $('reward-box').innerHTML = `
      <div class="reward-chip">💎 ダイヤ +${gemBonus}</div>
      <div class="reward-chip">${mbDef.icon} ${mbDef.name} +${mainBlockQty}</div>
      <div class="reward-chip">${bbDef.icon} ${bbDef.name} +${bonusBlockQty}</div>
    `;

    // ダイヤ30以上ならガチャボタンを目立たせる
    $('result-gacha-btn').classList.toggle('hidden', state.gems < 30);
    $('modal-result').classList.remove('hidden');
  }

  // ================= 3Dおへやクラフト =================
  function ensureCraftRoom() {
    if (craftRoom) return;
    craftRoom = App.Craft.createCraftRoom(
      $('craft-canvas'),
      () => state,
      () => {
        App.Storage.save(state);
        renderCraftPalette();
      },
      showToast
    );
  }

  function renderCraftPalette() {
    const grid = $('craft-palette-grid');
    grid.innerHTML = '';
    const selected = craftRoom ? craftRoom.getSelectedItem() : 'pink_brick';

    if (craftPaletteTab === 'blocks') {
      for (const [key, def] of Object.entries(App.Craft.BLOCK_TYPES)) {
        const count = state.blocks[key] || 0;
        const btn = document.createElement('button');
        btn.className = `palette-item${selected === key ? ' active' : ''}${count <= 0 ? ' empty' : ''}`;
        btn.innerHTML = `
          <span class="palette-item-count">${count}</span>
          <span class="palette-item-icon">${def.icon}</span>
          <span class="palette-item-name">${def.name}</span>
        `;
        btn.addEventListener('click', () => {
          ensureCraftRoom();
          craftRoom.setSelectedItem(key);
          syncCraftToolButtons();
          renderCraftPalette();
          App.Sound.playPop();
        });
        grid.appendChild(btn);
      }
    } else {
      const ownedIds = Object.keys(state.ownedSquishies);
      for (const sqId of ownedIds) {
        const sq = App.Squishies.getById(sqId);
        const itemKey = `squishy:${sqId}`;
        const btn = document.createElement('button');
        btn.className = `palette-item${selected === itemKey ? ' active' : ''}`;
        btn.innerHTML = `
          <span class="palette-item-svg">${sq.svg()}</span>
          <span class="palette-item-name">${sq.name}</span>
        `;
        btn.addEventListener('click', () => {
          ensureCraftRoom();
          craftRoom.setSelectedItem(itemKey);
          syncCraftToolButtons();
          renderCraftPalette();
          App.Sound.playSquish();
        });
        grid.appendChild(btn);
      }
    }
  }

  function syncCraftToolButtons() {
    if (!craftRoom) return;
    const t = craftRoom.getTool();
    document.querySelectorAll('.tool-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tool === t);
    });
    const tips = {
      place: 'タップして ブロックや スクイーズを つもう！',
      break: 'けしたい ブロックを タップして とろう（在庫にもどるよ）',
      squish: 'おへやの スクイーズを タップして ぷにぷにしよう💖'
    };
    $('craft-tip').textContent = tips[t] || '';
  }

  // ================= スクイーズずかん & ガチャ =================
  function renderCollection() {
    syncHeader();
    const ownedCount = Object.keys(state.ownedSquishies).length;
    $('collection-count').textContent = `${ownedCount} / ${App.Squishies.LIST.length}`;

    const grid = $('squishy-grid');
    grid.innerHTML = '';
    for (const sq of App.Squishies.LIST) {
      const owned = !!state.ownedSquishies[sq.id];
      const rar = App.Squishies.RARITIES[sq.rarity];
      const card = document.createElement('button');
      card.className = `sq-card${owned ? '' : ' locked'}`;
      card.innerHTML = `
        ${state.partnerSquishyId === sq.id ? '<span class="partner-crown" title="パートナー">⭐</span>' : ''}
        <div class="sq-thumb">${sq.svg()}</div>
        <div class="sq-name">${owned ? sq.name : '？？？'}</div>
        <span class="sq-rarity-mini" style="background:${rar.bg};color:${rar.color}">${rar.label}</span>
      `;
      if (owned) {
        card.addEventListener('click', () => openSquishyDetail(sq.id));
      } else {
        card.addEventListener('click', () => showToast('宝箱ガチャで ゲットしよう🎁'));
      }
      grid.appendChild(card);
    }
  }

  function openSquishyDetail(sqId) {
    currentDetailSquishyId = sqId;
    const sq = App.Squishies.getById(sqId);
    const rar = App.Squishies.RARITIES[sq.rarity];
    $('detail-rarity').textContent = rar.label;
    $('detail-rarity').style.background = rar.bg;
    $('detail-rarity').style.color = rar.color;
    $('detail-name').textContent = sq.name;
    $('detail-speech').textContent = sq.phrase;
    $('detail-feel').textContent = `しょっかん：${sq.feel}（さわって ぷにぷにしてね！）`;

    const wrap = $('detail-squishy-wrap');
    wrap.innerHTML = sq.svg();
    if (detachDetailPhysics) detachDetailPhysics();
    detachDetailPhysics = App.Squishies.attachSquishyPhysics(wrap, {
      color: sq.color,
      onSquish() {
        const reacts = [sq.phrase, 'ぷにゅっ♡', 'きもちいい〜♪', 'もちもち〜✨'];
        $('detail-speech').textContent = reacts[Math.floor(Math.random() * reacts.length)];
      }
    });

    $('modal-squishy').classList.remove('hidden');
    App.Sound.playSquish();
  }

  function startGachaFlow() {
    if (state.gems < 30) {
      App.Sound.playWrong();
      showToast(`ダイヤが あと ${30 - state.gems}こ たりないよ！九九であつめよう💎`);
      return;
    }
    state.gems -= 30;
    App.Storage.save(state);
    syncHeader();

    $('gacha-chest-phase').classList.remove('hidden');
    $('gacha-reveal-phase').classList.add('hidden');
    $('voxel-chest').classList.remove('shaking');
    $('modal-gacha').classList.remove('hidden');
    App.Sound.playPop();
  }

  function openGachaChest() {
    const chest = $('voxel-chest');
    if (chest.classList.contains('shaking')) return;
    chest.classList.add('shaking');
    App.Sound.playSquish();

    setTimeout(() => {
      const won = App.Squishies.rollGacha(state.ownedSquishies);
      lastGachaSquishy = won;
      const isNew = !state.ownedSquishies[won.id];
      state.ownedSquishies[won.id] = (state.ownedSquishies[won.id] || 0) + 1;

      let bonusText = 'おへやにも かざれるよ🏠';
      if (!isNew) {
        state.blocks.diamond = (state.blocks.diamond || 0) + 2;
        state.blocks.amethyst = (state.blocks.amethyst || 0) + 2;
        bonusText = 'もっていたよ！おまけで 💎ダイヤ+2 & 🔮アメジスト+2 ゲット！';
      }
      App.Storage.save(state);

      const rar = App.Squishies.RARITIES[won.rarity];
      $('gacha-rarity').textContent = rar.label;
      $('gacha-rarity').style.background = rar.bg;
      $('gacha-rarity').style.color = rar.color;
      $('gacha-new-badge').textContent = isNew ? '✨ NEW スクイーズ ゲット！ ✨' : '💖 なかよしパワーアップ！ 💖';
      $('gacha-sq-name').textContent = won.name;
      $('gacha-sq-feel').textContent = `しょっかん：${won.feel}`;
      $('gacha-bonus-note').textContent = bonusText;

      const wrap = $('gacha-squishy-preview');
      wrap.innerHTML = won.svg();
      if (detachGachaPhysics) detachGachaPhysics();
      detachGachaPhysics = App.Squishies.attachSquishyPhysics(wrap, { color: won.color });

      $('gacha-chest-phase').classList.add('hidden');
      $('gacha-reveal-phase').classList.remove('hidden');
      App.Sound.playFanfare();
      renderCollection();
      renderHome();
    }, 650);
  }

  // ================= 九九ひょう =================
  let selectedChartCell = { a: 3, b: 4 };

  function renderChart() {
    const table = $('kuku-table');
    table.innerHTML = '';

    // 左上角
    const corner = document.createElement('div');
    corner.className = 'kt-head';
    corner.textContent = '×';
    table.appendChild(corner);

    for (let b = 1; b <= 9; b++) {
      const h = document.createElement('div');
      h.className = 'kt-head';
      h.textContent = b;
      table.appendChild(h);
    }

    for (let a = 1; a <= 9; a++) {
      const rh = document.createElement('div');
      rh.className = 'kt-head';
      rh.textContent = a;
      table.appendChild(rh);

      for (let b = 1; b <= 9; b++) {
        const lv = App.Storage.getMasteryLevel(state, a, b);
        const cell = document.createElement('button');
        cell.className = `kt-cell lv${lv}${selectedChartCell.a === a && selectedChartCell.b === b ? ' selected' : ''}`;
        cell.textContent = a * b;
        cell.addEventListener('click', () => {
          selectedChartCell = { a, b };
          App.Sound.playPop();
          App.Sound.speak(App.Kuku.getReading(a, b));
          renderChart();
        });
        table.appendChild(cell);
      }
    }

    // インスペクター更新
    const { a, b } = selectedChartCell;
    $('inspector-eq').textContent = `${a} × ${b} = ${a * b}`;
    $('inspector-reading').textContent = App.Kuku.getReading(a, b);
    renderVisualHint($('inspector-blocks'), a, b);
  }

  // ================= 設定・保護者レポート =================
  function openSettings() {
    $('set-sound').checked = state.settings.sound;
    $('set-voice').checked = state.settings.voice;
    $('set-reading-hint').checked = state.settings.showReadingHint;
    $('set-input-mode').value = state.settings.inputMode;

    const acc = state.totalAnswered > 0 ? Math.round((state.totalCorrect / state.totalAnswered) * 100) : 0;
    let mastered = 0;
    for (let a = 1; a <= 9; a++) {
      for (let b = 1; b <= 9; b++) {
        if (App.Storage.getMasteryLevel(state, a, b) >= 2) mastered++;
      }
    }

    $('parent-report-grid').innerHTML = `
      <div class="report-cell"><span>といた数</span><strong>${state.totalAnswered}</strong></div>
      <div class="report-cell"><span>せいかい率</span><strong>${acc}%</strong></div>
      <div class="report-cell"><span>おぼえた九九</span><strong>${mastered}/81</strong></div>
    `;

    const weaks = App.Kuku.createWeakQuestions(state.mastery, 12);
    const chips = $('parent-weak-chips');
    if (weaks.length === 0) {
      chips.innerHTML = '<span class="weak-chip" style="background:#E6FBF1;color:#196B46">いま にがては ありません✨</span>';
    } else {
      chips.innerHTML = weaks.map((w) => `<span class="weak-chip">${w.a}×${w.b}=${w.answer}</span>`).join('');
    }

    $('modal-settings').classList.remove('hidden');
  }

  // ================= イベント紐づけ =================
  function bindEvents() {
    // ナビゲーション
    document.querySelectorAll('.nav-pill, .bnav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.Sound.playPop();
        switchTab(btn.dataset.tab);
      });
    });

    $('brand-btn').addEventListener('click', () => switchTab('home'));
    $('header-gem-btn').addEventListener('click', () => {
      switchTab('collection');
      startGachaFlow();
    });

    $('sound-toggle-btn').addEventListener('click', () => {
      state.settings.sound = !state.settings.sound;
      App.Storage.save(state);
      syncHeader();
      if (state.settings.sound) App.Sound.playPop();
    });

    $('settings-btn').addEventListener('click', openSettings);
    $('settings-close-btn').addEventListener('click', () => $('modal-settings').classList.add('hidden'));

    // ホーム：入力方式切替
    document.querySelectorAll('#input-mode-segmented .seg-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.settings.inputMode = btn.dataset.input;
        App.Storage.save(state);
        App.Sound.playPop();
        renderHome();
      });
    });

    // ホーム：出題順切替
    document.querySelectorAll('#order-pills .order-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedOrder = btn.dataset.order;
        document.querySelectorAll('#order-pills .order-pill').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        App.Sound.playPop();
      });
    });

    $('home-gacha-shortcut').addEventListener('click', () => {
      switchTab('collection');
      startGachaFlow();
    });

    // クイズ画面ボタン
    $('quiz-back-btn').addEventListener('click', () => {
      quiz = null;
      switchTab('home');
    });

    $('speak-eq-btn').addEventListener('click', () => {
      if (!quiz) return;
      const q = quiz.config.questions[quiz.index];
      const prev = state.settings.voice;
      App.Sound.setVoiceEnabled(true);
      App.Sound.speak(`${q.a} かける ${q.b} は？`);
      if (!prev) {
        setTimeout(() => App.Sound.setVoiceEnabled(false), 2000);
      }
    });

    $('toggle-visual-hint-btn').addEventListener('click', () => {
      $('visual-hint-box').classList.toggle('hidden');
      App.Sound.playPop();
    });

    // キーパッド入力
    document.querySelectorAll('.key-btn').forEach((btn) => {
      btn.addEventListener('click', () => handleKeypadInput(btn.dataset.key));
    });

    // PCキーボード対応（クイズ画面のみ）
    window.addEventListener('keydown', (e) => {
      if (currentTab !== 'quiz' || !quiz || quiz.locked) return;
      if (!$('modal-result').classList.contains('hidden')) return;

      if (state.settings.inputMode === 'choice') {
        const idx = parseInt(e.key, 10) - 1;
        if (idx >= 0 && idx < quiz.currentChoices.length) {
          const btns = $('choices-grid').querySelectorAll('.choice-btn');
          submitAnswer(quiz.currentChoices[idx], btns[idx]);
        }
      } else {
        if (e.key >= '0' && e.key <= '9') {
          handleKeypadInput(e.key);
        } else if (e.key === 'Backspace') {
          e.preventDefault();
          handleKeypadInput('del');
        } else if (e.key === 'Enter') {
          e.preventDefault();
          handleKeypadInput('ok');
        }
      }
    });

    // 結果モーダル
    $('result-gacha-btn').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      switchTab('collection');
      startGachaFlow();
    });
    $('result-retry-btn').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      if (quiz) {
        const cfg = quiz.config;
        if (cfg.mode === 'dan') cfg.questions = App.Kuku.createDanQuestions(cfg.dan, cfg.order);
        if (cfg.mode === 'course') cfg.questions = App.Kuku.createCourseQuestions(cfg.courseId);
        startQuiz(cfg);
      }
    });
    $('result-craft-btn').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      switchTab('craft');
    });
    $('result-home-btn').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      switchTab('home');
    });

    // クラフトツール
    document.querySelectorAll('.tool-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        ensureCraftRoom();
        craftRoom.setTool(btn.dataset.tool);
        syncCraftToolButtons();
        App.Sound.playPop();
      });
    });

    document.querySelectorAll('.palette-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        craftPaletteTab = btn.dataset.palette;
        document.querySelectorAll('.palette-tab').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        renderCraftPalette();
        App.Sound.playPop();
      });
    });

    $('craft-rotate-btn').addEventListener('click', () => {
      ensureCraftRoom();
      craftRoom.rotate();
    });
    $('craft-photo-btn').addEventListener('click', () => {
      ensureCraftRoom();
      craftRoom.takeSnapshot();
    });
    $('craft-reset-btn').addEventListener('click', () => {
      if (confirm('おへやの ブロックを ぜんぶ しまって そうげんに もどす？（ブロックは なくならないよ）')) {
        ensureCraftRoom();
        craftRoom.resetRoom();
        showToast('おへやを きれいに なおしたよ🌿');
      }
    });

    // ガチャ
    $('gacha-pull-btn').addEventListener('click', startGachaFlow);
    $('voxel-chest').addEventListener('click', openGachaChest);
    $('gacha-close-btn').addEventListener('click', () => $('modal-gacha').classList.add('hidden'));
    $('gacha-set-partner-btn').addEventListener('click', () => {
      if (lastGachaSquishy) {
        state.partnerSquishyId = lastGachaSquishy.id;
        App.Storage.save(state);
        showToast(`${lastGachaSquishy.name} を パートナーにしたよ⭐`);
      }
      $('modal-gacha').classList.add('hidden');
      renderHome();
      renderCollection();
    });

    // スクイーズ詳細
    $('squishy-modal-close').addEventListener('click', () => $('modal-squishy').classList.add('hidden'));
    $('detail-partner-btn').addEventListener('click', () => {
      if (currentDetailSquishyId) {
        state.partnerSquishyId = currentDetailSquishyId;
        App.Storage.save(state);
        App.Sound.playFanfare();
        showToast('ホームの パートナーに したよ⭐');
        $('modal-squishy').classList.add('hidden');
        renderCollection();
      }
    });
    $('detail-room-btn').addEventListener('click', () => {
      $('modal-squishy').classList.add('hidden');
      craftPaletteTab = 'squishies';
      document.querySelectorAll('.palette-tab').forEach((b) =>
        b.classList.toggle('active', b.dataset.palette === 'squishies')
      );
      switchTab('craft');
      ensureCraftRoom();
      craftRoom.setSelectedItem(`squishy:${currentDetailSquishyId}`);
      syncCraftToolButtons();
      renderCraftPalette();
      showToast('おきたい ばしょを タップしてね！');
    });

    // 九九ひょう読み上げ
    $('inspector-speak-btn').addEventListener('click', () => {
      const { a, b } = selectedChartCell;
      const prev = state.settings.voice;
      App.Sound.setVoiceEnabled(true);
      App.Sound.speak(App.Kuku.getReading(a, b));
      if (!prev) {
        setTimeout(() => App.Sound.setVoiceEnabled(false), 2500);
      }
    });

    // 設定変更
    $('set-sound').addEventListener('change', (e) => {
      state.settings.sound = e.target.checked;
      App.Storage.save(state);
      syncHeader();
    });
    $('set-voice').addEventListener('change', (e) => {
      state.settings.voice = e.target.checked;
      App.Storage.save(state);
      syncHeader();
      if (state.settings.voice) App.Sound.speak('ににん が し！');
    });
    $('set-reading-hint').addEventListener('change', (e) => {
      state.settings.showReadingHint = e.target.checked;
      App.Storage.save(state);
    });
    $('set-input-mode').addEventListener('change', (e) => {
      state.settings.inputMode = e.target.value;
      App.Storage.save(state);
      renderHome();
    });
    $('reset-data-btn').addEventListener('click', () => {
      if (confirm('ほんとうに 九九のきろく・スクイーズ・おへやを さいしょからにしますか？')) {
        state = App.Storage.reset();
        $('modal-settings').classList.add('hidden');
        switchTab('home');
        showToast('データを さいしょからに したよ！');
      }
    });
  }

  function handleKeypadInput(key) {
    if (!quiz || quiz.locked) return;
    if (key === 'del') {
      quiz.typed = quiz.typed.slice(0, -1);
      $('eq-ans').textContent = quiz.typed || '？';
      App.Sound.playPop();
      return;
    }
    if (key === 'ok') {
      if (!quiz.typed) return;
      submitAnswer(parseInt(quiz.typed, 10));
      return;
    }
    if (quiz.typed.length < 2) {
      quiz.typed += key;
      $('eq-ans').textContent = quiz.typed;
      App.Sound.playPop();
    }
  }

  // 起動！
  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    renderHome();
  });
})(window.PuniKuku);
