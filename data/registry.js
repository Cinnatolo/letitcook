// 食材註冊表與共用查詢工具（具體資料在 foods.js）；食材不分星級
const FOOD = {
  cats: {}, catOrder: [], byCat: {}, chains: {}, db: {}, order: [],
  byName: {},   // 名稱 → 食材編號清單（同名食材可能出現在不同大類，例如薑、辣椒）

  // 定義大類；hue/sat/lit 用來產生該類食材的色塊顏色
  defCat(d) {
    this.cats[d.key] = Object.assign({ sat: 45, lit: 68, blurb: '' }, d);
    this.catOrder.push(d.key); this.byCat[d.key] = [];
  },

  hash(s) { let h = 7; for (const ch of s) h = (h * 31 + ch.codePointAt(0)) >>> 0; return h; },

  // 加入一組食材（以空白分隔）；每個 addGroup 是一條獨立的升級鏈：
  // 流理台上兩個相同食材相撞 → 同組下一個；採購籃只會生出每條鏈的第一個
  addGroup(cat, text) {
    const c = this.cats[cat], chain = [], ck = cat + '/' + Object.keys(this.chains).filter(k => k.startsWith(cat + '/')).length;
    this.chains[ck] = chain;
    text.trim().split(/\s+/).forEach(name => {
      const id = cat + ':' + name, h = this.hash(id);
      if (this.db[id]) return console.warn('食材重複：', id);
      this.db[id] = {
        id, cat, name, chain: ck, lv: chain.length + 1, order: this.order.length, next: null, prev: null,   // lv：在升級鏈的第幾級
        color: `hsl(${(c.hue + (h % 25) - 12 + 360) % 360}, ${c.sat}%, ${c.lit + (h >>> 5) % 14 - 7}%)`,
        desc: `${name}屬於${c.full}。${c.blurb}`
      };
      chain.push(id); this.byCat[cat].push(id); this.order.push(id);
      (this.byName[name] = this.byName[name] || []).push(id);
    });
    chain.forEach((id, i) => { this.db[id].next = chain[i + 1] || null; this.db[id].prev = chain[i - 1] || null; });
  },

  info(id) { return this.db[id]; },
  ids(cat) { return this.byCat[cat] || []; },
  nameOf(id) { return this.db[id].name; },
  chainOf(id) { return this.chains[this.db[id].chain] || []; },
  // 食材價值：升級鏈第 1 級 = money.base，之後每升一級 × money.growth（兩個合成一個，所以要比 2 倍多一點才划算）
  value(id) { const M = CONFIG.money; return Math.round(M.base * Math.pow(M.growth, this.db[id].lv - 1)); },

  // 採購籃抽食材：從該大類各條升級鏈的第一個中平均隨機挑一種
  pick(cat) {
    const heads = Object.keys(this.chains).filter(k => k.startsWith(cat + "/")).map(k => this.chains[k][0]);
    return heads.length ? heads[Math.floor(Math.random() * heads.length)] : null;
  }
};
