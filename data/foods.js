// 食材資料：10 大類，依此順序排列（圖鑑、紙袋都照這個順序）
// 每個 addGroup 是一條升級鏈：同組內的順序即流理台升級順序（兩個相同食材相撞 → 同組下一個）；採購籃只生出每條鏈的第一個

// ===== 大類定義（name 是圖鑑標籤用的短名）=====
FOOD.defCat({ key: 'starch', name: '澱粉', full: '澱粉類', hue: 35, sat: 50, lit: 66, blurb: '提供穩定的能量，是許多料理的基底。' });
FOOD.defCat({ key: 'veg', name: '蔬菜', full: '蔬菜類', hue: 115, sat: 45, lit: 62, blurb: '帶來纖維、水分與清爽的口感。' });
FOOD.defCat({ key: 'mushroom', name: '菇類', full: '菇類', hue: 25, sat: 30, lit: 62, blurb: '富含鮮味，煮湯與爆香都很出色。' });
FOOD.defCat({ key: 'fruit', name: '水果', full: '水果類', hue: 345, sat: 60, lit: 68, blurb: '酸甜多汁，可入菜也能做甜點與飲品。' });
FOOD.defCat({ key: 'meat', name: '肉類', full: '肉類', hue: 5, sat: 55, lit: 62, blurb: '蛋白質與油脂的來源，是主菜的靈魂。' });
FOOD.defCat({ key: 'seafood', name: '海鮮', full: '海鮮與水產類', hue: 200, sat: 50, lit: 66, blurb: '帶有海味的鮮甜，火候一過就會失去細緻。' });
FOOD.defCat({ key: 'spice', name: '調味料', full: '辛香料與調味料類', hue: 45, sat: 65, lit: 60, blurb: '用量不大，卻決定整道菜的風味。' });
FOOD.defCat({ key: 'dairy', name: '奶蛋', full: '奶蛋類', hue: 50, sat: 55, lit: 80, blurb: '溫潤順口，早餐、甜點都少不了。' });
FOOD.defCat({ key: 'soy', name: '豆製品', full: '豆製品', hue: 75, sat: 35, lit: 68, blurb: '植物性蛋白，吸味能力強。' });
FOOD.defCat({ key: 'nut', name: '堅果', full: '堅果與種子類', hue: 28, sat: 45, lit: 58, blurb: '香氣濃郁，能增添口感與油脂香。' });

// ===== 1. 澱粉類 =====
FOOD.addGroup('starch', '白米 糙米 紫米 燕麥 玉米 地瓜 南瓜 馬鈴薯 芋頭 綠豆 紅豆 低筋麵粉 中筋麵粉 高筋麵粉 糯米粉 在來米粉 地瓜粉');
FOOD.addGroup('starch', '藜麥 蕎麥 薏仁 山藥 蓮藕 鷹嘴豆 木薯粉 麵包粉 太白粉 玉米粉 麵條 冬粉 米粉 河粉');
FOOD.addGroup('starch', '義大利麵 粄條 烏龍麵 蕎麥麵 吐司 麵包 年糕 湯圓 麻糬');

// ===== 2. 蔬菜類 =====
FOOD.addGroup('veg', '高麗菜 大白菜 小白菜 青江菜 菠菜 空心菜 地瓜葉 A菜 萵苣 芥蘭 油菜');
FOOD.addGroup('veg', '小黃瓜 大黃瓜 絲瓜 苦瓜 冬瓜 櫛瓜 佛手瓜 瓠瓜');
FOOD.addGroup('veg', '番茄 青椒 紅椒 黃椒 茄子 秋葵 玉米筍 四季豆 豌豆 毛豆 辣椒');
FOOD.addGroup('veg', '紅蘿蔔 白蘿蔔 洋蔥 大蒜 薑 竹筍 蘆筍 荸薺 牛蒡 茭白筍');

// ===== 3. 菇類 =====
FOOD.addGroup('mushroom', '香菇 金針菇 杏鮑菇 鴻喜菇 秀珍菇 木耳 蘑菇 松茸');

// ===== 4. 水果類 =====
FOOD.addGroup('fruit', '草莓 藍莓 葡萄 奇異果 百香果 小番茄 西瓜 木瓜 蘋果 水梨 芭樂 蓮霧');
FOOD.addGroup('fruit', '香蕉 鳳梨 椰子 柳丁 橘子 檸檬 萊姆 水蜜桃 芒果 櫻桃 李子 梅子 杏桃 荔枝 龍眼 棗子');
FOOD.addGroup('fruit', '楊桃 枇杷 山楂 柿子 無花果 榴槤 山竹 釋迦 波羅蜜 紅毛丹 覆盆子 黑莓 蔓越莓 桑椹 火龍果 哈密瓜 香瓜 葡萄柚 柚子 金桔');

// ===== 5. 肉類 =====
FOOD.addGroup('meat', '雞肉 雞胸肉 雞柳 雞腿排 棒棒腿 三節翅 翅小腿 雞爪 雞脖子 雞絞肉 雞心 雞胗 雞肝');
FOOD.addGroup('meat', '豬肉 梅花肉 五花肉 里肌 松阪肉 前腿肉 後腿肉 豬肋排 豬小排 豬絞肉 豬腳 豬肝 豬心 大腸');
FOOD.addGroup('meat', '牛肉 菲力 沙朗 肋眼 牛小排 板腱 牛腩 牛腱 牛五花 牛絞肉 牛舌 牛尾 牛肚');
FOOD.addGroup('meat', '鴨肉 鴨胸 鴨腿 鴨翅 鴨舌 鴨掌 鴨腸 鴨血');
FOOD.addGroup('meat', '羊肉 羊肩排 羊肋排 羊腿肉 羊五花 羊腱 羊腩');
FOOD.addGroup('meat', '鵝肉 鵝胸 鵝腿 鵝翅 鵝掌 鵝腸');

// ===== 6. 海鮮與水產類 =====
FOOD.addGroup('seafood', '鮭魚 鮪魚 鯖魚 秋刀魚 虱目魚 鱸魚 鯛魚 鱈魚 吳郭魚 鰻魚 旗魚 沙丁魚');
FOOD.addGroup('seafood', '蛤蜊 文蛤 蚵仔 干貝 淡菜 九孔 鮑魚 扇貝 鳳螺 花蛤');
FOOD.addGroup('seafood', '白蝦 草蝦 泰國蝦 明蝦 甜蝦 龍蝦 櫻花蝦 蝦米');
FOOD.addGroup('seafood', '紅蟳 沙公 沙母 帝王蟹 毛蟹 軟殼蟹');
FOOD.addGroup('seafood', '花枝 透抽 中卷 章魚 魷魚 海膽 海參');
FOOD.addGroup('seafood', '海帶 昆布 紫菜 海苔 龍鬚菜 髮菜');

// ===== 7. 辛香料與調味料類 =====
FOOD.addGroup('spice', '鹽 砂糖 黑糖 冰糖 味精');
FOOD.addGroup('spice', '醬油 醬油膏 魚露 番茄醬 甜辣醬 辣椒醬 豆瓣醬 沙茶醬');
FOOD.addGroup('spice', '味噌 麻油 香油 烏醋 白醋 果醋 米酒 味醂 蠔油');
FOOD.addGroup('spice', '沙拉油 葵花油 橄欖油 豬油');
FOOD.addGroup('spice', '蜂蜜 楓糖漿 麥芽糖 果醬');
FOOD.addGroup('spice', '蔥 紅蔥頭 薑 蒜頭 辣椒 九層塔 香菜 迷迭香 薄荷葉 芝麻');
FOOD.addGroup('spice', '胡椒 花椒 八角 肉桂 小茴香 孜然 丁香 月桂葉');
FOOD.addGroup('spice', '五香粉 咖哩粉 薑黃粉 辣椒粉 七味粉 義式綜合香料');

// ===== 8. 奶蛋類 =====
FOOD.addGroup('dairy', '鮮奶 保久乳 奶粉 煉乳 鮮奶油 奶油 優格 優酪乳');
FOOD.addGroup('dairy', '切達起司 莫札瑞拉起司 帕瑪森起司 奶油乳酪');
FOOD.addGroup('dairy', '雞蛋 鴨蛋 鳥蛋');
FOOD.addGroup('dairy', '皮蛋 鹹蛋 鐵蛋 滷蛋 茶葉蛋 溫泉蛋 溏心蛋');

// ===== 9. 豆製品 =====
FOOD.addGroup('soy', '黃豆 黑豆 毛豆 納豆');
FOOD.addGroup('soy', '板豆腐 嫩豆腐 凍豆腐 油豆腐 豆干 豆皮 素雞 麵筋');

// ===== 10. 堅果與種子類 =====
FOOD.addGroup('nut', '花生 核桃 杏仁 腰果 夏威夷豆 開心果 松子 榛果 栗子 南瓜子 葵花子 奇亞籽');
