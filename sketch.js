// 主程式：載入素材、建立場景、分派指標事件、每幀繪製
const Game = {
  scenes: {}, current: null,
  switchTo(name) {
    this.current?.exit?.();
    this.current = this.scenes[name]; this.current.enter?.();
  }
};

// 畫面上方的短暫提示
function toast(msg) {
  const t = document.getElementById('toast'); t.textContent = msg; t.classList.add('show');
  clearTimeout(toast.h); toast.h = setTimeout(() => t.classList.remove('show'), 1800);
}

function setup() {
  Art.load();
  const { W, H } = CONFIG;
  pixelDensity(Math.min(2, displayDensity()));       // 高解析螢幕最多 2 倍，剛好對應 1080×1920 素材
  GameStorage.init();
  const c = createCanvas(W, H); c.parent('stage');
  Game.scenes = { home: new HomeScene(), basket: new BasketScene(), counter: new CounterScene(), pot: new PotScene() };

  // 還原各場景，並讓之後的每次存檔都附上場景快照
  const saved = GameStorage.state.scenes || {};
  Object.entries(Game.scenes).forEach(([k, s]) => s.restore?.(saved[k]));
  // 補算網頁關閉期間採購籃的生長（距離上次存檔的時間）
  if (GameStorage.lastSeen) Game.scenes.basket.catchUp((Date.now() - GameStorage.lastSeen) / 1000);
  GameStorage.beforeSave = st => {
    st.scenes = {};
    Object.entries(Game.scenes).forEach(([k, s]) => { if (s.snapshot) st.scenes[k] = s.snapshot(); });
  };

  // 指標事件（滑鼠與觸控共用）：燈箱開著時全交給燈箱；否則先判斷介面按鈕、再判斷紙袋，其餘交給目前場景
  const el = c.elt;
  const pos = e => { const r = el.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; };
  el.addEventListener('pointerdown', e => {
    try { el.setPointerCapture(e.pointerId); } catch (_) {}   // 捕捉指標：拖出畫布外也收得到事件
    e.preventDefault();
    const [x, y] = pos(e), s = Game.current;
    if (Lightbox.cur) return Lightbox.down(x, y);
    if (s.name !== 'home' && UnlockFX.tap()) return;           // 解鎖特效顯示中：點一下關閉（不會點到底下的遊戲）
    if (s.name !== 'home') {
      const k = Hud.hit(x, y); if (k) return Hud.press(k);
      if (y >= LAYOUT.bagTop) return Bag.down(x, y);
    }
    s.pointerDown(x, y);
  });
  el.addEventListener('pointermove', e => {
    const [x, y] = pos(e);
    if (Lightbox.ptr) Lightbox.move(x, y); else if (Bag.ptr) Bag.move(x, y); else Game.current.pointerMove(x, y);
  });
  el.addEventListener('pointerup', e => {
    const [x, y] = pos(e);
    if (Lightbox.ptr) Lightbox.up(x, y); else if (Bag.ptr) Bag.up(x, y); else Game.current.pointerUp(x, y, y >= LAYOUT.bagTop);
  });
  el.addEventListener('contextmenu', e => e.preventDefault());   // 手機長按不跳出選單，避免打斷長按拖移
  el.addEventListener('pointercancel', () => { Lightbox.ptr = Bag.ptr = null; Game.current.pointerUp(0, 0, false); });

  // 滑鼠滾輪：燈箱開著交給燈箱；否則指標在紙袋框內就捲動紙袋
  // 圖鑑以頁為單位，連續滾動時間隔 0.25 秒才換下一頁
  el.addEventListener('wheel', e => {
    e.preventDefault();
    const [x, y] = pos(e), dy = e.deltaY * (e.deltaMode === 1 ? 30 : 1) * H / el.getBoundingClientRect().height;
    if (Lightbox.cur === Codex) {
      if (millis() - (Codex.wheelT || 0) < 250 || Math.abs(dy) < 4) return;
      Codex.wheelT = millis(); return Codex.wheel(dy);
    }
    if (Lightbox.cur) return Lightbox.cur.wheel?.(dy, x, y);
    if (Game.current.name !== 'home' && inRect(x, y, LAYOUT.bagBox)) Bag.wheel(dy);
  }, { passive: false });

  // Esc：先關圖鑑詳細資料卡，再關燈箱
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (Lightbox.cur === Tutorial) Tutorial.finish();
    else if (Codex.detail) Codex.detail = null; else if (Lightbox.cur) Lightbox.close(); else UnlockFX.tap();
  });

  // 離開頁面前存檔
  window.addEventListener('pagehide', () => GameStorage.save(true));
  document.addEventListener('visibilitychange', () => { if (document.hidden) GameStorage.save(true); });

  GameStorage.on('unlock', ({ id }) => UnlockFX.push(id));   // 圖鑑解鎖 → 排入解鎖特效
  Game.switchTo('home');
}

function draw() {
  // 素材載入完成前顯示載入中；完成後合成一次各場景底圖
  if (!Art.ready) { background('#e6d6c4'); fill('#5a3a22'); textAlign(CENTER, CENTER); textSize(20); text('載入中…', width / 2, height / 2); return; }
  if (!Art.layers.home) Art.build();

  const s = Game.current, basket = Game.scenes.basket, dt = Math.min(deltaTime / 1000, 0.05);
  // 分頁被切走或縮小時瀏覽器會暫停繪製；回來時兩幀間隔很長 → 一次補算採購籃這段時間的生長
  if (deltaTime > 1000) basket.catchUp(deltaTime / 1000);
  // 採購籃離開畫面後仍在背景生長（進過遊戲才開始）
  if (CONFIG.basket.background && s !== basket && basket.restored) basket.update(dt);
  s.update(dt);

  image(Art.layer(s.name), 0, 0, width, height);   // 預先合成的靜態底圖（採購籃／灶台會依裝備換底圖）
  if (s.name !== 'home') Bag.draw();
  s.draw();
  if (s.name !== 'home') { image(Art.layers.top, 0, 0, width, height); Hud.draw(s.name); }   // 按鈕列永遠在食材之上
  if (s.name !== 'home' && Lightbox.cur !== Tutorial) UnlockFX.draw(dt);   // 解鎖特效：在遊玩畫面之上、燈箱之下（教學中先暫停）
  Lightbox.draw();                                   // 燈箱蓋在最上層
}
