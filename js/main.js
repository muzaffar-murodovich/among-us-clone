// ── Game Loop & Init ────────────────────────────────────────

let lastTime = 0;

function gameLoop(timestamp) {
    const dt = lastTime ? timestamp - lastTime : 16;
    lastTime = timestamp;

    update(dt);
    render();

    requestAnimationFrame(gameLoop);
}

function update(dt) {
    switch (game.phase) {
        case PHASES.GAME:
            updatePlayer();
            updateBots(dt);
            break;

        case PHASES.DISCUSS:
            updateDiscussPhase(dt);
            break;

        case PHASES.VOTE:
            game.timer -= dt / 1000;
            if (game.timer <= 0) {
                // Auto-skip if player hasn't voted
                if (!game.votes[player.name]) {
                    game.votes[player.name] = 'skip';
                }
                showVoteResult();
            }
            break;
    }
}

function init() {
    initRenderer();
    initInput();
    createBots();

    // Restart button
    document.getElementById('restart-btn').addEventListener('click', restartGame);

    requestAnimationFrame(gameLoop);
}

window.addEventListener('load', init);
