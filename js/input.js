// ── Keyboard & Mouse Input ──────────────────────────────────

const keys = {};

function initInput() {
    window.addEventListener('keydown', (e) => {
        const key = e.key.toLowerCase();
        keys[key] = true;

        // Task minigame input
        if (taskGame.active) {
            handleTaskKey(e.key);
            e.preventDefault();
            return;
        }

        if (game.phase === PHASES.GAME && player.alive) {
            // Interact with task spot
            if (key === 'f') {
                const spot = getNearbyTaskSpot();
                if (spot) startTaskMinigame(spot);
            }

            // Report body
            if (key === 'r') {
                const body = getNearbyBody();
                if (body) {
                    body.reported = true;
                    startDiscussion('Siz jasad haqida xabar berdingiz!');
                }
            }
        }
    });

    window.addEventListener('keyup', (e) => {
        keys[e.key.toLowerCase()] = false;
    });
}
