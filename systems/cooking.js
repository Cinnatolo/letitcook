// 灶台判定：鍋中三樣食材符合哪道料理（DISH），算出售價
// 售價 = 三樣食材價值總和（升級越多次越值錢）× 食譜倍率 × 目前廚具倍率
const Cooking = {
  // ids：鍋中三樣食材的編號；回傳 { id, name, color, money, need }（need：符合食譜但缺少的限定廚具名稱）
  resolve(ids, wareId) {
    const ware = COOKWARE.get(wareId), names = ids.map(id => FOOD.info(id).name);
    const value = ids.reduce((a, id) => a + FOOD.value(id), 0);
    const hits = DISH.match(names);                                 // 可能有多道料理共用同一組合
    const ok = hits.filter(d => !d.ware || d.ware === ware.id);      // 限定廚具的食譜要用對廚具
    // 有做得出來的食譜 → 隨機挑一道；都不行 → 黑暗料理
    const d = ok.length ? ok[Math.floor(Math.random() * ok.length)] : DISH.fallback;
    const need = ok.length ? null : hits.map(h => DISH.wareName(h)).find(Boolean) || null;
    return { id: d.id, name: d.name, color: d.color, need, money: Math.max(1, Math.round(value * DISH.multOf(d) * ware.mult)) };
  }
};
