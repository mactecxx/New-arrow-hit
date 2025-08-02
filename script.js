const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const bgImage = new Image();
bgImage.src = "https://images.unsplash.com/photo-1519125323398-675f0ddb6308"; // Free image from Unsplash

let angle = -Math.PI / 2;
let isFired = false;
let arrow = {
    x: canvas.width / 2,
    y: canvas.height - 50,
    dx: 0,
    dy: 0
};

const velocity = 6;
let score = 0;

const centerX = 400;
const centerY = 300;
const radii = [10, 25, 45, 65]; // Center to outer rings

const targetPath = ["8", "M", "O", "S", "Y"];
let pathIndex = 0;
let time = 0;

document.addEventListener("keydown", (e) => {
    if (!isFired) {
        if (e.key === "ArrowLeft") angle -= 0.08;
        if (e.key === "ArrowRight") angle += 0.08;
        if (e.key === " ") {
            arrow.dx = Math.cos(angle) * velocity;
            arrow.dy = Math.sin(angle) * velocity;
            isFired = true;
        }
    }
});

function getTargetPosition(shape, t) {
    switch (shape) {
        case "8":
            return {
                x: centerX + 100 * Math.sin(t) * Math.cos(t),
                y: centerY + 100 * Math.sin(t)
            };
        case "M":
            return {
                x: centerX + 100 * Math.sin(t),
                y: centerY + 100 * Math.abs(Math.sin(t))
            };
        case "O":
            return {
                x: centerX + 100 * Math.cos(t),
                y: centerY + 100 * Math.sin(t)
            };
        case "S":
            return {
                x: centerX + 100 * Math.sin(t) - 50 * Math.sin(2 * t),
                y: centerY + 100 * Math.sin(t / 2)
            };
        case "Y":
            return {
                x: centerX + 100 * Math.sin(t) * Math.abs(Math.cos(t)),
                y: centerY + 100 * Math.abs(Math.sin(t))
            };
    }
}

function drawTarget(x, y) {
    for (let i = radii.length - 1; i >= 0; i--) {
        ctx.beginPath();
        ctx.arc(x, y, radii[i], 0, Math.PI * 2);
        ctx.fillStyle = ["#FFD700", "#FF5733", "#C70039", "#900C3F"][i];
        ctx.fill();
    }
}

function drawArrow() {
    ctx.save();
    ctx.translate(arrow.x, arrow.y);
    ctx.rotate(Math.atan2(arrow.dy, arrow.dx));
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(30, 0);
    ctx.strokeStyle = "#fff";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();
}

function getPointsFromHit(x, y, tx, ty) {
    const dist = Math.hypot(x - tx, y - ty);
    if (dist <= radii[0]) return 10;
    if (dist <= radii[1]) return 9;
    if (dist <= radii[2]) return 5;
    if (dist <= radii[3]) return 2;
    return 0;
}

function zoomEffect(x, y) {
    ctx.save();
    ctx.strokeStyle = "white";
    ctx.lineWidth = 5;
    for (let r = 0; r < 100; r += 10) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
    }
    ctx.restore();
}

function drawScore() {
    ctx.fillStyle = "#fff";
    ctx.font = "20px Arial";
    ctx.fillText("Score: " + score, 20, 30);
}

function gameLoop() {
    time += 0.03;
    const shape = targetPath[pathIndex % targetPath.length];
    const target = getTargetPosition(shape, time);

    ctx.drawImage(bgImage, 0, 0, canvas.width, canvas.height);
    drawTarget(target.x, target.y);
    drawScore();

    if (!isFired) {
        arrow.x = canvas.width / 2;
        arrow.y = canvas.height - 50;
        drawArrow();
    } else {
        arrow.x += arrow.dx;
        arrow.y += arrow.dy;
        drawArrow();

        if (arrow.x < 0 || arrow.x > canvas.width || arrow.y < 0 || arrow.y > canvas.height) {
            isFired = false;
            pathIndex++;
        }

        let hitScore = getPointsFromHit(arrow.x, arrow.y, target.x, target.y);
        if (hitScore > 0) {
            zoomEffect(target.x, target.y);
            score += hitScore;
            isFired = false;
            pathIndex++;
        }
    }

    requestAnimationFrame(gameLoop);
}

bgImage.onload = () => {
    gameLoop();
};