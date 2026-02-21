const gameArea = document.querySelector('.game-area');
const playerPaddle = document.getElementById('player-paddle'); // P1
const computerPaddle = document.getElementById('computer-paddle'); // P2
const ball = document.getElementById('ball');
const playerScoreEl = document.getElementById('player-score');
const computerScoreEl = document.getElementById('computer-score');

// UI Screens
const uiStart = document.getElementById('ui-start');
const uiMode = document.getElementById('ui-mode');
const uiDifficulty = document.getElementById('ui-difficulty');
const uiPlaying = document.getElementById('ui-playing');
const uiGameOver = document.getElementById('ui-game-over');

// Buttons
const btnTitleStart = document.getElementById('btn-title-start');
const btn1p = document.getElementById('btn-1p');
const btn2p = document.getElementById('btn-2p');
const btnModeBack = document.getElementById('btn-mode-back');
const btnDiffEasy = document.getElementById('btn-diff-easy');
const btnDiffNormal = document.getElementById('btn-diff-normal');
const btnDiffHard = document.getElementById('btn-diff-hard');
const btnDiffExpert = document.getElementById('btn-diff-expert');
const btnDiffBack = document.getElementById('btn-diff-back');
const btnBack = document.getElementById('btn-back');

// Game Constants
const GAME_WIDTH = 600;
const GAME_HEIGHT = 400;
const PADDLE_HEIGHT = 60;
const PADDLE_WIDTH = 10;
const BALL_SIZE = 10;
const PADDLE_SPEED = 8;

// State
let isGameRunning = false;
let gameMode = 'cpu';
let playerScore = 0;
let computerScore = 0;

let ballX = GAME_WIDTH / 2 - BALL_SIZE / 2;
let ballY = GAME_HEIGHT / 2 - BALL_SIZE / 2;
let ballSpeedX = 5;
let ballSpeedY = 5;
let computerY = GAME_HEIGHT / 2 - PADDLE_HEIGHT / 2;
let animId;

// Difficulty Settings
let cpuSpeed = 4.5;
let baseBallSpeed = 5;

// Input
const keys = {
    w: false, W: false,
    s: false, S: false,
    ArrowUp: false, ArrowDown: false
};

window.addEventListener('keydown', (e) => {
    if (Object.keys(keys).includes(e.key)) {
        keys[e.key] = true;
        if (e.key === 'ArrowUp' || e.key === 'ArrowDown') e.preventDefault();
    }
});
window.addEventListener('keyup', (e) => {
    if (Object.keys(keys).includes(e.key)) keys[e.key] = false;
});

function resetBall() {
    ballX = GAME_WIDTH / 2 - BALL_SIZE / 2;
    ballY = GAME_HEIGHT / 2 - BALL_SIZE / 2;
    ballSpeedX = (Math.random() > 0.5 ? 1 : -1) * baseBallSpeed;
    ballSpeedY = (Math.random() - 0.5) * (baseBallSpeed * 1.5);
}

function update() {
    if (!isGameRunning) return;

    // P1 Logic
    let p1Move = 0;
    if (keys.w || keys.W) p1Move = -PADDLE_SPEED;
    if (keys.s || keys.S) p1Move = PADDLE_SPEED;
    // Allow arrows for P1 in CPU mode
    if (gameMode === 'cpu') {
        if (keys.ArrowUp) p1Move = -PADDLE_SPEED;
        if (keys.ArrowDown) p1Move = PADDLE_SPEED;
    }

    let p1Y = parseFloat(playerPaddle.style.top || 170);
    p1Y += p1Move;
    if (p1Y < 0) p1Y = 0;
    if (p1Y > GAME_HEIGHT - PADDLE_HEIGHT) p1Y = GAME_HEIGHT - PADDLE_HEIGHT;
    playerPaddle.style.top = `${p1Y}px`;

    // P2 Logic
    if (gameMode === 'cpu') {
        let centerPaddle = computerY + PADDLE_HEIGHT / 2;
        if (centerPaddle < ballY - 35) {
            computerY += cpuSpeed;
        } else if (centerPaddle > ballY + 35) {
            computerY -= cpuSpeed;
        }
    } else {
        // Human P2
        if (keys.ArrowUp) computerY -= PADDLE_SPEED;
        if (keys.ArrowDown) computerY += PADDLE_SPEED;
    }

    if (computerY < 0) computerY = 0;
    if (computerY > GAME_HEIGHT - PADDLE_HEIGHT) computerY = GAME_HEIGHT - PADDLE_HEIGHT;
    computerPaddle.style.top = `${computerY}px`;

    // Ball
    ballX += ballSpeedX;
    ballY += ballSpeedY;

    if (ballY <= 0 || ballY >= GAME_HEIGHT - BALL_SIZE) ballSpeedY = -ballSpeedY;

    // Collision P1
    if (ballX <= 20 && ballY + BALL_SIZE >= p1Y && ballY <= p1Y + PADDLE_HEIGHT) {
        ballSpeedX = Math.abs(ballSpeedX) + 0.5;
        let deltaY = ballY - (p1Y + PADDLE_HEIGHT / 2);
        ballSpeedY = deltaY * 0.35;
    }

    // Collision P2
    if (ballX >= GAME_WIDTH - 20 - BALL_SIZE && ballY + BALL_SIZE >= computerY && ballY <= computerY + PADDLE_HEIGHT) {
        ballSpeedX = -(Math.abs(ballSpeedX) + 0.5);
        let deltaY = ballY - (computerY + PADDLE_HEIGHT / 2);
        ballSpeedY = deltaY * 0.35;
    }

    // Scoring
    const WINNING_SCORE = 10;

    if (ballX < 0) {
        computerScore++;
        computerScoreEl.textContent = computerScore;
        resetBall();

        if (computerScore >= WINNING_SCORE) {
            let winnerText = gameMode === 'cpu' ? "CPU Wins!" : "Right Player Wins!";
            endGame(winnerText);
            return;
        }
    } else if (ballX > GAME_WIDTH) {
        playerScore++;
        playerScoreEl.textContent = playerScore;
        resetBall();

        if (playerScore >= WINNING_SCORE) {
            let winnerText = gameMode === 'cpu' ? "You Win!" : "Left Player Wins!";
            endGame(winnerText);
            return;
        }
    }

    ball.style.left = `${ballX}px`;
    ball.style.top = `${ballY}px`;

    animId = requestAnimationFrame(update);
}

// UI Transition Logic
function showScreen(screenId) {
    [uiStart, uiMode, uiDifficulty, uiPlaying].forEach(s => {
        if (s) s.style.display = 'none';
    });
    if (uiGameOver) uiGameOver.style.display = 'none';

    document.getElementById(screenId).style.display = 'block';
}

function startGame(mode, difficulty = 'normal') {
    gameMode = mode;
    isGameRunning = true;
    playerScore = 0;
    computerScore = 0;
    playerScoreEl.textContent = '0';
    computerScoreEl.textContent = '0';

    // Apply difficulty settings
    if (difficulty === 'easy') {
        cpuSpeed = 2.5; baseBallSpeed = 4;
        gameArea.style.background = '#2b502c'; // Forest
        gameArea.style.border = '4px solid #529654';
    } else if (difficulty === 'normal') {
        cpuSpeed = 4.5; baseBallSpeed = 5;
        gameArea.style.background = '#0c213f'; // Stadium
        gameArea.style.border = '4px solid #285da6';
    } else if (difficulty === 'hard') {
        cpuSpeed = 6.0; baseBallSpeed = 7;
        gameArea.style.background = '#5c1414'; // Volcano
        gameArea.style.border = '4px solid #b83232';
    } else if (difficulty === 'expert') {
        cpuSpeed = 8.5; baseBallSpeed = 9;
        gameArea.style.background = '#000'; // Space
        gameArea.style.boxShadow = '0 0 20px #ff00ff';
        gameArea.style.border = '4px solid #ff00ff';
    }

    resetBall();

    if (animId) cancelAnimationFrame(animId);
    update();
}

function stopGame() {
    isGameRunning = false;
    if (animId) cancelAnimationFrame(animId);
    resetBall();
    ball.style.left = `${ballX}px`;
    ball.style.top = `${ballY}px`;
}

function endGame(message) {
    isGameRunning = false;
    if (animId) cancelAnimationFrame(animId);
    document.getElementById('winner-msg').textContent = message;
    showScreen('ui-game-over');
}

// Event Listeners
btnTitleStart.addEventListener('click', () => {
    showScreen('ui-mode');
});

btn1p.addEventListener('click', () => {
    // Show difficulty selection instead of starting directly
    showScreen('ui-difficulty');
});

btn2p.addEventListener('click', () => {
    startGame('human', 'normal');
    showScreen('ui-playing');
});

btnModeBack.addEventListener('click', () => {
    showScreen('ui-start');
});

// Difficulty Buttons
const diffs = [
    { btn: btnDiffEasy, diff: 'easy' },
    { btn: btnDiffNormal, diff: 'normal' },
    { btn: btnDiffHard, diff: 'hard' },
    { btn: btnDiffExpert, diff: 'expert' }
];

diffs.forEach(d => {
    if (d.btn) {
        d.btn.addEventListener('click', () => {
            startGame('cpu', d.diff);
            showScreen('ui-playing');
        });
    }
});

btnDiffBack.addEventListener('click', () => {
    showScreen('ui-mode');
});

btnBack.addEventListener('click', () => {
    stopGame();
    showScreen('ui-start');
});

document.addEventListener('DOMContentLoaded', () => {
    const btnRestart = document.getElementById('btn-restart');
    if (btnRestart) {
        btnRestart.addEventListener('click', () => {
            showScreen('ui-start');
        });
    }
});

// Init
showScreen('ui-start');
