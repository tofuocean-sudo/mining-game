// ==========================================
// 挖礦遊戲 - 礦坑生成模組
// Mining Game - Mine Generation Module
// ==========================================

class MineGenerator {
    constructor() {
        this.mine = [];
        this.blockHealth = []; // 追蹤石頭的血量
    }

    // 生成礦坑
    generate() {
        const { MINE_WIDTH, MINE_HEIGHT, MINE_DEPTH, GENERATION } = GAME_CONFIG;

        // 初始化空礦坑
        this.mine = [];
        this.blockHealth = [];

        for (let z = 0; z < MINE_DEPTH; z++) {
            const layer = [];
            const healthLayer = [];
            for (let y = 0; y < MINE_HEIGHT; y++) {
                const row = [];
                const healthRow = [];
                for (let x = 0; x < MINE_WIDTH; x++) {
                    row.push(null); // 先用 null 標記未分配
                    healthRow.push(1);
                }
                layer.push(row);
                healthLayer.push(healthRow);
            }
            this.mine.push(layer);
            this.blockHealth.push(healthLayer);
        }

        // Step 1: 第50層放置大祕寶（索引49）
        const treasureX = Math.floor(Math.random() * MINE_WIDTH);
        const treasureY = Math.floor(Math.random() * MINE_HEIGHT);
        this.mine[MINE_DEPTH - 1][treasureY][treasureX] = BLOCK_TYPES.BIG_TREASURE;

        // 第50層其餘填滿土方塊
        for (let y = 0; y < MINE_HEIGHT; y++) {
            for (let x = 0; x < MINE_WIDTH; x++) {
                if (this.mine[MINE_DEPTH - 1][y][x] === null) {
                    this.mine[MINE_DEPTH - 1][y][x] = BLOCK_TYPES.DIRT;
                }
            }
        }

        // Step 2: 第1層填滿土方塊（索引0）
        for (let y = 0; y < MINE_HEIGHT; y++) {
            for (let x = 0; x < MINE_WIDTH; x++) {
                this.mine[0][y][x] = BLOCK_TYPES.DIRT;
            }
        }

        // 收集第2-49層的可用位置（索引1-48）
        const availablePositions = [];
        for (let z = 1; z < MINE_DEPTH - 1; z++) {
            for (let y = 0; y < MINE_HEIGHT; y++) {
                for (let x = 0; x < MINE_WIDTH; x++) {
                    availablePositions.push({ x, y, z });
                }
            }
        }

        // 洗牌函數
        const shuffle = (array) => {
            for (let i = array.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [array[i], array[j]] = [array[j], array[i]];
            }
            return array;
        };

        shuffle(availablePositions);

        let posIndex = 0;

        // Step 3: 放置祖母綠
        for (let i = 0; i < GENERATION.EMERALD_COUNT && posIndex < availablePositions.length; i++) {
            const pos = availablePositions[posIndex++];
            this.mine[pos.z][pos.y][pos.x] = BLOCK_TYPES.EMERALD;
        }

        // Step 4: 放置藍寶石
        for (let i = 0; i < GENERATION.SAPPHIRE_COUNT && posIndex < availablePositions.length; i++) {
            const pos = availablePositions[posIndex++];
            this.mine[pos.z][pos.y][pos.x] = BLOCK_TYPES.SAPPHIRE;
        }

        // Step 5: 放置紅寶石
        for (let i = 0; i < GENERATION.RUBY_COUNT && posIndex < availablePositions.length; i++) {
            const pos = availablePositions[posIndex++];
            this.mine[pos.z][pos.y][pos.x] = BLOCK_TYPES.RUBY;
        }

        // Step 6: 放置鑽石
        for (let i = 0; i < GENERATION.DIAMOND_COUNT && posIndex < availablePositions.length; i++) {
            const pos = availablePositions[posIndex++];
            this.mine[pos.z][pos.y][pos.x] = BLOCK_TYPES.DIAMOND;
        }

        // Step 7: 放置特殊方塊
        for (let i = 0; i < GENERATION.SPECIAL_COUNT && posIndex < availablePositions.length; i++) {
            const pos = availablePositions[posIndex++];
            const specialType = SPECIAL_BLOCK_TYPES[Math.floor(Math.random() * SPECIAL_BLOCK_TYPES.length)];
            this.mine[pos.z][pos.y][pos.x] = specialType;
        }

        // Step 8: 放置石頭
        for (let i = 0; i < GENERATION.STONE_COUNT && posIndex < availablePositions.length; i++) {
            const pos = availablePositions[posIndex++];
            this.mine[pos.z][pos.y][pos.x] = BLOCK_TYPES.STONE;
            this.blockHealth[pos.z][pos.y][pos.x] = GAME_CONFIG.STONE_DURABILITY;
        }

        // Step 9: 剩餘空間填滿土方塊
        while (posIndex < availablePositions.length) {
            const pos = availablePositions[posIndex++];
            this.mine[pos.z][pos.y][pos.x] = BLOCK_TYPES.DIRT;
        }

        return this.mine;
    }

    // 取得方塊
    getBlock(x, y, z) {
        if (this.isValidPosition(x, y, z)) {
            return this.mine[z][y][x];
        }
        return null;
    }

    // 設置方塊
    setBlock(x, y, z, type) {
        if (this.isValidPosition(x, y, z)) {
            this.mine[z][y][x] = type;
        }
    }

    // 取得方塊血量
    getBlockHealth(x, y, z) {
        if (this.isValidPosition(x, y, z)) {
            return this.blockHealth[z][y][x];
        }
        return 0;
    }

    // 減少方塊血量
    damageBlock(x, y, z) {
        if (this.isValidPosition(x, y, z)) {
            this.blockHealth[z][y][x]--;
            return this.blockHealth[z][y][x];
        }
        return 0;
    }

    // 檢查位置是否有效
    isValidPosition(x, y, z) {
        const { MINE_WIDTH, MINE_HEIGHT, MINE_DEPTH } = GAME_CONFIG;
        return x >= 0 && x < MINE_WIDTH &&
            y >= 0 && y < MINE_HEIGHT &&
            z >= 0 && z < MINE_DEPTH;
    }

    // 取得礦坑資料
    getMine() {
        return this.mine;
    }
}
