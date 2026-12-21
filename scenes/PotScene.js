// 灶台：從紙袋挑三樣食材放進食材框，按開火烹調；料理直接換成金錢
class PotScene {
  constructor() {
    this.name = 'pot'; this.slots = [null, null, null]; this.phase = 'idle';
    this.t = 0; this.pending = null; this.last = null;
  }
  get ware() { return COOKWARE.get(GameStorage.state.equip.ware); }
  enter() {}
  exit() {}
  // 結算：入帳，做出食譜料理時解鎖料理圖鑑
  settle(p) { GameStorage.addMoney(p.money); if (p.id && DISH.byId[p.id]) GameStorage.unlock(p.id); }
  // 點食材框取回紙袋
  release(i) { const id = this.slots[i]; if (!id) return; this.slots[i] = null; GameStorage.addToBag(id); }

  // ---- 存檔快照：鍋內食材與烹調中的結果都保留 ----
  snapshot() { return { slots: this.slots, pending: this.phase === 'cooking' ? this.pending : null }; }
  restore(d) {
    if (!d) return;
    if (Array.isArray(d.slots)) this.slots = [0, 1, 2].map(i => {
      const s = d.slots[i], id = s && (s.id || s);                 // 相容舊格式 { id }
      return id && FOOD.info(id) ? id : null;
    });
    if (d.pending?.money) this.settle(d.pending);                  // 烹調中途離開：直接結算
  }

  onBagPick(item) {
    if (this.phase === 'cooking') return;
    const i = this.slots.indexOf(null);
    if (i < 0) return toast('灶台已滿，點食材可以取回');
    this.slots[i] = item.id;                                       // 先放進鍋再扣紙袋，確保存檔不漏
    if (!GameStorage.takeFromBag(item.id)) this.slots[i] = null;
  }

  cook() {
    if (this.phase === 'cooking') return;
    if (this.slots.includes(null)) return toast('需要放滿三樣食材');
    this.pending = Cooking.resolve(this.slots, this.ware.id);
    this.slots = [null, null, null]; this.phase = 'cooking'; this.t = 0; this.last = null;
    GameStorage.save(true);
  }

  update(dt) {
    if (this.phase !== 'cooking' || (this.t += dt) < CONFIG.pot.cookTime) return;
    const p = this.pending;                                        // 出菜並結算
    this.phase = 'idle'; this.pending = null; this.last = p;
    this.settle(p);
    if (p.need) toast(`這組食材要用「${p.need}」才做得出料理`);   // 符合食譜但廚具不對 → 提示該換哪個廚具
  }

  draw() {
    const cooking = this.phase === 'cooking', shake = cooking ? sin(frameCount * 1.2) * 4 : 0;
    // 三個食材框裡的食材（烹調中跟著鍋子抖動）
    this.slots.forEach((id, i) => {
      if (!id) return;
      const [x, y] = LAYOUT.potSlots[i];
      push(); translate(x + shake, y); FoodEntity.paint(FOOD.info(id), 44); pop();
    });
    // 開火按鈕文字
    const f = LAYOUT.fire;
    noStroke(); fill('#f3e3c8'); textAlign(CENTER, CENTER); textStyle(BOLD); textSize(20);
    text(cooking ? '烹調中' : '開火', f[0] + f[2] / 2, f[1] + f[3] / 2);
    // 成品與收入
    if (this.last) {
      push(); translate(270, 318); FoodEntity.paint(this.last, 42); pop();   // 有料理圖就顯示圖
      noStroke(); textAlign(CENTER, CENTER); textStyle(BOLD); fill('#ffd24a'); textSize(18); text('+' + this.last.money, 270, 374);
    }
  }

  pointerDown(x, y) {
    if (inRect(x, y, LAYOUT.fire)) return this.cook();
    if (this.phase === 'cooking') return;
    LAYOUT.potSlots.forEach(([sx, sy], i) => { if (dist(x, y, sx, sy) < LAYOUT.slotR) this.release(i); });
  }
  pointerMove() {}
  pointerUp() {}
}
