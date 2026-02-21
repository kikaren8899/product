const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const levelNumEl = document.getElementById('level-num');
const timerEl = document.getElementById('timer');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const allClearScreen = document.getElementById('all-clear-screen');
const finalTimeEl = document.getElementById('final-time');

// UI Buttons
document.getElementById('btn-lv1').addEventListener('click', () => { currentLevel = 0; startGame(); });
document.getElementById('btn-lv2').addEventListener('click', () => { currentLevel = 1; startGame(); });
document.getElementById('btn-lv3').addEventListener('click', () => { currentLevel = 2; startGame(); });
document.getElementById('btn-lv4').addEventListener('click', () => { currentLevel = 3; startGame(); });
document.getElementById('next-btn').addEventListener('click', nextLevel);
document.getElementById('restart-btn').addEventListener('click', () => { currentLevel = 0; startGame(); });

// Controls
const keys = { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false };
document.addEventListener('keydown', e => { if (keys.hasOwnProperty(e.code)) keys[e.code] = true; });
document.addEventListener('keyup', e => { if (keys.hasOwnProperty(e.code)) keys[e.code] = false; });

// Constants
const TILE_SIZE = 40;
const ROWS = 10;
const COLS = 15;

// Level Maps (15x10)
// 1: Wall, 0: Floor, S: Start, G: Goal, H: Hole (trap)
const levels = [
    // 1. Easy (シンプルで広い道)
    [
        "111111111111111",
        "1S0000100000001",
        "100000100000001",
        "111100100111111",
        "100000100000001",
        "100000000000001",
        "100111111000001",
        "100100001000001",
        "1000000010000G1",
        "111111111111111"
    ],
    // 2. Normal (少し壁が多く、初めての穴が登場)
    [
        "111111111111111",
        "1000000010000G1",
        "1S0111001000001",
        "100100001111001",
        "10010H000000001",
        "1111000000H0001",
        "100001111111101",
        "100001000000001",
        "10H000000000001",
        "111111111111111"
    ],
    // 3. Hard (細い道と多くの穴。慎重な操作が必要)
    [
        "111111111111111",
        "1S00000H00010G1",
        "111111100001001",
        "1000001H0001001",
        "10H000111011101",
        "111000000000001",
        "101111100H00001",
        "100000111111101",
        "100H00000000001",
        "111111111111111"
    ],
    // 4. Expert (上級者：穴だらけで壁も入り組んだ超難関ルート)
    [
        "111111111111111",
        "1SH010010H0H0G1",
        "110010H10111111",
        "11H000H000000H1",
        "111111011111011",
        "1H00000H00010H1",
        "101111111101H11",
        "10H0001H0000001",
        "1111101011H1111",
        "111111111111111"
    ]
];

let currentLevel = 0;
let gameState = 'title'; // title, playing, clear
let lastTime = 0;
let timeElapsed = 0;
let animationId;

// Player Ball
const ball = {
    x: 0, y: 0,
    vx: 0, vy: 0,
    radius: 12,
    color: '#00f260',
    speed: 0.8,
    friction: 0.92,
    maxVel: 8,
    warpCooldown: 0
};

let mapCols = [];
let goalZone = { x: 0, y: 0, w: TILE_SIZE, h: TILE_SIZE };
let holes = [];

function parseLevel() {
    mapCols = [];
    holes = [];
    const layout = levels[currentLevel];
    for (let y = 0; y < ROWS; y++) {
        mapCols[y] = [];
        for (let x = 0; x < COLS; x++) {
            const char = layout[y][x];
            mapCols[y][x] = char;

            if (char === 'S') {
                ball.x = x * TILE_SIZE + TILE_SIZE / 2;
                ball.y = y * TILE_SIZE + TILE_SIZE / 2;
                ball.vx = 0;
                ball.vy = 0;
                ball.warpCooldown = 0;
            } else if (char === 'G') {
                goalZone.x = x * TILE_SIZE;
                goalZone.y = y * TILE_SIZE;
            } else if (char === 'H') {
                holes.push({
                    x: x * TILE_SIZE + TILE_SIZE / 2,
                    y: y * TILE_SIZE + TILE_SIZE / 2,
                    radius: TILE_SIZE * 0.4
                });
            }
        }
    }
}

function startGame() {
    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    allClearScreen.style.display = 'none';

    levelNumEl.textContent = currentLevel + 1;
    timeElapsed = 0;

    parseLevel();
    gameState = 'playing';
    lastTime = performance.now();
    cancelAnimationFrame(animationId);
    loop(lastTime);
}

function nextLevel() {
    currentLevel++;
    if (currentLevel >= levels.length) {
        allClearScreen.style.display = 'flex';
        gameOverScreen.style.display = 'none';
    } else {
        startGame();
    }
}

// 矩形(タイル)と円(ボール)の衝突判定
function circleRectCollide(cx, cy, r, rx, ry, rw, rh) {
    let testX = cx;
    let testY = cy;

    if (cx < rx) testX = rx;
    else if (cx > rx + rw) testX = rx + rw;

    if (cy < ry) testY = ry;
    else if (cy > ry + rh) testY = ry + rh;

    const distX = cx - testX;
    const distY = cy - testY;
    const distance = Math.sqrt((distX * distX) + (distY * distY));

    // Return normal vector if collided
    if (distance <= r) {
        // Find direction to push ball out
        let nx = 0, ny = 0;
        if (Math.abs(distX) > Math.abs(distY)) {
            nx = Math.sign(distX) || 1;
        } else {
            ny = Math.sign(distY) || 1;
        }
        return { hit: true, nx, ny };
    }
    return { hit: false };
}

function update(dt) {
    if (gameState !== 'playing') return;

    timeElapsed += dt / 1000;
    timerEl.textContent = timeElapsed.toFixed(1);

    if (ball.warpCooldown > 0) {
        ball.warpCooldown -= dt / 1000;
    }

    // Apply input
    let ax = 0, ay = 0;
    if (keys.ArrowUp) ay -= ball.speed;
    if (keys.ArrowDown) ay += ball.speed;
    if (keys.ArrowLeft) ax -= ball.speed;
    if (keys.ArrowRight) ax += ball.speed;

    ball.vx += ax;
    ball.vy += ay;

    // Friction
    ball.vx *= ball.friction;
    ball.vy *= ball.friction;

    // Clamp Velocity
    if (Math.abs(ball.vx) > ball.maxVel) ball.vx = Math.sign(ball.vx) * ball.maxVel;
    if (Math.abs(ball.vy) > ball.maxVel) ball.vy = Math.sign(ball.vy) * ball.maxVel;

    // Movement & Collision on X axis
    ball.x += ball.vx;
    checkCollisions('x');

    // Movement & Collision on Y axis
    ball.y += ball.vy;
    checkCollisions('y');

    // Bounds check just in case
    if (ball.x - ball.radius < 0) { ball.x = ball.radius; ball.vx *= -0.5; }
    if (ball.x + ball.radius > canvas.width) { ball.x = canvas.width - ball.radius; ball.vx *= -0.5; }
    if (ball.y - ball.radius < 0) { ball.y = ball.radius; ball.vy *= -0.5; }
    if (ball.y + ball.radius > canvas.height) { ball.y = canvas.height - ball.radius; ball.vy *= -0.5; }

    // Check Goal
    if (ball.x > goalZone.x && ball.x < goalZone.x + goalZone.w &&
        ball.y > goalZone.y && ball.y < goalZone.y + goalZone.h) {

        gameState = 'clear';
        finalTimeEl.textContent = timeElapsed.toFixed(2);
        gameOverScreen.style.display = 'flex';
    }

    // Check Holes (now Warps)
    for (const h of holes) {
        const dx = ball.x - h.x;
        const dy = ball.y - h.y;
        if (dx * dx + dy * dy < h.radius * h.radius) {
            // Warp to another hole
            if (ball.warpCooldown <= 0 && holes.length > 1) {
                let otherHoles = holes.filter(other => other !== h);
                let targetHole = otherHoles[Math.floor(Math.random() * otherHoles.length)];

                ball.x = targetHole.x;
                ball.y = targetHole.y;
                ball.warpCooldown = 0.5; // 0.5 sec cooldown to prevent infinite looping
            }
        }
    }
}

function checkCollisions(axis) {
    const startCol = Math.floor((ball.x - ball.radius) / TILE_SIZE);
    const endCol = Math.floor((ball.x + ball.radius) / TILE_SIZE);
    const startRow = Math.floor((ball.y - ball.radius) / TILE_SIZE);
    const endRow = Math.floor((ball.y + ball.radius) / TILE_SIZE);

    for (let r = startRow; r <= endRow; r++) {
        for (let c = startCol; c <= endCol; c++) {
            if (r >= 0 && r < ROWS && c >= 0 && c < COLS) {
                if (mapCols[r][c] === '1') {
                    const rx = c * TILE_SIZE;
                    const ry = r * TILE_SIZE;

                    const hitInfo = circleRectCollide(ball.x, ball.y, ball.radius, rx, ry, TILE_SIZE, TILE_SIZE);
                    if (hitInfo.hit) {
                        if (axis === 'x') {
                            ball.vx *= -0.5; // bounce
                            if (hitInfo.nx > 0) ball.x = rx + TILE_SIZE + ball.radius;
                            else if (hitInfo.nx < 0) ball.x = rx - ball.radius;
                        } else {
                            ball.vy *= -0.5;
                            if (hitInfo.ny > 0) ball.y = ry + TILE_SIZE + ball.radius;
                            else if (hitInfo.ny < 0) ball.y = ry - ball.radius;
                        }
                    }
                }
            }
        }
    }
}

function draw() {
    // Clear - Sky Blue Background
    ctx.fillStyle = '#E0F7FA';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Grid for Scratch-like feel
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.5)';
    ctx.lineWidth = 1;
    for (let x = 0; x < canvas.width; x += TILE_SIZE) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y < canvas.height; y += TILE_SIZE) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }

    // Draw Map
    for (let y = 0; y < ROWS; y++) {
        for (let x = 0; x < COLS; x++) {
            const char = mapCols[y][x];
            const px = x * TILE_SIZE;
            const py = y * TILE_SIZE;

            if (char === '1') {
                // Wall - Cute Green Grass Block
                ctx.fillStyle = '#32CD32';
                ctx.fillRect(px, py, TILE_SIZE, TILE_SIZE);
                // Shadow / Border
                ctx.strokeStyle = '#228B22';
                ctx.lineWidth = 3;
                ctx.strokeRect(px + 1.5, py + 1.5, TILE_SIZE - 3, TILE_SIZE - 3);
                // Highlight
                ctx.fillStyle = '#7CFC00';
                ctx.fillRect(px + 4, py + 4, TILE_SIZE - 8, 4);

            } else if (char === 'G') {
                // Goal - Star icon or bright yellow pad
                ctx.fillStyle = '#FFD700'; // Gold
                ctx.beginPath();
                ctx.arc(px + TILE_SIZE / 2, py + TILE_SIZE / 2, TILE_SIZE / 2 - 2, 0, Math.PI * 2);
                ctx.fill();

                ctx.strokeStyle = '#FFA500';
                ctx.lineWidth = 3;
                ctx.stroke();

                // "G" Text
                ctx.fillStyle = '#FF4500';
                ctx.font = 'bold 20px "M PLUS Rounded 1c", sans-serif';
                ctx.textAlign = 'center';
                ctx.textBaseline = 'middle';
                ctx.fillText('G', px + TILE_SIZE / 2, py + TILE_SIZE / 2 + 2);
            }
        }
    }

    // Draw Holes
    for (const h of holes) {
        ctx.fillStyle = '#333';
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#111';
        ctx.lineWidth = 4;
        ctx.stroke();

        // Inner depth
        ctx.fillStyle = '#0a0a0a';
        ctx.beginPath();
        ctx.arc(h.x, h.y, h.radius * 0.7, 0, Math.PI * 2);
        ctx.fill();
    }

    // Draw Ball
    if (gameState === 'playing') {
        const bl = ball.radius;
        // Cute shadow
        ctx.fillStyle = 'rgba(0,0,0,0.2)';
        ctx.beginPath();
        ctx.ellipse(ball.x, ball.y + bl + 2, bl, bl * 0.4, 0, 0, Math.PI * 2);
        ctx.fill();

        // Ball Body - Bright Red
        ball.color = '#FF4500';
        ctx.fillStyle = ball.color;
        ctx.beginPath();
        ctx.arc(ball.x, ball.y, bl, 0, Math.PI * 2);
        ctx.fill();

        // Dark Border
        ctx.strokeStyle = '#8B0000';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Shine (cute cartoon style eye-like catchlight)
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(ball.x - bl * 0.3, ball.y - bl * 0.3, bl * 0.25, 0, Math.PI * 2);
        ctx.fill();
    }
}

function loop(timestamp) {
    const dt = timestamp - lastTime;
    lastTime = timestamp;

    update(dt);
    draw();

    if (gameState === 'playing' || gameState === 'title') {
        animationId = requestAnimationFrame(loop);
    } else if (gameState === 'clear') {
        draw(); // draw one last time
    }
}

// Initial draw for title
parseLevel();
draw();
