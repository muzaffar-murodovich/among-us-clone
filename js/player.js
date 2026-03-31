// ── Human Player ────────────────────────────────────────────

const player = {
    x: 230,
    y: 180,
    radius: PLAYER_RADIUS,
    color: COLORS.player,
    name: NAMES[0],
    alive: true,
    role: 'crewmate',
    tasksCompleted: 0,
    totalTasks: TASK_SPOTS.length,
};

function updatePlayer() {
    if (!player.alive || game.phase !== PHASES.GAME) return;

    let dx = 0, dy = 0;
    if (keys['w'] || keys['arrowup'])    dy -= PLAYER_SPEED;
    if (keys['s'] || keys['arrowdown'])  dy += PLAYER_SPEED;
    if (keys['a'] || keys['arrowleft'])  dx -= PLAYER_SPEED;
    if (keys['d'] || keys['arrowright']) dx += PLAYER_SPEED;

    if (dx !== 0 && dy !== 0) {
        dx *= 0.707;
        dy *= 0.707;
    }

    const pos = tryMove(player.x, player.y, dx, dy, player.radius);
    player.x = pos.x;
    player.y = pos.y;
}

function getNearbyTaskSpot() {
    for (const ts of TASK_SPOTS) {
        if (ts.done) continue;
        const dist = Math.hypot(player.x - ts.x, player.y - ts.y);
        if (dist < INTERACT_DISTANCE) return ts;
    }
    return null;
}

function getNearbyBody() {
    for (const bot of bots) {
        if (!bot.alive && !bot.reported) {
            const dist = Math.hypot(player.x - bot.x, player.y - bot.y);
            if (dist < INTERACT_DISTANCE) return bot;
        }
    }
    return null;
}
