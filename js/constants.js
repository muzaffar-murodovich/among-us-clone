// ── Game Constants ──────────────────────────────────────────
const CANVAS_W = 1280;
const CANVAS_H = 720;

const PLAYER_RADIUS = 18;
const PLAYER_SPEED = 3;
const BOT_SPEED = 2;

const TASK_SPOT_RADIUS = 12;
const INTERACT_DISTANCE = 50;

const KILL_COOLDOWN = 15000;   // ms
const KILL_DISTANCE = 60;

const DISCUSS_TIME = 30;       // seconds
const VOTE_TIME = 30;

const COLORS = {
    player: '#3498db',
    bots: ['#e74c3c', '#2ecc71', '#f1c40f', '#9b59b6'],
    dead: '#7f8c8d',
    taskSpot: '#00ff88',
    wall: '#2c3e50',
    corridor: '#34495e',
    room: '#1a252f',
    roomStroke: '#4a6a7a',
    roomLabel: '#8899aa',
    hud: '#ecf0f1',
};

const NAMES = ['You', 'Red', 'Green', 'Yellow', 'Purple'];

const PHASES = {
    GAME: 'GAME',
    DISCUSS: 'DISCUSS',
    VOTE: 'VOTE',
    RESULT: 'RESULT',
    END: 'END',
};

const SUSPICION_LINES = [
    "{name} was acting sus near Electrical.",
    "I saw {name} vent!",
    "{name} was following me.",
    "I think {name} is safe, I was with them.",
    "{name} was nowhere near the body.",
    "I don't trust {name} at all.",
    "{name} seems kinda sus.",
    "I was doing tasks, didn't see anything.",
    "{name} was in MedBay the whole time.",
    "Skip vote, we have no info.",
    "{name} self-reported, that's sus!",
    "I think it's {name}, they were alone in Reactor.",
];
