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

const NAMES = ['Siz', 'Qizil', 'Yashil', 'Sariq', 'Binafsha'];

const PHASES = {
    GAME: "O'YIN",
    DISCUSS: 'MUHOKAMA',
    VOTE: 'OVOZ',
    RESULT: 'NATIJA',
    END: 'TUGASH',
};

const SUSPICION_LINES = [
    "{name} Elektr xonasi yaqinida shubhali harakat qildi.",
    "Men {name}ni ventilyatsiyadan o'tganini ko'rdim!",
    "{name} meni kuzatib yurdi.",
    "Menimcha {name} yaxshi, men u bilan edim.",
    "{name} jasad yaqinida emas edi.",
    "Men {name}ga umuman ishonmayman.",
    "{name} biroz shubhali ko'rinadi.",
    "Men vazifalar bajarayotgan edim, hech narsa ko'rmadim.",
    "{name} butun vaqt Tibbiy xonada edi.",
    "Ovozni o'tkazib yuboring, ma'lumot yo'q.",
    "{name} o'zi xabar berdi, bu shubhali!",
    "Menimcha {name}, ular Reaktorda yolg'iz edi.",
];
