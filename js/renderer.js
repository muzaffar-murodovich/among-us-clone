// ── Canvas 2D Renderer ──────────────────────────────────────

let canvas, ctx;

function initRenderer() {
    canvas = document.getElementById('game-canvas');
    ctx = canvas.getContext('2d');
    canvas.width = CANVAS_W;
    canvas.height = CANVAS_H;
}

function render() {
    ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    // Background
    ctx.fillStyle = '#0e1621';
    ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);

    drawMap();
    drawTaskSpots();
    drawBodies();
    drawCharacters();
    drawHUD();
    drawInteractHint();
}

function drawMap() {
    // Corridors
    for (const c of CORRIDORS) {
        ctx.fillStyle = COLORS.corridor;
        ctx.fillRect(c.x, c.y, c.w, c.h);
    }

    // Rooms
    for (const r of ROOMS) {
        ctx.fillStyle = COLORS.room;
        ctx.fillRect(r.x, r.y, r.w, r.h);
        ctx.strokeStyle = COLORS.roomStroke;
        ctx.lineWidth = 2;
        ctx.strokeRect(r.x, r.y, r.w, r.h);

        // Room label
        ctx.fillStyle = COLORS.roomLabel;
        ctx.font = '14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(r.name, r.x + r.w / 2, r.y + 20);
    }
}

function drawTaskSpots() {
    for (const ts of TASK_SPOTS) {
        if (ts.done) {
            ctx.fillStyle = '#555';
            ctx.beginPath();
            ctx.arc(ts.x, ts.y, TASK_SPOT_RADIUS, 0, Math.PI * 2);
            ctx.fill();
        } else {
            // Glowing effect
            const glow = 0.5 + 0.5 * Math.sin(Date.now() / 300);
            ctx.fillStyle = `rgba(0, 255, 136, ${0.3 + glow * 0.3})`;
            ctx.beginPath();
            ctx.arc(ts.x, ts.y, TASK_SPOT_RADIUS + 4, 0, Math.PI * 2);
            ctx.fill();

            ctx.fillStyle = COLORS.taskSpot;
            ctx.beginPath();
            ctx.arc(ts.x, ts.y, TASK_SPOT_RADIUS, 0, Math.PI * 2);
            ctx.fill();

            // Label
            ctx.fillStyle = '#fff';
            ctx.font = '10px monospace';
            ctx.textAlign = 'center';
            ctx.fillText('VAZIFA', ts.x, ts.y + 4);
        }
    }
}

function drawBodies() {
    for (const bot of bots) {
        if (!bot.alive) {
            ctx.fillStyle = COLORS.dead;
            ctx.beginPath();
            ctx.arc(bot.x, bot.y, bot.radius, 0, Math.PI * 2);
            ctx.fill();

            // X mark
            ctx.strokeStyle = '#c0392b';
            ctx.lineWidth = 3;
            ctx.beginPath();
            ctx.moveTo(bot.x - 8, bot.y - 8);
            ctx.lineTo(bot.x + 8, bot.y + 8);
            ctx.moveTo(bot.x + 8, bot.y - 8);
            ctx.lineTo(bot.x - 8, bot.y + 8);
            ctx.stroke();
        }
    }
}

function drawCharacters() {
    // Draw alive bots
    for (const bot of bots) {
        if (!bot.alive) continue;
        drawCharacter(bot.x, bot.y, bot.radius, bot.color, bot.name);
    }

    // Draw player
    if (player.alive) {
        drawCharacter(player.x, player.y, player.radius, player.color, player.name);
        // Player outline
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.arc(player.x, player.y, player.radius + 2, 0, Math.PI * 2);
        ctx.stroke();
    }
}

function drawCharacter(x, y, r, color, name) {
    // Body
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.arc(x, y, r, 0, Math.PI * 2);
    ctx.fill();

    // Visor
    ctx.fillStyle = 'rgba(150, 220, 255, 0.8)';
    ctx.beginPath();
    ctx.ellipse(x + r * 0.3, y - r * 0.15, r * 0.4, r * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();

    // Name label
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(name, x, y - r - 6);
}

function drawHUD() {
    // Task progress bar
    const barX = 20, barY = CANVAS_H - 40, barW = 200, barH = 20;
    const progress = player.totalTasks > 0 ? player.tasksCompleted / player.totalTasks : 0;

    ctx.fillStyle = 'rgba(0,0,0,0.6)';
    ctx.fillRect(barX - 2, barY - 2, barW + 4, barH + 4);

    ctx.fillStyle = '#2c3e50';
    ctx.fillRect(barX, barY, barW, barH);

    ctx.fillStyle = '#2ecc71';
    ctx.fillRect(barX, barY, barW * progress, barH);

    ctx.fillStyle = '#fff';
    ctx.font = '12px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(`Vazifalar: ${player.tasksCompleted}/${player.totalTasks}`, barX + barW / 2, barY + 14);

    // Phase label
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`Bosqich: ${game.phase}`, CANVAS_W - 20, CANVAS_H - 24);

    // Alive count
    const aliveCount = bots.filter(b => b.alive).length + (player.alive ? 1 : 0);
    ctx.fillText(`Tirik: ${aliveCount}/5`, CANVAS_W - 20, CANVAS_H - 6);

    // If player is dead
    if (!player.alive && game.phase === PHASES.GAME) {
        ctx.fillStyle = 'rgba(0,0,0,0.4)';
        ctx.fillRect(0, 0, CANVAS_W, CANVAS_H);
        ctx.fillStyle = '#e74c3c';
        ctx.font = 'bold 36px monospace';
        ctx.textAlign = 'center';
        ctx.fillText("SIZ O'LDINGIZ", CANVAS_W / 2, CANVAS_H / 2);
        ctx.fillStyle = '#fff';
        ctx.font = '16px monospace';
        ctx.fillText('Arvoh sifatida kuzatyapsiz...', CANVAS_W / 2, CANVAS_H / 2 + 30);
    }
}

function drawInteractHint() {
    if (game.phase !== PHASES.GAME || !player.alive) return;

    const task = getNearbyTaskSpot();
    const body = getNearbyBody();

    const hints = [];
    if (task) hints.push('[F] Vazifani bajaring');
    if (body) hints.push('[R] Jasadni bildiring');

    if (hints.length > 0) {
        ctx.fillStyle = 'rgba(0,0,0,0.7)';
        ctx.fillRect(CANVAS_W / 2 - 100, 10, 200, 30);
        ctx.fillStyle = '#f1c40f';
        ctx.font = 'bold 14px monospace';
        ctx.textAlign = 'center';
        ctx.fillText(hints.join('  '), CANVAS_W / 2, 30);
    }
}
