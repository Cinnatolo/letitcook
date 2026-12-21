// 圖鑑燈箱：左分頁「食材」（依大類分頁）、右分頁「料理」（依食譜分類分頁），每頁 3×4 格
// 左右箭頭、左右滑動或滾輪換頁；點格子開啟詳細資料卡（同樣是燈箱，素材取自圖鑑／商店）
const Codex = {
  tab: 'ingredient', page: 0,
  detail: null,                     // 正在看的詳細資料編號（null = 沒開）

  // 把每個大類／料理分類切成一頁頁（每頁最多 12 格）
  pages() {
    const n = LAYOUT.box.codexCols * LAYOUT.box.codexRows, out = [];
    const groups = this.tab === 'dish'
      ? DISH.secs.map(s => [s, DISH.list.filter(d => d.sec === s).map(d => d.id)])
      : FOOD.catOrder.map(k => [FOOD.cats[k].name, FOOD.ids(k)]);
    groups.forEach(([label, ids]) => {
      const got = ids.filter(id => GameStorage.isUnlocked(id)).length;
      for (let i = 0; i < ids.length; i += n) out.push({ label: `${label} ${got}/${ids.length}`, ids: ids.slice(i, i + n) });
    });
    return out;
  },
  info(id) { return FOOD.info(id) || DISH.byId[id]; },
  open() { this.detail = null; Lightbox.open(this); },
  setTab(t) { this.tab = t; this.page = 0; },
  turn(d) { const n = this.pages().length; this.page = (this.page + d + n) % n; },
  // 第 i 格的左上角
  cellPos(i) {
    const B = LAYOUT.box, c = B.codexCell;
    return [c[0] + (i % B.codexCols) * B.codexStep[0], c[1] + Math.floor(i / B.codexCols) * B.codexStep[1]];
  },
  // 在 (x, y) 為中心畫一個項目：已解鎖畫色塊＋名稱，未解鎖畫 ？
  paintItem(id, x, y, r) {
    if (GameStorage.isUnlocked(id)) { push(); translate(x, y); FoodEntity.paint(this.info(id), r); pop(); }
    else { fill('#b8a48e'); textAlign(CENTER, CENTER); textStyle(BOLD); textSize(r * 1.05); text('？', x, y); }
  },

  draw() {
    const B = LAYOUT.box, pages = this.pages(), pg = pages[this.page] || pages[0], s = B.codexCell[2];
    image(Art.layers['codex_' + this.tab], 0, 0, width, height);
    noStroke(); textAlign(CENTER, CENTER); textStyle(BOLD);
    // 重置進度：放在燈箱外右下角的半透明暗區
    const R = B.reset; stroke('#f3e3c899'); strokeWeight(1.5); noFill(); rect(R[0], R[1], R[2], R[3], 12); noStroke();
    fill('#f3e3c8'); textSize(14); text('重置進度', R[0] + R[2] / 2, R[1] + R[3] / 2);
    // 新手教學（重看）：放在重置進度左邊，同樣式
    const U = B.tutorial; stroke('#f3e3c899'); strokeWeight(1.5); noFill(); rect(U[0], U[1], U[2], U[3], 12); noStroke();
    fill('#f3e3c8'); text('新手教學', U[0] + U[2] / 2, U[1] + U[3] / 2);
    const L = B.codexLabel; textSize(16); text(pg.label, L[0] + L[2] / 2, L[1] + L[3] / 2);
    text(`${this.page + 1}/${pages.length}`, CONFIG.W / 2, B.pageY);
    for (let i = 0; i < B.codexCols * B.codexRows; i++) {
      const [x, y] = this.cellPos(i), id = pg.ids[i];
      image(Art.sprites.codexCell, x, y, s, s);
      if (id) this.paintItem(id, x + s / 2, y + s / 2, 34);
    }
    if (this.detail) this.drawDetail();
  },

  tap(x, y) {
    const B = LAYOUT.box, t = boxTabHit(x, y);
    if (t >= 0) return this.setTab(t ? 'dish' : 'ingredient');
    if (inRect(x, y, B.prev)) return this.turn(-1);
    if (inRect(x, y, B.next)) return this.turn(1);
    const ids = (this.pages()[this.page] || {}).ids || [], s = B.codexCell[2];
    const i = ids.findIndex((_, i) => { const [cx, cy] = this.cellPos(i); return inRect(x, y, [cx, cy, s, s]); });
    if (i >= 0) this.detail = ids[i];
  },
  swipe(dx) { if (!this.detail) this.turn(dx < 0 ? 1 : -1); },
  wheel(dy) { if (!this.detail) this.turn(dy > 0 ? 1 : -1); },          // 滾輪：往下下一頁、往上上一頁
  // 燈箱外的點擊：點到「重置進度」就處理並回傳 true（不關閉燈箱）
  // 燈箱外的按鈕：重置進度、新手教學
  outside(x, y) {
    if (inRect(x, y, LAYOUT.box.reset)) { this.reset(); return true; }
    if (inRect(x, y, LAYOUT.box.tutorial)) { Tutorial.start(); return true; }
    return false;
  },
  // 詳細資料卡開著時攔截所有點擊：點關閉鈕或卡片外 → 回到格子
  modalTap(x, y) {
    if (!this.detail) return false;
    const D = LAYOUT.box.detail;
    if (inRect(x, y, D.close) || !inRect(x, y, D.card)) this.detail = null;
    return true;
  },

  // ---- 詳細資料卡 ----
  // 每列 [標題, 內文]；料理的食材組合依圖鑑解鎖狀態顯示名稱或 ？
  rows(id) {
    const ok = GameStorage.isUnlocked(id);
    if (DISH.byId[id]) {
      const d = DISH.byId[id], [main, ...alts] = d.combos;
      const ware = ['廚具', d.ware ? `只能用「${DISH.wareName(d)}」做（售價倍率較高）。` : '任何廚具都做得出來。'];
      const est = DISH.estimate(d);
      const price = ['售價', (est ? `主要組合約 ${est} 元` : '依食材計算') + `；食材升級越多次越值錢，再乘上廚具倍率。`];
      // 隱藏食譜：未解鎖時完全不給組合提示
      if (!ok && d.hidden) return [
        ['隱藏食譜', '這是一道隱藏料理，沒有任何提示。'],
        ['尚未解鎖', '多嘗試各種意想不到的組合，說不定就會做出來。']];
      // 黑暗料理：沒有固定組合
      if (d.fallback) return [
        ['做法', '三樣湊不成任何食譜的食材下鍋開火，就會變成它；用錯廚具也一樣。'],
        ['售價', `只有食材價值的 ${CONFIG.money.fallback} 倍，再乘上廚具倍率。`]];
      if (!ok) return [
        ['提示', '試著把這三樣食材一起下鍋：' + DISH.comboText(main)],
        ware,
        ['其他組合', `還有 ${alts.length} 種組合也能做出這道料理，解鎖後可查看。`],
        ['尚未解鎖', '在灶台煮出這道料理後即可解鎖。']];
      return [
        ['主要組合', DISH.comboText(main)],
        ['替代組合', alts.length ? alts.map(c => '・' + DISH.comboText(c)).join('\n') : '無'],
        ware, price];
    }
    const f = FOOD.info(id), c = FOOD.cats[f.cat], nm = i => GameStorage.isUnlocked(i) ? FOOD.nameOf(i) : '？';
    if (!ok) return [['尚未解鎖', `把「${c.full}」的食材在流理台兩兩合成，一路往上升級就會遇見它。`]];
    const themes = THEMES.list.filter(t => (t.w[f.cat] || 0) >= 25).map(t => t.name);
    return [
      ['說明', f.desc],
      // 只有進化鏈第一個會從採購籃長出，其餘都要在流理台合成
      ['取得方式', f.prev ? `在流理台用兩個「${nm(f.prev)}」合成。`
        : '採購籃會長出它' + (themes.length ? `。容易長出的容器：${themes.join('、')}` : '。')],
      ['升級順序', [f.prev && nm(f.prev), f.name, f.next && nm(f.next)].filter(Boolean).join(' → ') + '（兩個相同食材相撞 → 下一個）'],
      ['價值', `第 ${f.lv} 級食材，下鍋時以 ${FOOD.value(id)} 元計算` + (f.next ? `；升級後值 ${FOOD.value(f.next)} 元。` : '。')]];
  },

  drawDetail() {
    const B = LAYOUT.box, D = B.detail, id = this.detail, it = this.info(id), ok = GameStorage.isUnlocked(id);
    const dish = !!DISH.byId[id], C = B.shopCell, L = B.codexLabel, I = D.icon;
    image(Art.img.dim, 0, 0, width, height);                                  // 再蓋一層暗底
    image(Art.sprites.card, D.card[0], D.card[1], D.card[2], D.card[3]);       // 卡片底：圖鑑頁本體
    image(Art.sprites.close, D.close[0], D.close[1], D.close[2], D.close[3]);
    image(Art.sprites.label, L[0], L[1], L[2], L[3]);                          // 種類說明框：食材大類／料理分類
    noStroke(); fill('#f3e3c8'); textAlign(CENTER, CENTER); textStyle(BOLD); textSize(16);
    text(dish ? it.sec : FOOD.cats[it.cat].name, L[0] + L[2] / 2, L[1] + L[3] / 2);
    // 大圖示＋名稱
    image(Art.sprites.codexCell, I[0], I[1], I[2], I[3]);
    this.paintItem(id, I[0] + I[2] / 2, I[1] + I[3] / 2, 34);
    fill('#f3e3c8'); textAlign(LEFT, TOP); textSize(22);
    wrapText(ok ? it.name : '？？？', D.nameX, I[1] + 10, 230, 28, 2);
    textStyle(NORMAL); textSize(13); fill('#e6d0b0');
    text(dish ? '料理' : '食材' + (ok ? '' : '（未解鎖）'), D.nameX, I[1] + I[3] - 24);
    // 資訊列：重複利用商店格子
    // 每列高度依內文行數伸縮（最少一個商店格子高）
    let y = D.rowY;
    this.rows(id).forEach(([title, body]) => {
      textStyle(NORMAL); textSize(12);
      const lines = wrapLines(body, C[2] - 32, 9), h = max(C[3], 40 + lines.length * 16);
      image(Art.sprites.shopCell, C[0], y, C[2], h);
      fill('#4a2e1a'); textAlign(LEFT, TOP); textStyle(BOLD); textSize(14); text(title, C[0] + 16, y + 10);
      textStyle(NORMAL); textSize(12); lines.forEach((l, i) => text(l, C[0] + 16, y + 30 + i * 16));
      y += h + D.rowStep - C[3];
    });
  },

  reset() {
    if (confirm('確定要重置全部進度嗎？\n金錢、紙袋、圖鑑、容器與廚具都會清除，且無法復原。')) GameStorage.reset();
  }
};
