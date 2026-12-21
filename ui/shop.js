// 商店燈箱：左分頁「採購籃」（更換容器主題）、右分頁「灶台」（更換廚具）；清單可上下滑動
const Shop = {
  kind: 'basket', scroll: 0,

  open(kind) { this.kind = kind; this.scroll = 0; Lightbox.open(this); },
  conf() {
    return this.kind === 'basket'
      ? { list: THEMES.list, slot: 'theme' }
      : { list: COOKWARE.list, slot: 'ware' };
  },
  // 商品的第三行：容器列出最常出現的大類與生產速度；廚具列出售價倍率與限定料理數
  meta(it) {
    if (this.kind !== 'basket') return `售價 ×${it.mult}．限定料理 ${DISH.list.filter(d => d.ware === it.id).length} 道`;
    const tot = Object.values(it.w).reduce((a, b) => a + b, 0), [k, v] = Object.entries(it.w).sort((a, b) => b[1] - a[1])[0];
    return `${FOOD.cats[k].name}${Math.round(v / tot * 100)}%．生產速度 ×${it.speed}`;
  },
  // 第 i 格的 y 位移（相對第一格）
  dy(i) { return i * LAYOUT.box.shopStep - this.scroll; },
  maxScroll() {
    const B = LAYOUT.box, n = this.conf().list.length;
    return Math.max(0, (n - 1) * B.shopStep + B.shopCell[3] + 2 * (B.shopCell[1] - B.shopList[1]) - B.shopList[3]);
  },

  draw() {
    const B = LAYOUT.box, { list, slot } = this.conf(), st = GameStorage.state, C = B.shopCell, Bu = B.shopBuy;
    image(Art.layers['shop_' + this.kind], 0, 0, width, height);
    noStroke(); textStyle(BOLD); fill('#f3e3c8'); textAlign(LEFT, CENTER); textSize(18);
    text(st.money, B.shopMoney[0] + 50, B.shopMoney[1] + B.shopMoney[3] / 2);

    this.scroll = constrain(this.scroll, 0, this.maxScroll());
    const L = B.shopList;
    drawingContext.save(); drawingContext.beginPath(); drawingContext.rect(L[0], L[1], L[2], L[3]); drawingContext.clip();
    list.forEach((it, i) => {
      const y = C[1] + this.dy(i);
      if (y > L[1] + L[3] || y + C[3] < L[1]) return;               // 不在可視範圍就跳過
      const owned = st.owned[slot].includes(it.id), using = st.equip[slot] === it.id;
      image(Art.sprites.shopCell, C[0], y, C[2], C[3]);
      // 縮圖：有素材圖就把圖縮小放進來（自動裁掉透明邊），沒有就畫色塊
      const pic = Art.skinImg(this.kind, it, it.price === 0), box = [C[0] + 10, y + 13, 60, 60];
      if (pic) Art.fitImage(pic, B.shopThumb[this.kind], box);
      else { fill(it.colors ? it.colors[0] : it.color); rect(...box, 10); }
      // 名稱、說明、屬性
      textAlign(LEFT, TOP); fill('#4a2e1a'); textStyle(BOLD); textSize(15); text(it.name, C[0] + 80, y + 10);
      textStyle(NORMAL); textSize(11); wrapText(it.desc, C[0] + 80, y + 32, 148, 14, 2);
      fill('#7a5a3a'); text(this.meta(it), C[0] + 80, y + 64);
      // 購買／使用按鈕
      const by = Bu[1] + this.dy(i);
      if (using) tint(255, 150);
      image(Art.sprites.shopBuy, Bu[0], by, Bu[2], Bu[3]); noTint();
      fill('#f3e3c8'); textAlign(CENTER, CENTER); textStyle(BOLD); textSize(using ? 13 : 15);
      text(using ? '使用中' : owned ? '使用' : '$' + it.price, Bu[0] + Bu[2] / 2, by + Bu[3] / 2);
    });
    drawingContext.restore();
  },

  drag(dx, dy, x0, y0) { if (inRect(x0, y0, LAYOUT.box.shopList)) this.scroll -= dy; },
  wheel(dy) { this.scroll += dy; },                                // 滾輪捲動清單

  tap(x, y) {
    const B = LAYOUT.box, t = boxTabHit(x, y);
    if (t >= 0) { this.kind = t ? 'pot' : 'basket'; this.scroll = 0; return; }
    if (!inRect(x, y, B.shopList)) return;
    const { list } = this.conf(), Bu = B.shopBuy;
    const i = list.findIndex((_, i) => inRect(x, y, [Bu[0], Bu[1] + this.dy(i), Bu[2], Bu[3]]));
    if (i >= 0) this.act(list[i]);
  },

  // 已擁有 → 直接換上；未擁有 → 扣錢購買並換上
  act(it) {
    const { slot } = this.conf(), st = GameStorage.state;
    if (st.equip[slot] === it.id) return;
    if (st.owned[slot].includes(it.id)) {
      if (slot === 'ware' && Game.scenes.pot.phase === 'cooking') return toast('烹調中無法更換廚具');
      GameStorage.equip(slot, it.id); toast('已更換為「' + it.name + '」');
    } else if (GameStorage.spend(it.price)) {
      GameStorage.own(slot, it.id); GameStorage.equip(slot, it.id); toast('購買成功：' + it.name);
    } else toast('金錢不足');
  }
};
