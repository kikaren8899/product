const Engine = Matter.Engine,
    Render = Matter.Render,
    Runner = Matter.Runner,
    Bodies = Matter.Bodies,
    Body = Matter.Body,
    Composite = Matter.Composite,
    Events = Matter.Events;

const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const scoreEl = document.getElementById('score');
const nextAnimalEl = document.getElementById('next-animal');
const gameOverScreen = document.getElementById('game-over-screen');
const finalScoreEl = document.getElementById('final-score');
const restartBtn = document.getElementById('restart-btn');

const WIDTH = 450;
const HEIGHT = 650;
const WALL_THICKNESS = 50;

const ANIMALS = [
    { id: 0, emoji: '🐁', radius: 20, score: 2, color: '#e0e0e0' },
    { id: 1, emoji: '🐤', radius: 30, score: 4, color: '#fff59d' },
    { id: 2, emoji: '🐰', radius: 45, score: 8, color: '#f8bbd0' },
    { id: 3, emoji: '🐱', radius: 60, score: 16, color: '#ffcc80' },
    { id: 4, emoji: '🐶', radius: 75, score: 32, color: '#bcaaa4' },
    { id: 5, emoji: '🦊', radius: 95, score: 64, color: '#ffab91' },
    { id: 6, emoji: '🐻', radius: 115, score: 128, color: '#a1887f' },
    { id: 7, emoji: '🦁', radius: 135, score: 256, color: '#ffe082' },
    { id: 8, emoji: '🦍', radius: 160, score: 512, color: '#90a4ae' },
    { id: 9, emoji: '🐘', radius: 185, score: 1024, color: '#bdbdbd' },
    { id: 10, emoji: '🐋', radius: 210, score: 2048, color: '#81d4fa' }
];

let engine, runner, score = 0, isGameOver = false;
let currentMouseX = WIDTH / 2;
let nextAnimalType = getRandomInitAnimal();
let canDrop = true;
let bodiesToRemove = new Set();
let bodiesToAdd = [];

function getRandomInitAnimal() {
    return Math.floor(Math.random() * 4); // 0 to 3 initially
}

function init() {
    engine = Engine.create();
    // No built in renderer, custom canvas

    // Bounds
    const walls = [
        Bodies.rectangle(WIDTH / 2, HEIGHT + WALL_THICKNESS / 2, WIDTH, WALL_THICKNESS, { isStatic: true, label: 'wall' }), // bottom
        Bodies.rectangle(-WALL_THICKNESS / 2, HEIGHT / 2, WALL_THICKNESS, HEIGHT, { isStatic: true, label: 'wall' }), // left
        Bodies.rectangle(WIDTH + WALL_THICKNESS / 2, HEIGHT / 2, WALL_THICKNESS, HEIGHT, { isStatic: true, label: 'wall' })  // right
    ];
    Composite.add(engine.world, walls);

    runner = Runner.create();
    Runner.run(runner, engine);

    Events.on(engine, 'collisionStart', handleCollision);
    Events.on(engine, 'beforeUpdate', beforeUpdate);

    // Initial state
    score = 0;
    scoreEl.textContent = 0;
    isGameOver = false;
    gameOverScreen.style.display = 'none';
    canDrop = true;
    nextAnimalType = getRandomInitAnimal();
    updateNextAnimalDisplay();
    bodiesToRemove.clear();
    bodiesToAdd = [];

    requestAnimationFrame(renderLoop);
}

function updateNextAnimalDisplay() {
    nextAnimalEl.textContent = ANIMALS[nextAnimalType].emoji;
}

canvas.addEventListener('mousemove', (e) => {
    if (isGameOver) return;
    const rect = canvas.getBoundingClientRect();
    currentMouseX = e.clientX - rect.left;
    currentMouseX = Math.max(ANIMALS[nextAnimalType].radius, Math.min(WIDTH - ANIMALS[nextAnimalType].radius, currentMouseX));
});

canvas.addEventListener('mousedown', () => {
    if (isGameOver || !canDrop) return;

    // Drop animal
    const animal = ANIMALS[nextAnimalType];
    const body = Bodies.circle(currentMouseX, 50, animal.radius, {
        restitution: 0.3,
        friction: 0.5,
        density: 0.001,
        label: 'animal_' + animal.id,
        isSensor: false
    });

    // Custom data
    body.animalId = animal.id;
    body.isMerging = false;
    body.hasDropped = true;

    Composite.add(engine.world, body);

    canDrop = false;
    nextAnimalType = getRandomInitAnimal();
    updateNextAnimalDisplay();

    // Cooldown for next drop
    setTimeout(() => {
        if (!isGameOver) canDrop = true;
    }, 800);
});

function handleCollision(event) {
    const pairs = event.pairs;

    for (let i = 0; i < pairs.length; i++) {
        const bodyA = pairs[i].bodyA;
        const bodyB = pairs[i].bodyB;

        if (bodyA.animalId !== undefined && bodyB.animalId !== undefined) {
            if (bodyA.animalId === bodyB.animalId && !bodyA.isMerging && !bodyB.isMerging) {
                // Merge logic
                const t = bodyA.animalId;
                if (t < ANIMALS.length - 1) { // can merge further
                    bodyA.isMerging = true;
                    bodyB.isMerging = true;

                    bodiesToRemove.add(bodyA);
                    bodiesToRemove.add(bodyB);

                    const midX = (bodyA.position.x + bodyB.position.x) / 2;
                    const midY = (bodyA.position.y + bodyB.position.y) / 2;

                    bodiesToAdd.push({
                        type: t + 1,
                        x: midX,
                        y: midY
                    });

                    // Add score
                    score += ANIMALS[t + 1].score;
                    scoreEl.textContent = score;
                }
            }
        }
    }
}

function beforeUpdate() {
    // Process merges
    if (bodiesToRemove.size > 0) {
        bodiesToRemove.forEach(body => {
            Composite.remove(engine.world, body);
        });
        bodiesToRemove.clear();

        bodiesToAdd.forEach(conf => {
            const animal = ANIMALS[conf.type];
            const newBody = Bodies.circle(conf.x, conf.y, animal.radius, {
                restitution: 0.3,
                friction: 0.5,
                density: 0.001,
                label: 'animal_' + animal.id
            });
            newBody.animalId = animal.id;
            newBody.isMerging = false;
            newBody.hasDropped = true;
            Composite.add(engine.world, newBody);
        });
        bodiesToAdd = [];
    }

    // Check game over
    let gameOverCheck = false;
    const bodies = Composite.allBodies(engine.world);
    for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (b.animalId !== undefined && b.hasDropped) {
            // Check if settled above the line (y < 80)
            if (b.position.y - ANIMALS[b.animalId].radius < 50 && Math.abs(b.velocity.y) < 0.1 && b.angularVelocity < 0.1) {
                // Make sure it has been resting
                b.restTicks = (b.restTicks || 0) + 1;
                if (b.restTicks > 60) { // ~ 1 second
                    gameOverCheck = true;
                    break;
                }
            } else {
                b.restTicks = 0;
            }
        }
    }

    if (gameOverCheck && !isGameOver) {
        setGameOver();
    }
}

function setGameOver() {
    isGameOver = true;
    Runner.stop(runner);
    finalScoreEl.textContent = score;
    gameOverScreen.style.display = 'flex';
}

function renderLoop() {
    if (isGameOver) return;

    ctx.clearRect(0, 0, WIDTH, HEIGHT);

    // Draw kill line
    ctx.beginPath();
    ctx.moveTo(0, 80);
    ctx.lineTo(WIDTH, 80);
    ctx.strokeStyle = 'rgba(255, 0, 0, 0.4)';
    ctx.setLineDash([5, 5]);
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.setLineDash([]);

    // Draw Dropper
    if (canDrop) {
        const animal = ANIMALS[nextAnimalType];

        ctx.save();
        ctx.globalAlpha = 0.5;
        ctx.fillStyle = animal.color;
        ctx.beginPath();
        ctx.arc(currentMouseX, 50, animal.radius, 0, Math.PI * 2);
        ctx.fill();

        ctx.font = `${animal.radius * 1.2}px Arial`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(animal.emoji, currentMouseX, 50 + animal.radius * 0.1);

        // Drop guide line
        ctx.beginPath();
        ctx.moveTo(currentMouseX, 50 + animal.radius);
        ctx.lineTo(currentMouseX, HEIGHT);
        ctx.strokeStyle = animal.color;
        ctx.lineWidth = 2;
        ctx.stroke();
        ctx.restore();
    }

    // Draw Bodies
    const bodies = Composite.allBodies(engine.world);
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (b.animalId !== undefined) {
            const animal = ANIMALS[b.animalId];
            ctx.save();
            ctx.translate(b.position.x, b.position.y);
            ctx.rotate(b.angle);

            // Circle Background
            ctx.beginPath();
            ctx.arc(0, 0, animal.radius, 0, Math.PI * 2);
            ctx.fillStyle = animal.color;
            ctx.fill();
            ctx.lineWidth = 3;
            ctx.strokeStyle = '#fff';
            ctx.stroke();

            // Emoji
            ctx.font = `${animal.radius * 1.2}px Arial`;
            ctx.fillText(animal.emoji, 0, animal.radius * 0.1); // Small offset down for emoji centering 

            ctx.restore();
        }
    }

    requestAnimationFrame(renderLoop);
}

restartBtn.addEventListener('click', () => {
    Engine.clear(engine);
    if (runner) Runner.stop(runner);
    ctx.clearRect(0, 0, WIDTH, HEIGHT);
    init();
});

// Start game
init();
