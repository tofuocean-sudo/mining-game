// ==========================================
// 挖礦遊戲 - UI 控制模組
// Mining Game - UI Control Module
// ==========================================

class GameUI {
    constructor() {
        this.elements = {};
        this.onStartGame = null;
        this.onUseItem = null;
    }

    // 初始化 UI 元素引用
    init() {
        this.elements = {
            // 畫面容器
            startScreen: document.getElementById('start-screen'),
            gameScreen: document.getElementById('game-screen'),
            endScreen: document.getElementById('end-screen'),

            // 開始畫面
            playerName: document.getElementById('player-name'),
            playerMoney: document.getElementById('player-money'),
            shovelCount: document.getElementById('shovel-count'),
            shovelCost: document.getElementById('shovel-cost'),
            startButton: document.getElementById('start-button'),

            // 遊戲畫面
            gameContainer: document.getElementById('game-container'),
            hudShovels: document.getElementById('hud-shovels'),
            hudLayer: document.getElementById('hud-layer'),
            hudScore: document.getElementById('hud-score'),
            gemStats: document.getElementById('gem-stats'),
            itemSlots: document.getElementById('item-slots'),
            messageBox: document.getElementById('message-box'),

            // 結算畫面
            endTitle: document.getElementById('end-title'),
            endStats: document.getElementById('end-stats'),
            restartButton: document.getElementById('restart-button'),

            // 對話框
            advanceDialog: document.getElementById('advance-dialog'),
            advanceYes: document.getElementById('advance-yes'),
            advanceNo: document.getElementById('advance-no'),
        };

        this.bindEvents();
    }

    // 綁定事件
    bindEvents() {
        // 購買鏟子數量變化
        this.elements.shovelCount.addEventListener('input', () => {
            this.updateShovelCost();
        });

        // 開始遊戲按鈕
        this.elements.startButton.addEventListener('click', () => {
            if (this.onStartGame) {
                const count = parseInt(this.elements.shovelCount.value) || 0;
                this.onStartGame(count);
            }
        });

        // 重新開始按鈕
        this.elements.restartButton.addEventListener('click', () => {
            this.showScreen('start');
        });
    }

    // 更新鏟子費用顯示
    updateShovelCost() {
        const count = parseInt(this.elements.shovelCount.value) || 0;
        const cost = count * GAME_CONFIG.SHOVEL_PRICE;
        this.elements.shovelCost.textContent = cost;
    }

    // 顯示指定畫面
    showScreen(screen) {
        this.elements.startScreen.classList.add('hidden');
        this.elements.gameScreen.classList.add('hidden');
        this.elements.endScreen.classList.add('hidden');

        switch (screen) {
            case 'start':
                this.elements.startScreen.classList.remove('hidden');
                break;
            case 'game':
                this.elements.gameScreen.classList.remove('hidden');
                break;
            case 'end':
                this.elements.endScreen.classList.remove('hidden');
                break;
        }
    }

    // 更新玩家金錢顯示
    updateMoney(amount) {
        this.elements.playerMoney.textContent = amount;
    }

    // 更新 HUD
    updateHUD(shovels, layer, score) {
        this.elements.hudShovels.textContent = shovels;
        this.elements.hudLayer.textContent = `${layer + 1} / ${GAME_CONFIG.MINE_DEPTH}`;
        this.elements.hudScore.textContent = score;
    }

    // 更新寶石統計
    updateGemStats(gems) {
        this.elements.gemStats.innerHTML = `
            <div class="gem-item diamond">💎 ${gems.diamond || 0}</div>
            <div class="gem-item ruby">❤️ ${gems.ruby || 0}</div>
            <div class="gem-item sapphire">💙 ${gems.sapphire || 0}</div>
            <div class="gem-item emerald">💚 ${gems.emerald || 0}</div>
        `;
    }

    // 更新道具欄
    updateItems(items) {
        this.elements.itemSlots.innerHTML = '';
        items.forEach((item, index) => {
            const slot = document.createElement('div');
            slot.className = 'item-slot';
            slot.dataset.index = index;

            const emoji = {
                [BLOCK_TYPES.DYNAMITE]: '💣',
                [BLOCK_TYPES.MOLE]: '🐿️',
                [BLOCK_TYPES.DETECTOR]: '📡',
            };

            slot.innerHTML = `<span class="item-icon">${emoji[item] || '?'}</span>`;
            slot.title = BLOCK_NAMES[item] || item;

            slot.addEventListener('click', () => {
                if (this.onUseItem) {
                    this.onUseItem(index);
                }
            });

            this.elements.itemSlots.appendChild(slot);
        });
    }

    // 顯示訊息
    showMessage(message, duration = 2000) {
        this.elements.messageBox.textContent = message;
        this.elements.messageBox.classList.remove('hidden');
        this.elements.messageBox.classList.add('show');

        setTimeout(() => {
            this.elements.messageBox.classList.remove('show');
            setTimeout(() => {
                this.elements.messageBox.classList.add('hidden');
            }, 300);
        }, duration);
    }

    // 顯示前進對話框
    showAdvanceDialog() {
        return new Promise((resolve) => {
            this.elements.advanceDialog.classList.remove('hidden');

            const yesHandler = () => {
                this.elements.advanceDialog.classList.add('hidden');
                this.elements.advanceYes.removeEventListener('click', yesHandler);
                this.elements.advanceNo.removeEventListener('click', noHandler);
                resolve(true);
            };

            const noHandler = () => {
                this.elements.advanceDialog.classList.add('hidden');
                this.elements.advanceYes.removeEventListener('click', yesHandler);
                this.elements.advanceNo.removeEventListener('click', noHandler);
                resolve(false);
            };

            this.elements.advanceYes.addEventListener('click', yesHandler);
            this.elements.advanceNo.addEventListener('click', noHandler);
        });
    }

    // 顯示結算畫面
    showEndScreen(result) {
        const { won, gems, score, money, bigTreasure } = result;

        this.elements.endTitle.textContent = won ? '🎉 恭喜！挖到大祕寶！' : '⛏️ 鏟子用完了';
        this.elements.endTitle.className = won ? 'end-title victory' : 'end-title defeat';

        let statsHTML = `
            <div class="stats-section">
                <h3>寶石收集</h3>
                <div class="stats-row">
                    <span>💎 鑽石</span>
                    <span>${gems.diamond || 0} 個 × ${GAME_CONFIG.GEM_SCORES.DIAMOND} = ${(gems.diamond || 0) * GAME_CONFIG.GEM_SCORES.DIAMOND} 分</span>
                </div>
                <div class="stats-row">
                    <span>❤️ 紅寶石</span>
                    <span>${gems.ruby || 0} 個 × ${GAME_CONFIG.GEM_SCORES.RUBY} = ${(gems.ruby || 0) * GAME_CONFIG.GEM_SCORES.RUBY} 分</span>
                </div>
                <div class="stats-row">
                    <span>💙 藍寶石</span>
                    <span>${gems.sapphire || 0} 個 × ${GAME_CONFIG.GEM_SCORES.SAPPHIRE} = ${(gems.sapphire || 0) * GAME_CONFIG.GEM_SCORES.SAPPHIRE} 分</span>
                </div>
                <div class="stats-row">
                    <span>💚 祖母綠</span>
                    <span>${gems.emerald || 0} 個 × ${GAME_CONFIG.GEM_SCORES.EMERALD} = ${(gems.emerald || 0) * GAME_CONFIG.GEM_SCORES.EMERALD} 分</span>
                </div>
        `;

        if (bigTreasure) {
            statsHTML += `
                <div class="stats-row treasure">
                    <span>👑 大祕寶</span>
                    <span>${GAME_CONFIG.GEM_SCORES.BIG_TREASURE} 分</span>
                </div>
            `;
        }

        statsHTML += `
            </div>
            <div class="stats-section">
                <h3>結算</h3>
                <div class="stats-row total">
                    <span>總分數</span>
                    <span>${score} 分</span>
                </div>
                <div class="stats-row">
                    <span>轉換比率</span>
                    <span>100 : 1</span>
                </div>
                <div class="stats-row money">
                    <span>獲得金錢</span>
                    <span>💰 ${money}</span>
                </div>
            </div>
        `;

        this.elements.endStats.innerHTML = statsHTML;
        this.showScreen('end');
    }

    // 取得遊戲容器
    getGameContainer() {
        return this.elements.gameContainer;
    }

    // 取得購買的鏟子數量
    getShovelCount() {
        return parseInt(this.elements.shovelCount.value) || 0;
    }

    // 驗證購買
    validatePurchase(money) {
        const count = this.getShovelCount();
        const cost = count * GAME_CONFIG.SHOVEL_PRICE;

        if (count <= 0) {
            this.showMessage('請輸入要購買的鏟子數量！');
            return false;
        }

        if (cost > money) {
            this.showMessage('金錢不足！');
            return false;
        }

        return true;
    }
}
