// 採購籃容器主題：w 是各大類的出現權重（沒列出的分類不會出現）；colors[0] 是商店色塊顏色
const THEMES = {
  list: [], byId: {},
  // speed：生產速度倍率（新食材誕生與成長都會加快，例如 1.2 = 快 20%）
  def(id, name, price, speed, colors, w, desc) {
    Object.keys(w).forEach(k => { if (!FOOD.cats[k]) console.warn('主題含未知分類：', id, k); });
    const seed = Object.entries(w).sort((a, b) => b[1] - a[1])[0][0];   // 初次進入的初始食材取自權重最高的分類
    const t = { id, name, price, speed, colors, w, desc, seed };
    this.list.push(t); this.byId[id] = t;
  },
  get(id) { return this.byId[id] || this.byId.bamboo; }
};

THEMES.def('bamboo', '竹籃', 0, 1.0, ['#a9783f', '#7a5530'], { starch: 70, veg: 15, fruit: 10, meat: 5 }, '預設的採購籃。最容易長出澱粉，其次是蔬菜、水果與肉類。');
THEMES.def('veggie_box', '菜籃', 150, 1.1, ['#7a8f4a', '#5a6b36'], { veg: 70, starch: 10, mushroom: 10, spice: 10 }, '剛從菜園採收的木箱，蔬菜特別多。');
THEMES.def('fruit_basket', '水果盒', 150, 1.1, ['#c97b8a', '#a85a6b'], { fruit: 80, veg: 10, nut: 10 }, '水果店門口的提籃，香甜水果滿滿。');
THEMES.def('mixed_basket', '果菜箱', 400, 1.25, ['#8aa04a', '#647a32'], { fruit: 40, veg: 40, mushroom: 20, starch: 10, nut: 10 }, '市場的果菜籃，水果、蔬菜與菇類都容易出現。');
THEMES.def('mushroom_box', '太空包', 200, 1.15, ['#8a6a4a', '#5f4730'], { mushroom: 100 }, '鋪滿木屑的栽培箱，菇類冒得特別快。');
THEMES.def('fridge', '冰箱', 900, 1.4, ['#9fb7c9', '#d8e6f0'], { meat: 30, seafood: 30, dairy: 30, soy: 10 }, '冷藏室裡最容易出現肉類、海鮮與奶製品。');
THEMES.def('butcher_case', '冰櫃', 600, 1.3, ['#b04a4a', '#e8c8c8'], { meat: 70, seafood: 15, dairy: 15 }, '肉鋪的玻璃冷藏櫃，各種肉品琳琅滿目。');
THEMES.def('ice_box', '保麗龍箱', 600, 1.3, ['#4a86a8', '#bfe0ee'], { seafood: 90, meat: 10 }, '裝滿碎冰的保冷箱，魚貝蝦蟹與海藻應有盡有。');
THEMES.def('tea_cabinet', '冷藏櫃', 450, 1.25, ['#7a6a45', '#bfae82'], { dairy: 70, meat: 10, spice: 10, veg: 10 }, '擺滿蛋盒與奶製品的早餐櫃。');
THEMES.def('spice_rack', '調味料罐', 200, 1.15, ['#8a6a2a', '#c9a24a'], { spice: 100 }, '廚房牆邊的調味料架，鹽糖醬油香料都在這。');
THEMES.def('tofu_tank', '菜市場攤', 300, 1.2, ['#5f8a8a', '#a8d4d4'], { soy: 70, meat: 15, veg: 15 }, '傳統市場的豆腐攤水槽，豆製品特別多。');
THEMES.def('nut_jar', '密封罐', 200, 1.15, ['#8a5a3a', '#d9b98a'], { nut: 90, spice: 10 }, '一排排的玻璃儲物罐，堅果與種子滿滿。');
THEMES.def('tote', '阿嬤推車', 1200, 1.5, ['#4a7a9a', '#9ac0d8'],
  { starch: 10, veg: 10, fruit: 10, mushroom: 10, meat: 10, seafood: 10, spice: 10, dairy: 10, soy: 10, nut: 10 }, '什麼都有一點的購物提袋，所有分類機率均衡。');