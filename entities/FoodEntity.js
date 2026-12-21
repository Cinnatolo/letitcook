// 畫布上的一顆食材：位置、速度、Q 彈形變與拖曳
class FoodEntity {
  static R = 36;   // 食材基本半徑（實際半徑 = R × size）
  constructor(id, x, y) {
    Object.assign(this, { id, x, y, vx: 0, vy: 0, size: 1, tsize: null, grown: 0, growT: 0, nextGrow: 0,
      sx: 1, sy: 1, svx: 0, svy: 0, dragging: false, dead: false,
      wa: Math.random() * Math.PI * 2 });          // wa：緩慢飄動的方向
  }
  get info() { return FOOD.info(this.id); }
  get r() { return FoodEntity.R * this.size; }

  pop(s = 6) { this.svx += s; this.svy -= s; }               // 彈跳
  squash(nx, ny, s) {                                        // 沿法線壓縮、垂直方向膨脹
    const ax = Math.abs(nx), ay = Math.abs(ny), k = 5 * CONFIG.physics.squash;
    this.svx += (ay - ax) * s * k; this.svy += (ax - ay) * s * k;
  }
  hit(px, py) { return Math.hypot(px - this.x, py - this.y) <= this.r; }

  startDrag() { this.dragging = true; this.vx = this.vy = 0; this.pop(2); }
  dragTo(px, py) { this.vx = (px - this.x) * 8; this.vy = (py - this.y) * 8; this.x = px; this.y = py; }
  endDrag() { this.dragging = false; }

  // b：活動範圍；drift：緩慢飄動的力道；damp：每秒速度保留比例
  update(dt, b, drift = 0, damp = 0.5) {
    if (this.tsize !== null) this.size += (this.tsize - this.size) * Math.min(1, dt * 4);   // 體型緩緩變化
    if (!this.dragging) {
      if (drift) {
        this.wa += (Math.random() - .5) * 3 * dt;                 // 方向緩慢隨機轉動
        this.vx += Math.cos(this.wa) * drift * dt; this.vy += Math.sin(this.wa) * drift * dt;
      }
      this.x += this.vx * dt; this.y += this.vy * dt;
      const f = Math.pow(damp, dt); this.vx *= f; this.vy *= f;
      // 拖曳中可以離開範圍（才能拖進紙袋），放開後才夾回邊界
      const r = this.r;
      if (this.x - r < b.x)       { this.x = b.x + r;       this.wall(1, 0); }
      if (this.x + r > b.x + b.w) { this.x = b.x + b.w - r; this.wall(-1, 0); }
      if (this.y - r < b.y)       { this.y = b.y + r;       this.wall(0, 1); }
      if (this.y + r > b.y + b.h) { this.y = b.y + b.h - r; this.wall(0, -1); }
    }
    // Q 彈彈簧
    this.svx += ((1 - this.sx) * 180 - this.svx * 8) * dt; this.sx += this.svx * dt;
    this.svy += ((1 - this.sy) * 180 - this.svy * 8) * dt; this.sy += this.svy * dt;
  }
  // 撞牆反彈並換個方向飄
  wall(nx, ny) {
    const v = nx ? this.vx : this.vy;
    if (v * (nx + ny) >= 0) return;
    const k = CONFIG.physics.wallBounce;
    if (nx) this.vx = -this.vx * k; else this.vy = -this.vy * k;
    this.wa = Math.random() * Math.PI * 2;
    this.squash(nx, ny, Math.min(Math.abs(v) * 0.01, 3));
  }

  draw() { push(); translate(this.x, this.y); scale(this.sx, this.sy); FoodEntity.paint(this.info, this.r); pop(); }

  // 食材／料理外觀；紙袋、灶台、圖鑑也共用。
  // 有圖（素材/食材/名稱.png、素材/料理/名稱.png）就畫圖並等比縮放到直徑 2r 內；沒圖就畫色塊＋名稱
  static paint(f, r) {
    const pic = Art.icon(f.cat ? '食材' : '料理', f.name);
    if (pic) {
      const k = r * 2 / Math.max(pic.width, pic.height);
      image(pic, -pic.width * k / 2, -pic.height * k / 2, pic.width * k, pic.height * k);
      return;
    }
    noStroke();
    fill(f.color); ellipse(0, 0, r * 2);
    fill(255, 255, 255, 70); ellipse(-r * .3, -r * .35, r * .6, r * .35);                       // 高光
    const n = f.name.length, lines = n > 4 ? 2 : 1, per = Math.ceil(n / lines);                  // 超過 4 字分兩行
    fill('#2b1d10'); textAlign(CENTER, CENTER); textStyle(NORMAL); textSize(Math.max(7, Math.min(13, r * 1.7 / per)));
    text(lines === 2 ? f.name.slice(0, per) + '\n' + f.name.slice(per) : f.name, 0, 0);
  }

  // 圓形碰撞（推開＋反彈），回傳是否碰撞；被拖曳者視為不可推動
  static collide(a, b, bounce = CONFIG.physics.bounce) {
    const dx = b.x - a.x, dy = b.y - a.y, d = Math.hypot(dx, dy) || 0.001, min = a.r + b.r;
    if (d >= min) return false;
    const nx = dx / d, ny = dy / d, ov = min - d;
    const wa = a.dragging ? 0 : 1, wb = b.dragging ? 0 : 1, ws = wa + wb || 1;
    a.x -= nx * ov * wa / ws; a.y -= ny * ov * wa / ws;
    b.x += nx * ov * wb / ws; b.y += ny * ov * wb / ws;
    const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
    if (rv < 0) {
      const j = -(1 + bounce) * rv / ws;
      a.vx -= j * wa * nx; a.vy -= j * wa * ny; b.vx += j * wb * nx; b.vy += j * wb * ny;
      const s = Math.min(-rv * 0.03, 4); a.squash(nx, ny, s); b.squash(-nx, -ny, s);
    }
    return true;
  }
}
