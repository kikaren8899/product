const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const startBtn = document.getElementById('start-btn');
const restartBtn = document.getElementById('restart-btn');
const scoreEl = document.getElementById('score');
const finalScoreEl = document.getElementById('final-score');
const timeEl = document.getElementById('time');
const quitBtn = document.getElementById('quit-btn');

// ゲーム設定
const GAME_WIDTH = 800; // コンテナサイズに合わせる
const GAME_HEIGHT = 600;
let gameRunning = false;
let score = 0;
const GAME_DURATION = 300; // 5分 (秒)
let timeLeft = GAME_DURATION;
let lastTimerTick = 0;

function updateTimeDisplay() {
    const m = Math.floor(Math.max(0, timeLeft) / 60);
    const s = Math.floor(Math.max(0, timeLeft) % 60);
    timeEl.textContent = `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
}

// キャンバスサイズ設定
canvas.width = GAME_WIDTH;
canvas.height = GAME_HEIGHT;

// カメラ
let camera = { x: 0, y: 0 };

// ワールド設定
const worldSize = 4000;
const gridSize = 50;

// エサのアイコンリスト (果物やお菓子)
const foodIcons = ['🍎', '🍌', '🍇', '🍉', '🍓', '🍒', '🍑', '🍍', '🥝', '🍪', '🍩', '🍬', '🍭', '🧁', '🍰'];

// エンティティ
let player;
let bots = [];
let foods = [];

// ユーティリティ
function randomRange(min, max) { return Math.random() * (max - min) + min; }
function randomColor() { return `hsl(${Math.random() * 360}, 70%, 50%)`; }
function randomFoodIcon() { return foodIcons[Math.floor(Math.random() * foodIcons.length)]; }

class Snake {
    constructor(x, y, isBot = false) {
        this.x = x;
        this.y = y;
        this.isBot = isBot;
        this.angle = Math.random() * Math.PI * 2;
        this.targetAngle = this.angle;
        this.speed = 3;
        this.radius = 12; // 少し大きく
        this.length = 10; // 初期長さ
        this.history = []; // 軌跡
        this.color = isBot ? randomColor() : '#00f260';
        this.headColor = '#fff';
        this.score = 0;
        this.boosting = false;
        this.dead = false;

        // 初期履歴
        for (let i = 0; i < this.length * 5; i++) {
            this.history.push({ x: x, y: y });
        }
    }

    update(mouseFn) {
        if (this.dead) return;

        // 目標角度
        if (!this.isBot) {
            // マウス座標 (canvas内座標 + カメラ位置)
            const rect = canvas.getBoundingClientRect();
            // mouseFn.x は clientX なので rect.left を引く必要がある
            // ただし mouseFn 自体は clientX を持っている前提
            const mx = (mouseFn.targetX || 0) + camera.x;
            const my = (mouseFn.targetY || 0) + camera.y;
            this.targetAngle = Math.atan2(my - this.y, mx - this.x);
            this.speed = mouseFn.boosting ? 5 : 3;
        } else {
            if (Math.random() < 0.05) this.targetAngle += randomRange(-1, 1);
            this.speed = 3;
            // 境界回避
            if (this.x < 100) this.targetAngle = 0;
            if (this.x > worldSize - 100) this.targetAngle = Math.PI;
            if (this.y < 100) this.targetAngle = Math.PI / 2;
            if (this.y > worldSize - 100) this.targetAngle = -Math.PI / 2;
        }

        // 角度補間
        let diff = this.targetAngle - this.angle;
        while (diff < -Math.PI) diff += Math.PI * 2;
        while (diff > Math.PI) diff -= Math.PI * 2;
        this.angle += diff * 0.1;

        // 移動
        this.x += Math.cos(this.angle) * this.speed;
        this.y += Math.sin(this.angle) * this.speed;

        this.x = Math.max(0, Math.min(worldSize, this.x));
        this.y = Math.max(0, Math.min(worldSize, this.y));

        this.history.unshift({ x: this.x, y: this.y });
        if (this.history.length > this.length * 4) { // 長さ調整
            this.history.pop();
        }
    }

    draw(ctx) {
        if (this.dead) return;

        // 体
        const spacing = 4;
        for (let i = this.history.length - 1; i >= 0; i -= spacing) {
            if (i / spacing >= this.length) continue;

            const pos = this.history[i];
            const sizeRatio = 1 - (i / this.history.length) * 0.2;

            ctx.beginPath();
            ctx.arc(pos.x - camera.x, pos.y - camera.y, this.radius * sizeRatio, 0, Math.PI * 2);
            ctx.fillStyle = this.color;
            ctx.fill();
        }

        // 頭
        ctx.beginPath();
        ctx.arc(this.x - camera.x, this.y - camera.y, this.radius + 2, 0, Math.PI * 2);
        ctx.fillStyle = this.headColor;
        ctx.fill();

        // 目
        const ex = Math.cos(this.angle + 0.6) * 7;
        const ey = Math.sin(this.angle + 0.6) * 7;
        const ex2 = Math.cos(this.angle - 0.6) * 7;
        const ey2 = Math.sin(this.angle - 0.6) * 7;

        ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.arc(this.x + ex - camera.x, this.y + ey - camera.y, 3, 0, Math.PI * 2); ctx.fill();
        ctx.beginPath(); ctx.arc(this.x + ex2 - camera.x, this.y + ey2 - camera.y, 3, 0, Math.PI * 2); ctx.fill();
    }
}

class Food {
    constructor() {
        this.x = randomRange(0, worldSize);
        this.y = randomRange(0, worldSize);
        this.icon = randomFoodIcon(); // ランダムなアイコン
        this.size = randomRange(18, 24); // フォントサイズ
        this.value = 1;
        // 当たり判定用半径
        this.radius = this.size / 2;
    }

    draw(ctx) {
        ctx.font = `${this.size}px serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        // 影効果
        ctx.shadowBlur = 10;
        ctx.shadowColor = 'rgba(255,255,255,0.5)';
        ctx.fillText(this.icon, this.x - camera.x, this.y - camera.y);
        ctx.shadowBlur = 0;
    }
}

function initGame() {
    player = new Snake(worldSize / 2, worldSize / 2, false);
    bots = [];
    foods = [];
    score = 0;
    scoreEl.textContent = 0;
    quitBtn.style.display = 'inline-block';

    timeLeft = GAME_DURATION;
    updateTimeDisplay();
    lastTimerTick = Date.now();

    for (let i = 0; i < 8; i++) { // ボット数少し減らす
        bots.push(new Snake(randomRange(0, worldSize), randomRange(0, worldSize), true));
    }
    for (let i = 0; i < 200; i++) {
        foods.push(new Food());
    }

    gameRunning = true;
    loop();
}

// マウス入力管理
const mouseInput = { targetX: 0, targetY: 0, boosting: false };
// canvas内座標に変換
canvas.addEventListener('mousemove', e => {
    // コンテナ内での座標
    // canvasは800x600固定
    mouseInput.targetX = e.offsetX;
    mouseInput.targetY = e.offsetY;
});
canvas.addEventListener('mousedown', () => mouseInput.boosting = true);
canvas.addEventListener('mouseup', () => mouseInput.boosting = false);

// メインループ
function loop() {
    if (!gameRunning) return;

    const now = Date.now();
    if (now - lastTimerTick >= 1000) {
        timeLeft--;
        updateTimeDisplay();
        lastTimerTick += 1000;
        if (timeLeft <= 0) {
            player.dead = true;
        }
    }

    // 背景クリア
    // radial gradientはcssでやってるが、canvas自体は透明にしておく？
    // いや、前のフレームを消す必要がある
    ctx.clearRect(0, 0, GAME_WIDTH, GAME_HEIGHT);

    // カメラ更新
    camera.x = player.x - GAME_WIDTH / 2;
    camera.y = player.y - GAME_HEIGHT / 2;

    // カメラのクランプ (ワールド端で見切れさせないなら)
    // 今回はスリザー的に無限感出すためにクランプしない

    // グリッド
    ctx.strokeStyle = 'rgba(255,255,255,0.1)';
    ctx.lineWidth = 1;
    const offsetX = camera.x % gridSize;
    const offsetY = camera.y % gridSize;
    ctx.beginPath();
    for (let x = -offsetX; x < GAME_WIDTH; x += gridSize) {
        ctx.moveTo(x, 0); ctx.lineTo(x, GAME_HEIGHT);
    }
    for (let y = -offsetY; y < GAME_HEIGHT; y += gridSize) {
        ctx.moveTo(0, y); ctx.lineTo(GAME_WIDTH, y);
    }
    ctx.stroke();

    const allSnakes = [player, ...bots];

    // エサ
    foods.forEach((food, index) => {
        if (food.x > camera.x - 30 && food.x < camera.x + GAME_WIDTH + 30 &&
            food.y > camera.y - 30 && food.y < camera.y + GAME_HEIGHT + 30) {
            food.draw(ctx);
        }

        allSnakes.forEach(snake => {
            const dx = snake.x - food.x;
            const dy = snake.y - food.y;
            // 当たり判定
            if (dx * dx + dy * dy < (snake.radius + food.radius) ** 2) {
                snake.length += food.value;
                snake.score += 5;
                foods.splice(index, 1);
                foods.push(new Food());
                if (!snake.isBot) {
                    score = snake.score;
                    scoreEl.textContent = score;
                }
            }
        });
    });

    // ヘビ
    allSnakes.forEach(snake => {
        snake.update(snake === player ? mouseInput : null);
        snake.draw(ctx);

        // 衝突判定
        allSnakes.forEach(other => {
            if (snake === other) return;
            for (let i = 0; i < other.history.length; i += 6) {
                const pos = other.history[i];
                const distSq = (snake.x - pos.x) ** 2 + (snake.y - pos.y) ** 2;
                if (distSq < (snake.radius + other.radius - 8) ** 2) {
                    snake.dead = true;
                    // 死んだらエサ
                    for (let k = 0; k < Math.min(snake.length, 20); k++) {
                        const f = new Food();
                        f.x = snake.x + randomRange(-40, 40);
                        f.y = snake.y + randomRange(-40, 40);
                        foods.push(f);
                    }
                }
            }
        });
    });

    if (player.dead) {
        gameRunning = false;
        finalScoreEl.textContent = score;
        gameOverScreen.style.display = 'block';
        quitBtn.style.display = 'none';
    }

    // ボット管理
    for (let i = bots.length - 1; i >= 0; i--) {
        if (bots[i].dead) bots.splice(i, 1);
    }
    if (bots.length < 5) {
        if (Math.random() < 0.05) {
            bots.push(new Snake(randomRange(0, worldSize), randomRange(0, worldSize), true));
        }
    }

    requestAnimationFrame(loop);
}

startBtn.addEventListener('click', () => {
    startScreen.style.display = 'none';
    initGame();
});

restartBtn.addEventListener('click', () => {
    gameOverScreen.style.display = 'none';
    initGame();
});

quitBtn.addEventListener('click', () => {
    if (gameRunning && !player.dead) {
        player.dead = true;
    }
});
