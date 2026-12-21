// 畫布上的介面：上方三個分頁、圖鑑／商店按鈕、金錢條（底圖已在 Art.layers，這裡只畫文字與處理點擊）
const Hud = {
  labels: { basket: '採購籃', counter: '流理台', pot: '灶台' },

  draw(scene) {
    textAlign(CENTER, CENTER); textStyle(BOLD); noStroke();
    for (const [k, r] of Object.entries(LAYOUT.tabs)) {
      fill(k === scene ? '#f0b56a' : '#e9dcc8');               // 目前分頁以橘色標示
      textSize(k === scene ? 22 : 20); text(this.labels[k], r[0] + r[2] / 2, r[1] + r[3] / 2);
    }
    const m = LAYOUT.money;
    fill('#f3e3c8'); textAlign(LEFT, CENTER); textSize(20);
    text(GameStorage.state.money, m[0] + 46, m[1] + m[3] / 2);
  },

  // 回傳被點到的按鈕：分頁名稱、'codex' 或 'shop'；沒點到回傳 null
  hit(x, y) {
    for (const [k, r] of Object.entries(LAYOUT.tabs)) if (inRect(x, y, r)) return k;
    if (inRect(x, y, LAYOUT.codex)) return 'codex';
    if (inRect(x, y, LAYOUT.shop)) return 'shop';
    return null;
  },
  press(k) {
    if (k === 'codex') return Codex.open();
    if (k === 'shop') return Shop.open(Game.current.name === 'pot' ? 'pot' : 'basket');   // 依目前場景開對應分頁
    Game.switchTo(k);
  }
};

// 紙袋：食材只顯示在紙袋開口內側（LAYOUT.bagBox）；由左到右、由上往下排，上下滑動捲動，點一下取出使用
const Bag = {
  R: 24, COLS: 7, PAD: 30,          // 食材圓半徑、每列幾個、圓心與框邊的距離
  scroll: 0, ptr: null,

  // 依 foods.js 的分類與排列順序
  items() {
    return GameStorage.state.bag.slice().sort((a, b) => FOOD.info(a.id).order - FOOD.info(b.id).order);
  },
  // 欄距平均分配框寬；列距讓框內剛好顯示兩列
  gapX() { return (LAYOUT.bagBox[2] - this.PAD * 2) / (this.COLS - 1); },
  gapY() { return LAYOUT.bagBox[3] - this.PAD * 2; },
  // 第 i 個食材的位置
  pos(i) {
    const [bx, by] = LAYOUT.bagBox, c = i % this.COLS, r = Math.floor(i / this.COLS);
    return [bx + this.PAD + c * this.gapX(), by + this.PAD + r * this.gapY() - this.scroll];
  },
  // 最下一列剛好碰到框底時為捲動上限
  maxScroll(n) { return Math.max(0, (Math.ceil(n / this.COLS) - 2) * this.gapY()); },

  draw() {
    const [bx, by, bw, bh] = LAYOUT.bagBox, list = this.items();
    noStroke(); textAlign(CENTER, CENTER); textStyle(BOLD);
    if (!list.length) { fill('#5a3a22'); textSize(13); return text('紙袋是空的', bx + bw / 2, by + bh / 2); }

    this.scroll = constrain(this.scroll, 0, this.maxScroll(list.length));
    drawingContext.save(); drawingContext.beginPath(); drawingContext.rect(bx, by, bw, bh); drawingContext.clip();   // 超出紅框的部分不畫
    list.forEach((it, i) => {
      const [x, y] = this.pos(i);
      if (y < by - this.R * 2 || y > by + bh + this.R * 2) return;
      push(); translate(x, y); FoodEntity.paint(FOOD.info(it.id), this.R); pop();
      fill('#4a2e1a'); circle(x + 18, y - 17, 18);                // 數量徽章
      fill('#f3e3c8'); textSize(10); textStyle(BOLD); textAlign(CENTER, CENTER); text(it.count, x + 18, y - 17);
    });
    drawingContext.restore();
  },

  wheel(dy) { this.scroll += dy; },                                // 滾輪捲動（範圍在 draw 時限制）
  down(x, y) { this.ptr = { y, moved: 0 }; },
  move(x, y) { const p = this.ptr; p.moved += Math.abs(y - p.y); this.scroll -= y - p.y; p.y = y; },
  // 移動距離很小才算點擊；只有框內看得到的食材能被點到
  up(x, y) {
    const p = this.ptr; this.ptr = null;
    if (p.moved > 8 || !inRect(x, y, LAYOUT.bagBox)) return;
    const it = this.items().find((_, i) => { const [ix, iy] = this.pos(i); return Math.hypot(x - ix, y - iy) <= this.R + 4; });
    if (it) Game.current.onBagPick?.(it);
  }
};
