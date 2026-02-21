const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const nextCanvas = document.getElementById('next-canvas');
const nextCtx = nextCanvas.getContext('2d');

const ROWS = 20;
const COLS = 10;
const BLOCK_SIZE = 30; // 300x600

const COLORS = [
    null,
    '#00f0f0', // I - Cyan
    '#0000f0', // J - Blue
    '#f0a000', // L - Orange
    '#f0f000', // O - Yellow
    '#00f000', // S - Green
    '#a000f0', // T - Purple
    '#f00000'  // Z - Red
];

const SHADOWS = [
    null,
    'rgba(0, 240, 240, 0.5)',
    'rgba(0, 0, 240, 0.5)',
    'rgba(240, 160, 0, 0.5)',
    'rgba(240, 240, 0, 0.5)',
    'rgba(0, 240, 0, 0.5)',
    'rgba(160, 0, 240, 0.5)',
    'rgba(240, 0, 0, 0.5)'
];

const SHAPES = [
    [],
    [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]], // I
    [[2, 0, 0], [2, 2, 2], [0, 0, 0]], // J
    [[0, 0, 3], [3, 3, 3], [0, 0, 0]], // L
    [[4, 4], [4, 4]], // O
    [[0, 5, 5], [5, 5, 0], [0, 0, 0]], // S
    [[0, 6, 0], [6, 6, 6], [0, 0, 0]], // T
    [[7, 7, 0], [0, 7, 7], [0, 0, 0]]  // Z
];

let board = [];
let piece = null;
let nextPiece = null;
let score = 0;
let lines = 0;
let level = 1;

let dropCounter = 0;
let dropInterval = 1000;
let lastTime = 0;
let reqAnimationId;
let isGameOver = false;
let isPaused = false;
let gameStarted = false;

// DOM Elements
const scoreEl = document.getElementById('score');
const linesEl = document.getElementById('lines');
const levelEl = document.getElementById('level');
const startScreen = document.getElementById('start-screen');
const gameOverScreen = document.getElementById('game-over-screen');
const pauseScreen = document.getElementById('pause-screen');
const finalScoreEl = document.getElementById('final-score');

function createMatrix(w, h) {
    const matrix = [];
    while (h--) {
        matrix.push(new Array(w).fill(0));
    }
    return matrix;
}

function createPiece() {
    const typeId = Math.floor(Math.random() * 7) + 1;
    const matrix = SHAPES[typeId];
    return {
        matrix,
        pos: { x: Math.floor(COLS / 2) - Math.floor(matrix[0].length / 2), y: 0 },
        typeId
    };
}

function drawBlock(context, x, y, typeId, size = BLOCK_SIZE) {
    if (typeId === 0) return;

    // 背景を真っ黒に（必要応じて透過も）
    context.fillStyle = 'rgba(0, 0, 0, 0.8)';
    context.fillRect(x * size, y * size, size - 1, size - 1);

    // 外枠（ネオン線）を描画
    context.strokeStyle = COLORS[typeId];
    context.lineWidth = 2;
    context.shadowBlur = 10;
    context.shadowColor = SHADOWS[typeId]; // 各色の光

    context.strokeRect(x * size + 1, y * size + 1, size - 3, size - 3);

    // 他の描画に影響しないよう影をリセット
    context.shadowBlur = 0;
}

function drawMatrix(matrix, offset, context = ctx, size = BLOCK_SIZE) {
    matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                drawBlock(context, x + offset.x, y + offset.y, value, size);
            }
        });
    });
}

// 影（ゴースト）を描画
function drawGhost() {
    const ghost = {
        matrix: piece.matrix,
        pos: { x: piece.pos.x, y: piece.pos.y }
    };
    while (!collide(board, ghost)) {
        ghost.pos.y++;
    }
    ghost.pos.y--; // 衝突する1つ前

    // ゴースト描画
    ctx.globalAlpha = 0.2;
    ghost.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                ctx.fillStyle = COLORS[value];
                ctx.fillRect((ghost.pos.x + x) * BLOCK_SIZE, (ghost.pos.y + y) * BLOCK_SIZE, BLOCK_SIZE - 1, BLOCK_SIZE - 1);
            }
        });
    });
    ctx.globalAlpha = 1.0;
}

function draw() {
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    drawMatrix(board, { x: 0, y: 0 });

    if (piece) {
        drawGhost();
        drawMatrix(piece.matrix, piece.pos);
    }
}

function drawNext() {
    nextCtx.clearRect(0, 0, nextCanvas.width, nextCanvas.height);
    if (!nextPiece) return;

    const size = 20;
    const w = nextPiece.matrix[0].length * size;
    const h = nextPiece.matrix.length * size;
    const ox = (100 - w) / 2 / size;
    const oy = (100 - h) / 2 / size;

    drawMatrix(nextPiece.matrix, { x: ox, y: oy }, nextCtx, size);
}

function merge(board, piece) {
    piece.matrix.forEach((row, y) => {
        row.forEach((value, x) => {
            if (value !== 0) {
                board[y + piece.pos.y][x + piece.pos.x] = value;
            }
        });
    });
}

function collide(board, piece) {
    const m = piece.matrix;
    const o = piece.pos;
    for (let y = 0; y < m.length; ++y) {
        for (let x = 0; x < m[y].length; ++x) {
            if (m[y][x] !== 0 &&
                (board[y + o.y] && board[y + o.y][x + o.x]) !== 0) {
                return true;
            }
        }
    }
    return false;
}

function rotateC(matrix) {
    const N = matrix.length;
    let res = [];
    for (let i = 0; i < N; i++) res.push(new Array(N).fill(0));
    for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
            res[x][N - 1 - y] = matrix[y][x];
        }
    }
    return res;
}

function rotateCCW(matrix) {
    const N = matrix.length;
    let res = [];
    for (let i = 0; i < N; i++) res.push(new Array(N).fill(0));
    for (let y = 0; y < N; y++) {
        for (let x = 0; x < N; x++) {
            res[N - 1 - x][y] = matrix[y][x];
        }
    }
    return res;
}

function pieceRotate(dir = 1) {
    const pos = piece.pos.x;
    let offset = 1;
    const orig = piece.matrix;
    piece.matrix = dir > 0 ? rotateC(piece.matrix) : rotateCCW(piece.matrix);

    while (collide(board, piece)) {
        piece.pos.x += offset;
        offset = -(offset + (offset > 0 ? 1 : -1));
        if (offset > piece.matrix[0].length) {
            piece.matrix = orig; // 戻す
            piece.pos.x = pos;
            return;
        }
    }
}

function pieceMove(offset) {
    piece.pos.x += offset;
    if (collide(board, piece)) {
        piece.pos.x -= offset;
    }
}

function pieceDrop() {
    piece.pos.y++;
    if (collide(board, piece)) {
        piece.pos.y--;
        merge(board, piece);
        resetPiece();
        arenaSweep();
        updateScore(0);
    }
    dropCounter = 0;
}

function pieceHardDrop() {
    while (!collide(board, piece)) {
        piece.pos.y++;
    }
    piece.pos.y--; // collideした1個上に戻る
    merge(board, piece);
    resetPiece();
    arenaSweep();
    updateScore(0);
    dropCounter = 0;
}

function resetPiece() {
    if (!nextPiece) nextPiece = createPiece();
    piece = nextPiece;
    nextPiece = createPiece();
    piece.pos.y = 0;

    if (collide(board, piece)) {
        gameOver();
    }
    drawNext();
}

function arenaSweep() {
    let rowCount = 0;
    outer: for (let y = board.length - 1; y >= 0; --y) {
        for (let x = 0; x < board[y].length; ++x) {
            if (board[y][x] === 0) continue outer;
        }
        const row = board.splice(y, 1)[0].fill(0);
        board.unshift(row);
        ++y;
        rowCount++;
    }
    if (rowCount > 0) {
        // [1行消し, 2行, 3行, 4行] -> 1-indexed
        const lineScores = [0, 40, 100, 300, 1200];
        lines += rowCount;
        score += lineScores[rowCount] * level;
        level = Math.floor(lines / 10) + 1;
        dropInterval = Math.max(100, 1000 - (level - 1) * 100);

        linesEl.textContent = lines;
        levelEl.textContent = level;
    }
}

function updateScore(v) {
    score += v;
    scoreEl.textContent = score;
}

function gameOver() {
    isGameOver = true;
    gameStarted = false;
    cancelAnimationFrame(reqAnimationId);
    finalScoreEl.textContent = score;
    gameOverScreen.style.display = 'flex';
}

function update(time = 0) {
    if (!gameStarted || isPaused || isGameOver) return;

    const deltaTime = time - lastTime;
    lastTime = time;

    dropCounter += deltaTime;
    if (dropCounter > dropInterval) {
        pieceDrop();
    }

    draw();
    reqAnimationId = requestAnimationFrame(update);
}

function startGame() {
    board = createMatrix(COLS, ROWS);
    score = 0;
    lines = 0;
    level = 1;
    dropInterval = 1000;
    dropCounter = 0;
    isGameOver = false;
    isPaused = false;

    scoreEl.textContent = score;
    linesEl.textContent = lines;
    levelEl.textContent = level;

    startScreen.style.display = 'none';
    gameOverScreen.style.display = 'none';
    pauseScreen.style.display = 'none';

    nextPiece = createPiece();
    resetPiece();
    updateScore(0);

    gameStarted = true;
    lastTime = performance.now();
    update(lastTime);
}

function togglePause() {
    if (!gameStarted || isGameOver) return;
    isPaused = !isPaused;
    if (isPaused) {
        pauseScreen.style.display = 'flex';
    } else {
        pauseScreen.style.display = 'none';
        lastTime = performance.now();
        update(lastTime);
    }
}

document.addEventListener('keydown', event => {
    if (!gameStarted || isGameOver) return;

    if (event.code === 'KeyP' || event.code === 'Escape') {
        togglePause();
        return;
    }

    if (isPaused) return;

    switch (event.code) {
        case 'ArrowLeft': pieceMove(-1); break;
        case 'ArrowRight': pieceMove(1); break;
        case 'ArrowDown':
            pieceDrop();
            updateScore(1);
            break;
        case 'ArrowUp':
        case 'KeyX':
            pieceRotate(1);
            break;
        case 'KeyZ':
            pieceRotate(-1);
            break;
        case 'Space':
            event.preventDefault(); // スクロール防止
            pieceHardDrop();
            break;
    }
    draw();
});

document.getElementById('start-btn').addEventListener('click', startGame);
document.getElementById('restart-btn').addEventListener('click', startGame);
document.getElementById('resume-btn').addEventListener('click', togglePause);

// 初回描画だけしておく
board = createMatrix(COLS, ROWS);
draw();
