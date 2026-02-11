// Get the canvas or create it dynamically
const canvas = document.getElementById("gameCanvas");
const PIECE_SIZE = 150;

// Calculate canvas height: puzzle height + YES/NO slot + margin
const ROWS = 3;
const COLS = 4;
const puzzleHeight = ROWS * PIECE_SIZE;
const puzzleWidth = COLS * PIECE_SIZE;
const canvasHeight = puzzleHeight + PIECE_SIZE + 40; // 20px margin above and below YES/NO slot
const canvasWidth = 900;

canvas.width = canvasWidth;
canvas.height = canvasHeight;

const ctx = canvas.getContext("2d");

const SNAP_DISTANCE = 40;
const pieces = [];
let draggingPiece = null;
let offsetX = 0;
let offsetY = 0;

// Puzzle starts at top
const startX = (canvas.width - puzzleWidth) / 2; // horizontally centered
const startY = 0; // top of canvas

class Piece {
    constructor(x, y, targetX, targetY, imgSrc, label = null) {
        this.x = x;
        this.y = y;
        this.targetX = targetX;
        this.targetY = targetY;
        this.locked = false;
        this.label = label;
        this.img = new Image();
        this.img.src = imgSrc;
    }
    draw() {
        ctx.drawImage(this.img, this.x, this.y, PIECE_SIZE, PIECE_SIZE);
    }
    isMouseOver(mx, my) {
        return mx >= this.x && mx <= this.x + PIECE_SIZE &&
            my >= this.y && my <= this.y + PIECE_SIZE;
    }
    trySnap() {
        const dx = this.x - this.targetX;
        const dy = this.y - this.targetY;
        const dist = Math.hypot(dx, dy);
        if (dist < SNAP_DISTANCE) {
            this.x = this.targetX;
            this.y = this.targetY;
            this.locked = true;
        }
    }
}

// Create 12 puzzle pieces scattered below top
let index = 1;
for (let row = 0; row < ROWS; row++) {
    for (let col = 0; col < COLS; col++) {
        const targetX = startX + col * PIECE_SIZE;
        const targetY = startY + row * PIECE_SIZE;
        pieces.push(new Piece(
            Math.random() * 600,
            Math.random() * 250 + 300, // initial scatter
            targetX,
            targetY,
            `images/valentine_${index}.png`
        ));
        index++;
    }
}

// Shared YES / NO slot
const choiceTargetX = canvas.width / 2 - PIECE_SIZE / 2;
const choiceTargetY = puzzleHeight + 20; // 20px below puzzle

const yesPiece = new Piece(700, choiceTargetY + 10, choiceTargetX, choiceTargetY, "images/yes.png", "YES");
const noPiece = new Piece(700, choiceTargetY + 100, choiceTargetX, choiceTargetY, "images/no.png", "NO");

pieces.push(yesPiece, noPiece);

// Confetti setup
const confetti = [];
const colors = ["#ff0","#0ff","#f0f","#e91e63","#4caf50","#2196f3"];
let confettiActive = false;

class ConfettiParticle {
    constructor(x, y) {
        this.x = x;
        this.y = y;
        this.size = 8 + Math.random() * 8;
        this.speedY = 2 + Math.random() * 3;
        this.speedX = -2 + Math.random() * 4;
        this.color = colors[Math.floor(Math.random() * colors.length)];
    }
    update() {
        this.x += this.speedX;
        this.y += this.speedY;
    }
    draw() {
        ctx.fillStyle = this.color;
        ctx.fillRect(this.x, this.y, this.size, this.size);
    }
}

// Mouse handling
canvas.addEventListener("mousedown", (e) => {
    const rect = canvas.getBoundingClientRect();
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    for (let i = pieces.length - 1; i >= 0; i--) {
        const p = pieces[i];
        if (!p.locked && p.isMouseOver(mx, my)) {
            draggingPiece = p;
            offsetX = mx - p.x;
            offsetY = my - p.y;
            pieces.splice(i, 1);
            pieces.push(p);
            break;
        }
    }
});

canvas.addEventListener("mousemove", (e) => {
    if (!draggingPiece) return;
    const rect = canvas.getBoundingClientRect();
    draggingPiece.x = e.clientX - rect.left - offsetX;
    draggingPiece.y = e.clientY - rect.top - offsetY;
});

canvas.addEventListener("mouseup", () => {
    if (draggingPiece) {
        draggingPiece.trySnap();
        draggingPiece = null;
    }
});

// Draw grid and YES/NO slot
function drawTargets() {
    ctx.strokeStyle = "#e91e63";
    ctx.lineWidth = 3;
    for (let row = 0; row < ROWS; row++) {
        for (let col = 0; col < COLS; col++) {
            ctx.strokeRect(startX + col * PIECE_SIZE, startY + row * PIECE_SIZE, PIECE_SIZE, PIECE_SIZE);
        }
    }
    // YES/NO slot
    ctx.strokeStyle = "#ff0000";
    ctx.strokeRect(choiceTargetX, choiceTargetY, PIECE_SIZE, PIECE_SIZE);
}

// Update confetti
function updateConfetti() {
    if (yesPiece.locked && !confettiActive) {
        confettiActive = true;
        for (let i = 0; i < 100; i++) {
            confetti.push(new ConfettiParticle(Math.random() * canvas.width, -10));
        }
    }
    if (confettiActive) {
        confetti.forEach((p, i) => {
            p.update();
            p.draw();
            if (p.y > canvas.height) confetti.splice(i, 1);
        });
    }
}

// Main loop
function loop() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    drawTargets();
    pieces.forEach(p => p.draw());
    updateConfetti();
    requestAnimationFrame(loop);
}

loop();
