// ── Bot AI ──────────────────────────────────────────────────

let bots = [];

function createBots() {
    bots = [];
    const impostorIndex = Math.floor(Math.random() * 4);

    for (let i = 0; i < 4; i++) {
        const pos = randomWalkablePos(PLAYER_RADIUS);
        bots.push({
            id: i,
            x: pos.x,
            y: pos.y,
            radius: PLAYER_RADIUS,
            color: COLORS.bots[i],
            name: NAMES[i + 1],
            alive: true,
            reported: false,
            role: i === impostorIndex ? 'impostor' : 'crewmate',
            state: 'ROAM',
            target: null,
            stateTimer: 0,
            killCooldown: KILL_COOLDOWN,
            tasksDone: 0,
        });
    }
}

function updateBots(dt) {
    if (game.phase !== PHASES.GAME) return;

    for (const bot of bots) {
        if (!bot.alive) continue;

        bot.killCooldown = Math.max(0, bot.killCooldown - dt);

        if (bot.role === 'crewmate') {
            updateCrewmateBot(bot, dt);
        } else {
            updateImpostorBot(bot, dt);
        }
    }
}

function updateCrewmateBot(bot, dt) {
    switch (bot.state) {
        case 'ROAM':
            if (!bot.target || reachedTarget(bot) || bot.stateTimer <= 0) {
                // Pick a random task spot or random location
                const undone = TASK_SPOTS.filter(ts => !ts.done);
                if (undone.length > 0 && Math.random() < 0.6) {
                    bot.target = undone[Math.floor(Math.random() * undone.length)];
                    bot.state = 'MOVE_TO_TASK';
                } else {
                    bot.target = randomWalkablePos(bot.radius);
                    bot.stateTimer = 2000 + Math.random() * 3000;
                }
            }
            moveToward(bot);
            bot.stateTimer -= dt;
            break;

        case 'MOVE_TO_TASK':
            moveToward(bot);
            if (reachedTarget(bot)) {
                bot.state = 'DO_TASK';
                bot.stateTimer = 1500 + Math.random() * 1500;
            }
            // Timeout
            bot.stateTimer -= dt;
            if (bot.state === 'MOVE_TO_TASK' && bot.stateTimer < -10000) {
                bot.state = 'ROAM';
                bot.stateTimer = 1000;
            }
            break;

        case 'DO_TASK':
            bot.stateTimer -= dt;
            if (bot.stateTimer <= 0) {
                bot.tasksDone++;
                // Mark the actual task spot as done
                if (bot.target && bot.target.room) {
                    const spot = TASK_SPOTS.find(ts => ts.room === bot.target.room && !ts.done);
                    if (spot) {
                        spot.done = true;
                        player.tasksCompleted++;
                    }
                }
                bot.state = 'ROAM';
                bot.stateTimer = 1000 + Math.random() * 2000;
                bot.target = randomWalkablePos(bot.radius);
            }
            break;
    }

    // Report bodies
    for (const other of bots) {
        if (!other.alive && !other.reported) {
            const dist = Math.hypot(bot.x - other.x, bot.y - other.y);
            if (dist < INTERACT_DISTANCE && Math.random() < 0.02) {
                other.reported = true;
                startDiscussion(bot.name + ' jasad haqida xabar berdi!');
                return;
            }
        }
    }
}

function updateImpostorBot(bot, dt) {
    switch (bot.state) {
        case 'ROAM': {
            // Look for a target to kill
            if (bot.killCooldown <= 0) {
                let closest = null, closestDist = Infinity;
                // Target player
                if (player.alive) {
                    const d = Math.hypot(bot.x - player.x, bot.y - player.y);
                    if (d < 300) { closest = player; closestDist = d; }
                }
                // Target crewmate bots
                for (const other of bots) {
                    if (other === bot || !other.alive || other.role === 'impostor') continue;
                    const d = Math.hypot(bot.x - other.x, bot.y - other.y);
                    if (d < 300 && d < closestDist) {
                        closest = other;
                        closestDist = d;
                    }
                }
                if (closest) {
                    bot.target = closest;
                    bot.state = 'CHASE';
                    break;
                }
            }
            // Otherwise roam
            if (!bot.target || reachedTarget(bot) || bot.stateTimer <= 0) {
                bot.target = randomWalkablePos(bot.radius);
                bot.stateTimer = 2000 + Math.random() * 3000;
            }
            moveToward(bot);
            bot.stateTimer -= dt;
            break;
        }

        case 'CHASE': {
            const ref = bot.target;
            if (!ref || !ref.alive) {
                bot.state = 'ROAM';
                bot.stateTimer = 1000;
                break;
            }

            moveToward(bot);
            const dist = Math.hypot(bot.x - ref.x, bot.y - ref.y);
            if (dist < KILL_DISTANCE && bot.killCooldown <= 0) {
                bot.state = 'KILL';
            }
            // Give up chase after a while
            bot.stateTimer -= dt;
            if (bot.stateTimer < -8000) {
                bot.state = 'ROAM';
                bot.stateTimer = 2000;
            }
            break;
        }

        case 'KILL': {
            const ref = bot.target;
            if (ref.alive) {
                ref.alive = false;
                if (ref === player) {
                    // Player killed — check end condition
                    checkWinCondition();
                }
            }
            bot.killCooldown = KILL_COOLDOWN;
            bot.state = 'COOLDOWN';
            bot.stateTimer = 3000;
            break;
        }

        case 'COOLDOWN':
            // Move away from body
            if (!bot.target || reachedTarget(bot) || bot.stateTimer <= 0) {
                bot.target = randomWalkablePos(bot.radius);
                bot.state = 'ROAM';
                bot.stateTimer = 2000;
            }
            moveToward(bot);
            bot.stateTimer -= dt;
            break;
    }
}

function moveToward(bot) {
    if (!bot.target) return;
    const tx = bot.target.x;
    const ty = bot.target.y;
    const dx = tx - bot.x;
    const dy = ty - bot.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 3) return;

    const speed = BOT_SPEED;
    const mx = (dx / dist) * speed;
    const my = (dy / dist) * speed;
    const pos = tryMove(bot.x, bot.y, mx, my, bot.radius);
    bot.x = pos.x;
    bot.y = pos.y;
}

function reachedTarget(bot) {
    if (!bot.target) return true;
    return Math.hypot(bot.x - bot.target.x, bot.y - bot.target.y) < 10;
}
