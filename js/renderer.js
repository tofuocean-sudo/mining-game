// ==========================================
// 挖礦遊戲 - 3D 渲染模組
// Mining Game - 3D Renderer Module
// ==========================================

class GameRenderer {
    constructor(container) {
        this.container = container;
        this.scene = null;
        this.camera = null;
        this.renderer = null;
        this.blocks = new Map(); // 儲存方塊網格
        this.raycaster = new THREE.Raycaster();
        this.mouse = new THREE.Vector2();
        this.textureCache = {};
        this.revealedBlocks = new Set(); // 已顯示的方塊
        this.detectorActive = false;
        this.detectorLayer = 0;
    }

    // 初始化渲染器
    init() {
        // 建立場景
        this.scene = new THREE.Scene();
        this.scene.background = new THREE.Color(0x1a1a2e);

        // 建立攝影機
        this.camera = new THREE.PerspectiveCamera(
            GAME_CONFIG.CAMERA_FOV,
            this.container.clientWidth / this.container.clientHeight,
            0.1,
            1000
        );

        // 建立渲染器
        this.renderer = new THREE.WebGLRenderer({ antialias: true });
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
        this.renderer.setPixelRatio(window.devicePixelRatio);
        this.container.appendChild(this.renderer.domElement);

        // 添加光源
        const ambientLight = new THREE.AmbientLight(0xffffff, 0.6);
        this.scene.add(ambientLight);

        const directionalLight = new THREE.DirectionalLight(0xffffff, 0.8);
        directionalLight.position.set(5, 10, 5);
        this.scene.add(directionalLight);

        // 添加點光源（模擬礦燈）
        this.minerLight = new THREE.PointLight(0xffaa00, 1, 10);
        this.scene.add(this.minerLight);

        // 監聽視窗大小變化
        window.addEventListener('resize', () => this.onResize());

        // 生成材質
        this.generateTextures();
    }

    // 生成材質
    generateTextures() {
        Object.keys(BLOCK_TYPES).forEach(key => {
            const type = BLOCK_TYPES[key];
            if (type !== 'air') {
                this.textureCache[type] = this.createBlockTexture(type);
            }
        });

        // 生成石頭裂痕材質
        for (let i = 1; i <= GAME_CONFIG.STONE_DURABILITY; i++) {
            this.textureCache[`stone_crack_${i}`] = this.createCrackedStoneTexture(i);
        }
    }

    // 建立方塊材質
    createBlockTexture(type) {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');

        const baseColor = BLOCK_COLORS[type] || '#8B4513';

        // 填充基本顏色
        ctx.fillStyle = baseColor;
        ctx.fillRect(0, 0, 64, 64);

        // 添加噪點效果
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * 64;
            const y = Math.random() * 64;
            const size = Math.random() * 3 + 1;
            ctx.fillStyle = this.adjustBrightness(baseColor, (Math.random() - 0.5) * 40);
            ctx.fillRect(x, y, size, size);
        }

        // 特殊方塊添加標記
        if (type === BLOCK_TYPES.DYNAMITE) {
            this.drawDynamiteSymbol(ctx);
        } else if (type === BLOCK_TYPES.MOLE) {
            this.drawMoleSymbol(ctx);
        } else if (type === BLOCK_TYPES.DETECTOR) {
            this.drawDetectorSymbol(ctx);
        } else if (type === BLOCK_TYPES.CHEST) {
            this.drawChestSymbol(ctx);
        } else if (type === BLOCK_TYPES.BIG_TREASURE) {
            this.drawTreasureSymbol(ctx);
        } else if (GEM_BLOCK_TYPES.includes(type)) {
            this.drawGemSymbol(ctx, type);
        }

        // 添加邊框
        ctx.strokeStyle = this.adjustBrightness(baseColor, -30);
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, 62, 62);

        const texture = new THREE.CanvasTexture(canvas);
        texture.magFilter = THREE.NearestFilter;
        return texture;
    }

    // 繪製炸藥符號
    drawDynamiteSymbol(ctx) {
        ctx.fillStyle = '#FF0000';
        ctx.beginPath();
        ctx.arc(32, 32, 15, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('💣', 32, 32);
    }

    // 繪製土撥鼠符號
    drawMoleSymbol(ctx) {
        ctx.fillStyle = '#4a3728';
        ctx.beginPath();
        ctx.arc(32, 32, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('🐿️', 32, 32);
    }

    // 繪製探測儀符號
    drawDetectorSymbol(ctx) {
        ctx.fillStyle = '#2196F3';
        ctx.beginPath();
        ctx.arc(32, 32, 18, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('📡', 32, 32);
    }

    // 繪製寶箱符號
    drawChestSymbol(ctx) {
        ctx.fillStyle = '#8B4513';
        ctx.fillRect(12, 20, 40, 30);
        ctx.fillStyle = '#FFD700';
        ctx.fillRect(28, 30, 8, 10);
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '20px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('📦', 32, 32);
    }

    // 繪製大祕寶符號
    drawTreasureSymbol(ctx) {
        ctx.fillStyle = '#FFD700';
        ctx.beginPath();
        ctx.arc(32, 32, 20, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '28px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText('👑', 32, 32);
    }

    // 繪製寶石符號
    drawGemSymbol(ctx, type) {
        const gemEmoji = {
            [BLOCK_TYPES.DIAMOND]: '💎',
            [BLOCK_TYPES.RUBY]: '❤️',
            [BLOCK_TYPES.SAPPHIRE]: '💙',
            [BLOCK_TYPES.EMERALD]: '💚',
        };
        ctx.fillStyle = '#FFFFFF';
        ctx.font = '24px Arial';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(gemEmoji[type] || '💎', 32, 32);
    }

    // 建立石頭裂痕材質
    createCrackedStoneTexture(health) {
        const canvas = document.createElement('canvas');
        canvas.width = 64;
        canvas.height = 64;
        const ctx = canvas.getContext('2d');

        // 基本石頭
        ctx.fillStyle = BLOCK_COLORS[BLOCK_TYPES.STONE];
        ctx.fillRect(0, 0, 64, 64);

        // 添加噪點
        for (let i = 0; i < 100; i++) {
            const x = Math.random() * 64;
            const y = Math.random() * 64;
            const size = Math.random() * 3 + 1;
            ctx.fillStyle = this.adjustBrightness(BLOCK_COLORS[BLOCK_TYPES.STONE], (Math.random() - 0.5) * 40);
            ctx.fillRect(x, y, size, size);
        }

        // 根據血量繪製裂痕
        const cracks = GAME_CONFIG.STONE_DURABILITY - health;
        ctx.strokeStyle = '#333333';
        ctx.lineWidth = 2;

        if (cracks >= 1) {
            ctx.beginPath();
            ctx.moveTo(10, 10);
            ctx.lineTo(32, 32);
            ctx.lineTo(20, 54);
            ctx.stroke();
        }
        if (cracks >= 2) {
            ctx.beginPath();
            ctx.moveTo(54, 10);
            ctx.lineTo(32, 32);
            ctx.lineTo(50, 50);
            ctx.stroke();
        }

        // 添加邊框
        ctx.strokeStyle = '#555555';
        ctx.lineWidth = 2;
        ctx.strokeRect(1, 1, 62, 62);

        const texture = new THREE.CanvasTexture(canvas);
        texture.magFilter = THREE.NearestFilter;
        return texture;
    }

    // 調整顏色亮度
    adjustBrightness(hex, amount) {
        const num = parseInt(hex.replace('#', ''), 16);
        const r = Math.min(255, Math.max(0, (num >> 16) + amount));
        const g = Math.min(255, Math.max(0, ((num >> 8) & 0x00FF) + amount));
        const b = Math.min(255, Math.max(0, (num & 0x0000FF) + amount));
        return `rgb(${r},${g},${b})`;
    }

    // 建立方塊網格
    createBlock(x, y, z, type, health = 1) {
        const size = GAME_CONFIG.BLOCK_SIZE;
        const geometry = new THREE.BoxGeometry(size * 0.95, size * 0.95, size * 0.95);

        let texture;
        if (type === BLOCK_TYPES.STONE && health < GAME_CONFIG.STONE_DURABILITY) {
            texture = this.textureCache[`stone_crack_${health}`];
        } else {
            texture = this.textureCache[type];
        }

        const material = new THREE.MeshLambertMaterial({
            map: texture,
            transparent: false
        });

        const mesh = new THREE.Mesh(geometry, material);
        mesh.position.set(
            x * size - (GAME_CONFIG.MINE_WIDTH * size) / 2 + size / 2,
            y * size - (GAME_CONFIG.MINE_HEIGHT * size) / 2 + size / 2,
            -z * size
        );
        mesh.userData = { x, y, z, type };

        return mesh;
    }

    // 添加方塊到場景
    addBlock(x, y, z, type, health = 1) {
        const key = `${x},${y},${z}`;
        if (this.blocks.has(key)) {
            this.removeBlock(x, y, z);
        }

        const mesh = this.createBlock(x, y, z, type, health);
        this.scene.add(mesh);
        this.blocks.set(key, mesh);
        this.revealedBlocks.add(key);
    }

    // 移除方塊
    removeBlock(x, y, z) {
        const key = `${x},${y},${z}`;
        const mesh = this.blocks.get(key);
        if (mesh) {
            this.scene.remove(mesh);
            mesh.geometry.dispose();
            mesh.material.dispose();
            this.blocks.delete(key);
        }
    }

    // 更新方塊材質（用於石頭裂痕）
    updateBlockTexture(x, y, z, type, health) {
        const key = `${x},${y},${z}`;
        const mesh = this.blocks.get(key);
        if (mesh && type === BLOCK_TYPES.STONE) {
            const texture = this.textureCache[`stone_crack_${health}`];
            mesh.material.map = texture;
            mesh.material.needsUpdate = true;
        }
    }

    // 設置攝影機位置
    setCameraPosition(layer) {
        const size = GAME_CONFIG.BLOCK_SIZE;
        this.camera.position.set(0, 0, -layer * size + size * 3);
        this.camera.lookAt(0, 0, -layer * size - size * 5);

        // 更新礦燈位置
        this.minerLight.position.copy(this.camera.position);
    }

    // 設置透視效果（探測儀）
    setDetectorMode(active, currentLayer) {
        this.detectorActive = active;
        this.detectorLayer = currentLayer;
    }

    // 獲取點擊的方塊
    getClickedBlock(event) {
        const rect = this.renderer.domElement.getBoundingClientRect();
        this.mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
        this.mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

        this.raycaster.setFromCamera(this.mouse, this.camera);
        const intersects = this.raycaster.intersectObjects(Array.from(this.blocks.values()));

        if (intersects.length > 0) {
            return intersects[0].object.userData;
        }
        return null;
    }

    // 清除所有方塊
    clearBlocks() {
        this.blocks.forEach((mesh) => {
            this.scene.remove(mesh);
            mesh.geometry.dispose();
            mesh.material.dispose();
        });
        this.blocks.clear();
        this.revealedBlocks.clear();
    }

    // 視窗大小變化處理
    onResize() {
        this.camera.aspect = this.container.clientWidth / this.container.clientHeight;
        this.camera.updateProjectionMatrix();
        this.renderer.setSize(this.container.clientWidth, this.container.clientHeight);
    }

    // 渲染
    render() {
        this.renderer.render(this.scene, this.camera);
    }

    // 動畫循環
    animate() {
        requestAnimationFrame(() => this.animate());
        this.render();
    }

    // 取得渲染器 DOM 元素
    getDomElement() {
        return this.renderer.domElement;
    }
}
