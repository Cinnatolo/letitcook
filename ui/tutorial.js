// 新手教學：以燈箱形式蓋在最上層，一步一步用「聚光燈」框出畫面上的區域並說明
// 素材沿用：卡片底（圖鑑頁本體）、種類說明框（標題）、關閉鈕（略過）、換頁箭頭（上一步）、購買按鈕（下一步）
// 第一次進入遊戲自動播放；之後可在圖鑑右下角「新手教學」重看
const Tutorial = {
  i: 0, back: 'basket', t: 0,

  // 每一步：scene 要切到的畫面、hole 要框出的區域（[x, y, w, h]，null = 不框）、標題與說明
  steps: [
    { scene: 'basket', hole: null, title: '歡迎', body: '歡迎來到 Let It Cook！\n跟著幾個步驟，認識這間小廚房吧。' },
    { scene: 'basket', hole: () => Tutorial.area(LAYOUT.basket), title: '採購籃', body: '食材會自己從採購籃長出來，放著不管還會慢慢長大、分裂。就算關掉網頁也會繼續長。' },
    { scene: 'basket', hole: () => Tutorial.area(LAYOUT.basket), title: '採收', body: '點一下食材就能收進紙袋。\n長按食材可以拖著移動。' },
    { scene: 'basket', hole: () => LAYOUT.bagBox, title: '紙袋', body: '收成的食材都放在紙袋裡，可以上下滑動或用滑鼠滾輪瀏覽。' },
    { scene: 'counter', hole: () => Tutorial.area(LAYOUT.counter), title: '流理台', body: '點紙袋裡的食材放上砧板，把兩個相同的食材拖在一起相撞，就會升級成更值錢的食材。拖回紙袋可以收回。' },
    { scene: 'pot', hole: () => [50, 392, 440, 128], title: '灶台', body: '從紙袋點選三樣食材放進鍋裡；點鍋裡的食材可以取回紙袋。' },
    { scene: 'pot', hole: () => LAYOUT.fire, title: '開火', body: '按下開火！符合食譜就會做出料理換成金錢；有些料理要用特定廚具才做得出來，湊不成食譜會變成黑暗料理。' },
    { scene: 'pot', hole: () => LAYOUT.codex, title: '圖鑑', body: '查看解鎖過的食材與料理。點未解鎖的料理，會提示需要哪些食材。' },
    { scene: 'pot', hole: () => LAYOUT.shop, title: '商店', body: '買新的採購籃容器（長出不同食材、生產更快）與廚具（提高售價、解鎖限定料理）。' },
    { scene: 'pot', hole: () => LAYOUT.money, title: '金錢', body: '這裡顯示目前擁有的金錢。' },
    { scene: 'basket', hole: null, title: '開始料理', body: '教學到這裡結束！\n想再看一次，可以到圖鑑右下角按「新手教學」。' }
  ],
  area(b) { return [b.x - 10, b.y - 30, b.w + 20, b.h + 40]; },

  // 開始教學：記下目前畫面，結束後切回來
  start() {
    this.back = Game.current.name === 'home' ? 'basket' : Game.current.name;
    this.i = 0; Lightbox.open(this); this.go(0);
  },
  go(i) {
    this.i = i; this.t = 0;
    const s = this.steps[i]; if (Game.current.name !== s.scene) Game.switchTo(s.scene);
  },
  finish() {
    Lightbox.close(); GameStorage.state.tutorialDone = true; GameStorage.save(true);
    if (Game.current.name !== this.back) Game.switchTo(this.back);
  },

  // 說明卡位置：聚光區域在上半部 → 卡片放下面；在下半部 → 放上面；沒有聚光 → 置中
  card() {
    const T = LAYOUT.box.tutor, c = T.card.slice(), h = this.steps[this.i].hole?.();
    c[1] = !h ? (CONFIG.H - c[3]) / 2 : h[1] + h[3] / 2 < CONFIG.H / 2 ? T.bottomY : T.topY;
    return c;
  },
  // 卡片上的按鈕（相對卡片定位）
  btns(c) {
    return {
      skip: [c[0] + c[2] - 64, c[1] + 14, 48, 50],
      prev: [c[0] + 30, c[1] + c[3] - 62, 40, 42],
      next: [c[0] + c[2] - 170, c[1] + c[3] - 72, 140, 58]
    };
  },

  draw() {
    this.t += Math.min(deltaTime / 1000, 0.05);
    const s = this.steps[this.i], h = s.hole?.(), c = this.card(), b = this.btns(c), ctx = drawingContext;
    push(); noStroke();
    // 聚光燈：整片壓暗，挖空要說明的區域，外框發光閃爍
    ctx.save(); ctx.fillStyle = 'rgba(20,14,8,0.72)'; ctx.beginPath(); ctx.rect(0, 0, CONFIG.W, CONFIG.H);
    if (h) ctx.roundRect ? ctx.roundRect(h[0], h[1], h[2], h[3], 16) : ctx.rect(h[0], h[1], h[2], h[3]);
    ctx.fill('evenodd'); ctx.restore();
    if (h) { noFill(); stroke(255, 214, 140, 150 + 100 * Math.sin(this.t * 4)); strokeWeight(3); rect(h[0], h[1], h[2], h[3], 16); noStroke(); }

    // 說明卡
    // 卡片：只用圖鑑頁外框那一種顏色（從素材取色），畫成單色圓角卡片
    this.color = this.color || Art.sprites.card.get(12, 300);
    fill(this.color); rect(c[0], c[1], c[2], c[3], 18);
    const L = [c[0] + 24, c[1] + 20, 146, 48];
    image(Art.sprites.label, ...L);
    image(Art.sprites.close, ...b.skip);
    fill('#f3e3c8'); textAlign(CENTER, CENTER); textStyle(BOLD); textSize(17); text(s.title, L[0] + L[2] / 2, L[1] + L[3] / 2);
    fill('#fff3dc'); textAlign(LEFT, TOP); textStyle(NORMAL); textSize(15);
    wrapText(s.body, c[0] + 34, c[1] + 86, c[2] - 68, 23, 4);
    // 上一步、頁碼、下一步
    if (this.i > 0) image(Art.sprites.prev, ...b.prev);
    fill('#f3e3c8'); textAlign(CENTER, CENTER); textStyle(BOLD); textSize(14);
    text(`${this.i + 1}/${this.steps.length}`, b.prev[0] + 80, b.prev[1] + b.prev[3] / 2);
    image(Art.sprites.shopBuy, ...b.next);
    textSize(16); text(this.i === this.steps.length - 1 ? '開始料理' : '下一步', b.next[0] + b.next[2] / 2, b.next[1] + b.next[3] / 2);
    pop();
  },

  // 所有點擊都由教學處理：右上 ✕ 略過、左箭頭上一步，其餘任何地方都是下一步
  modalTap(x, y) {
    const b = this.btns(this.card());
    if (inRect(x, y, b.skip)) this.finish();
    else if (this.i > 0 && inRect(x, y, b.prev)) this.go(this.i - 1);
    else if (this.i < this.steps.length - 1) this.go(this.i + 1);
    else this.finish();
    return true;
  },
  tap() {}
};
