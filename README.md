# Among Us - Single Player Clone (the task I was given by my uni teacher)

A minimal single-player clone of **Among Us** built with pure HTML, CSS, and vanilla JavaScript. No frameworks, no libraries, no internet required — just open `index.html` in a browser.

## How to Play

1. Open `index.html` in any modern browser (works with `file://` protocol)
2. You are the **blue Crewmate** (white outline)
3. Move around the map, complete tasks, and find the Impostor before it's too late!

### Controls

| Key | Action |
|-----|--------|
| `W` / `Arrow Up` | Move up |
| `A` / `Arrow Left` | Move left |
| `S` / `Arrow Down` | Move down |
| `D` / `Arrow Right` | Move right |
| `F` | Interact with task spot |
| `R` | Report a dead body |

## Game Rules

- **You** are always a Crewmate
- **4 bots** spawn: 3 Crewmates + 1 secret Impostor
- The Impostor roams the map and kills crew members
- Dead players appear as gray circles with an X

### Win Conditions

| Winner | Condition |
|--------|-----------|
| Crewmates | All tasks completed **OR** Impostor voted out |
| Impostor | Impostors alive >= Crewmates alive |

### Game Phases

1. **GAME** — Roam the map, complete tasks, report bodies
2. **DISCUSS** — Bots share suspicion statements (30s timer)
3. **VOTE** — Click a name to vote or skip
4. **RESULT** — See who was ejected and if they were the Impostor
5. **END** — Win/lose screen with restart option

## Map Layout

Four rooms connected by corridors with a central hub:

```
 ┌──────────┐           ┌──────────┐
 │ Cafeteria├───────────┤ Reactor  │
 └────┬─────┘           └────┬─────┘
      │       ┌──────┐       │
      │       │Center│       │
      │       └──────┘       │
 ┌────┴──────┐          ┌────┴─────┐
 │Electrical ├──────────┤  MedBay  │
 └───────────┘          └──────────┘
```

Each room has one **task spot** (glowing green dot).

## Task Minigame

When you press `F` near a task spot, an overlay appears showing a random letter. Press the correct key to complete the task.

## Project Structure

```
├── index.html          # Main HTML, links all files
├── css/
│   ├── main.css        # Layout, overlays
│   ├── panels.css      # Discussion, voting, result panels
│   └── hud.css         # Task overlay styling
├── js/
│   ├── constants.js    # Colors, sizes, speeds, config
│   ├── map.js          # Rooms, corridors, walls, task spots
│   ├── player.js       # Human player movement & interaction
│   ├── bot.js          # Bot AI state machines
│   ├── tasks.js        # Task minigame logic
│   ├── phases.js       # Game phase manager
│   ├── renderer.js     # Canvas 2D drawing
│   ├── input.js        # Keyboard event handlers
│   └── main.js         # Game loop, init
└── assets/             # (empty — everything drawn with Canvas 2D)
```

## Technical Details

- **Resolution:** 1280 x 720
- **Rendering:** Canvas 2D API (no images)
- **Characters:** Colored circles with visor and name label
- **Collision:** Axis-separated rectangle containment check
- **Bot AI:** Finite state machines (Crewmate: ROAM/MOVE_TO_TASK/DO_TASK, Impostor: ROAM/CHASE/KILL/COOLDOWN)
- **No external dependencies** — works fully offline
