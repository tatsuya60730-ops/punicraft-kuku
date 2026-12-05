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
  let collectionTier = 'normal'; // 'miracle' | 'premium' | 'normal'
  let collectionFilter = 'all'; // 'all' | 'owned' | 'locked'
  let collectionPage = 1;
  const PAGE_SIZE = 30;

  // クイズ実行中の状態
  let quiz = null;
  let quizTimerInterval = null;
  let toastTimer = null;
  let detachPartnerPhysics = null;
  let detachDetailPhysics = null;
  let detachGachaPhysics = null;
  let lastGachaSquishy = null;
  let currentGachaKind = 'normal'; // 'normal' | 'premium'
  let currentDetailSquishyId = null;

  const $ = (id) => document.getElementById(id);

  // ================= トースト通知 & 紙吹雪演出 =================
  function showToast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add('hidden'), 2600);
  }

  function launchConfetti(count = 22) {
    const emojis = ['✨', '🌈', '💖', '👑', '🏆', '💎', '🌸', '⭐'];
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('span');
      piece.className = 'confetti-piece';
      piece.textContent = emojis[Math.floor(Math.random() * emojis.length)];
      piece.style.left = `${Math.random() * 96 + 2}vw`;
      piece.style.animationDelay = `${Math.random() * 0.45}s`;
      piece.style.setProperty('--sway', `${(Math.random() - 0.5) * 140}px`);
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 2500);
    }
  }

  // ================= クイズタイマー管理 =================
  function stopQuizTimer() {
    if (quizTimerInterval) {
      clearInterval(quizTimerInterval);
      quizTimerInterval = null;
    }
  }

  function startQuizTimer(seconds) {
    stopQuizTimer();
    const wrap = $('quiz-timer-wrap');
    if (!seconds || seconds <= 0) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    const totalMs = seconds * 1000;
    const startAt = performance.now();
    quiz.timedOutThisQ = false;

    function update() {
      if (!quiz || quiz.locked) {
        stopQuizTimer();
        return;
      }
      const elapsed = performance.now() - startAt;
      const remain = Math.max(0, totalMs - elapsed);
      const pct = (remain / totalMs) * 100;
      $('quiz-timer-fill').style.width = `${pct}%`;
      const secLeft = Math.ceil(remain / 1000);
      $('quiz-timer-text').textContent = remain > 0 ? `⏱️ あと${secLeft}びょう` : '⏱️ ゆっくりOK!';
      if (remain <= 0) {
        quiz.timedOutThisQ = true;
        stopQuizTimer();
        const fb = $('quiz-feedback');
        fb.textContent = 'じかんぎれ！ ゆっくり かんがえて こたえよう♪';
        fb.className = 'quiz-feedback try-again';
      }
    }

    update();
    quizTimerInterval = setInterval(update, 100);
  }

  // ================= 画面切り替え =================
  function switchTab(tab) {
    if (tab !== 'quiz') {
      stopQuizTimer();
      App.Sound.setBgmTrack('home');
    }
    currentTab = tab;
    document.querySelectorAll('.screen').forEach((s) => s.classList.remove('active'));
    const target = $(`screen-${tab}`);
    if (target) target.classList.add('active');

    document.querySelectorAll('.nav-pill, .bnav-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tab === tab);
    });

    // クイズ中だけスマホのボトムナビを隠して誤タップ防止
    const bnav = $('bottom-nav');
    if (bnav) bnav.classList.toggle('hidden', tab === 'quiz');

    // 画面遷移時は常に先頭へスクロール（スマホでクイズ上部が隠れるのを防止）
    window.scrollTo(0, 0);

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
    if ($('gem-count')) $('gem-count').textContent = state.gems;
    if ($('star-count')) $('star-count').textContent = state.stars || 0;

    const soundBtn = $('sound-toggle-btn');
    if (soundBtn) {
      soundBtn.textContent = state.settings.sound ? '🔊' : '🔇';
      soundBtn.classList.toggle('muted', !state.settings.sound);
    }

    const bgmBtn = $('bgm-toggle-btn');
    if (bgmBtn) {
      bgmBtn.textContent = '🎵';
      bgmBtn.classList.toggle('muted', !state.settings.bgm);
      bgmBtn.title = state.settings.bgm ? 'BGM オン（タップでオフ）' : 'BGM オフ（タップでオン）';
    }

    App.Sound.setEnabled(state.settings.sound);
    App.Sound.setBgmEnabled(state.settings.bgm);
    App.Sound.setVoiceEnabled(state.settings.voice);
  }

  // ================= ホーム画面描画 =================
  function renderHome() {
    syncHeader();

    let mastered = 0;
    for (let a = 1; a <= 9; a++) {
      for (let b = 1; b <= 9; b++) {
        if (App.Storage.getMasteryLevel(state, a, b) >= 2) mastered++;
      }
    }
    if ($('home-mastered')) $('home-mastered').textContent = `${mastered} / 81`;
    if ($('home-squishies')) $('home-squishies').textContent = `${Object.keys(state.ownedSquishies).length} / ${App.Squishies.LIST.length}`;
    if ($('home-tickets')) $('home-tickets').textContent = `${state.perfectTickets || 0}まい`;

    // パートナースクイーズ描画 & ぷにぷに物理
    const partner = App.Squishies.getById(state.partnerSquishyId);
    const wrap = $('partner-squishy');
    wrap.innerHTML = partner.svg();
    if (detachPartnerPhysics) detachPartnerPhysics();
    const cheers = [
      partner.phrase,
      'きょうも ぷにっと がんばろう♡',
      'むずかしい問題で プレミアムガチャも ひけるよ🌟',
      'ブロック あつめて おへや つくろう！'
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

    // モード別マスター称号定義
    const ORDER_META = {
      asc: { title: '⭐ じゅんばんマスター', short: 'じゅん' },
      desc: { title: '🔄 ぎゃくマスター', short: 'ぎゃく' },
      random: { title: '👑 ばらばらマスター', short: 'ばら' }
    };

    // 段別カード (1〜9のだん)
    const danGrid = $('dan-grid');
    danGrid.innerHTML = '';
    for (let d = 1; d <= 9; d++) {
      const theme = App.Kuku.DAN_THEMES[d];
      const ascSt = App.Storage.getDanOrderStatus(state, d, 'asc');
      const descSt = App.Storage.getDanOrderStatus(state, d, 'desc');
      const randSt = App.Storage.getDanOrderStatus(state, d, 'random');
      const curSt = selectedOrder === 'asc' ? ascSt : selectedOrder === 'desc' ? descSt : randSt;
      const allMastered = ascSt.master && descSt.master && randSt.master;
      const danClaimed = !!(state.claimedDanPerfect && state.claimedDanPerfect[d]);

      const btn = document.createElement('button');
      btn.className = `dan-card${allMastered ? ' dan-all-master' : ''}`;
      btn.style.setProperty('--dan-color', theme.color);
      btn.style.setProperty('--dan-bg', theme.bg);

      const trophyTag =
        d >= 3 && selectedOrder === 'random'
          ? danClaimed
            ? '<span class="dan-trophy done">🏆 ずみ</span>'
            : '<span class="dan-trophy">🏆 初回</span>'
          : allMastered
          ? '<span class="dan-trophy all-crown">🌈 全制覇</span>'
          : '';

      // いま選択中モードのステータス称号
      let curBadgeHtml = '';
      if (curSt.master) {
        curBadgeHtml = `<span class="dan-prog master-${selectedOrder}">${ORDER_META[selectedOrder].title}</span>`;
      } else if (curSt.cleared) {
        curBadgeHtml = `<span class="dan-prog cleared">✨ クリア (${curSt.best}/9)</span>`;
      } else {
        curBadgeHtml = `<span class="dan-prog pending">チャレンジ！</span>`;
      }

      // 3モード達成ピル（どれをクリア/マスターしたか一目でわかる！）
      const pillClass = (st, key) =>
        st.master ? `mode-pill master-${key}` : st.cleared ? 'mode-pill cleared' : 'mode-pill';

      btn.innerHTML = `
        ${trophyTag}
        <span class="dan-icon">${theme.icon}</span>
        <span class="dan-title">${theme.name}</span>
        <span class="dan-sub">${theme.sub}</span>
        ${curBadgeHtml}
        <div class="dan-mode-pills" aria-label="モード別クリア状況">
          <span class="${pillClass(ascSt, 'asc')}"><i class="mp-ic">${ascSt.master ? '⭐' : ascSt.cleared ? '✓' : '・'}</i><span>じゅん</span></span>
          <span class="${pillClass(descSt, 'desc')}"><i class="mp-ic">${descSt.master ? '🔄' : descSt.cleared ? '✓' : '・'}</i><span>ぎゃく</span></span>
          <span class="${pillClass(randSt, 'random')}"><i class="mp-ic">${randSt.master ? '👑' : randSt.cleared ? '✓' : '・'}</i><span>ばら</span></span>
        </div>
      `;
      btn.addEventListener('click', () => {
        App.Sound.playPop();
        startQuiz({
          mode: 'dan',
          isHard: false,
          dan: d,
          order: selectedOrder,
          title: `${theme.icon} ${theme.name}（${selectedOrder === 'asc' ? 'じゅんばん' : selectedOrder === 'desc' ? 'ぎゃく' : 'ばらばら'}）`,
          blockKey: theme.block,
          questions: App.Kuku.createDanQuestions(d, selectedOrder),
          rewardGemsBase: 18,
          rewardStarsBase: 0,
          timeLimitSec: 0
        });
      });
      danGrid.appendChild(btn);
    }

    // 冒険コース＋にがてレスキュー
    const courseGrid = $('course-grid');
    courseGrid.innerHTML = '';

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
        isHard: false,
        title: '💖 にがて レスキュー',
        blockKey: 'pink_brick',
        questions: weakList,
        rewardGemsBase: 25,
        rewardStarsBase: 0,
        timeLimitSec: 0
      });
    });
    courseGrid.appendChild(weakBtn);

    for (const c of App.Kuku.ADVENTURE_COURSES) {
      const trophyOk = c.id !== 'meadow';
      const btn = document.createElement('button');
      btn.className = 'course-card';
      btn.style.setProperty('--course-color', c.color);
      btn.innerHTML = `
        <div class="course-icon">${c.icon}</div>
        <div class="course-info">
          <div class="course-title">${c.name}</div>
          <div class="course-desc">${c.desc}</div>
        </div>
        <div class="hard-rewards">
          ${trophyOk ? '<span class="trophy-badge-mini">🏆 ノーミス対象</span>' : ''}
          <div class="course-reward">💎+${c.rewardGems}</div>
        </div>
      `;
      btn.addEventListener('click', () => {
        App.Sound.playPop();
        startQuiz({
          mode: 'course',
          isHard: false,
          courseId: c.id,
          title: `${c.icon} ${c.name}`,
          blockKey: c.rewardBlock,
          questions: App.Kuku.createCourseQuestions(c.id),
          rewardGemsBase: c.rewardGems,
          rewardStarsBase: 0,
          timeLimitSec: 0
        });
      });
      courseGrid.appendChild(btn);
    }

    // 🔥 むずかしい チャレンジコース群
    const hardGrid = $('hard-grid');
    if (hardGrid) {
      hardGrid.innerHTML = '';
      for (const hc of App.Kuku.HARD_COURSES) {
        const btn = document.createElement('button');
        btn.className = 'hard-card';
        btn.style.setProperty('--course-color', hc.color);
        btn.innerHTML = `
          <div class="course-icon">${hc.icon}</div>
          <div class="course-info">
            <span class="hard-badge">${hc.badge}</span>
            <div class="course-title">${hc.name}</div>
            <div class="course-desc">${hc.desc}</div>
          </div>
          <div class="hard-rewards">
            <span class="trophy-badge-mini">🏆+2 ノーミス</span>
            <span class="star-reward-pill">🌟+${hc.rewardStars}</span>
            <span class="course-reward">💎+${hc.rewardGems}</span>
          </div>
        `;
        btn.addEventListener('click', () => {
          App.Sound.playPop();
          startQuiz({
            mode: 'hard',
            isHard: true,
            hardCourseId: hc.id,
            title: `${hc.icon} ${hc.name}`,
            blockKey: hc.rewardBlock,
            questions: App.Kuku.createHardQuestions(hc.id),
            rewardGemsBase: hc.rewardGems,
            rewardStarsBase: hc.rewardStars,
            timeLimitSec: hc.timeLimitSec || 0
          });
        });
        hardGrid.appendChild(btn);
      }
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
      timedOutThisQ: false,
      locked: false,
      typed: '',
      currentChoices: []
    };
    switchTab('quiz');
    App.Sound.setBgmTrack(config.isHard ? 'hard' : 'quiz');
    renderQuizQuestion();
  }

  function renderVisualHint(container, a, b, q = null) {
    container.innerHTML = '';

    // 10〜12のだんは「10と いくつ」にわけて計算するヒントを表示！
    if (q && q.kind === 'super12') {
      const rem = a - 10;
      const formula = document.createElement('div');
      formula.className = 'super12-hint-formula';
      if (rem === 0) {
        formula.textContent = `💡 10 × ${b} は、${b} に「0」を つけると かんたん！`;
      } else {
        formula.textContent = `💡 (10 × ${b} ＝ ${10 * b}) ＋ (${rem} × ${b} ＝ ${rem * b}) ＝ ？`;
      }
      container.appendChild(formula);
      return;
    }

    // 虫くい九九ヒント
    if (q && q.kind === 'mushikui') {
      const formula = document.createElement('div');
      formula.className = 'super12-hint-formula';
      if (q.blank === 'a') {
        formula.textContent = `💡 ぜんぶで ${q.product}こ！ ${q.b}こずつ わけると なんれつ かな？`;
      } else {
        formula.textContent = `💡 ${q.a}のだんで こたえが ${q.product} になるのは どれかな？`;
      }
      container.appendChild(formula);
    }

    const rows = Math.min(a, 9);
    const cols = Math.min(b, 9);
    for (let r = 1; r <= rows; r++) {
      const row = document.createElement('div');
      row.className = 'hint-row';
      for (let c = 0; c < cols; c++) {
        const dot = document.createElement('span');
        dot.className = 'hint-dot';
        row.appendChild(dot);
      }
      const sum = document.createElement('span');
      sum.className = 'hint-row-sum';
      sum.textContent = r * cols;
      row.appendChild(sum);
      container.appendChild(row);
    }
  }

  function renderEquationUI(q, solved = false) {
    const eqWrap = $('equation-text');
    if (q.kind === 'mushikui') {
      const aHtml =
        q.blank === 'a'
          ? `<span class="eq-blank-slot${solved ? ' correct' : ''}" id="eq-ans">${solved ? q.a : '？'}</span>`
          : `<span>${q.a}</span>`;
      const bHtml =
        q.blank === 'b'
          ? `<span class="eq-blank-slot${solved ? ' correct' : ''}" id="eq-ans">${solved ? q.b : '？'}</span>`
          : `<span>${q.b}</span>`;
      eqWrap.innerHTML = `${aHtml}<span class="eq-op">×</span>${bHtml}<span class="eq-op">=</span><span>${q.product}</span>`;
    } else {
      eqWrap.innerHTML = `
        <span id="eq-a">${q.a}</span>
        <span class="eq-op">×</span>
        <span id="eq-b">${q.b}</span>
        <span class="eq-op">=</span>
        <span class="eq-ans${solved ? ' correct' : ''}" id="eq-ans">${solved ? q.answer : '？'}</span>
      `;
    }
  }

  function renderQuizQuestion() {
    if (!quiz) return;
    const q = quiz.config.questions[quiz.index];
    const total = quiz.config.questions.length;
    const theme = App.Kuku.DAN_THEMES[Math.min(q.a, 9)] || App.Kuku.DAN_THEMES[9];
    const blockDef = App.Craft.BLOCK_TYPES[quiz.config.blockKey] || App.Craft.BLOCK_TYPES[theme.block];

    quiz.hadMistakeThisQ = false;
    quiz.timedOutThisQ = false;
    quiz.locked = false;
    quiz.typed = '';

    $('quiz-stage-card').classList.toggle('hard-mode', !!quiz.config.isHard);
    $('quiz-progress-fill').style.width = `${(quiz.index / total) * 100}%`;
    $('quiz-progress-text').textContent = `${quiz.index + 1} / ${total}`;
    $('quiz-biome-badge').textContent = quiz.config.title;
    updateComboUI();

    // タイマー開始（スピードモードのみ）
    startQuizTimer(quiz.config.timeLimitSec);

    // ブロック見た目更新
    const voxel = $('voxel-block-visual');
    voxel.style.setProperty('--block-top', blockDef.top);
    voxel.style.setProperty('--block-side', blockDef.left);
    $('voxel-icon').textContent = q.kind === 'mushikui' ? '❓' : blockDef.icon;

    // 数式描画
    renderEquationUI(q, false);

    // よみかたヒント
    const readingEl = $('reading-hint');
    if (q.kind === 'mushikui') {
      readingEl.textContent = q.blank === 'a' ? `なに かける ${q.b} が ${q.product}？` : `${q.a} かける なに が ${q.product}？`;
      readingEl.classList.remove('hidden');
    } else if (q.kind === 'super12') {
      readingEl.textContent = `${q.a} かける ${q.b} は …？`;
      readingEl.classList.remove('hidden');
    } else if (state.settings.showReadingHint) {
      readingEl.textContent = App.Kuku.getQuestionReading(q.a, q.b);
      readingEl.classList.remove('hidden');
    } else {
      readingEl.classList.add('hidden');
    }

    // フィードバック＆ビジュアルヒント初期化
    const fb = $('quiz-feedback');
    fb.textContent = quiz.config.isHard
      ? '🔥 むずかしいブロックを ほりあてよう！'
      : 'ブロックを ほって こたえよう！';
    fb.className = 'quiz-feedback';
    $('visual-hint-box').classList.add('hidden');

    if (q.kind === 'super12') {
      $('visual-hint-title').textContent = '10と いくつに わけて けいさんしよう！';
    } else if (q.kind === 'mushikui') {
      $('visual-hint-title').textContent = 'はてなブロックの ヒント！';
    } else {
      $('visual-hint-title').textContent = `${q.b}こ の ブロックが ${q.a}れつ あるよ！（あわせて いくつ？）`;
    }
    renderVisualHint($('visual-hint-rows'), q.a, q.b, q);

    // 音声自動読み上げ（設定ON時）
    if (q.kind === 'mushikui') {
      App.Sound.speak(q.blank === 'a' ? `しかく かける ${q.b} は ${q.product}` : `${q.a} かける しかく は ${q.product}`);
    } else {
      App.Sound.speak(`${q.a} かける ${q.b} は？`);
    }

    // 入力モードに応じたコントロール描画
    const isKeypad = state.settings.inputMode === 'keypad';
    $('choices-grid').classList.toggle('hidden', isKeypad);
    $('keypad-wrap').classList.toggle('hidden', !isKeypad);

    if (!isKeypad) {
      const choices = App.Kuku.generateChoices(q.a, q.b, q);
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
      stopQuizTimer();

      if (!quiz.hadMistakeThisQ) {
        quiz.firstTryCorrect++;
        quiz.combo++;
        if (quiz.combo > quiz.maxCombo) quiz.maxCombo = quiz.combo;
        if (quiz.combo > state.bestCombo) state.bestCombo = quiz.combo;
        App.Storage.recordAnswer(state, q.a, q.b, true);
      }

      App.Sound.playCorrect(Math.max(1, quiz.combo));
      if (q.a <= 9 && q.b <= 9) {
        App.Sound.speak(App.Kuku.getReading(q.a, q.b));
      } else {
        App.Sound.speak(`${q.a} かける ${q.b} は ${q.a * q.b}`);
      }

      renderEquationUI(q, true);
      const readingText = q.a <= 9 && q.b <= 9 ? `🎵 ${App.Kuku.getReading(q.a, q.b)}！` : `🎵 ${q.a} × ${q.b} = ${q.a * q.b}！`;
      $('reading-hint').textContent = readingText;
      $('reading-hint').classList.remove('hidden');

      if (clickedBtn) clickedBtn.classList.add('correct');

      voxel.classList.remove('mine-hit', 'mine-wobble');
      void voxel.offsetWidth;
      voxel.classList.add('mine-hit');

      // 採掘ドロップ演出
      const loot = $('loot-pop');
      loot.textContent = quiz.config.isHard ? '🌟 キラッと せいかい！' : quiz.combo >= 3 ? '💎+3 キラキラ！' : '💎+2 ゲット！';
      loot.classList.remove('animate');
      void loot.offsetWidth;
      loot.classList.add('animate');

      const praises = quiz.config.isHard
        ? ['すごい！ むずかしい問題 クリア✨', 'てんさい！！ プレミアムほし に ちかづいた🌟', 'かんぺき！ かっこいいー！！👑']
        : ['せいかい！ ぷにっと ゲット✨', 'やったね！ マイクラ名人！', 'すごいすごい！ キラキラ💎', 'かんぺき！ ばっちりだよ♡'];
      fb.textContent = praises[Math.floor(Math.random() * praises.length)];
      fb.className = 'quiz-feedback good';
      updateComboUI();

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
      if (!quiz.hadMistakeThisQ) {
        App.Storage.recordAnswer(state, q.a, q.b, false);
      }
      quiz.hadMistakeThisQ = true;
      quiz.combo = 0;
      quiz.typed = '';
      if (state.settings.inputMode === 'keypad') {
        const ansEl = $('eq-ans');
        if (ansEl) ansEl.textContent = '？';
      }
      updateComboUI();
      App.Sound.playWrong();

      if (clickedBtn) clickedBtn.classList.add('wrong');
      voxel.classList.remove('mine-hit', 'mine-wobble');
      void voxel.offsetWidth;
      voxel.classList.add('mine-wobble');

      fb.textContent = 'ぷにょ〜？ おしい！ 下のヒントを みて もういっかい！';
      fb.className = 'quiz-feedback try-again';
      $('visual-hint-box').classList.remove('hidden');
    }
  }

  // ノーミスチケット🏆・おへや拡張🏝️の対象判定（かんたんな問題ばかりでの連打を防止）
  function evaluateNoMissEligibility(cfg) {
    if (cfg.mode === 'hard') {
      return { eligible: true, tickets: 2, reason: '' };
    }
    if (cfg.mode === 'course') {
      if (cfg.courseId === 'meadow') {
        return {
          eligible: false,
          tickets: 0,
          reason: '「4のだん以上の ぼうけん」「むずかしいチャレンジ」「3〜9のだん(ばらばら初回)」の ノーミスで 🏆チケット＆おへや拡張が もらえるよ！'
        };
      }
      return { eligible: true, tickets: 1, reason: '' };
    }
    if (cfg.mode === 'dan') {
      if (cfg.dan < 3 || cfg.order !== 'random') {
        return {
          eligible: false,
          tickets: 0,
          reason: '🏆チケット＆おへや拡張は「3〜9のだん(ばらばら・初回)」「4のだん以上のぼうけん」「むずかしいチャレンジ」の ノーミスでもらえるよ！'
        };
      }
      if (state.claimedDanPerfect && state.claimedDanPerfect[cfg.dan]) {
        return {
          eligible: false,
          tickets: 0,
          reason: `${cfg.dan}のだん(ばらばら)の 🏆は ゲットずみだよ！ほかの段や ぼうけん・むずかしいチャレンジで ノーミスを めざそう✨`
        };
      }
      return { eligible: true, tickets: 1, markDan: cfg.dan, reason: '' };
    }
    return {
      eligible: false,
      tickets: 0,
      reason: '🏆チケット＆おへや拡張は「3〜9のだん(ばらばら・初回)」「4のだん以上のぼうけん」「むずかしいチャレンジ」の ノーミスでもらえるよ！'
    };
  }

  function finishQuiz() {
    stopQuizTimer();
    const total = quiz.config.questions.length;
    const correct = quiz.firstTryCorrect;
    const rate = Math.round((correct / total) * 100);
    const starsLabel = rate === 100 ? '⭐⭐⭐' : rate >= 70 ? '⭐⭐' : '⭐';

    // 報酬計算（ダイヤ＋マイクラブロック＋むずかしい問題なら🌟＋対象コースのノーミスなら🏆チケット＆おへや拡張！）
    const isNoMiss = correct === total && total > 0;
    const noMissCheck = isNoMiss ? evaluateNoMissEligibility(quiz.config) : { eligible: false, tickets: 0, reason: '' };
    const countsForNoMissReward = isNoMiss && noMissCheck.eligible;

    const gemBonus = Math.round(quiz.config.rewardGemsBase * (0.5 + 0.5 * (correct / total))) + quiz.maxCombo;
    let earnedStars = 0;
    let earnedTickets = 0;
    let miracleBlockKey = null;

    if (quiz.config.isHard) {
      const baseStars = quiz.config.rewardStarsBase || 2;
      earnedStars = rate >= 80 ? baseStars : Math.max(1, baseStars - 1);
      if (isNoMiss) earnedStars += 1;
      state.stars = (state.stars || 0) + earnedStars;
      state.hardClears = (state.hardClears || 0) + 1;
    }

    if (countsForNoMissReward) {
      earnedTickets = noMissCheck.tickets;
      state.perfectTickets = (state.perfectTickets || 0) + earnedTickets;
      state.perfectClears = (state.perfectClears || 0) + 1;
      if (noMissCheck.markDan) {
        state.claimedDanPerfect = state.claimedDanPerfect || {};
        state.claimedDanPerfect[noMissCheck.markDan] = true;
      }
      const rareBlocks = ['rainbow_block', 'heart_crystal', 'ribbon_gift'];
      miracleBlockKey = rareBlocks[Math.floor(Math.random() * rareBlocks.length)];
      state.blocks[miracleBlockKey] = (state.blocks[miracleBlockKey] || 0) + 2;
    }

    // 段別モード（じゅんばん・ぎゃく・ばらばら）ごとのマスター称号を記録
    let danMasterInfo = { newlyMastered: false, newlyAllMastered: false };
    if (quiz.config.mode === 'dan') {
      danMasterInfo = App.Storage.recordDanClear(state, quiz.config.dan, quiz.config.order, correct, total);
    }

    // 🏝️ 対象コースのノーミス回数に応じて おへやを自動拡張！
    const expandResult = App.Storage.syncRoomExpansion(state);

    // 🐾 マイクラ風キャラ・アイテムのアンロックごほうび（むずかしい問題 or 対象ノーミス or 3のだん以上のクリアで1つプレゼント！）
    let unlockedMcItem = null;
    const canUnlockMc = countsForNoMissReward || quiz.config.isHard || (quiz.config.mode === 'course' && rate >= 70) || (quiz.config.mode === 'dan' && quiz.config.dan >= 3 && rate >= 80);
    if (App.CraftItems && canUnlockMc) {
      const lockedMc = App.CraftItems.getLockedList(state.ownedMcItems || {});
      if (lockedMc.length > 0) {
        unlockedMcItem = lockedMc[Math.floor(Math.random() * lockedMc.length)];
        state.ownedMcItems = state.ownedMcItems || {};
        state.ownedMcItems[unlockedMcItem.id] = true;
      }
    }

    const normalBlockKeys = Object.keys(App.Craft.BLOCK_TYPES).filter(
      (k) => !['rainbow_block', 'heart_crystal', 'ribbon_gift'].includes(k)
    );
    const mainBlock = quiz.config.blockKey || normalBlockKeys[Math.floor(Math.random() * normalBlockKeys.length)];
    const bonusBlock = quiz.config.isHard ? 'diamond' : normalBlockKeys[Math.floor(Math.random() * normalBlockKeys.length)];
    const mainBlockQty = isNoMiss ? 4 : 3;
    const bonusBlockQty = quiz.config.isHard ? 3 : 2;

    state.gems += gemBonus;
    state.blocks[mainBlock] = (state.blocks[mainBlock] || 0) + mainBlockQty;
    state.blocks[bonusBlock] = (state.blocks[bonusBlock] || 0) + bonusBlockQty;
    App.Storage.save(state);
    syncHeader();

    if (countsForNoMissReward) {
      App.Sound.playMiracleFanfare();
      launchConfetti(26);
    } else if (quiz.config.isHard) {
      App.Sound.playLegendFanfare();
    } else {
      App.Sound.playFanfare();
    }

    $('quiz-progress-fill').style.width = '100%';
    $('result-stars').textContent = countsForNoMissReward ? '🏆🌈👑' : starsLabel;
    $('result-title').textContent = countsForNoMissReward
      ? quiz.config.isHard
        ? 'ちょうすごい！ むずかしい ノーミス！！🌈'
        : 'ノーミスクリア！！ パーフェクト🏆'
      : isNoMiss
      ? 'パーフェクト！ だいせいこう👑'
      : quiz.config.isHard
      ? 'むずかしい問題 クリア！🔥'
      : 'よく がんばったね！✨';
    $('result-sub').textContent = `${total}もんちゅう ${correct}もん いっぱつ せいかい！（さいだい ${quiz.maxCombo}コンボ）`;

    const mbDef = App.Craft.BLOCK_TYPES[mainBlock];
    const bbDef = App.Craft.BLOCK_TYPES[bonusBlock];
    const ticketChip = earnedTickets > 0
      ? `<div class="reward-chip" style="background:linear-gradient(135deg,#FCE7F3,#FEF3C7,#DBEAFE);border-color:#EC4899;color:#BE185D;">🏆 ノーミスチケット +${earnedTickets}</div>`
      : '';
    const miracleBlockChip = miracleBlockKey
      ? `<div class="reward-chip" style="background:#FFF0FA;border-color:#EC4899;color:#BE185D;">${App.Craft.BLOCK_TYPES[miracleBlockKey].icon} ${App.Craft.BLOCK_TYPES[miracleBlockKey].name} +2</div>`
      : '';
    const starChip = earnedStars > 0
      ? `<div class="reward-chip" style="background:#FEF3C7;border-color:#F59E0B;color:#92400E;">🌟 プレミアムスター +${earnedStars}</div>`
      : '';
    const expandChip = expandResult && expandResult.expanded
      ? `<div class="reward-chip" style="background:#E6FBF1;border-color:#38B37B;color:#145C3A;">🏝️ おへやが ${expandResult.newSize}×${expandResult.newSize} に ひろがったよ！</div>`
      : '';
    const mcItemChip = unlockedMcItem
      ? `<div class="reward-chip" style="background:#EAF3FF;border-color:#60A5FA;color:#1E4B87;">🐾 キャラ・アイテムGET：${unlockedMcItem.name}！</div>`
      : '';
    const orderTitleMap = {
      asc: '⭐ じゅんばんマスター',
      desc: '🔄 ぎゃくマスター',
      random: '👑 ばらばらマスター'
    };
    const masterTitleChip =
      quiz.config.mode === 'dan' && isNoMiss
        ? `<div class="reward-chip" style="background:linear-gradient(135deg,#FEF3C7,#FFE4F3);border-color:#F59E0B;color:#92400E;">${quiz.config.dan}のだん ${orderTitleMap[quiz.config.order]}${danMasterInfo.newlyMastered ? ' NEW!' : ''}</div>`
        : '';
    const allMasterChip = danMasterInfo.newlyAllMastered
      ? `<div class="reward-chip" style="background:linear-gradient(135deg,#FCE7F3,#FEF3C7,#DBEAFE);border-color:#EC4899;color:#BE185D;">🌈 ${quiz.config.dan}のだん 3モード全制覇！！</div>`
      : '';
    const infoNote = isNoMiss && !countsForNoMissReward && noMissCheck.reason
      ? `<div class="result-hint-note">💡 ${noMissCheck.reason}</div>`
      : '';

    $('reward-box').innerHTML = `
      ${allMasterChip}
      ${masterTitleChip}
      ${expandChip}
      ${ticketChip}
      ${mcItemChip}
      ${miracleBlockChip}
      ${starChip}
      <div class="reward-chip">💎 ダイヤ +${gemBonus}</div>
      <div class="reward-chip">${mbDef.icon} ${mbDef.name} +${mainBlockQty}</div>
      <div class="reward-chip">${bbDef.icon} ${bbDef.name} +${bonusBlockQty}</div>
      ${infoNote}
    `;

    // ミラクル・プレミアム・通常ガチャボタン表示制御
    if ($('result-miracle-gacha-btn')) {
      $('result-miracle-gacha-btn').classList.toggle('hidden', (state.perfectTickets || 0) < 2);
    }
    if ($('result-premium-gacha-btn')) {
      $('result-premium-gacha-btn').classList.toggle('hidden', (state.stars || 0) < 2);
    }
    if ($('result-gacha-btn')) {
      $('result-gacha-btn').classList.toggle('hidden', state.gems < 30);
    }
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

  function renderRoomExpandBar() {
    const info = App.Storage.getRoomLevelInfo(state.perfectClears || 0);
    const cur = info.current;
    const next = info.next;
    if ($('room-size-pill')) {
      $('room-size-pill').textContent = `🏝️ ${cur.grid}×${cur.grid}（Lv.${cur.level} ${cur.label}）`;
    }
    if ($('room-expand-text')) {
      if (next) {
        const remain = Math.max(1, next.minPerfect - (state.perfectClears || 0));
        $('room-expand-text').textContent = `あと ${remain}かい 対象ノーミスで ${next.grid}×${next.grid} に！（むずかしい・4のだん以上・ばらばら初回）`;
      } else {
        $('room-expand-text').textContent = '👑 MAXひろさ たっせい！ じゆうに つくろう！';
      }
    }
  }

  function renderCraftPalette() {
    renderRoomExpandBar();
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
    } else if (craftPaletteTab === 'mc' && App.CraftItems) {
      const ownedMap = state.ownedMcItems || {};
      for (const item of App.CraftItems.LIST) {
        const unlocked = !!ownedMap[item.id];
        const itemKey = `mc:${item.id}`;
        const btn = document.createElement('button');
        btn.className = `palette-item${selected === itemKey ? ' active' : ''}${unlocked ? '' : ' empty'}`;
        btn.innerHTML = `
          <span class="palette-item-svg">${item.svg()}</span>
          <span class="palette-item-name">${unlocked ? item.name : '🔒 ???'}</span>
        `;
        btn.addEventListener('click', () => {
          if (!unlocked) {
            App.Sound.playWrong();
            showToast('九九を クリアすると ゲットできるよ🐾');
            return;
          }
          ensureCraftRoom();
          craftRoom.setSelectedItem(itemKey);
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

  // ================= スクイーズずかん & ガチャ（通常930・むずかしい限定50・超プレミアム20＝全1000種） =================
  function renderCollection() {
    syncHeader();
    const normalList = App.Squishies.getNormalList();
    const premList = App.Squishies.getPremiumList();
    const mirList = App.Squishies.getMiracleList();

    const normalOwned = normalList.filter((s) => state.ownedSquishies[s.id]).length;
    const premOwned = premList.filter((s) => state.ownedSquishies[s.id]).length;
    const mirOwned = mirList.filter((s) => state.ownedSquishies[s.id]).length;
    const totalOwned = normalOwned + premOwned + mirOwned;

    if ($('collection-total-badge')) $('collection-total-badge').textContent = `ぜんぶで ${totalOwned} / ${App.Squishies.LIST.length} ゲット！`;
    if ($('collection-tickets')) $('collection-tickets').textContent = state.perfectTickets || 0;
    if ($('collection-count')) $('collection-count').textContent = `${normalOwned}/${normalList.length}`;
    if ($('premium-collection-count')) $('premium-collection-count').textContent = `${premOwned}/${premList.length}`;
    if ($('miracle-collection-count')) $('miracle-collection-count').textContent = `${mirOwned}/${mirList.length}`;

    document.querySelectorAll('#collection-tier-tabs .tier-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.tier === collectionTier);
    });

    const sourceList =
      collectionTier === 'miracle'
        ? mirList
        : collectionTier === 'premium'
        ? premList
        : normalList;

    const filtered = sourceList.filter((sq) => {
      const owned = !!state.ownedSquishies[sq.id];
      if (collectionFilter === 'owned') return owned;
      if (collectionFilter === 'locked') return !owned;
      return true;
    });

    const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
    if (collectionPage > totalPages) collectionPage = totalPages;
    if (collectionPage < 1) collectionPage = 1;

    const startIdx = (collectionPage - 1) * PAGE_SIZE;
    const pageItems = filtered.slice(startIdx, startIdx + PAGE_SIZE);

    const container = $('squishy-grid');
    if (container) {
      container.innerHTML = '';
      if (pageItems.length === 0) {
        container.innerHTML = '<div style="grid-column:1/-1;text-align:center;font-size:13px;font-weight:800;color:#856E84;padding:18px;">まだ ここには ないよ✨</div>';
      } else {
        for (const sq of pageItems) {
          const owned = !!state.ownedSquishies[sq.id];
          const rar = App.Squishies.RARITIES[sq.rarity];
          const card = document.createElement('button');
          const extraClass =
            collectionTier === 'miracle'
              ? ' miracle-card'
              : collectionTier === 'premium'
              ? ' premium-card'
              : '';
          card.className = `sq-card${extraClass}${owned ? '' : ' locked'}`;
          card.innerHTML = `
            ${state.partnerSquishyId === sq.id ? '<span class="partner-crown" title="パートナー">⭐</span>' : ''}
            <div class="sq-thumb">${sq.svg()}</div>
            <div class="sq-name">${owned ? sq.name : '？？？'}</div>
            <span class="sq-rarity-mini" style="background:${rar.bg};color:${rar.color}">${rar.label}</span>
          `;
          if (owned) {
            card.addEventListener('click', () => openSquishyDetail(sq.id));
          } else {
            card.addEventListener('click', () => {
              if (collectionTier === 'miracle') {
                showToast('🏆 ノーミス専用 超プレミアムガチャで ゲットしよう🌈');
              } else if (collectionTier === 'premium') {
                showToast('🔥 むずかしい専用 プレミアムガチャで ゲットしよう🌟');
              } else {
                showToast('宝箱ガチャで ゲットしよう🎁');
              }
            });
          }
          container.appendChild(card);
        }
      }
    }

    const pag = $('collection-pagination');
    if (pag) {
      pag.classList.toggle('hidden', totalPages <= 1);
      if ($('page-info')) $('page-info').textContent = `${collectionPage} / ${totalPages} ページ`;
      if ($('page-prev-btn')) $('page-prev-btn').disabled = collectionPage <= 1;
      if ($('page-next-btn')) $('page-next-btn').disabled = collectionPage >= totalPages;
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

  function startGachaFlow(kind = 'normal') {
    currentGachaKind = kind;
    const isPremium = kind === 'premium';
    const isMiracle = kind === 'miracle';

    if (isMiracle) {
      const tickets = state.perfectTickets || 0;
      if (tickets < 2) {
        App.Sound.playWrong();
        showToast(`🏆 ノーミスチケットが あと ${2 - tickets}まい たりないよ！ノーミスクリアを めざそう🌈`);
        return;
      }
      state.perfectTickets = tickets - 2;
    } else if (isPremium) {
      const stars = state.stars || 0;
      if (stars < 2) {
        App.Sound.playWrong();
        showToast(`プレミアムスター🌟が あと ${2 - stars}こ たりないよ！むずかしい問題に ちょうせんしよう🔥`);
        return;
      }
      state.stars = stars - 2;
    } else {
      if (state.gems < 30) {
        App.Sound.playWrong();
        showToast(`ダイヤが あと ${30 - state.gems}こ たりないよ！九九であつめよう💎`);
        return;
      }
      state.gems -= 30;
    }

    App.Storage.save(state);
    syncHeader();

    $('gacha-modal-card').classList.toggle('premium-modal', isPremium);
    $('gacha-modal-card').classList.toggle('miracle-modal', isMiracle);
    $('gacha-chest-title').textContent = isMiracle
      ? '🌈✨ 超プレミアム ミラクル宝箱 ✨🌈'
      : isPremium
      ? '👑 プレミアム限定 宝箱 ✨'
      : '✨ ぷにぷに宝箱 ✨';
    $('voxel-chest').textContent = isMiracle ? '🏆' : isPremium ? '👑' : '🎁';
    $('gacha-tap-guide').textContent = isMiracle
      ? 'にじいろトロフィー宝箱を タップして あけよう！'
      : isPremium
      ? 'おうかん宝箱を タップして あけよう！'
      : 'たからばこを タップして あけよう！';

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
      const isPremium = currentGachaKind === 'premium';
      const isMiracle = currentGachaKind === 'miracle';
      const won = isMiracle
        ? App.Squishies.rollMiracleGacha(state.ownedSquishies)
        : isPremium
        ? App.Squishies.rollPremiumGacha(state.ownedSquishies)
        : App.Squishies.rollGacha(state.ownedSquishies);

      lastGachaSquishy = won;
      const isNew = !state.ownedSquishies[won.id];
      state.ownedSquishies[won.id] = (state.ownedSquishies[won.id] || 0) + 1;

      let bonusText = 'おへやにも かざれるよ🏠';
      if (isMiracle) {
        // ミラクルガチャは毎回おまけで超レアおへやブロックもプレゼント！
        state.blocks.rainbow_block = (state.blocks.rainbow_block || 0) + 3;
        state.blocks.heart_crystal = (state.blocks.heart_crystal || 0) + 2;
        bonusText = isNew
          ? 'おまけで 🌈にじブロック+3 & 💖ハートクリスタル+2 も ゲット！'
          : '超プレミアム コンプおまけ！🌈にじブロック+3 & 💖ハートクリスタル+2 ゲット！';
      } else if (!isNew) {
        state.blocks.diamond = (state.blocks.diamond || 0) + (isPremium ? 4 : 2);
        state.blocks.star_lamp = (state.blocks.star_lamp || 0) + (isPremium ? 4 : 2);
        bonusText = isPremium
          ? 'コンプリートありがとう！おまけで 💎ダイヤ+4 & ⭐ほしランプ+4 ゲット！'
          : 'もっていたよ！おまけで 💎ダイヤ+2 & ⭐ほしランプ+2 ゲット！';
      }
      App.Storage.save(state);

      const rar = App.Squishies.RARITIES[won.rarity];
      $('gacha-rarity').textContent = rar.label;
      $('gacha-rarity').style.background = rar.bg;
      $('gacha-rarity').style.color = rar.color;
      $('gacha-new-badge').textContent = isNew
        ? isMiracle
          ? '🌈✨ 超プレミアム ゲット！！ ✨🌈'
          : isPremium
          ? '👑 プレミアム限定 ゲット！ 👑'
          : '✨ NEW スクイーズ ゲット！ ✨'
        : '💖 なかよしパワーアップ！ 💖';
      $('gacha-sq-name').textContent = won.name;
      $('gacha-sq-feel').textContent = `しょっかん：${won.feel}`;
      $('gacha-bonus-note').textContent = bonusText;

      const wrap = $('gacha-squishy-preview');
      wrap.innerHTML = won.svg();
      if (detachGachaPhysics) detachGachaPhysics();
      detachGachaPhysics = App.Squishies.attachSquishyPhysics(wrap, { color: won.color });

      $('gacha-chest-phase').classList.add('hidden');
      $('gacha-reveal-phase').classList.remove('hidden');
      if (isMiracle) {
        App.Sound.playMiracleFanfare();
        launchConfetti(30);
      } else if (isPremium) {
        App.Sound.playLegendFanfare();
      } else {
        App.Sound.playFanfare();
      }
      renderCollection();
      renderHome();
    }, 650);
  }

  // ================= 九九ひょう =================
  let selectedChartCell = { a: 3, b: 4 };

  function renderChart() {
    const table = $('kuku-table');
    table.innerHTML = '';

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

    const { a, b } = selectedChartCell;
    $('inspector-eq').textContent = `${a} × ${b} = ${a * b}`;
    $('inspector-reading').textContent = App.Kuku.getReading(a, b);
    renderVisualHint($('inspector-blocks'), a, b);
  }

  // ================= 設定・保護者レポート =================
  function openSettings() {
    if ($('set-bgm')) $('set-bgm').checked = state.settings.bgm;
    if ($('set-sound')) $('set-sound').checked = state.settings.sound;
    if ($('set-voice')) $('set-voice').checked = state.settings.voice;
    if ($('set-reading-hint')) $('set-reading-hint').checked = state.settings.showReadingHint;
    if ($('set-input-mode')) $('set-input-mode').value = state.settings.inputMode;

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
      <div class="report-cell"><span>ノーミス回数</span><strong>🏆${state.perfectClears || 0}</strong></div>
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
    document.querySelectorAll('.nav-pill, .bnav-btn').forEach((btn) => {
      btn.addEventListener('click', () => {
        App.Sound.playPop();
        switchTab(btn.dataset.tab);
      });
    });

    $('brand-btn').addEventListener('click', () => switchTab('home'));
    if ($('header-star-btn')) {
      $('header-star-btn').addEventListener('click', () => {
        switchTab('collection');
        startGachaFlow('premium');
      });
    }
    $('header-gem-btn').addEventListener('click', () => {
      switchTab('collection');
      startGachaFlow('normal');
    });

    if ($('bgm-toggle-btn')) {
      $('bgm-toggle-btn').addEventListener('click', () => {
        state.settings.bgm = !state.settings.bgm;
        App.Storage.save(state);
        App.Sound.unlockAudio();
        syncHeader();
        showToast(state.settings.bgm ? '🎵 BGM オンにしたよ！' : '🔇 BGM オフにしたよ');
      });
    }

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

    // ホーム：出題順切替（ばらばら選択時に3〜9のだんの🏆初回バッジを更新！）
    document.querySelectorAll('#order-pills .order-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedOrder = btn.dataset.order;
        document.querySelectorAll('#order-pills .order-pill').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        App.Sound.playPop();
        renderHome();
      });
    });

    $('home-gacha-shortcut').addEventListener('click', () => {
      switchTab('collection');
      startGachaFlow('normal');
    });
    if ($('home-ticket-stat')) {
      $('home-ticket-stat').addEventListener('click', () => {
        switchTab('collection');
        startGachaFlow('miracle');
      });
    }

    // クイズ画面ボタン
    $('quiz-back-btn').addEventListener('click', () => {
      stopQuizTimer();
      quiz = null;
      switchTab('home');
    });

    $('speak-eq-btn').addEventListener('click', () => {
      if (!quiz) return;
      const q = quiz.config.questions[quiz.index];
      const prev = state.settings.voice;
      App.Sound.setVoiceEnabled(true);
      if (q.kind === 'mushikui') {
        App.Sound.speak(q.blank === 'a' ? `しかく かける ${q.b} は ${q.product}` : `${q.a} かける しかく は ${q.product}`);
      } else {
        App.Sound.speak(`${q.a} かける ${q.b} は？`);
      }
      if (!prev) {
        setTimeout(() => App.Sound.setVoiceEnabled(false), 2200);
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
    if ($('result-miracle-gacha-btn')) {
      $('result-miracle-gacha-btn').addEventListener('click', () => {
        $('modal-result').classList.add('hidden');
        switchTab('collection');
        startGachaFlow('miracle');
      });
    }
    if ($('result-premium-gacha-btn')) {
      $('result-premium-gacha-btn').addEventListener('click', () => {
        $('modal-result').classList.add('hidden');
        switchTab('collection');
        startGachaFlow('premium');
      });
    }
    $('result-gacha-btn').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      switchTab('collection');
      startGachaFlow('normal');
    });
    $('result-retry-btn').addEventListener('click', () => {
      $('modal-result').classList.add('hidden');
      if (quiz) {
        const cfg = quiz.config;
        if (cfg.mode === 'dan') cfg.questions = App.Kuku.createDanQuestions(cfg.dan, cfg.order);
        if (cfg.mode === 'course') cfg.questions = App.Kuku.createCourseQuestions(cfg.courseId);
        if (cfg.mode === 'hard') cfg.questions = App.Kuku.createHardQuestions(cfg.hardCourseId);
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

    // ずかんカテゴリタブ切替
    document.querySelectorAll('#collection-tier-tabs .tier-tab').forEach((btn) => {
      btn.addEventListener('click', () => {
        collectionTier = btn.dataset.tier;
        collectionPage = 1;
        App.Sound.playPop();
        renderCollection();
      });
    });

    // ずかんフィルター切替
    document.querySelectorAll('#collection-filter-bar .filter-pill').forEach((btn) => {
      btn.addEventListener('click', () => {
        collectionFilter = btn.dataset.filter;
        collectionPage = 1;
        document.querySelectorAll('#collection-filter-bar .filter-pill').forEach((b) =>
          b.classList.toggle('active', b === btn)
        );
        App.Sound.playPop();
        renderCollection();
      });
    });

    // ページ切替
    if ($('page-prev-btn')) {
      $('page-prev-btn').addEventListener('click', () => {
        if (collectionPage > 1) {
          collectionPage--;
          App.Sound.playPop();
          renderCollection();
          window.scrollTo(0, 0);
        }
      });
    }
    if ($('page-next-btn')) {
      $('page-next-btn').addEventListener('click', () => {
        collectionPage++;
        App.Sound.playPop();
        renderCollection();
        window.scrollTo(0, 0);
      });
    }

    // ガチャ（通常・プレミアム・ミラクル）
    $('gacha-pull-btn').addEventListener('click', () => startGachaFlow('normal'));
    if ($('premium-gacha-pull-btn')) {
      $('premium-gacha-pull-btn').addEventListener('click', () => startGachaFlow('premium'));
    }
    if ($('miracle-gacha-pull-btn')) {
      $('miracle-gacha-pull-btn').addEventListener('click', () => startGachaFlow('miracle'));
    }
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
    if ($('set-bgm')) {
      $('set-bgm').addEventListener('change', (e) => {
        state.settings.bgm = e.target.checked;
        App.Storage.save(state);
        App.Sound.unlockAudio();
        syncHeader();
      });
    }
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
    if ($('force-update-btn')) {
      $('force-update-btn').addEventListener('click', () => {
        const base = window.location.href.split('?')[0];
        window.location.replace(`${base}?t=${Date.now()}`);
      });
    }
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
    const ansEl = $('eq-ans');
    const q = quiz.config.questions[quiz.index];
    const maxLen = q.answer >= 100 ? 3 : 2;
    if (key === 'del') {
      quiz.typed = quiz.typed.slice(0, -1);
      if (ansEl) ansEl.textContent = quiz.typed || '？';
      App.Sound.playPop();
      return;
    }
    if (key === 'ok') {
      if (!quiz.typed) return;
      submitAnswer(parseInt(quiz.typed, 10));
      return;
    }
    if (quiz.typed.length < maxLen) {
      quiz.typed += key;
      if (ansEl) ansEl.textContent = quiz.typed;
      App.Sound.playPop();
    }
  }

  // 起動！
  document.addEventListener('DOMContentLoaded', () => {
    bindEvents();
    renderHome();
  });
})(window.PuniKuku);
