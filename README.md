# 挖礦遊戲 Mining Game

一個可以在網頁瀏覽器直接遊玩的 3D 第一人稱挖礦遊戲。

## 🎮 遊戲玩法

### 開始遊戲
1. 輸入玩家名稱
2. 選擇購買的鏟子數量
3. 點擊「進入礦坑」開始遊戲

### 遊戲目標
- 使用鏟子挖掘方塊，收集寶石
- 找到第 50 層的大祕寶即可獲勝
- 鏟子用完時遊戲結束

### 方塊類型

| 類型 | 消耗鏟子 | 效果 |
|------|---------|------|
| 🟫 土方塊 | 1 | 無 |
| 🪨 石頭 | 3 | 每次敲擊顯示裂痕 |
| 💎 鑽石土 | 1 | +1000 分 |
| ❤️ 紅寶石土 | 1 | +400 分 |
| 💙 藍寶石土 | 1 | +200 分 |
| 💚 祖母綠土 | 1 | +100 分 |
| 💣 炸藥 | 0 | 炸掉周圍方塊 |
| 🐿️ 土撥鼠 | 0 | 向前直挖 5 格 |
| 📡 探測儀 | 0 | 透視前方 3 層 |
| 📦 寶箱 | 0 | 隨機獲得道具 |
| 👑 大祕寶 | 1 | 遊戲勝利 +10000 分 |

## ⚙️ 自訂參數

編輯 `js/config.js` 可調整以下參數：

```javascript
// 方塊生成數量
GENERATION: {
    EMERALD_COUNT: 50,      // 祖母綠數量
    SAPPHIRE_COUNT: 30,     // 藍寶石數量
    RUBY_COUNT: 15,         // 紅寶石數量
    DIAMOND_COUNT: 5,       // 鑽石數量
    SPECIAL_COUNT: 50,      // 特殊方塊數量
    STONE_COUNT: 100,       // 石頭數量
},

// 寶石分數
GEM_SCORES: {
    EMERALD: 100,           // 祖母綠
    SAPPHIRE: 200,          // 藍寶石
    RUBY: 400,              // 紅寶石
    DIAMOND: 1000,          // 鑽石
    BIG_TREASURE: 10000,    // 大祕寶
},

// 經濟設定
SHOVEL_PRICE: 10,           // 每把鏟子價格
SCORE_TO_MONEY_RATE: 0.01,  // 分數轉換金錢比率 (100:1)
```

## 🚀 本地運行

```bash
# 使用任意靜態伺服器
npx serve .

# 或者使用 Python
python -m http.server 8000

# 或者使用 PHP
php -S localhost:8000
```

然後在瀏覽器開啟 `http://localhost:3000` 或對應的位址。

## 🛠️ 技術架構

- **Three.js** - 3D 渲染引擎
- **原生 JavaScript** - 遊戲邏輯
- **CSS3** - 介面樣式與動畫

## 📁 檔案結構

```
mining-game/
├── index.html          # 主頁面
├── css/
│   └── style.css       # 樣式檔案
├── js/
│   ├── config.js       # 可調整參數配置
│   ├── game.js         # 主遊戲邏輯
│   ├── mine.js         # 礦坑生成
│   ├── renderer.js     # 3D 渲染
│   └── ui.js           # UI 控制
└── README.md           # 說明文件
```

## 📜 授權

MIT License
