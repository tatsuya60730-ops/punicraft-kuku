// =============================================================================
// ぷにクラ九九 — 3Dマイクラ風 ぷにぷにおへやクラフト (js/craft.js)
// =============================================================================
window.PuniKuku = window.PuniKuku || {};

(function (App) {
  function getGridSize(state) {
    return (state && state.roomSize) || 6;
  }

  function getMaxY(state) {
    const info = App.Storage.getRoomLevelInfo((state && state.perfectClears) || 0);
    return info.current.maxY;
  }

  // マイクラ風ゆめかわブロック定義
  const BLOCK_TYPES = {
    grass: {
      name: 'くさ',
      icon: '🌿',
      top: '#7CE8A8',
      left: '#C7966B',
      right: '#B07F55',
      trim: '#5ED490',
      detail: 'grass'
    },
    pink_brick: {
      name: 'ピンクレンガ',
      icon: '🧱',
      top: '#FFB3D4',
      left: '#FF91C0',
      right: '#F279AE',
      detail: 'brick'
    },
    wood: {
      name: 'ゆめウッド',
      icon: '🪵',
      top: '#F5D5A8',
      left: '#E8BE88',
      right: '#D6A86E',
      detail: 'wood'
    },
    flower: {
      name: 'おはな',
      icon: '🌸',
      top: '#8BF0B6',
      left: '#C7966B',
      right: '#B07F55',
      trim: '#69DB9A',
      detail: 'flower'
    },
    cake: {
      name: 'ケーキ',
      icon: '🎂',
      top: '#FFFFFF',
      left: '#F7D29C',
      right: '#E8BE82',
      trim: '#FFFFFF',
      detail: 'cake'
    },
    water: {
      name: 'みず',
      icon: '💧',
      top: '#8CE7FF',
      left: '#5DD4FA',
      right: '#3CC0ED',
      alpha: 0.82,
      detail: 'water'
    },
    glass: {
      name: 'ガラス',
      icon: '🪟',
      top: '#E0F7FF',
      left: '#C6EEFF',
      right: '#AEE4FF',
      alpha: 0.62,
      detail: 'glass'
    },
    amethyst: {
      name: 'アメジスト',
      icon: '🔮',
      top: '#DEC2FF',
      left: '#C49BFF',
      right: '#A978F7',
      detail: 'gem'
    },
    diamond: {
      name: 'ダイヤ',
      icon: '💎',
      top: '#A3F4FF',
      left: '#67E2FA',
      right: '#3BCEF0',
      detail: 'gem'
    },
    star_lamp: {
      name: 'ほしランプ',
      icon: '⭐',
      top: '#FFF29C',
      left: '#FFE266',
      right: '#F7CE3E',
      detail: 'lamp'
    },
    gold: {
      name: 'ゴールド',
      icon: '🪙',
      top: '#FFE680',
      left: '#F9C94E',
      right: '#E8B130',
      detail: 'gem'
    },
    // ✨ ノーミスクリア＆超プレミアム限定レアブロック
    rainbow_block: {
      name: 'にじブロック',
      icon: '🌈',
      top: '#FFB3E6',
      left: '#A5F3FC',
      right: '#D8B4FE',
      detail: 'rainbow'
    },
    heart_crystal: {
      name: 'ハートクリスタル',
      icon: '💖',
      top: '#FFC2E2',
      left: '#FF8FC8',
      right: '#F46EB2',
      alpha: 0.88,
      detail: 'heart'
    },
    ribbon_gift: {
      name: 'リボンギフト',
      icon: '🎀',
      top: '#FFF2B2',
      left: '#FFB3D4',
      right: '#F593BE',
      detail: 'ribbon'
    }
  };

  function createCraftRoom(canvas, getState, onStateChange, onToast) {
    const ctx = canvas.getContext('2d');
    let rotation = 0; // 0, 1, 2, 3 (90度ずつ回転)
    let tool = 'place'; // 'place' | 'break' | 'squish'
    let selectedItem = 'pink_brick'; // block key or 'squishy:<id>'
    let hoverTarget = null;
    let squishAnims = {}; // key: "x,y,z" -> { t: 0..1 }
    let particles = []; // { x, y, vx, vy, emoji, life }
    let animFrame = null;

    // 座標回転変換 (論理座標 <-> 表示座標)
    function toView(x, z, grid) {
      const m = grid - 1;
      if (rotation === 0) return [x, z];
      if (rotation === 1) return [z, m - x];
      if (rotation === 2) return [m - x, m - z];
      return [m - z, x];
    }

    function fromView(vx, vz, grid) {
      const m = grid - 1;
      if (rotation === 0) return [vx, vz];
      if (rotation === 1) return [m - vz, vx];
      if (rotation === 2) return [m - vx, m - vz];
      return [vz, m - vx];
    }

    // キャンバスサイズと等角投影パラメータ（6x6〜10x10に自動フィット！）
    function getMetrics() {
      const grid = getGridSize(getState());
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      const w = Math.max(260, rect.width || 480);
      const h = Math.max(260, rect.height || 360);
      if (canvas.width !== Math.round(w * dpr) || canvas.height !== Math.round(h * dpr)) {
        canvas.width = Math.round(w * dpr);
        canvas.height = Math.round(h * dpr);
      }
      const tileW = Math.min(w / (grid + 1.15), h / (grid * 0.68 + 2.5));
      const tileH = tileW * 0.5;
      const blockH = tileW * 0.55;
      const originX = w / 2;
      const originY = h * 0.45 - (grid * tileH) / 2 + blockH * 1.35;
      return { grid, dpr, w, h, tileW, tileH, blockH, originX, originY };
    }

    function isoProject(vx, y, vz, m) {
      const sx = m.originX + (vx - vz) * (m.tileW / 2);
      const sy = m.originY + (vx + vz) * (m.tileH / 2) - y * m.blockH;
      return { sx, sy };
    }

    function getBlockMap() {
      const map = new Map();
      const room = getState().room || [];
      for (const b of room) {
        map.set(`${b.x},${b.y},${b.z}`, b);
      }
      return map;
    }

    function getTopBlockAt(x, z, map) {
      const maxY = getMaxY(getState());
      for (let y = maxY; y >= 0; y--) {
        const b = map.get(`${x},${y},${z}`);
        if (b) return b;
      }
      return null;
    }

    function drawPoly(pts, fill, stroke, lineWidth = 1.4) {
      ctx.beginPath();
      ctx.moveTo(pts[0][0], pts[0][1]);
      for (let i = 1; i < pts.length; i++) {
        ctx.lineTo(pts[i][0], pts[i][1]);
      }
      ctx.closePath();
      if (fill) {
        ctx.fillStyle = fill;
        ctx.fill();
      }
      if (stroke) {
        ctx.strokeStyle = stroke;
        ctx.lineWidth = lineWidth;
        ctx.lineJoin = 'round';
        ctx.stroke();
      }
    }

    // 浮き島のベースプレートを描画
    function drawIslandBase(m) {
      const hw = m.tileW / 2;
      const hh = m.tileH / 2;
      const grid = m.grid;
      for (let vx = 0; vx < grid; vx++) {
        for (let vz = 0; vz < grid; vz++) {
          const p = isoProject(vx, 0, vz, m);
          const topPts = [
            [p.sx, p.sy],
            [p.sx + hw, p.sy + hh],
            [p.sx, p.sy + m.tileH],
            [p.sx - hw, p.sy + hh]
          ];
          const isEven = (vx + vz) % 2 === 0;
          drawPoly(topPts, isEven ? '#F5E8F7' : '#EDE0F5', 'rgba(130, 100, 150, 0.25)', 1);

          // 手前の縁に厚みをつける
          if (vz === grid - 1) {
            const leftEdge = [
              [p.sx - hw, p.sy + hh],
              [p.sx, p.sy + m.tileH],
              [p.sx, p.sy + m.tileH + m.blockH * 0.35],
              [p.sx - hw, p.sy + hh + m.blockH * 0.35]
            ];
            drawPoly(leftEdge, '#D5B8E6', 'rgba(100, 72, 120, 0.3)', 1);
          }
          if (vx === grid - 1) {
            const rightEdge = [
              [p.sx, p.sy + m.tileH],
              [p.sx + hw, p.sy + hh],
              [p.sx + hw, p.sy + hh + m.blockH * 0.35],
              [p.sx, p.sy + m.tileH + m.blockH * 0.35]
            ];
            drawPoly(rightEdge, '#C3A2DB', 'rgba(100, 72, 120, 0.3)', 1);
          }
        }
      }
    }

    // 3Dキューブブロックを描画
    function drawCube(vx, y, vz, typeKey, m, isHover) {
      const def = BLOCK_TYPES[typeKey] || BLOCK_TYPES.grass;
      const p = isoProject(vx, y + 1, vz, m);
      const hw = m.tileW / 2;
      const hh = m.tileH / 2;
      const bh = m.blockH;

      ctx.save();
      if (def.alpha) ctx.globalAlpha = def.alpha;

      const topPts = [
        [p.sx, p.sy],
        [p.sx + hw, p.sy + hh],
        [p.sx, p.sy + m.tileH],
        [p.sx - hw, p.sy + hh]
      ];
      const leftPts = [
        [p.sx - hw, p.sy + hh],
        [p.sx, p.sy + m.tileH],
        [p.sx, p.sy + m.tileH + bh],
        [p.sx - hw, p.sy + hh + bh]
      ];
      const rightPts = [
        [p.sx, p.sy + m.tileH],
        [p.sx + hw, p.sy + hh],
        [p.sx + hw, p.sy + hh + bh],
        [p.sx, p.sy + m.tileH + bh]
      ];

      const strokeColor = 'rgba(72, 48, 72, 0.32)';
      drawPoly(leftPts, def.left, strokeColor, 1.2);
      drawPoly(rightPts, def.right, strokeColor, 1.2);
      drawPoly(topPts, def.top, strokeColor, 1.2);

      // ブロックごとのマイクラ風ディテール
      if (def.detail === 'grass' || def.detail === 'flower') {
        const trimH = bh * 0.3;
        drawPoly(
          [
            [p.sx - hw, p.sy + hh],
            [p.sx, p.sy + m.tileH],
            [p.sx, p.sy + m.tileH + trimH],
            [p.sx - hw, p.sy + hh + trimH]
          ],
          def.trim,
          null
        );
        drawPoly(
          [
            [p.sx, p.sy + m.tileH],
            [p.sx + hw, p.sy + hh],
            [p.sx + hw, p.sy + hh + trimH],
            [p.sx, p.sy + m.tileH + trimH]
          ],
          '#4CC782',
          null
        );
        if (def.detail === 'flower') {
          // かわいいピクセルおはな
          const cx = p.sx;
          const cy = p.sy + hh;
          ctx.fillStyle = '#FF85B3';
          ctx.beginPath();
          ctx.arc(cx - 5, cy - 2, 4, 0, Math.PI * 2);
          ctx.arc(cx + 5, cy - 2, 4, 0, Math.PI * 2);
          ctx.arc(cx, cy - 6, 4, 0, Math.PI * 2);
          ctx.arc(cx, cy + 2, 4, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = '#FFE066';
          ctx.beginPath();
          ctx.arc(cx, cy - 2, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      } else if (def.detail === 'brick') {
        ctx.strokeStyle = 'rgba(255,255,255,0.45)';
        ctx.lineWidth = 1.2;
        ctx.beginPath();
        ctx.moveTo(p.sx - hw, p.sy + hh + bh * 0.5);
        ctx.lineTo(p.sx, p.sy + m.tileH + bh * 0.5);
        ctx.lineTo(p.sx + hw, p.sy + hh + bh * 0.5);
        ctx.stroke();
      } else if (def.detail === 'cake') {
        const trimH = bh * 0.36;
        drawPoly(
          [
            [p.sx - hw, p.sy + hh],
            [p.sx, p.sy + m.tileH],
            [p.sx, p.sy + m.tileH + trimH],
            [p.sx - hw, p.sy + hh + trimH]
          ],
          '#FFF',
          null
        );
        drawPoly(
          [
            [p.sx, p.sy + m.tileH],
            [p.sx + hw, p.sy + hh],
            [p.sx + hw, p.sy + hh + trimH],
            [p.sx, p.sy + m.tileH + trimH]
          ],
          '#FFF0F5',
          null
        );
        // いちごドット
        ctx.fillStyle = '#FF5A79';
        ctx.fillRect(p.sx - 5, p.sy + hh - 4, 6, 5);
        ctx.fillRect(p.sx + 4, p.sy + hh - 1, 5, 4);
      } else if (def.detail === 'gem' || def.detail === 'glass') {
        // キラキラハイライト
        drawPoly(
          [
            [p.sx, p.sy + hh * 0.35],
            [p.sx + hw * 0.45, p.sy + hh],
            [p.sx, p.sy + hh * 1.65],
            [p.sx - hw * 0.45, p.sy + hh]
          ],
          'rgba(255,255,255,0.42)',
          null
        );
      } else if (def.detail === 'lamp') {
        // ぽわっと光るほしランプ
        ctx.fillStyle = 'rgba(255, 240, 140, 0.35)';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy + hh + bh * 0.3, m.tileW * 0.55, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.font = `${Math.round(m.tileW * 0.34)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('★', p.sx, p.sy + hh);
      } else if (def.detail === 'water') {
        ctx.strokeStyle = 'rgba(255,255,255,0.6)';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(p.sx - hw * 0.4, p.sy + hh);
        ctx.quadraticCurveTo(p.sx, p.sy + hh - 4, p.sx + hw * 0.4, p.sy + hh);
        ctx.stroke();
      } else if (def.detail === 'rainbow') {
        // 虹色オーロラグラデ＆キラキラ星
        const rg = ctx.createLinearGradient(p.sx - hw, p.sy, p.sx + hw, p.sy + m.tileH);
        rg.addColorStop(0, '#FF9EC7');
        rg.addColorStop(0.35, '#FFE066');
        rg.addColorStop(0.7, '#7AF0C0');
        rg.addColorStop(1, '#93C5FD');
        drawPoly(topPts, rg, strokeColor, 1.2);
        ctx.fillStyle = '#FFF';
        ctx.font = `${Math.round(m.tileW * 0.3)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('✦', p.sx, p.sy + hh);
      } else if (def.detail === 'heart') {
        // 光るハートクリスタル
        ctx.fillStyle = 'rgba(255, 160, 210, 0.34)';
        ctx.beginPath();
        ctx.arc(p.sx, p.sy + hh + bh * 0.25, m.tileW * 0.52, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFF';
        ctx.font = `${Math.round(m.tileW * 0.34)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('♥', p.sx, p.sy + hh);
      } else if (def.detail === 'ribbon') {
        // リボン十字ライン
        ctx.strokeStyle = '#FFE066';
        ctx.lineWidth = 3.2;
        ctx.beginPath();
        ctx.moveTo(p.sx - hw * 0.5, p.sy + hh * 0.5);
        ctx.lineTo(p.sx + hw * 0.5, p.sy + hh * 1.5);
        ctx.moveTo(p.sx + hw * 0.5, p.sy + hh * 0.5);
        ctx.lineTo(p.sx - hw * 0.5, p.sy + hh * 1.5);
        ctx.stroke();
      }

      if (isHover) {
        drawPoly(topPts, 'rgba(255, 255, 255, 0.32)', '#FF6FA8', 2.2);
      }
      ctx.restore();
    }

    // 部屋に飾ったスクイーズ／マイクラキャラ・アイテムを描画（ぷにぷに＆バウンスアニメ対応！）
    function drawPlacedSprite(vx, y, vz, typeStr, key, m, isHover) {
      const p = isoProject(vx, y, vz, m);
      const isMc = typeStr.startsWith('mc:');
      const img = isMc
        ? App.CraftItems && App.CraftItems.getItemImage(typeStr.slice(3), () => render())
        : App.Squishies.getSquishyImage(typeStr.slice('squishy:'.length), () => render());
      const anim = squishAnims[key];
      let sx = 1;
      let sy = 1;
      if (anim) {
        const t = anim.t;
        const bounce = Math.sin(t * Math.PI * 3) * Math.exp(-t * 3.5);
        sx = 1 + bounce * 0.32;
        sy = 1 - bounce * 0.32;
      }

      const size = m.tileW * (isMc ? 0.98 : 0.92);
      const cx = p.sx;
      const baseY = p.sy + m.tileH * 0.58;

      ctx.save();
      ctx.fillStyle = 'rgba(90, 50, 80, 0.2)';
      ctx.beginPath();
      ctx.ellipse(cx, baseY, size * 0.32 * sx, size * 0.14, 0, 0, Math.PI * 2);
      ctx.fill();

      ctx.translate(cx, baseY);
      ctx.scale(sx, sy);
      if (img && img.complete) {
        ctx.drawImage(img, -size / 2, -size * 0.88, size, size);
      }
      if (isHover) {
        ctx.strokeStyle = '#FF6FA8';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(0, -size * 0.42, size * 0.44, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();
    }

    // 背景のゆめかわ空と雲
    function drawSky(m) {
      const grad = ctx.createLinearGradient(0, 0, 0, m.h);
      grad.addColorStop(0, '#E4F6FF');
      grad.addColorStop(0.55, '#FFF5FB');
      grad.addColorStop(1, '#FDE8F4');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, m.w, m.h);

      // ふわふわの雲
      ctx.fillStyle = 'rgba(255, 255, 255, 0.78)';
      const clouds = [
        [m.w * 0.16, m.h * 0.16, 26],
        [m.w * 0.82, m.h * 0.2, 22],
        [m.w * 0.24, m.h * 0.82, 18]
      ];
      for (const [cx, cy, r] of clouds) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.arc(cx + r * 0.8, cy + 2, r * 0.75, 0, Math.PI * 2);
        ctx.arc(cx - r * 0.75, cy + 4, r * 0.65, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawParticles() {
      for (const pt of particles) {
        ctx.save();
        ctx.globalAlpha = Math.max(0, pt.life);
        ctx.font = '18px sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText(pt.emoji, pt.x, pt.y);
        ctx.restore();
      }
    }

    function spawnCanvasParticles(sx, sy) {
      const emojis = ['✨', '💖', '⭐', '🌸'];
      for (let i = 0; i < 6; i++) {
        const ang = (Math.PI * 2 * i) / 6 + Math.random() * 0.4;
        particles.push({
          x: sx,
          y: sy,
          vx: Math.cos(ang) * (1.2 + Math.random() * 1.4),
          vy: Math.sin(ang) * 1.2 - 1.8,
          emoji: emojis[Math.floor(Math.random() * emojis.length)],
          life: 1
        });
      }
      startAnimLoop();
    }

    function render() {
      const m = getMetrics();
      ctx.save();
      ctx.scale(m.dpr, m.dpr);
      drawSky(m);
      drawIslandBase(m);

      const room = getState().room || [];
      // 奥から手前、下から上へソート（ペインターアルゴリズム）
      const sorted = room
        .filter((b) => b.x < m.grid && b.z < m.grid)
        .map((b) => {
          const [vx, vz] = toView(b.x, b.z, m.grid);
          return { b, vx, vz, depth: (vx + vz) * 10 + b.y };
        })
        .sort((a, c) => a.depth - c.depth);

      for (const item of sorted) {
        const { b, vx, vz } = item;
        const isHover =
          hoverTarget &&
          hoverTarget.x === b.x &&
          hoverTarget.z === b.z &&
          hoverTarget.y === b.y;
        if (b.type.startsWith('squishy:') || b.type.startsWith('mc:')) {
          drawPlacedSprite(vx, b.y, vz, b.type, `${b.x},${b.y},${b.z}`, m, isHover);
        } else {
          drawCube(vx, b.y, vz, b.type, m, isHover);
        }
      }

      // 空タイルホバー時のハイライト
      if (hoverTarget && hoverTarget.y === -1 && tool === 'place') {
        const [vx, vz] = toView(hoverTarget.x, hoverTarget.z, m.grid);
        const p = isoProject(vx, 0, vz, m);
        const hw = m.tileW / 2;
        const hh = m.tileH / 2;
        drawPoly(
          [
            [p.sx, p.sy],
            [p.sx + hw, p.sy + hh],
            [p.sx, p.sy + m.tileH],
            [p.sx - hw, p.sy + hh]
          ],
          'rgba(255, 133, 179, 0.3)',
          '#FF6FA8',
          2
        );
      }

      drawParticles();
      ctx.restore();
    }

    function startAnimLoop() {
      if (animFrame) return;
      let last = performance.now();
      function tick(now) {
        const dt = Math.min(0.05, (now - last) / 1000);
        last = now;
        let active = false;

        for (const key of Object.keys(squishAnims)) {
          squishAnims[key].t += dt * 1.9;
          if (squishAnims[key].t >= 1) {
            delete squishAnims[key];
          } else {
            active = true;
          }
        }

        for (let i = particles.length - 1; i >= 0; i--) {
          const pt = particles[i];
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.vy += 0.06;
          pt.life -= dt * 1.6;
          if (pt.life <= 0) {
            particles.splice(i, 1);
          } else {
            active = true;
          }
        }

        render();
        if (active) {
          animFrame = requestAnimationFrame(tick);
        } else {
          animFrame = null;
        }
      }
      animFrame = requestAnimationFrame(tick);
    }

    // タップ/クリック座標から一番手前のヒットブロック・タイルを判定
    function hitTest(clientX, clientY) {
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const m = getMetrics();
      const hw = m.tileW / 2;
      const hh = m.tileH / 2;
      const room = getState().room || [];

      // 手前から奥へ探索
      const sorted = room
        .filter((b) => b.x < m.grid && b.z < m.grid)
        .map((b) => {
          const [vx, vz] = toView(b.x, b.z, m.grid);
          return { b, vx, vz, depth: (vx + vz) * 10 + b.y };
        })
        .sort((a, c) => c.depth - a.depth);

      for (const item of sorted) {
        const { b, vx, vz } = item;
        if (b.type.startsWith('squishy:') || b.type.startsWith('mc:')) {
          const p = isoProject(vx, b.y, vz, m);
          const cx = p.sx;
          const cy = p.sy + m.tileH * 0.18;
          const r = m.tileW * 0.44;
          if (Math.hypot(px - cx, py - cy) <= r) {
            return { x: b.x, y: b.y, z: b.z, block: b, sx: cx, sy: cy };
          }
        } else {
          const p = isoProject(vx, b.y + 1, vz, m);
          const dx = Math.abs(px - p.sx);
          const topCenterY = p.sy + hh;
          if (dx <= hw && py >= p.sy && py <= p.sy + m.tileH + m.blockH) {
            const maxDyTop = hh * (1 - dx / hw);
            if (py >= topCenterY - maxDyTop && py <= p.sy + m.tileH + m.blockH - (dx / hw) * hh) {
              return { x: b.x, y: b.y, z: b.z, block: b, sx: p.sx, sy: topCenterY };
            }
          }
        }
      }

      // 何も乗っていないベースタイルのヒット判定
      for (let vx = m.grid - 1; vx >= 0; vx--) {
        for (let vz = m.grid - 1; vz >= 0; vz--) {
          const p = isoProject(vx, 0, vz, m);
          const dx = Math.abs(px - p.sx) / hw;
          const dy = Math.abs(py - (p.sy + hh)) / hh;
          if (dx + dy <= 1.05) {
            const [x, z] = fromView(vx, vz, m.grid);
            return { x, y: -1, z, block: null, sx: p.sx, sy: p.sy + hh };
          }
        }
      }
      return null;
    }

    function interactSprite(hit) {
      const key = `${hit.x},${hit.y},${hit.z}`;
      squishAnims[key] = { t: 0 };
      spawnCanvasParticles(hit.sx, hit.sy);
      if (hit.block.type.startsWith('mc:')) {
        if (App.Sound) App.Sound.playPop();
        const item = App.CraftItems && App.CraftItems.getById(hit.block.type.slice(3));
        if (item && onToast) onToast(`${item.name}「${item.phrase}」`);
      } else {
        if (App.Sound) App.Sound.playSquish();
        const sq = App.Squishies.getById(hit.block.type.slice('squishy:'.length));
        if (onToast) onToast(`${sq.name}「${sq.phrase}」`);
      }
      startAnimLoop();
    }

    function handleInteract(clientX, clientY) {
      const hit = hitTest(clientX, clientY);
      if (!hit) return;
      const state = getState();
      const map = getBlockMap();
      const maxY = getMaxY(state);

      if (tool === 'squish') {
        if (hit.block && (hit.block.type.startsWith('squishy:') || hit.block.type.startsWith('mc:'))) {
          interactSprite(hit);
        } else {
          if (onToast) onToast('おへやの スクイーズや キャラを タップして あそぼう！');
        }
        return;
      }

      if (tool === 'break') {
        if (!hit.block) return;
        const top = getTopBlockAt(hit.x, hit.z, map);
        if (!top) return;
        const idx = state.room.findIndex(
          (b) => b.x === top.x && b.y === top.y && b.z === top.z
        );
        if (idx >= 0) {
          state.room.splice(idx, 1);
          if (!top.type.startsWith('squishy:') && !top.type.startsWith('mc:')) {
            state.blocks[top.type] = (state.blocks[top.type] || 0) + 1;
          }
          if (App.Sound) App.Sound.playBreakBlock();
          spawnCanvasParticles(hit.sx, hit.sy);
          onStateChange();
          render();
        }
        return;
      }

      // おくモード (place): スクイーズやキャラをタップしたらそのままリアクション！
      if (hit.block && (hit.block.type.startsWith('squishy:') || hit.block.type.startsWith('mc:'))) {
        interactSprite(hit);
        return;
      }

      const top = getTopBlockAt(hit.x, hit.z, map);
      const nextY = top ? top.y + 1 : 0;
      if (nextY > maxY) {
        if (onToast) onToast(`これいじょう たかく つめないよ！（いま ${maxY}だん まで）`);
        return;
      }

      if (selectedItem.startsWith('squishy:')) {
        const sqId = selectedItem.slice('squishy:'.length);
        if (!state.ownedSquishies[sqId]) {
          if (onToast) onToast('まだ もっていない スクイーズだよ！');
          return;
        }
        state.room.push({ x: hit.x, y: nextY, z: hit.z, type: selectedItem });
        squishAnims[`${hit.x},${nextY},${hit.z}`] = { t: 0 };
        if (App.Sound) App.Sound.playSquish();
        spawnCanvasParticles(hit.sx, hit.sy - 14);
        onStateChange();
        startAnimLoop();
      } else if (selectedItem.startsWith('mc:')) {
        const mcId = selectedItem.slice(3);
        if (!state.ownedMcItems || !state.ownedMcItems[mcId]) {
          if (onToast) onToast('九九を クリアして ゲットしよう！');
          return;
        }
        state.room.push({ x: hit.x, y: nextY, z: hit.z, type: selectedItem });
        squishAnims[`${hit.x},${nextY},${hit.z}`] = { t: 0 };
        if (App.Sound) App.Sound.playPop();
        spawnCanvasParticles(hit.sx, hit.sy - 14);
        onStateChange();
        startAnimLoop();
      } else {
        const count = state.blocks[selectedItem] || 0;
        if (count <= 0) {
          if (onToast) onToast('ブロックが たりないよ！九九を あそんで ゲットしよう💎');
          return;
        }
        state.blocks[selectedItem] = count - 1;
        state.room.push({ x: hit.x, y: nextY, z: hit.z, type: selectedItem });
        if (App.Sound) App.Sound.playPlaceBlock();
        spawnCanvasParticles(hit.sx, hit.sy - 10);
        onStateChange();
        render();
      }
    }

    // しゃしんを保存（PNGダウンロード）
    function takeSnapshot() {
      render();
      const link = document.createElement('a');
      link.download = `punicraft-room-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png');
      link.click();
      if (App.Sound) App.Sound.playFanfare();
      if (onToast) onToast('おへやの しゃしんを ほぞんしたよ📸');
    }

    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      const hit = hitTest(e.clientX, e.clientY);
      const changed =
        (hit && !hoverTarget) ||
        (!hit && hoverTarget) ||
        (hit &&
          hoverTarget &&
          (hit.x !== hoverTarget.x || hit.y !== hoverTarget.y || hit.z !== hoverTarget.z));
      hoverTarget = hit;
      if (changed) render();
    });

    canvas.addEventListener('pointerleave', () => {
      if (hoverTarget) {
        hoverTarget = null;
        render();
      }
    });

    canvas.addEventListener('pointerdown', (e) => {
      if (e.button !== undefined && e.button !== 0) return;
      handleInteract(e.clientX, e.clientY);
    });

    window.addEventListener('resize', () => render());

    return {
      render,
      setTool(t) {
        tool = t;
      },
      getTool() {
        return tool;
      },
      setSelectedItem(item) {
        selectedItem = item;
        if (tool === 'break' || tool === 'squish') {
          tool = 'place';
        }
      },
      getSelectedItem() {
        return selectedItem;
      },
      rotate() {
        rotation = (rotation + 1) % 4;
        if (App.Sound) App.Sound.playPop();
        render();
      },
      resetRoom() {
        const state = getState();
        const grid = getGridSize(state);
        for (const b of state.room) {
          if (!b.type.startsWith('squishy:') && !b.type.startsWith('mc:')) {
            state.blocks[b.type] = (state.blocks[b.type] || 0) + 1;
          }
        }
        const fresh = [];
        for (let x = 0; x < grid; x++) {
          for (let z = 0; z < grid; z++) {
            fresh.push({ x, y: 0, z, type: 'grass' });
          }
        }
        state.room = fresh;
        if (App.Sound) App.Sound.playPop();
        onStateChange();
        render();
      },
      takeSnapshot
    };
  }

  App.Craft = {
    BLOCK_TYPES,
    createCraftRoom
  };
})(window.PuniKuku);
