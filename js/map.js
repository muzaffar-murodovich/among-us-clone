// ── Map: rooms, corridors, walls, task spots ───────────────

const ROOMS = [
    { name: 'Oshxona',     x: 80,  y: 60,  w: 300, h: 240 },
    { name: 'Elektr xonasi', x: 80,  y: 420, w: 300, h: 240 },
    { name: 'Reaktor',     x: 900, y: 60,  w: 300, h: 240 },
    { name: 'Tibbiy xona', x: 900, y: 420, w: 300, h: 240 },
];

const CORRIDORS = [
    // Horizontal top (overlaps into Cafeteria and Reactor)
    { x: 330, y: 130, w: 620, h: 100 },
    // Horizontal bottom (overlaps into Electrical and MedBay)
    { x: 330, y: 490, w: 620, h: 100 },
    // Vertical left (overlaps into Cafeteria and Electrical)
    { x: 180, y: 250, w: 100, h: 220 },
    // Vertical right (overlaps into Reactor and MedBay)
    { x: 1000, y: 250, w: 100, h: 220 },
    // Center hub
    { x: 540, y: 280, w: 200, h: 160 },
    // Connect center to top corridor (must overlap both: top corridor y:130-230 and hub y:280-440)
    { x: 600, y: 180, w: 80, h: 150 },
    // Connect center to bottom corridor (must overlap both: hub y:280-440 and bottom corridor y:490-590)
    { x: 600, y: 390, w: 80, h: 150 },
    // Connect left vertical to top horizontal (bridge the gap)
    { x: 230, y: 130, w: 150, h: 100 },
    // Connect left vertical to bottom horizontal (bridge the gap)
    { x: 230, y: 490, w: 150, h: 100 },
    // Connect right vertical to top horizontal (bridge the gap)
    { x: 900, y: 130, w: 150, h: 100 },
    // Connect right vertical to bottom horizontal (bridge the gap)
    { x: 900, y: 490, w: 150, h: 100 },
];

// One task spot per room (center-ish of each room)
const TASK_SPOTS = [
    { x: 230, y: 180, room: 'Oshxona',  done: false },
    { x: 230, y: 540, room: 'Elektr xonasi', done: false },
    { x: 1050, y: 180, room: 'Reaktor',   done: false },
    { x: 1050, y: 540, room: 'Tibbiy xona',    done: false },
];

// Build walkable rectangles list (rooms + corridors)
function getWalkableAreas() {
    return [...ROOMS, ...CORRIDORS];
}

// Check if a circle (cx, cy, r) is fully inside at least one walkable rect
function isInsideWalkable(cx, cy, r) {
    const areas = getWalkableAreas();
    for (const a of areas) {
        if (cx - r >= a.x && cx + r <= a.x + a.w &&
            cy - r >= a.y && cy + r <= a.y + a.h) {
            return true;
        }
    }
    return false;
}

// Collision-aware move: try full move, then axis-separate
function tryMove(cx, cy, dx, dy, r) {
    // Try full move
    if (isInsideWalkable(cx + dx, cy + dy, r)) {
        return { x: cx + dx, y: cy + dy };
    }
    // Try x only
    let nx = cx, ny = cy;
    if (dx !== 0 && isInsideWalkable(cx + dx, cy, r)) {
        nx = cx + dx;
    }
    // Try y only
    if (dy !== 0 && isInsideWalkable(nx, cy + dy, r)) {
        ny = cy + dy;
    }
    return { x: nx, y: ny };
}

// Get a random walkable position
function randomWalkablePos(r) {
    const areas = getWalkableAreas();
    for (let i = 0; i < 200; i++) {
        const area = areas[Math.floor(Math.random() * areas.length)];
        const px = area.x + r + Math.random() * (area.w - 2 * r);
        const py = area.y + r + Math.random() * (area.h - 2 * r);
        if (isInsideWalkable(px, py, r)) return { x: px, y: py };
    }
    // Fallback: center of first room
    return { x: ROOMS[0].x + ROOMS[0].w / 2, y: ROOMS[0].y + ROOMS[0].h / 2 };
}
