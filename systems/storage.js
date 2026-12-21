// 存檔（localStorage）：金錢、紙袋、圖鑑、已擁有／使用中的容器與廚具、各場景快照
const GameStorage = {
  KEY: 'microKitchen_v3',
  state: null, listeners: {},
  adapter: null,        // 雲端同步預留：實作 { push(state) } 後指定到這裡
  beforeSave: null,     // 存檔前的掛鉤（sketch.js 用它寫入各場景快照）

  init() {
    let s = null;
    try { s = JSON.parse(localStorage.getItem(this.KEY)); } catch (e) {}
    const st = this.state = Object.assign({ uid: null, bag: [], codex: {}, money: 0, scenes: {} }, s || {});
    delete st.fuel;     // 舊版的採購經費已移除
    this.lastSeen = st.savedAt || 0;   // 上次存檔（離開頁面）的時間，用來補算離線期間採購籃的生長
    if (!st.uid) st.uid = 'u_' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

    // 料理編號從第 3 版起改用名稱（dish:料理名），之後增刪食譜也不會錯位。
    // 舊存檔是數字編號（dish:1、dish:2…），依當時的清單順序換算成名稱：
    // 第 2 版＝目前清單再補回刪掉的三道（第 162、169、196 號）；第 1 版的第 121 號是黑暗料理
    if ((st.dishVer || 1) < 3) {
      const v2 = DISH.list.map(d => d.id);
      [161, 168, 195].forEach(i => v2.splice(i, 0, null));
      if (!st.dishVer) v2[120] = DISH.fallback.id;
      Object.keys(st.codex).forEach(k => {
        const m = /^dish:(\d+)$/.exec(k); if (!m) return;
        const nid = v2[m[1] - 1]; if (nid) st.codex[nid] = st.codex[k];
        delete st.codex[k];
      });
      st.dishVer = 3;
    }
    // 紙袋與圖鑑：只保留目前存在的食材，並重新套用名稱與分類（含已解鎖的料理）
    st.bag = st.bag.filter(b => FOOD.info(b.id) && b.count > 0).map(b => this.entry(b.id, b.count));
    Object.keys(st.codex).forEach(k => { if (!FOOD.info(k) && !DISH.byId[k]) delete st.codex[k]; });

    // 商店：預設擁有竹籃與湯鍋
    const o = st.owned = Object.assign({ theme: [], ware: [] }, st.owned);
    o.theme = o.theme.filter(id => THEMES.byId[id]); o.ware = o.ware.filter(id => COOKWARE.byId[id]);
    if (!o.theme.includes('bamboo')) o.theme.push('bamboo');
    if (!o.ware.includes('pot')) o.ware.push('pot');
    const q = st.equip = Object.assign({ theme: 'bamboo', ware: 'pot' }, st.equip);
    if (!o.theme.includes(q.theme)) q.theme = 'bamboo';
    if (!o.ware.includes(q.ware)) q.ware = 'pot';
    this.save(true);
  },

  // 重置全部進度：先停掉自動存檔，再清除存檔並重新載入
  reset() {
    this.save = () => {}; this.beforeSave = null;
    try { localStorage.removeItem(this.KEY); } catch (e) {}
    location.reload();
  },

  on(evt, fn) { (this.listeners[evt] = this.listeners[evt] || []).push(fn); },
  emit(evt, data) { (this.listeners[evt] || []).forEach(f => f(data)); },

  // quiet = true：只寫入，不通知介面
  save(quiet = false) {
    if (this.beforeSave) this.beforeSave(this.state);
    this.state.savedAt = Date.now();
    try { localStorage.setItem(this.KEY, JSON.stringify(this.state)); } catch (e) {}
    if (this.adapter) Promise.resolve(this.adapter.push(this.state)).catch(() => {});
    if (!quiet) this.emit('change');
  },

  // ---- 紙袋：品項編號、名稱、分類、數量 ----
  entry(id, count = 0) { const f = FOOD.info(id); return { id, name: f.name, category: f.cat, count }; },
  addToBag(id, n = 1) {
    let e = this.state.bag.find(b => b.id === id);
    if (!e) this.state.bag.push(e = this.entry(id));
    e.count += n;
    this.unlock(id);
    this.save();
  },
  takeFromBag(id, n = 1) {
    const e = this.state.bag.find(b => b.id === id);
    if (!e || e.count < n) return false;
    e.count -= n;
    if (e.count <= 0) this.state.bag = this.state.bag.filter(b => b !== e);
    this.save();
    return true;
  },

  // ---- 圖鑑 ----
  isUnlocked(id) { return !!this.state.codex[id]; },
  unlock(id) {
    if (this.state.codex[id]) return false;
    this.state.codex[id] = Date.now();
    this.save(true);
    this.emit('unlock', { id });
    return true;
  },

  // ---- 金錢與商店 ----
  addMoney(n) { this.state.money += n; this.save(); },
  spend(n) { if (this.state.money < n) return false; this.state.money -= n; this.save(); return true; },
  own(slot, id) { if (!this.state.owned[slot].includes(id)) this.state.owned[slot].push(id); this.save(); },
  equip(slot, id) { this.state.equip[slot] = id; this.save(); }
};
