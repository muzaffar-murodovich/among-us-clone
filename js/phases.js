// ── Game Phase Manager ──────────────────────────────────────

const game = {
    phase: PHASES.GAME,
    timer: 0,
    discussionReason: '',
    votes: {},       // name -> voted-for-name or 'skip'
    ejected: null,
    winner: null,    // 'crewmates' | 'impostor'
};

function startDiscussion(reason) {
    if (game.phase !== PHASES.GAME) return;
    game.phase = PHASES.DISCUSS;
    game.timer = DISCUSS_TIME;
    game.discussionReason = reason || 'Favqulodda yig\'ilish!';

    closeTaskMinigame();

    const panel = document.getElementById('discussion-panel');
    panel.classList.remove('hidden');

    // Build discussion content
    const reasonEl = document.getElementById('discuss-reason');
    reasonEl.textContent = game.discussionReason;

    const statementsEl = document.getElementById('discuss-statements');
    statementsEl.innerHTML = '';

    const aliveBots = bots.filter(b => b.alive);
    const aliveNames = [player.name, ...aliveBots.map(b => b.name)];

    for (const bot of aliveBots) {
        const li = document.createElement('div');
        li.className = 'discuss-line';
        const otherNames = aliveNames.filter(n => n !== bot.name);
        const randomName = otherNames[Math.floor(Math.random() * otherNames.length)];
        const line = SUSPICION_LINES[Math.floor(Math.random() * SUSPICION_LINES.length)];
        li.innerHTML = `<span style="color:${bot.color};font-weight:bold">${bot.name}:</span> ${line.replace('{name}', randomName)}`;
        statementsEl.appendChild(li);
    }

    updateDiscussTimer();
}

function updateDiscussTimer() {
    const timerEl = document.getElementById('discuss-timer');
    if (timerEl) timerEl.textContent = Math.max(0, Math.ceil(game.timer)) + 's';
}

function updateDiscussPhase(dt) {
    game.timer -= dt / 1000;
    updateDiscussTimer();
    if (game.timer <= 0) {
        startVoting();
    }
}

function startVoting() {
    game.phase = PHASES.VOTE;
    game.timer = VOTE_TIME;
    game.votes = {};

    document.getElementById('discussion-panel').classList.add('hidden');
    const panel = document.getElementById('vote-panel');
    panel.classList.remove('hidden');

    const listEl = document.getElementById('vote-list');
    listEl.innerHTML = '';

    const aliveBots = bots.filter(b => b.alive);

    // Player votes
    if (player.alive) {
        for (const bot of aliveBots) {
            const btn = document.createElement('button');
            btn.className = 'vote-btn';
            btn.style.borderLeft = `4px solid ${bot.color}`;
            btn.textContent = bot.name;
            btn.onclick = () => castVote(bot.name);
            listEl.appendChild(btn);
        }
        const skipBtn = document.createElement('button');
        skipBtn.className = 'vote-btn skip-btn';
        skipBtn.textContent = "Ovozni o'tkazib yuborish";
        skipBtn.onclick = () => castVote('skip');
        listEl.appendChild(skipBtn);
    }

    // Bots vote after a short delay
    for (const bot of aliveBots) {
        const targets = aliveBots.filter(b => b !== bot).map(b => b.name);
        if (player.alive) targets.push(player.name);
        targets.push('skip');
        game.votes[bot.name] = targets[Math.floor(Math.random() * targets.length)];
    }
}

function castVote(target) {
    if (game.votes[player.name]) return; // already voted
    game.votes[player.name] = target;
    // Disable buttons
    document.querySelectorAll('.vote-btn').forEach(b => b.disabled = true);
    // Proceed to result
    setTimeout(showVoteResult, 1000);
}

function showVoteResult() {
    game.phase = PHASES.RESULT;
    document.getElementById('vote-panel').classList.add('hidden');

    // Tally votes
    const tally = {};
    for (const voter in game.votes) {
        const target = game.votes[voter];
        tally[target] = (tally[target] || 0) + 1;
    }

    // Find max
    let maxVotes = 0, ejectedName = null, tie = false;
    for (const name in tally) {
        if (name === 'skip') continue;
        if (tally[name] > maxVotes) {
            maxVotes = tally[name];
            ejectedName = name;
            tie = false;
        } else if (tally[name] === maxVotes) {
            tie = true;
        }
    }

    const skipVotes = tally['skip'] || 0;
    if (tie || skipVotes >= maxVotes) {
        ejectedName = null; // No one ejected
    }

    game.ejected = ejectedName;

    const resultPanel = document.getElementById('result-panel');
    resultPanel.classList.remove('hidden');
    const resultText = document.getElementById('result-text');

    if (!ejectedName) {
        resultText.textContent = "Hech kim chiqarilmadi. (O'tkazib yuborildi)";
    } else {
        // Eject the player or bot
        let ejectedEntity = null;
        if (ejectedName === player.name) {
            player.alive = false;
            ejectedEntity = player;
        } else {
            ejectedEntity = bots.find(b => b.name === ejectedName);
            if (ejectedEntity) ejectedEntity.alive = false;
        }

        const wasImpostor = ejectedEntity && ejectedEntity.role === 'impostor';
        resultText.textContent = `${ejectedName} chiqarib yuborildi. ${wasImpostor ? 'Ular soxta edi!' : 'Ular soxta emas edi.'}`;
    }

    // Check win after ejection
    setTimeout(() => {
        resultPanel.classList.add('hidden');
        if (!checkWinCondition()) {
            game.phase = PHASES.GAME;
        }
    }, 3000);
}

function checkWinCondition() {
    const impostor = bots.find(b => b.role === 'impostor');

    // Impostor ejected → crewmates win
    if (impostor && !impostor.alive) {
        endGame('crewmates');
        return true;
    }

    // All tasks done → crewmates win
    if (player.tasksCompleted >= player.totalTasks) {
        endGame('crewmates');
        return true;
    }

    // Count alive crewmates (player + crewmate bots)
    let aliveCrewmates = player.alive ? 1 : 0;
    let aliveImpostors = 0;
    for (const bot of bots) {
        if (!bot.alive) continue;
        if (bot.role === 'crewmate') aliveCrewmates++;
        else aliveImpostors++;
    }

    // Impostors >= crewmates → impostor wins
    if (aliveImpostors > 0 && aliveImpostors >= aliveCrewmates) {
        endGame('impostor');
        return true;
    }

    return false;
}

function endGame(winner) {
    game.phase = PHASES.END;
    game.winner = winner;

    // Hide any open panels
    document.getElementById('discussion-panel').classList.add('hidden');
    document.getElementById('vote-panel').classList.add('hidden');
    document.getElementById('result-panel').classList.add('hidden');
    closeTaskMinigame();

    const endPanel = document.getElementById('end-panel');
    endPanel.classList.remove('hidden');

    const endTitle = document.getElementById('end-title');
    const endMsg = document.getElementById('end-message');

    const impostor = bots.find(b => b.role === 'impostor');

    if (winner === 'crewmates') {
        endTitle.textContent = "EKIPAJ G'ALABA QOZONDI!";
        endTitle.style.color = '#2ecc71';
        endMsg.textContent = `Soxta ${impostor ? impostor.name : 'noma\'lum'} edi.`;
    } else {
        endTitle.textContent = "SOXTA G'ALABA QILDI!";
        endTitle.style.color = '#e74c3c';
        endMsg.textContent = `Soxta ${impostor ? impostor.name : 'noma\'lum'} edi.`;
    }
}

function restartGame() {
    document.getElementById('end-panel').classList.add('hidden');

    // Reset player
    player.x = 230;
    player.y = 180;
    player.alive = true;
    player.tasksCompleted = 0;

    // Reset tasks
    for (const ts of TASK_SPOTS) ts.done = false;

    // Recreate bots
    createBots();

    // Reset game state
    game.phase = PHASES.GAME;
    game.timer = 0;
    game.winner = null;
    game.ejected = null;
    game.votes = {};
}
