// 燈箱：同一時間只開一個（Codex 或 Shop），蓋在場景上方並接管所有點擊
// 每個燈箱物件需提供 draw()、tap(x, y)，可選 drag()、swipe(dx)、wheel(dy, x, y)、outside(x, y)、modalTap(x, y)、onOpen()
const Lightbox = {
  cur: null, ptr: null,
  open(box) { this.cur = box; this.ptr = null; box.onOpen?.(); },
  close() { this.cur = null; this.ptr = null; },

  draw() { this.cur?.draw(); },

  down(x, y) { this.ptr = { x0: x, y0: y, x, y, moved: 0 }; },
  move(x, y) {
    const p = this.ptr; if (!p) return;
    p.moved += Math.hypot(x - p.x, y - p.y);
    this.cur.drag?.(x - p.x, y - p.y, p.x0, p.y0);      // 拖曳中（例如商店清單捲動）
    p.x = x; p.y = y;
  },
  // 幾乎沒移動 → 點擊；橫向大幅滑動 → swipe（例如圖鑑換頁）
  up(x, y) {
    const p = this.ptr; this.ptr = null; if (!p) return;
    if (p.moved < 8) {
      if (this.cur.modalTap?.(x, y)) return;                // 燈箱內還有小視窗（例如圖鑑詳細資料）時優先處理
      if (inRect(x, y, LAYOUT.box.close)) return this.close();
      if (!inRect(x, y, LAYOUT.box.panel)) return this.cur.outside?.(x, y) || this.close();   // 點外面：燈箱沒處理就關閉
      return this.cur.tap(x, y);
    }
    const dx = x - p.x0;
    if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(y - p.y0)) this.cur.swipe?.(dx);
  }
};

// 回傳點到的燈箱分頁索引（0 左、1 右），沒點到回傳 -1
function boxTabHit(x, y) { return LAYOUT.box.tabs.findIndex(r => inRect(x, y, r)); }
