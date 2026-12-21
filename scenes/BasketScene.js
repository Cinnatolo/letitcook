// 採購籃：定時生成食材，食材會成長、分裂；不會腐壞、也不會合併。點一下採收，長按可拖移
class BasketScene {
  constructor() {
    this.name = 'basket'; this.bounds = LAYOUT.basket; this.C = CONFIG.basket;
    this.ents = []; this.ptr = null; this.spawnT = 0; this.saveT = 0; this.restored = false;
  }
  get theme() { return THEMES.get(GameStorage.state.equip.theme); }
  sizeOf(g) { return (this.C.sizeBase + this.C.sizeStep * g) * this.C.scale; }
  rollGrow() { return random(this.C.growMin, this.C.growMax); }

  // 第一次進入（沒有存檔）時放入初始食材
  enter() {
    if (this.restored) return;
    this.restored = true;
    for (let i = 0; i < this.C.seed; i++) this.spawn(FOOD.pick(this.theme.seed));
  }
  exit() { if (this.ptr?.drag) this.ptr.e.endDrag(); this.ptr = null; }

  // ---- 存檔快照 ----
  snapshot() {
    return this.ents.map(e => ({ id: e.id, x: e.x, y: e.y, size: e.size, grown: e.grown, growT: e.growT, nextGrow: e.nextGrow }));
  }
  restore(data) {
    if (!Array.isArray(data)) return;
    this.restored = true;
    data.forEach(d => {
      if (!FOOD.info(d.id)) return;
      const e = new FoodEntity(d.id, d.x, d.y);
      Object.assign(e, { size: d.size || 1, grown: d.grown || 0, growT: d.growT || 0, nextGrow: d.nextGrow || this.rollGrow() });
      e.tsize = this.sizeOf(e.grown);
      this.ents.push(e);
    });
  }

  // ---- 生成 ----
  spawn(id, x, y, size = 1) {
    if (!id) return null;
    const b = this.bounds;
    const e = new FoodEntity(id, x ?? random(b.x + 40, b.x + b.w - 40), y ?? random(b.y + 40, b.y + b.h - 40));
    e.size = size; e.tsize = this.sizeOf(0); e.nextGrow = this.rollGrow(); e.growT = random(0, e.nextGrow * 0.3);
    e.pop(); this.ents.push(e); GameStorage.unlock(id); return e;
  }
  // 依目前容器主題的權重挑一個大類（exclude：排除某大類）
  pickCat(exclude) {
    const w = this.theme.w, ks = Object.keys(w).filter(k => k !== exclude && w[k] > 0 && FOOD.byCat[k]);
    let r = Math.random() * ks.reduce((a, k) => a + w[k], 0);
    for (const k of ks) if ((r -= w[k]) < 0) return k;
    return ks[ks.length - 1] || null;
  }
  spawnNew() { const cat = this.pickCat(); if (cat) this.spawn(FOOD.pick(cat)); }

  // ---- 成長與分裂 ----
  grow(e) {
    const C = this.C;
    e.growT = 0; e.nextGrow = this.rollGrow();
    const full = e.grown >= C.maxGrow;
    const p = full ? 1 : C.splitBase + C.splitStep * e.grown;      // 每成長一次，分裂機率提高
    if (Math.random() < p && this.ents.length < C.cap) return this.split(e);
    if (full) { e.nextGrow = 5; return; }                          // 已長滿但沒位置：稍後再試
    e.grown++; e.pop(5);                                           // 變大一點
  }
  split(e) {
    e.grown = 0; e.pop(8);
    let id = e.id;
    if (Math.random() < this.C.splitOther) {                       // 有機率分裂出不同大類的食材
      const cat = this.pickCat(e.info.cat);
      if (cat) id = FOOD.pick(cat) || id;
    }
    this.spawn(id, e.x + random(-12, 12), e.y + random(-12, 12), 0.6)?.pop(8);
    if (id !== e.id && !this.quiet) toast('分裂出了不同種類：' + FOOD.nameOf(id));
  }

  // 生長邏輯（不含物理）：定時誕生新食材、每顆食材成長／分裂；容器的生產速度倍率讓時間走得更快
  tick(dt) {
    dt *= this.theme.speed || 1;
    const C = this.C;
    if ((this.spawnT += dt) >= C.spawnInterval) {                  // 定時誕生一顆新食材
      this.spawnT = 0;
      if (this.ents.length < C.cap) this.spawnNew();
    }
    for (const e of this.ents.slice()) {
      e.tsize = this.sizeOf(e.grown);
      if ((e.growT += dt * C.growSpeed) >= e.nextGrow) this.grow(e);
    }
  }

  // 補算離線（關掉網頁或切到別的分頁）期間的生長：以 1 秒為一步快轉，最後把重疊的食材推開
  catchUp(sec) {
    sec = Math.min(sec, this.C.offlineMax);
    if (!this.restored || sec < 1) return;
    const before = this.ents.length;
    this.quiet = true;                                             // 快轉時不跳「分裂出不同種類」提示
    for (let t = 0; t < sec; t++) this.tick(1);
    this.quiet = false;
    this.ents.forEach(e => { e.size = e.tsize; });                  // 體型直接到位（位置之後由每幀的邊界限制收回籃內）
    for (let k = 0; k < 30; k++)
      for (let i = 0; i < this.ents.length; i++) for (let j = i + 1; j < this.ents.length; j++) FoodEntity.collide(this.ents[i], this.ents[j]);
    const n = this.ents.length - before;
    if (n > 0) toast(`離開的這段時間，採購籃多了 ${n} 顆食材`);
    GameStorage.save(true);
  }

  update(dt) {
    const C = this.C;
    if ((this.saveT += dt) > 3) { this.saveT = 0; GameStorage.save(true); }
    this.holdTick(dt);
    this.tick(dt);
    for (const e of this.ents) e.update(dt, this.bounds, C.drift, C.damp);
    // 碰撞只會互相推開，不會合併
    for (let i = 0; i < this.ents.length; i++) for (let j = i + 1; j < this.ents.length; j++) FoodEntity.collide(this.ents[i], this.ents[j]);
  }

  draw() {
    this.ents.forEach(e => { if (!e.dragging) e.draw(); });
    if (this.ptr?.drag) this.ptr.e.draw();                         // 拖曳中的食材畫在最上層
  }

  // 採收：從籃子移除並放進紙袋
  collect(e) { this.ents = this.ents.filter(o => o !== e); GameStorage.addToBag(e.id); }

  // 指標狀態 ptr = { e: 按住的食材, sx/sy: 按下位置, x/y: 目前位置, t: 已按住秒數, moved: 離按下點的最遠距離, drag: 是否已進入拖移 }
  pointerDown(x, y) {
    const e = this.ents.slice().reverse().find(e => e.hit(x, y));
    if (e) this.ptr = { e, sx: x, sy: y, x, y, t: 0, moved: 0, drag: false };
  }
  startDrag(p) { p.drag = true; p.e.startDrag(); p.e.dragTo(p.x, p.y); }
  // 由 update 每幀呼叫：按住超過 longPress 秒 → 開始拖移
  holdTick(dt) {
    const p = this.ptr;
    if (p && !p.drag && (p.t += dt) >= this.C.longPress) this.startDrag(p);
  }
  // 手指／滑鼠按住後移開超過 TAP 距離，也直接進入拖移（不必等長按時間），避免手抖導致拖不動
  pointerMove(x, y) {
    const p = this.ptr; if (!p) return;
    p.x = x; p.y = y; p.moved = Math.max(p.moved, Math.hypot(x - p.sx, y - p.sy));
    if (!p.drag && p.moved > BasketScene.TAP) this.startDrag(p);
    if (p.drag) p.e.dragTo(x, y);
  }
  // 短按（沒拖移）→ 採收；拖移中放在紙袋上 → 收進紙袋
  pointerUp(x, y, overBag) {
    const p = this.ptr; this.ptr = null; if (!p) return;
    if (!p.drag) { if (this.ents.includes(p.e)) this.collect(p.e); return; }
    p.e.endDrag();
    if (overBag) this.collect(p.e);
  }
  onBagPick() { toast('採購籃只負責收集食材，請到流理台或灶台使用'); }
}
BasketScene.TAP = 12;   // 判定為「點一下」的最大移動距離（邏輯像素）
