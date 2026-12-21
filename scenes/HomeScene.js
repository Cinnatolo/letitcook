// 首頁：背景＋標題（Art.layers.home），開始按鈕會輕微呼吸縮放
class HomeScene {
  constructor() { this.name = 'home'; this.t = 0; }
  update(dt) { this.t += dt; }
  draw() {
    const r = LAYOUT.start, cx = r[0] + r[2] / 2, cy = r[1] + r[3] / 2, k = 1 + Math.sin(this.t * 3) * 0.03;
    push(); translate(cx, cy); scale(k); translate(-cx, -cy);
    image(Art.img.start, 0, 0, CONFIG.W, CONFIG.H);
    pop();
  }
  // 按開始：進入採購籃；還沒看過新手教學就自動播放
  pointerDown(x, y) {
    if (!inRect(x, y, LAYOUT.start)) return;
    Game.switchTo('basket');
    if (!GameStorage.state.tutorialDone) Tutorial.start();
  }
  pointerMove() {}
  pointerUp() {}
}
