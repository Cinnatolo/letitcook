// 美術素材：素材/ 內每張圖都是 1080×1920 的全畫面圖層（已擺好位置），直接疊滿整個畫布即可
const Art = {
  files: {
    // 主畫面
    bg: '背景', title: '首頁標題', start: '首頁開始按鈕',
    tab: '上方按鈕', codex: '圖鑑按鈕', shop: '商店按鈕', money: '金錢條', bag: '紙袋',
    basket: '採購籃', counter: '流理台', pot: '灶台', slots: '灶台放置食材框', fire: '灶台開火按鈕',
    // 燈箱（圖鑑、商店）
    dim: '圖鑑商店共用底', close: '圖鑑商店共用關掉按鈕',
    codexIng: '圖鑑食材頁', codexDish: '圖鑑料理頁', codexCell: '圖鑑格子', codexPager: '圖鑑換頁按鈕', codexLabel: '圖鑑種類說明框',
    shopBasket: '商店採購藍頁', shopPot: '商店灶台頁', shopCell: '商店格子', shopMoney: '商店金錢條', shopBuy: '商店購買按鈕'
  },
  img: {},      // 原始圖片（以 p5.Element 包住 <img>，可直接給 image() 使用）
  layers: {},   // 預先合成好的靜態底圖（每幀只需畫一張）
  sprites: {},  // 從全畫面圖層裁下來的小圖（格子、按鈕），可在不同位置重複畫
  loaded: 0,
  get ready() { return this.loaded === Object.keys(this.files).length; },

  // 用原生 Image 載入（p5 的 loadImage 會用 fetch，直接雙擊開啟 index.html 時會失敗）
  load() {
    for (const [k, f] of Object.entries(this.files)) {
      const im = new Image(), el = this.img[k] = new p5.Element(im);
      // 未放進網頁的 <img> 沒有 offsetWidth，載入後手動補上尺寸，image() 才畫得出來
      im.onload = () => { el.width = im.naturalWidth; el.height = im.naturalHeight; this.loaded++; };
      im.onerror = () => toast('素材載入失敗：' + f + '.png');
      im.src = encodeURI('素材/' + f + '.png');
    }
  },

  // 食材／料理圖：放進 素材/食材/名稱.png 或 素材/料理/名稱.png 就會自動取代色塊，不必改程式。
  // 第一次要畫某個名稱時才去載入（懶載入）；找不到檔案就記成 false，之後一律用色塊
  icons: {},
  icon(folder, name) {
    const key = folder + '/' + name, got = this.icons[key];
    if (got !== undefined) return got && got.width ? got : null;
    const im = new Image(), el = new p5.Element(im);
    this.icons[key] = el;
    im.onload = () => { el.width = im.naturalWidth; el.height = im.naturalHeight; };
    im.onerror = () => { this.icons[key] = false; };
    im.src = encodeURI('素材/' + key + '.png');
    return null;
  },

  // 各畫面的圖層堆疊（由下而上）；'top' 是上方三個分頁＋圖鑑／商店按鈕＋金錢條，獨立成一層畫在食材之上
  stacks: {
    home: ['bg', 'title'],
    top: ['top'],
    basket: ['bg', 'basket', 'bag'],
    counter: ['bg', 'counter', 'bag'],
    pot: ['bg', 'pot', 'slots', 'fire', 'bag'],
    codex_ingredient: ['dim', 'codexIng', 'close', 'codexLabel', 'codexPager'],
    codex_dish: ['dim', 'codexDish', 'close', 'codexLabel', 'codexPager'],
    shop_basket: ['dim', 'shopBasket', 'close', 'shopMoney'],
    shop_pot: ['dim', 'shopPot', 'close', 'shopMoney']
  },
  // 可換底圖的畫面：依目前裝備的容器／廚具名稱找 素材/採購籃/名稱.png、素材/灶台/名稱.png（1080×1920 全畫面圖），
  // 有圖就取代該畫面的 'basket' / 'pot' 圖層，沒有就用原本的；放進資料夾即可生效，不必改程式
  skins: {
    basket: () => ['採購籃', THEMES.get(GameStorage.state.equip.theme).name],
    pot: () => ['灶台', COOKWARE.get(GameStorage.state.equip.ware).name]
  },

  // 把一串圖層疊成一張 createGraphics；swap = { 圖層名: 替換用圖片 }
  compose(list, swap = {}) {
    const { W, H } = CONFIG, I = this.img, g = createGraphics(W, H);
    list.forEach(k => {
      if (k !== 'top') return g.image(swap[k] || I[k], 0, 0, W, H);
      LAYOUT.tabShift.forEach(dx => g.image(I.tab, dx, 0, W, H));   // 「上方按鈕」只有一顆，左右位移重複畫
      ['codex', 'shop', 'money'].forEach(n => g.image(I[n], 0, 0, W, H));
    });
    return g;
  },

  // 取得畫面底圖：可換底圖的畫面依裝備回傳對應合成層（第一次用到時才合成並快取）
  layer(name) {
    const skin = this.skins[name]; if (!skin) return this.layers[name];
    const [folder, item] = skin(), pic = this.icon(folder, item);
    if (!pic) return this.layers[name];
    const key = name + '|' + item;
    return this.layers[key] ||= this.compose(this.stacks[name], { [name]: pic });
  },

  // 商店縮圖用：某容器／廚具的全畫面圖（素材/採購籃/名稱.png、素材/灶台/名稱.png），
  // 預設的竹籃、湯鍋沒有專屬圖時用原本的 採購籃.png／灶台.png；都沒有回傳 null（畫色塊）
  skinImg(scene, item, isDefault) {
    return this.icon(scene === 'basket' ? '採購籃' : '灶台', item.name) || (isDefault ? this.img[scene] : null);
  },

  // 把全畫面圖裡的物件範圍 src（畫布座標，見 LAYOUT.box.shopThumb）等比縮放、置中畫進矩形 r
  // （直接雙擊開啟網頁時瀏覽器不允許讀取圖片像素，無法自動裁透明邊，所以用固定範圍）
  fitImage(el, src, r) {
    const u = el.width / CONFIG.W, [sx, sy, sw, sh] = src.map(v => v * u), k = Math.min(r[2] / sw, r[3] / sh), w = sw * k, h = sh * k;
    image(el, r[0] + (r[2] - w) / 2, r[1] + (r[3] - h) / 2, w, h, sx, sy, sw, sh);
  },

  build() {
    for (const [name, list] of Object.entries(this.stacks)) this.layers[name] = this.compose(list);
    const B = LAYOUT.box;
    this.sprites.codexCell = this.crop('codexCell', B.codexCell);
    this.sprites.shopCell = this.crop('shopCell', B.shopCell);
    this.sprites.shopBuy = this.crop('shopBuy', B.shopBuy);
    this.sprites.card = this.crop('codexIng', B.detail.card);     // 詳細資料卡底：圖鑑頁本體
    this.sprites.close = this.crop('close', B.close);
    this.sprites.label = this.crop('codexLabel', B.codexLabel);
    this.sprites.prev = this.crop('codexPager', B.prev);          // 換頁箭頭（新手教學沿用）
    this.sprites.next = this.crop('codexPager', B.next);
  },

  // 從全畫面圖層裁出矩形 r（畫布座標）
  crop(k, r) {
    const g = createGraphics(r[2], r[3]);
    g.image(this.img[k], -r[0], -r[1], CONFIG.W, CONFIG.H);
    return g;
  }
};

// 點是否落在矩形 [x, y, w, h] 內
function inRect(x, y, r) { return x >= r[0] && x <= r[0] + r[2] && y >= r[1] && y <= r[1] + r[3]; }

// 逐字換行繪製文字（中文沒有空白可斷行），最多 maxLines 行，超出以…結尾
// 依目前字型把字串切成多行（\n 強制換行），超過 maxLines 以 … 收尾
function wrapLines(s, w, maxLines = 2) {
  const lines = [];
  for (const para of s.split('\n')) {
    let cur = '';
    for (const ch of para) {
      // 超寬就換行；但標點符號不放行首（直接黏在上一行尾）
      if (textWidth(cur + ch) > w && !'，。、！？；：）」』…'.includes(ch)) { lines.push(cur); cur = ch; } else cur += ch;
    }
    lines.push(cur);
  }
  if (lines.length > maxLines) { lines.length = maxLines; lines[maxLines - 1] = lines[maxLines - 1].slice(0, -1) + '…'; }
  return lines;
}
function wrapText(s, x, y, w, lh, maxLines = 2) {
  const lines = wrapLines(s, w, maxLines);
  lines.forEach((l, i) => text(l, x, y + i * lh));
  return lines.length;
}
