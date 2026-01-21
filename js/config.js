// ==========================================
// 挖礦遊戲 - 可調整參數配置
// Mining Game - Configurable Parameters
// ==========================================

const GAME_CONFIG = {
    // ========== 礦坑設定 ==========
    MINE_WIDTH: 5,          // 礦坑寬度
    MINE_HEIGHT: 5,         // 礦坑高度
    MINE_DEPTH: 50,         // 礦坑深度（層數）

    // ========== 方塊生成數量 (可直接修改) ==========
    GENERATION: {
        EMERALD_COUNT: 50,      // 祖母綠數量
        SAPPHIRE_COUNT: 30,     // 藍寶石數量
        RUBY_COUNT: 15,         // 紅寶石數量
        DIAMOND_COUNT: 5,       // 鑽石數量
        SPECIAL_COUNT: 50,      // 特殊方塊數量
        STONE_COUNT: 100,       // 石頭數量
    },

    // ========== 寶石分數 (可直接修改) ==========
    GEM_SCORES: {
        EMERALD: 100,           // 祖母綠 100分
        SAPPHIRE: 200,          // 藍寶石 200分
        RUBY: 400,              // 紅寶石 400分
        DIAMOND: 1000,          // 鑽石 1000分
        BIG_TREASURE: 10000,    // 大祕寶 10000分
    },

    // ========== 經濟設定 (可直接修改) ==========
    SHOVEL_PRICE: 10,           // 每把鏟子價格
    SCORE_TO_MONEY_RATE: 0.01,  // 分數轉換金錢比率 (100:1)
    INITIAL_MONEY: 1000,        // 玩家初始金錢

    // ========== 石頭設定 ==========
    STONE_DURABILITY: 3,        // 石頭需要敲擊次數

    // ========== 特殊方塊效果設定 ==========
    SPECIAL_EFFECTS: {
        DYNAMITE_RANGE: 1,      // 炸藥爆炸範圍（周圍格數）
        DYNAMITE_FORWARD: 2,    // 炸藥向前炸幾層
        MOLE_DISTANCE: 5,       // 土撥鼠向前挖幾格
        DETECTOR_RANGE: 3,      // 探測儀透視前方幾層
    },

    // ========== 視覺設定 ==========
    BLOCK_SIZE: 1,              // 方塊大小
    CAMERA_FOV: 75,             // 視野角度
};

// 方塊類型常數
const BLOCK_TYPES = {
    AIR: 'air',
    DIRT: 'dirt',
    STONE: 'stone',
    DIAMOND: 'diamond',
    RUBY: 'ruby',
    SAPPHIRE: 'sapphire',
    EMERALD: 'emerald',
    DYNAMITE: 'dynamite',
    MOLE: 'mole',
    DETECTOR: 'detector',
    CHEST: 'chest',
    BIG_TREASURE: 'big_treasure',
};

// 特殊方塊列表
const SPECIAL_BLOCK_TYPES = [
    BLOCK_TYPES.DYNAMITE,
    BLOCK_TYPES.MOLE,
    BLOCK_TYPES.DETECTOR,
    BLOCK_TYPES.CHEST,
];

// 寶石方塊列表
const GEM_BLOCK_TYPES = [
    BLOCK_TYPES.DIAMOND,
    BLOCK_TYPES.RUBY,
    BLOCK_TYPES.SAPPHIRE,
    BLOCK_TYPES.EMERALD,
];

// 方塊顏色配置
const BLOCK_COLORS = {
    [BLOCK_TYPES.DIRT]: '#8B4513',
    [BLOCK_TYPES.STONE]: '#808080',
    [BLOCK_TYPES.DIAMOND]: '#00FFFF',
    [BLOCK_TYPES.RUBY]: '#FF0000',
    [BLOCK_TYPES.SAPPHIRE]: '#0000FF',
    [BLOCK_TYPES.EMERALD]: '#00FF00',
    [BLOCK_TYPES.DYNAMITE]: '#FF4500',
    [BLOCK_TYPES.MOLE]: '#D2691E',
    [BLOCK_TYPES.DETECTOR]: '#FFD700',
    [BLOCK_TYPES.CHEST]: '#DAA520',
    [BLOCK_TYPES.BIG_TREASURE]: '#FFD700',
};

// 方塊中文名稱
const BLOCK_NAMES = {
    [BLOCK_TYPES.DIRT]: '土方塊',
    [BLOCK_TYPES.STONE]: '石頭',
    [BLOCK_TYPES.DIAMOND]: '鑽石',
    [BLOCK_TYPES.RUBY]: '紅寶石',
    [BLOCK_TYPES.SAPPHIRE]: '藍寶石',
    [BLOCK_TYPES.EMERALD]: '祖母綠',
    [BLOCK_TYPES.DYNAMITE]: '炸藥',
    [BLOCK_TYPES.MOLE]: '土撥鼠',
    [BLOCK_TYPES.DETECTOR]: '探測儀',
    [BLOCK_TYPES.CHEST]: '寶箱',
    [BLOCK_TYPES.BIG_TREASURE]: '大祕寶',
};
