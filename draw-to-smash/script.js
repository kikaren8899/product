// Matter.js Module Aliases
const Engine = Matter.Engine,
    Render = Matter.Render,
    Runner = Matter.Runner,
    Bodies = Matter.Bodies,
    Body = Matter.Body,
    Composite = Matter.Composite,
    Events = Matter.Events,
    Vector = Matter.Vector;

const canvasContainer = document.getElementById('canvas-container');
const drawCanvas = document.getElementById('draw-canvas');
const dCtx = drawCanvas.getContext('2d');

const levelDisplay = document.getElementById('level-display');
const inkBarFill = document.getElementById('ink-bar-fill');
const retryBtn = document.getElementById('retry-btn');
const overlay = document.getElementById('game-overlay');
const overlayTitle = document.getElementById('overlay-title');
const nextBtn = document.getElementById('next-btn');

// Setup Engine
const engine = Engine.create();
const world = engine.world;
engine.gravity.y = 1.2; // 少し重力を強めに

// Setup Renderer (Matter.js built-in for simplicity, we draw on top if needed)
const render = Render.create({
    element: canvasContainer,
    engine: engine,
    options: {
        width: 800,
        height: 600,
        wireframes: false,
        background: 'transparent',
        pixelRatio: window.devicePixelRatio
    }
});
Render.run(render);

// Setup Runner
const runner = Runner.create();
Runner.run(runner, engine);

// Game State
let currentLevel = 0;
let isDrawing = false;
let points = [];
let drawnBody = null;
let hasDrawn = false;
let eggs = [];
let inkLeft = 100;

// Colors
const EGG_COLOR = '#ffcc00';
const BAD_EGG_COLOR = '#ff4b4b'; // 壊すべき対象
const PLATFORM_COLOR = '#445566';
const DRAW_COLOR = '#00f260';

// Levels Data
const levels = [
    {
        // Level 1: Simple fall
        platforms: [
            { x: 400, y: 550, w: 600, h: 40 }
        ],
        eggs: [
            { x: 400, y: 500, type: 'bad' } // bad eggs need to be smashed
        ],
        maxInk: 150
    },
    {
        // Level 2: Shielded egg
        platforms: [
            { x: 400, y: 550, w: 800, h: 40 },
            { x: 400, y: 400, w: 200, h: 20 } // roof above egg
        ],
        eggs: [
            { x: 400, y: 500, type: 'bad' }
        ],
        maxInk: 400
    },
    {
        // Level 3: Domino effect or ramp
        platforms: [
            { x: 600, y: 500, w: 300, h: 20, angle: Math.PI / 8 }, // ramp
            { x: 200, y: 550, w: 200, h: 20 } // safe platform
        ],
        eggs: [
            { x: 200, y: 500, type: 'bad' }
        ],
        maxInk: 400
    }
];

function loadLevel(idx) {
    if (idx >= levels.length) {
        // Game Clear!
        overlayTitle.textContent = "ALL CLEAR!!";
        nextBtn.style.display = 'none';
        overlay.style.display = 'flex';
        return;
    }

    currentLevel = idx;
    levelDisplay.textContent = `LEVEL ${idx + 1}`;
    const levelData = levels[idx];

    // Clear World
    Composite.clear(world);
    Engine.clear(engine);

    // Reset state
    inkLeft = levelData.maxInk;
    updateInkBar();
    hasDrawn = false;
    drawnBody = null;
    eggs = [];
    points = [];
    dCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
    overlay.style.display = 'none';

    // Build World boundary
    // Just to keep things inside
    Composite.add(world, [
        Bodies.rectangle(400, -1000, 800, 50, { isStatic: true }),
        Bodies.rectangle(-50, 300, 100, 1000, { isStatic: true }),
        Bodies.rectangle(850, 300, 100, 1000, { isStatic: true }),
        Bodies.rectangle(400, 650, 1500, 50, { isStatic: true, label: 'bottom_killzone' })
    ]);

    // Build Platforms
    levelData.platforms.forEach(p => {
        Composite.add(world, Bodies.rectangle(p.x, p.y, p.w, p.h, {
            isStatic: true,
            angle: p.angle || 0,
            render: { fillStyle: PLATFORM_COLOR }
        }));
    });

    // Build Eggs
    levelData.eggs.forEach(e => {
        const egg = Bodies.circle(e.x, e.y, 25, {
            label: 'egg_' + e.type,
            restitution: 0.5,
            render: {
                fillStyle: e.type === 'bad' ? BAD_EGG_COLOR : EGG_COLOR,
                strokeStyle: '#fff',
                lineWidth: 3
            }
        });
        eggs.push(egg);
        Composite.add(world, egg);
    });
}

function updateInkBar() {
    const data = levels[Math.min(currentLevel, levels.length - 1)];
    const pct = Math.max(0, (inkLeft / data.maxInk) * 100);
    inkBarFill.style.width = pct + '%';
    if (pct < 20) {
        inkBarFill.style.backgroundColor = '#ff4b4b';
    } else {
        inkBarFill.style.backgroundColor = '#00f260';
    }
}

// Drawing Logic
drawCanvas.addEventListener('mousedown', (e) => {
    if (hasDrawn || overlay.style.display === 'flex') return;
    isDrawing = true;
    points = [];
    addPoint(e);
});

drawCanvas.addEventListener('mousemove', (e) => {
    if (!isDrawing) return;
    addPoint(e);
});

drawCanvas.addEventListener('mouseup', (e) => {
    if (!isDrawing) return;
    isDrawing = false;
    finishDrawing();
});

drawCanvas.addEventListener('mouseleave', () => {
    if (isDrawing) {
        isDrawing = false;
        finishDrawing();
    }
});

function addPoint(e) {
    if (inkLeft <= 0) {
        isDrawing = false;
        finishDrawing();
        return;
    }

    const rect = drawCanvas.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (points.length > 0) {
        const prev = points[points.length - 1];
        const dist = Math.hypot(x - prev.x, y - prev.y);
        if (dist > 5) { // min distance
            points.push({ x, y });
            inkLeft -= dist;
            updateInkBar();
        }
    } else {
        points.push({ x, y });
    }

    renderDrawing();
}

function renderDrawing() {
    dCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
    if (points.length < 2) return;

    dCtx.beginPath();
    dCtx.moveTo(points[0].x, points[0].y);
    for (let i = 1; i < points.length; i++) {
        dCtx.lineTo(points[i].x, points[i].y);
    }
    dCtx.strokeStyle = DRAW_COLOR;
    dCtx.lineWidth = 14;
    dCtx.lineCap = 'round';
    dCtx.lineJoin = 'round';
    dCtx.stroke();

    // Add glowing effect
    dCtx.shadowColor = DRAW_COLOR;
    dCtx.shadowBlur = 15;
    dCtx.stroke();
    dCtx.shadowBlur = 0;
}

function finishDrawing() {
    if (points.length < 3) {
        dCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);
        inkLeft = levels[currentLevel].maxInk;
        updateInkBar();
        return; // Too short to be a body
    }

    hasDrawn = true;

    // Create Matter.js body from points
    // We use a series of overlapping circles to create a smooth composite rigid body
    const parts = [];
    const r = 7;
    for (let i = 0; i < points.length; i++) {
        const p = points[i];
        // Bodies in array for 'parts' must be created
        // We will pass them to Body.create
        parts.push(Bodies.circle(p.x, p.y, r, {
            render: { fillStyle: DRAW_COLOR }
        }));

        // Fill gaps if points are too far (just in case fast mouse movement)
        if (i > 0) {
            const prev = points[i - 1];
            const dist = Math.hypot(p.x - prev.x, p.y - prev.y);
            const steps = Math.floor(dist / r);
            for (let j = 1; j < steps; j++) {
                const nx = prev.x + (p.x - prev.x) * (j / steps);
                const ny = prev.y + (p.y - prev.y) * (j / steps);
                parts.push(Bodies.circle(nx, ny, r, { render: { fillStyle: DRAW_COLOR } }));
            }
        }
    }

    drawnBody = Body.create({
        parts: parts,
        friction: 0.8,
        restitution: 0.1,
        density: 0.05,
        label: 'drawn'
    });

    Composite.add(world, drawnBody);

    // Clear the tracking canvas so Matter.js renderer shows the body
    dCtx.clearRect(0, 0, drawCanvas.width, drawCanvas.height);

    // Wait and check win condition repeatedly
    checkWinRoutine();
}

function smashEgg(eggBody) {
    if (!eggs.includes(eggBody)) return;

    // Visual smash effect: scale it down and remove it
    Composite.remove(world, eggBody);
    eggs = eggs.filter(e => e !== eggBody);
}

// Collisions
Events.on(engine, 'collisionStart', function (event) {
    const pairs = event.pairs;
    for (let i = 0; i < pairs.length; i++) {
        const pair = pairs[i];
        const a = pair.bodyA;
        const b = pair.bodyB;

        if (a.label.startsWith('egg_') && b.label === 'drawn') smashEgg(a);
        if (b.label.startsWith('egg_') && a.label === 'drawn') smashEgg(b);

        // Smash if very high velocity hit by anything
        if (a.label.startsWith('egg_') && (b.speed > 5 || b.mass > 10)) smashEgg(a);
        if (b.label.startsWith('egg_') && (a.speed > 5 || a.mass > 10)) smashEgg(b);

        // If egg falls out
        if (a.label.startsWith('egg_') && b.label === 'bottom_killzone') smashEgg(a);
        if (b.label.startsWith('egg_') && a.label === 'bottom_killzone') smashEgg(b);
    }
});

let winCheckInterval;
function checkWinRoutine() {
    // Check periodically if all bad eggs are gone
    clearInterval(winCheckInterval);
    winCheckInterval = setInterval(() => {
        if (!hasDrawn) {
            clearInterval(winCheckInterval);
            return;
        }

        // If all eggs are smashed
        if (eggs.length === 0) {
            clearInterval(winCheckInterval);
            // Wait 1 second before showing clear screen
            setTimeout(() => {
                overlayTitle.textContent = "LEVEL CLEARED!";
                overlay.style.display = 'flex';
            }, 500);
            return;
        }

        // If body stopped moving completely and eggs are NOT smashed after a while -> fail
        if (drawnBody && drawnBody.speed < 0.1 && drawnBody.angularVelocity < 0.01) {
            // Count ticks it has been sleeping
            drawnBody.sleepCounter = (drawnBody.sleepCounter || 0) + 1;
            if (drawnBody.sleepCounter > 10) { // Approx 2 seconds if 5 interval
                clearInterval(winCheckInterval);
                overlayTitle.textContent = "FAILED...";
                nextBtn.style.display = 'none'; // force retry
                overlay.style.display = 'flex';
            }
        } else if (drawnBody) {
            drawnBody.sleepCounter = 0;
        }

    }, 200);
}

retryBtn.addEventListener('click', () => {
    loadLevel(currentLevel);
});

nextBtn.addEventListener('click', () => {
    loadLevel(currentLevel + 1);
});

// Start Game
loadLevel(0);
