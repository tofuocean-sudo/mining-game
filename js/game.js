// ==========================================
// 挖礦遊戲 - 主遊戲邏輯
// Mining Game - Main Game Logic
// ==========================================

class MiningGame {
    constructor() {
        this.ui = new GameUI();
        this.renderer = null;
        this.mineGenerator = new MineGenerator();

        // 遊戲狀態
        this.playerMoney = GAME_CONFIG.INITIAL_MONEY;
        this.shovels = 0;
        this.score = 0;
        this.currentLayer = -1; // -1 表示還沒進入礦坑
        this.gems = { diamond: 0, ruby: 0, sapphire: 0, emerald: 0 };
        this.items = []; // 從寶箱獲得的道具
        this.dugBlocks = new Set(); // 已挖掘的方塊
        this.visibleBlocks = new Set(); // 可見的方塊
        this.clickableBlocks = new Set(); // 可點擊的方塊
        this.detectorActive = false;
        this.detectorLayers = 0;
        this.gameOver = false;
        this.foundBigTreasure = false;
    }

    // 初始化遊戲
    init() {
        this.ui.init();
        this.ui.updateMoney(this.playerMoney);
        this.ui.updateShovelCost();

        // 綁定開始遊戲回調
        this.ui.onStartGame = (shovelCount) => {
            this.startGame(shovelCount);
        };

        // 綁定使用道具回調
        this.ui.onUseItem = (index) => {
            this.useItem(index);
        };

        this.ui.showScreen('start');
    }

    // 開始遊戲
    startGame(shovelCount) {
        const cost = shovelCount * GAME_CONFIG.SHOVEL_PRICE;

        if (!this.ui.validatePurchase(this.playerMoney)) {
            return;
        }

        // 扣除金錢
        this.playerMoney -= cost;
        this.shovels = shovelCount;
        this.score = 0;
        this.currentLayer = -1;
        this.gems = { diamond: 0, ruby: 0, sapphire: 0, emerald: 0 };
        this.items = [];
        this.dugBlocks.clear();
        this.visibleBlocks.clear();
        this.clickableBlocks.clear();
        this.detectorActive = false;
        this.detectorLayers = 0;
        this.gameOver = false;
        this.foundBigTreasure = false;

        // 生成礦坑
        this.mineGenerator.generate();

        // 顯示遊戲畫面（先顯示才能正確計算容器大小）
        this.ui.showScreen('game');

        // 初始化渲染器
        if (this.renderer) {
            this.renderer.clearBlocks();
            // 觸發 resize 以確保畫布大小正確
            this.renderer.onResize();
        } else {
            this.renderer = new GameRenderer(this.ui.getGameContainer());
            this.renderer.init();
            this.renderer.animate();

            // 綁定點擊事件
            this.renderer.getDomElement().addEventListener('click', (e) => {
                this.handleBlockClick(e);
            });
        }

        // 更新 UI
        this.ui.updateHUD(this.shovels, 0, this.score);
        this.ui.updateGemStats(this.gems);
        this.ui.updateItems(this.items);

        // 設置初始視角
        this.renderer.setCameraPosition(0);

        // 顯示第一層
        this.revealFirstLayer();
    }

    // 顯示第一層
    revealFirstLayer() {
        const { MINE_WIDTH, MINE_HEIGHT } = GAME_CONFIG;

        for (let y = 0; y < MINE_HEIGHT; y++) {
            for (let x = 0; x < MINE_WIDTH; x++) {
                const key = `${x},${y},0`;
                this.visibleBlocks.add(key);
                this.clickableBlocks.add(key);

                const blockType = this.mineGenerator.getBlock(x, y, 0);
                const health = this.mineGenerator.getBlockHealth(x, y, 0);
                this.renderer.addBlock(x, y, 0, blockType, health);
            }
        }
    }

    // 處理方塊點擊
    handleBlockClick(event) {
        if (this.gameOver) return;

        const blockData = this.renderer.getClickedBlock(event);
        if (!blockData) return;

        const { x, y, z } = blockData;
        const key = `${x},${y},${z}`;

        // 檢查是否可點擊
        if (!this.clickableBlocks.has(key)) {
            return;
        }

        // 檢查是否已挖掘
        if (this.dugBlocks.has(key)) {
            return;
        }

        const blockType = this.mineGenerator.getBlock(x, y, z);

        // 處理特殊方塊（不消耗鏟子）
        if (SPECIAL_BLOCK_TYPES.includes(blockType)) {
            this.handleSpecialBlock(x, y, z, blockType);
            return;
        }

        // 檢查鏟子數量
        if (this.shovels <= 0) {
            this.endGame(false);
            return;
        }

        // 處理石頭
        if (blockType === BLOCK_TYPES.STONE) {
            this.shovels--;
            const health = this.mineGenerator.damageBlock(x, y, z);

            if (health > 0) {
                // 石頭還沒破壞，更新材質顯示裂痕
                this.renderer.updateBlockTexture(x, y, z, blockType, health);
                this.ui.updateHUD(this.shovels, Math.max(0, this.currentLayer), this.score);
                this.ui.showMessage(`石頭！還需要 ${health} 次敲擊`, 1000);

                if (this.shovels <= 0) {
                    this.endGame(false);
                }
                return;
            }
        } else {
            // 其他方塊消耗 1 個鏟子
            this.shovels--;
        }

        // 挖掘方塊
        this.digBlock(x, y, z, blockType);

        // 更新 UI
        this.ui.updateHUD(this.shovels, Math.max(0, this.currentLayer), this.score);

        // 檢查遊戲結束條件
        if (this.shovels <= 0 && !this.gameOver) {
            this.endGame(false);
        }
    }

    // 挖掘方塊
    async digBlock(x, y, z, blockType) {
        const key = `${x},${y},${z}`;
        this.dugBlocks.add(key);
        this.renderer.removeBlock(x, y, z);

        // 處理寶石
        if (GEM_BLOCK_TYPES.includes(blockType)) {
            this.collectGem(blockType);
        }

        // 處理大祕寶
        if (blockType === BLOCK_TYPES.BIG_TREASURE) {
            this.foundBigTreasure = true;
            this.score += GAME_CONFIG.GEM_SCORES.BIG_TREASURE;
            this.ui.showMessage('🎉 找到大祕寶！', 3000);
            this.endGame(true);
            return;
        }

        // 檢查是否挖到下一層
        if (z > this.currentLayer) {
            const shouldAdvance = await this.ui.showAdvanceDialog();
            if (shouldAdvance) {
                this.advanceToLayer(z);
            }
        }

        // 更新可見和可點擊的方塊
        this.updateVisibility(x, y, z);
    }

    // 收集寶石
    collectGem(type) {
        const gemKey = type.toLowerCase();
        this.gems[gemKey] = (this.gems[gemKey] || 0) + 1;
        this.score += GAME_CONFIG.GEM_SCORES[type.toUpperCase()];
        this.ui.updateGemStats(this.gems);
        this.ui.showMessage(`獲得 ${BLOCK_NAMES[type]}！+${GAME_CONFIG.GEM_SCORES[type.toUpperCase()]} 分`, 1500);
    }

    // 處理特殊方塊
    handleSpecialBlock(x, y, z, type) {
        const key = `${x},${y},${z}`;
        this.dugBlocks.add(key);
        this.renderer.removeBlock(x, y, z);

        switch (type) {
            case BLOCK_TYPES.DYNAMITE:
                this.activateDynamite(x, y, z);
                break;
            case BLOCK_TYPES.MOLE:
                this.activateMole(x, y, z);
                break;
            case BLOCK_TYPES.DETECTOR:
                this.activateDetector(z);
                break;
            case BLOCK_TYPES.CHEST:
                this.openChest();
                break;
        }

        this.updateVisibility(x, y, z);
    }

    // 炸藥效果
    activateDynamite(cx, cy, cz) {
        this.ui.showMessage('💥 炸藥爆炸！', 2000);

        const { MINE_WIDTH, MINE_HEIGHT, MINE_DEPTH } = GAME_CONFIG;
        const { DYNAMITE_FORWARD } = GAME_CONFIG.SPECIAL_EFFECTS;

        // 炸掉周圍 8 格（同層）
        for (let dy = -1; dy <= 1; dy++) {
            for (let dx = -1; dx <= 1; dx++) {
                if (dx === 0 && dy === 0) continue;
                const nx = cx + dx;
                const ny = cy + dy;
                if (nx >= 0 && nx < MINE_WIDTH && ny >= 0 && ny < MINE_HEIGHT) {
                    this.destroyBlock(nx, ny, cz);
                }
            }
        }

        // 炸掉前方兩層 3x3
        for (let dz = 1; dz <= DYNAMITE_FORWARD; dz++) {
            const nz = cz + dz;
            if (nz >= MINE_DEPTH) break;

            for (let dy = -1; dy <= 1; dy++) {
                for (let dx = -1; dx <= 1; dx++) {
                    const nx = cx + dx;
                    const ny = cy + dy;
                    if (nx >= 0 && nx < MINE_WIDTH && ny >= 0 && ny < MINE_HEIGHT) {
                        this.destroyBlock(nx, ny, nz);
                    }
                }
            }
        }
    }

    // 土撥鼠效果
    activateMole(cx, cy, cz) {
        this.ui.showMessage('🐿️ 土撥鼠向前衝！', 2000);

        const { MINE_DEPTH } = GAME_CONFIG;
        const { MOLE_DISTANCE } = GAME_CONFIG.SPECIAL_EFFECTS;

        // 向前直挖 5 格
        for (let i = 1; i <= MOLE_DISTANCE; i++) {
            const nz = cz + i;
            if (nz >= MINE_DEPTH) break;
            this.destroyBlock(cx, cy, nz);
        }
    }

    // 探測儀效果
    activateDetector(currentZ) {
        const { DETECTOR_RANGE } = GAME_CONFIG.SPECIAL_EFFECTS;
        const { MINE_WIDTH, MINE_HEIGHT, MINE_DEPTH } = GAME_CONFIG;

        this.ui.showMessage('📡 探測儀啟動！透視前方區域', 3000);

        // 顯示當前層及前方 3 層的所有方塊
        for (let dz = 0; dz <= DETECTOR_RANGE; dz++) {
            const z = currentZ + dz;
            if (z >= MINE_DEPTH) break;

            for (let y = 0; y < MINE_HEIGHT; y++) {
                for (let x = 0; x < MINE_WIDTH; x++) {
                    const key = `${x},${y},${z}`;
                    if (!this.dugBlocks.has(key) && !this.visibleBlocks.has(key)) {
                        this.visibleBlocks.add(key);
                        const blockType = this.mineGenerator.getBlock(x, y, z);
                        const health = this.mineGenerator.getBlockHealth(x, y, z);
                        this.renderer.addBlock(x, y, z, blockType, health);
                    }
                }
            }
        }
    }

    // 開啟寶箱
    openChest() {
        // 隨機獲得一個道具
        const itemTypes = [BLOCK_TYPES.DYNAMITE, BLOCK_TYPES.MOLE, BLOCK_TYPES.DETECTOR];
        const item = itemTypes[Math.floor(Math.random() * itemTypes.length)];

        this.items.push(item);
        this.ui.updateItems(this.items);
        this.ui.showMessage(`📦 獲得 ${BLOCK_NAMES[item]}！已存入道具欄`, 2000);
    }

    // 使用道具
    useItem(index) {
        if (index < 0 || index >= this.items.length) return;
        if (this.gameOver) return;

        const item = this.items[index];
        this.items.splice(index, 1);
        this.ui.updateItems(this.items);

        // 找到當前層中心位置
        const { MINE_WIDTH, MINE_HEIGHT } = GAME_CONFIG;
        const cx = Math.floor(MINE_WIDTH / 2);
        const cy = Math.floor(MINE_HEIGHT / 2);
        const cz = Math.max(0, this.currentLayer);

        switch (item) {
            case BLOCK_TYPES.DYNAMITE:
                this.activateDynamite(cx, cy, cz);
                break;
            case BLOCK_TYPES.MOLE:
                this.activateMole(cx, cy, cz);
                break;
            case BLOCK_TYPES.DETECTOR:
                this.activateDetector(cz);
                break;
        }
    }

    // 破壞方塊（不消耗鏟子）
    destroyBlock(x, y, z) {
        const key = `${x},${y},${z}`;
        if (this.dugBlocks.has(key)) return;

        const blockType = this.mineGenerator.getBlock(x, y, z);
        if (!blockType || blockType === BLOCK_TYPES.AIR) return;

        this.dugBlocks.add(key);
        this.renderer.removeBlock(x, y, z);

        // 處理寶石（炸掉也能獲得）
        if (GEM_BLOCK_TYPES.includes(blockType)) {
            this.collectGem(blockType);
        }

        // 處理大祕寶
        if (blockType === BLOCK_TYPES.BIG_TREASURE) {
            this.foundBigTreasure = true;
            this.score += GAME_CONFIG.GEM_SCORES.BIG_TREASURE;
            this.ui.showMessage('🎉 炸到大祕寶！', 3000);
            setTimeout(() => this.endGame(true), 1000);
            return;
        }

        // 更新可見性
        this.updateVisibility(x, y, z);
    }

    // 前進到指定層
    advanceToLayer(layer) {
        this.currentLayer = layer;
        this.renderer.setCameraPosition(layer);

        // 清除後方層的方塊顯示
        const blocksToRemove = [];
        this.visibleBlocks.forEach(key => {
            const [x, y, z] = key.split(',').map(Number);
            if (z < layer) {
                blocksToRemove.push({ x, y, z, key });
            }
        });

        blocksToRemove.forEach(({ x, y, z, key }) => {
            this.visibleBlocks.delete(key);
            this.clickableBlocks.delete(key);
            if (!this.dugBlocks.has(key)) {
                this.renderer.removeBlock(x, y, z);
            }
        });

        this.ui.updateHUD(this.shovels, this.currentLayer, this.score);
    }

    // 更新可見性和可點擊狀態
    updateVisibility(dx, dy, dz) {
        const { MINE_WIDTH, MINE_HEIGHT, MINE_DEPTH } = GAME_CONFIG;

        // 同層四個方向
        const directions = [
            { x: -1, y: 0, z: 0 },
            { x: 1, y: 0, z: 0 },
            { x: 0, y: -1, z: 0 },
            { x: 0, y: 1, z: 0 },
            { x: 0, y: 0, z: 1 }, // 前方
        ];

        directions.forEach(dir => {
            const nx = dx + dir.x;
            const ny = dy + dir.y;
            const nz = dz + dir.z;

            if (nx >= 0 && nx < MINE_WIDTH &&
                ny >= 0 && ny < MINE_HEIGHT &&
                nz >= 0 && nz < MINE_DEPTH) {

                const key = `${nx},${ny},${nz}`;

                // 如果進入了礦坑且方塊在後方，不顯示
                if (this.currentLayer >= 0 && nz < this.currentLayer) {
                    return;
                }

                if (!this.dugBlocks.has(key) && !this.visibleBlocks.has(key)) {
                    this.visibleBlocks.add(key);
                    const blockType = this.mineGenerator.getBlock(nx, ny, nz);
                    const health = this.mineGenerator.getBlockHealth(nx, ny, nz);
                    this.renderer.addBlock(nx, ny, nz, blockType, health);
                }

                if (!this.dugBlocks.has(key)) {
                    this.clickableBlocks.add(key);
                }
            }
        });
    }

    // 結束遊戲
    endGame(won) {
        this.gameOver = true;

        // 計算獲得金錢
        const earnedMoney = Math.floor(this.score * GAME_CONFIG.SCORE_TO_MONEY_RATE);
        this.playerMoney += earnedMoney;

        // 顯示結算畫面
        setTimeout(() => {
            this.ui.showEndScreen({
                won,
                gems: this.gems,
                score: this.score,
                money: earnedMoney,
                bigTreasure: this.foundBigTreasure
            });

            // 更新開始畫面的金錢
            this.ui.updateMoney(this.playerMoney);
        }, 1000);
    }
}

// 遊戲入口
document.addEventListener('DOMContentLoaded', () => {
    const game = new MiningGame();
    game.init();
});
