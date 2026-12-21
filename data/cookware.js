// 灶台廚具：price 售價、mult 料理售價倍率、color 商店色塊顏色；食譜可用「@廚具名」指定只能用某個廚具做
const COOKWARE = {
  list: [], byId: {},
  def(o) { this.list.push(o); this.byId[o.id] = o; },
  get(id) { return this.byId[id] || this.byId.pot; }
};

// 價格依「賺錢速度」設計：一開始一道料理約 30～45 元，每 1～2 分鐘一道
COOKWARE.def({ id: 'pot', name: '湯鍋', price: 0, mult: 1.0, color: '#7a8590', desc: '最基本的鍋具，湯品與粥類的好幫手。' });
COOKWARE.def({ id: 'pan', name: '煎鍋', price: 250, mult: 1.1, color: '#5f6b73', desc: '平底煎鍋，煎排、義大利麵、煎餅都靠它。' });
COOKWARE.def({ id: 'wok', name: '炒鍋', price: 400, mult: 1.15, color: '#4a4f55', desc: '大火快炒，鍋氣十足；能做的熱炒最多。' });
COOKWARE.def({ id: 'steam', name: '蒸籠', price: 500, mult: 1.2, color: '#b89a6a', desc: '保留原味的蒸煮，布丁、麻糬與甜湯。' });
COOKWARE.def({ id: 'clay', name: '砂鍋', price: 700, mult: 1.25, color: '#9a6a4a', desc: '保溫極佳，適合燉湯、紅燒與滷味。' });
COOKWARE.def({ id: 'oven', name: '烤箱', price: 1000, mult: 1.3, color: '#6a6f78', desc: '焗烤與烘烤專用，售價倍率最高。' });
