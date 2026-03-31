// ── Task Minigame ───────────────────────────────────────────

const taskGame = {
    active: false,
    targetKey: '',
    spot: null,
};

const TASK_KEYS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';

function startTaskMinigame(spot) {
    taskGame.active = true;
    taskGame.spot = spot;
    taskGame.targetKey = TASK_KEYS[Math.floor(Math.random() * TASK_KEYS.length)];
    document.getElementById('task-overlay').classList.remove('hidden');
    document.getElementById('task-key').textContent = taskGame.targetKey;
    document.getElementById('task-feedback').textContent = '';
}

function handleTaskKey(key) {
    if (!taskGame.active) return;

    if (key.toUpperCase() === taskGame.targetKey) {
        // Task complete
        taskGame.spot.done = true;
        player.tasksCompleted++;
        closeTaskMinigame();
        checkWinCondition();
    } else {
        document.getElementById('task-feedback').textContent = "Noto'g'ri tugma! Qayta urinib ko'ring.";
    }
}

function closeTaskMinigame() {
    taskGame.active = false;
    taskGame.spot = null;
    document.getElementById('task-overlay').classList.add('hidden');
}
