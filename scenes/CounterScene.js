// 流理台：從紙袋取出食材放上砧板；兩個相同食材相撞會升級成升級鏈的下一種
class CounterScene {
  constructor() { this.name = 'counter'; this.bounds = LAYOUT.counter; this.ents = []; this.fx = []; this.ptr = null; }
  enter() {}
  exit() { this.ptr?.endDrag(); this.ptr = null; }

  snapshot() { return this.ents.map(e => ({ id: e.id, x: e.x, y: e.y })); }
  restore(data) {
    if (Array.isArray(data)) data.forEach(d => { if (FOOD.info(d.id)) this.ents.push(new FoodEntity(d.id, d.x, d.y)); });
  }

  // 從紙袋取出放上砧板（先放上再扣紙袋，確保存檔不漏）
  onBagPick(item) {
    if (this.ents.length >= CONFIG.counter.cap) return toast('流理台已經太擠了');
    const b = this.bounds, e = new FoodEntity(item.id, random(b.x + 40, b.x + b.w - 40), random(b.y + 40, b.y + 160));
    e.pop(); this.ents.push(e);
    if (!GameStorage.takeFromBag(item.id)) this.ents.pop();
  }

  update(dt) {
    const C = CONFIG.counter;
    this.ents.forEach(e => e.update(dt, this.bounds, C.drift, C.damp));
    for (let i = 0; i < this.ents.length; i++) for (let j = i + 1; j < this.ents.length; j++) {
      const a = this.ents[i], b = this.ents[j];
      if (a.dead || b.dead || !FoodEntity.collide(a, b)) continue;
      if (a.id !== b.id || !a.info.next) continue;               // 不同食材或已是鏈尾：只推開
      const n = new FoodEntity(a.info.next, (a.x + b.x) / 2, (a.y + b.y) / 2);
      n.pop(9); a.dead = b.dead = true; this.ents.push(n);
      if (this.ptr === a || this.ptr === b) this.ptr = null;
      this.fx.push({ x: n.x, y: n.y, t: 0, r: n.r, label: '升級：' + n.info.name });
      GameStorage.unlock(n.id);
    }
    this.ents = this.ents.filter(e => !e.dead);
    this.fx.forEach(f => f.t += dt); this.fx = this.fx.filter(f => f.t < 0.9);
  }

  draw() {
    this.ents.forEach(e => { if (!e.dragging) e.draw(); });
    this.fx.forEach(f => {                                       // 升級光圈與文字
      const k = 1 - f.t / 0.9;
      noStroke(); fill(255, 240, 150, 110 * k); circle(f.x, f.y, f.r * 2 + f.t * 160);
      fill(120, 70, 0, 255 * k); textStyle(BOLD); textSize(16); textAlign(CENTER, CENTER); text(f.label, f.x, f.y - f.r - 10 - f.t * 40);
    });
    this.ptr?.draw();
  }

  pointerDown(x, y) {
    const e = this.ents.slice().reverse().find(e => e.hit(x, y));
    if (e) { this.ptr = e; e.startDrag(); }
  }
  pointerMove(x, y) { this.ptr?.dragTo(x, y); }
  pointerUp(x, y, overBag) {
    const e = this.ptr; this.ptr = null; if (!e) return;
    e.endDrag();
    if (overBag) { this.ents = this.ents.filter(o => o !== e); GameStorage.addToBag(e.id); }
  }
}
