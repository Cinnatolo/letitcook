// 解鎖特效：圖鑑解鎖新食材／料理時，在遊玩畫面上方（燈箱下方）顯示發光的大圖示與名稱
// 點一下畫面就關閉；同時解鎖多個時排隊，一個關掉後才換下一個（不會疊在一起）
const UnlockFX = {
  queue: [], cur: null, t: 0,
  CX: 270, CY: 420,                 // 光芒與圖示的中心
  MIN: 0.35,                        // 出現後至少顯示幾秒才能點掉（避免連點直接略過）

  push(id) { this.queue.push(id); if (!this.cur) this.next(); },
  next() { this.cur = this.queue.shift() || null; this.t = 0; },
  // 點擊：顯示夠久就換下一個；回傳 true 表示這次點擊被特效吃掉
  tap() { if (!this.cur) return false; if (this.t >= this.MIN) this.next(); return true; },

  draw(dt) {
    if (!this.cur) return;
    this.t += dt;
    const id = this.cur, it = FOOD.info(id) || DISH.byId[id]; if (!it) return this.next();
    const t = this.t, ctx = drawingContext, { CX, CY } = this;
    const fade = Math.min(1, t / 0.25);                                     // 淡入
    const grow = t < 0.45 ? easeOutBack(t / 0.45) : 1;                       // 圖示彈出
    push();
    // 1) 壓暗遊玩畫面
    noStroke(); fill(48, 40, 34, 185 * fade); rect(0, 0, width, height);

    // 2) 光芒：一圈慢慢旋轉的放射狀光束（中心亮、往外透明）
    ctx.save(); ctx.globalAlpha = fade; ctx.translate(CX, CY); ctx.rotate(t * 0.25);
    ctx.filter = 'blur(12px)';                                              // 光束邊緣柔化（不支援的瀏覽器會忽略）
    const R = 520, g = ctx.createRadialGradient(0, 0, 10, 0, 0, R);
    g.addColorStop(0, 'rgba(255,232,180,0.85)'); g.addColorStop(0.4, 'rgba(255,214,140,0.3)'); g.addColorStop(1, 'rgba(255,200,120,0)');
    ctx.fillStyle = g; ctx.beginPath();
    for (let i = 0; i < 12; i++) {                                         // 12 道粗細交錯的光束
      const a = i * Math.PI / 6, w = i % 2 ? 0.08 : 0.15;
      ctx.moveTo(0, 0); ctx.lineTo(Math.cos(a - w) * R, Math.sin(a - w) * R); ctx.lineTo(Math.cos(a + w) * R, Math.sin(a + w) * R);
    }
    ctx.fill(); ctx.filter = 'none';
    // 中心柔光
    const h = ctx.createRadialGradient(0, 0, 0, 0, 0, 200);
    h.addColorStop(0, 'rgba(255,244,214,0.9)'); h.addColorStop(1, 'rgba(255,220,160,0)');
    ctx.fillStyle = h; ctx.beginPath(); ctx.arc(0, 0, 200, 0, Math.PI * 2); ctx.fill();
    ctx.restore();

    // 3) 閃爍的小光點
    for (let i = 0; i < 14; i++) {
      const a = i * 2.4 + t * 0.3, d = 110 + (i * 37) % 120, s = 2 + (i % 3);
      fill(255, 245, 210, 255 * fade * (0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i))));
      circle(CX + Math.cos(a) * d, CY + Math.sin(a) * d, s * 2);
    }

    // 4) 主角：放大的食材／料理（有素材圖就畫圖），輕輕上下浮動
    push(); translate(CX, CY + Math.sin(t * 2) * 6); scale(grow);
    FoodEntity.paint(it, 78); pop();

    // 5) 文字
    textAlign(CENTER, CENTER); textStyle(BOLD);
    ctx.shadowColor = 'rgba(80,40,0,0.6)'; ctx.shadowBlur = 12;
    fill(255, 250, 235, 255 * fade); textSize(30); text(it.name, CX, CY + 150);
    textSize(17); fill(255, 226, 160, 255 * fade); text(DISH.byId[id] ? '解鎖新料理！' : '解鎖新食材！', CX, CY - 140);
    if (t >= this.MIN) {                                                    // 提示可以點掉（緩慢閃爍）
      textStyle(NORMAL); textSize(14); fill(255, 245, 225, 160 + 80 * Math.sin(t * 4));
      text('點擊畫面繼續' + (this.queue.length ? `（還有 ${this.queue.length} 個）` : ''), CX, CY + 200);
    }
    pop();
  }
};

// 彈出的緩動：稍微超過再回彈
function easeOutBack(x) { const c = 1.7; return 1 + (c + 1) * Math.pow(x - 1, 3) + c * Math.pow(x - 1, 2); }
