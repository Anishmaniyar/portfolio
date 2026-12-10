/*
 * Standalone imperative Pac-Man engine for the contribution heatmap.
 *
 * Mirrors the Snake reference architecture: React renders static SVG
 * markup once; this engine (framework-agnostic, takes a root element)
 * mutates SVG attributes per frame via a centralized rAF loop.
 *
 * - Auto mode hunts randomly chosen monsters using BFS paths.
 * - Manual mode (New Game) keeps the existing direction buttons +
 *   keyboard: input drives Pac-Man for ~1.5s, then he waits for the
 *   next input (never teleported to start).
 * - Monsters (separate SVG objects) are collected for score and
 *   respawn on free cells; bombs (manual mode only) end the game.
 * - Contribution cells are never mutated.
 */
import {
  CELL_PITCH,
  CELL_SIZE,
  directionBetween,
  easeInOut,
  findBfsStep,
  nextCell,
  PACMAN_STEP_MS,
  sameCell,
  type Direction,
  type GridCell,
  type Point,
} from "./pacman";

export { CELL_PITCH, CELL_SIZE };

const ROWS = 7;
const MANUAL_OVERRIDE_MS = 1500;
const MAX_DT_MS = 200;

const FACE_ANGLE: Record<Direction, number> = {
  right: 0,
  down: 90,
  left: 180,
  up: 270,
};

const ARROW_DIRECTIONS: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

const ALL_DIRECTIONS: Direction[] = ["right", "down", "left", "up"];
const START_CELL: GridCell = { col: 0, row: 0 };

type Mode = "auto" | "manual";

interface Move {
  from: Point;
  to: Point;
  toCell: GridCell;
  direction: Direction;
  elapsed: number;
}

export interface PacmanGameHandle {
  destroy: () => void;
}

export function centre(cell: GridCell): Point {
  return {
    x: cell.col * CELL_PITCH + CELL_SIZE / 2,
    y: cell.row * CELL_PITCH + CELL_SIZE / 2,
  };
}

export function createPacmanGame(root: HTMLElement): PacmanGameHandle {
  const board = root.querySelector<SVGSVGElement>("[data-pacman-board]");
  const pacman = root.querySelector<SVGGElement>("[data-pacman]");
  const monstersGroup = root.querySelector<SVGGElement>("[data-monsters]");
  const bombsGroup = root.querySelector<SVGGElement>("[data-bombs]");
  const status = root.querySelector<HTMLElement>("[data-pacman-status]");
  const pauseBtn = root.querySelector<HTMLButtonElement>("[data-pacman-pause]");
  const playBtn = root.querySelector<HTMLButtonElement>("[data-pacman-play]");
  const controls = root.querySelector<HTMLElement>("[data-pacman-controls]");

  if (!board || !pacman || !monstersGroup || !bombsGroup) {
    return { destroy: () => {} };
  }

  const boardEl = board;
  const pacmanEl = pacman;
  const monstersEl = Array.from(
    monstersGroup.querySelectorAll<SVGGElement>("[data-monster]"),
  );
  const bombsEl = Array.from(
    bombsGroup.querySelectorAll<SVGGElement>("[data-bomb]"),
  );

  const cols = Number(boardEl.dataset.columns ?? 0);
  const media = window.matchMedia("(prefers-reduced-motion: reduce)");

  // Fresh seed per run keeps routes varied while staying lightweight.
  let seed = Date.now() & 0x7fffffff;
  const rand = (): number => {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed / 0x7fffffff;
  };

  const bombCells: GridCell[] = [
    { col: Math.min(Math.max(Math.floor(cols * 0.33), 1), Math.max(cols - 1, 0)), row: 2 },
    { col: Math.min(Math.max(Math.floor(cols * 0.66), 2), Math.max(cols - 1, 0)), row: 5 },
  ];

  let mode: Mode = "auto";
  let started = false;
  let paused = false;
  let visible = false;
  let dead = false;
  let gameOver = false;
  let cell: GridCell = { ...START_CELL };
  let facing: Direction = "right";
  let move: Move | null = null;
  let queued: Direction | null = null;
  let manualUntil = 0;
  let score = 0;
  let target: GridCell | null = null;
  let monsterCells: GridCell[] = [];
  let raf: number | null = null;
  let last = 0;

  function findFreeCell(occupied: GridCell[]): GridCell {
    for (let tries = 0; tries < 200; tries += 1) {
      const candidate = {
        col: Math.floor(rand() * cols),
        row: Math.floor(rand() * ROWS),
      };
      const unavailable =
        sameCell(candidate, cell) ||
        sameCell(candidate, START_CELL) ||
        bombCells.some((bomb) => sameCell(candidate, bomb)) ||
        occupied.some((monster) => sameCell(candidate, monster));
      if (!unavailable) return candidate;
    }
    for (let row = 0; row < ROWS; row += 1) {
      for (let col = 0; col < cols; col += 1) {
        const candidate = { col, row };
        const unavailable =
          sameCell(candidate, cell) ||
          sameCell(candidate, START_CELL) ||
          bombCells.some((bomb) => sameCell(candidate, bomb)) ||
          occupied.some((monster) => sameCell(candidate, monster));
        if (!unavailable) return candidate;
      }
    }
    return { col: Math.max(cols - 1, 0), row: ROWS - 1 };
  }

  function spawnCells(): GridCell[] {
    const spawned: GridCell[] = [];
    for (let i = 0; i < monstersEl.length; i += 1) {
      spawned.push(findFreeCell(spawned));
    }
    return spawned;
  }

  function drawPac(point: Point) {
    pacmanEl.setAttribute(
      "transform",
      `translate(${point.x} ${point.y}) rotate(${FACE_ANGLE[facing]})`,
    );
  }

  function setPacmanState(active: boolean, moving: boolean) {
    pacmanEl.setAttribute("data-active", active ? "true" : "false");
    pacmanEl.setAttribute("data-moving", moving ? "true" : "false");
  }

  function drawActors() {
    monsterCells.forEach((mc, i) => {
      const el = monstersEl[i];
      if (el) {
        const c = centre(mc);
        el.setAttribute("transform", `translate(${c.x} ${c.y})`);
      }
    });
    bombCells.forEach((bc, i) => {
      const el = bombsEl[i];
      if (el) {
        const c = centre(bc);
        el.setAttribute("transform", `translate(${c.x} ${c.y})`);
      }
    });
  }

  function setActorsActive(monsters: boolean, bombs: boolean) {
    monstersEl.forEach((el) => el.setAttribute("data-active", monsters ? "true" : "false"));
    bombsEl.forEach((el) => el.setAttribute("data-active", bombs ? "true" : "false"));
  }

  function updateStatus() {
    boardEl.dataset.score = String(score);
    if (!status) return;
    if (gameOver) {
      status.textContent = `Game Over · Score ${score} · Press New Game to restart`;
    } else if (mode === "manual") {
      status.textContent = `Score ${score} · Arrow keys or buttons to steer`;
    } else {
      status.textContent = `Score ${score} · Hunting monsters`;
    }
  }

  function stepMonsters() {
    const moved: GridCell[] = [];
    monsterCells.forEach((monster, i) => {
      const options = ALL_DIRECTIONS
        .map((direction) => nextCell(monster, direction, cols, ROWS))
        .filter(
          (next): next is GridCell =>
            next !== null &&
            !sameCell(next, cell) &&
            !bombCells.some((bomb) => sameCell(next, bomb)) &&
            !moved.some((taken) => sameCell(taken, next)) &&
            !monsterCells.some(
              (other, j) => j !== i && sameCell(other, next),
            ),
        );
      moved.push(
        options.length > 0
          ? options[Math.floor(rand() * options.length)]
          : monster,
      );
    });
    monsterCells = moved;
  }

  function handleArrival() {
    // Collection is keyed to logical grid cells, so a single arrival
    // can only score each monster once.
    const next: GridCell[] = [];
    let collected = 0;
    monsterCells.forEach((monster, i) => {
      if (!sameCell(monster, cell)) {
        next.push(monster);
        return;
      }
      collected += 1;
      const occupied = [
        ...next,
        ...monsterCells
          .slice(i + 1)
          .filter((other) => !sameCell(other, cell)),
      ];
      next.push(findFreeCell(occupied));
    });
    monsterCells = next;
    if (collected > 0) {
      score += collected;
      updateStatus();
    }
    if (mode === "manual") stepMonsters();
    drawPac(centre(cell));
    drawActors();

    if (mode === "manual" && bombCells.some((b) => sameCell(b, cell))) {
      gameOver = true;
      pacmanEl.setAttribute("data-gameover", "true");
      setPacmanState(true, false);
      if (pauseBtn) {
        pauseBtn.disabled = true;
        pauseBtn.textContent = "Game Over";
      }
      if (playBtn) playBtn.textContent = "Restart round";
      updateStatus();
    }
  }

  function startMove(direction: Direction): boolean {
    const target = nextCell(cell, direction, cols, ROWS);
    if (!target) return false;
    facing = direction;
    move = {
      from: centre(cell),
      to: centre(target),
      toCell: target,
      direction,
      elapsed: 0,
    };
    if (media.matches) {
      cell = target;
      move = null;
      handleArrival();
      setPacmanState(true, false);
      return true;
    }
    setPacmanState(true, true);
    drawPac(move.from);
    return true;
  }

  function pathTo(to: GridCell): Direction | null {
    const step = findBfsStep(
      cell,
      (candidate) => sameCell(candidate, to),
      cols,
      ROWS,
      (candidate) =>
        mode === "manual" && bombCells.some((bomb) => sameCell(candidate, bomb)),
    );
    return step ? directionBetween(cell, step) : null;
  }

  function autoDirection(): Direction | null {
    if (monsterCells.length === 0) {
      target = null;
      return null;
    }

    const currentTarget = target;
    if (
      currentTarget &&
      monsterCells.some((monster) => sameCell(monster, currentTarget))
    ) {
      const direction = pathTo(currentTarget);
      if (direction) return direction;
      target = null;
    }

    const start = Math.floor(rand() * monsterCells.length);
    for (let offset = 0; offset < monsterCells.length; offset += 1) {
      const candidate = monsterCells[(start + offset) % monsterCells.length];
      const direction = pathTo(candidate);
      if (direction) {
        target = candidate;
        return direction;
      }
    }

    return null;
  }

  function pickDirection(): Direction | null {
    if (mode === "manual") {
      const now = performance.now();
      if (queued) {
        const direction = queued;
        queued = null;
        manualUntil = now + MANUAL_OVERRIDE_MS;
        if (nextCell(cell, direction, cols, ROWS)) return direction;
      } else if (now < manualUntil) {
        if (nextCell(cell, facing, cols, ROWS)) return facing;
      }
      return null;
    }
    return autoDirection();
  }

  function advance(dt: number) {
    let remaining = dt;
    let guard = 0;
    while (remaining > 0 && guard++ < 12) {
      if (gameOver) return;
      if (!move) {
        const direction = pickDirection();
        if (!direction) {
          if (mode === "manual") break;
          const options = ALL_DIRECTIONS.filter((candidate) =>
            nextCell(cell, candidate, cols, ROWS),
          );
          const fallback = options[Math.floor(rand() * options.length)];
          if (!fallback || !startMove(fallback)) break;
        } else if (!startMove(direction)) {
          break;
        }
        if (!move) break; // reduced-motion landed instantly
      }
      const current = move;
      const needed = PACMAN_STEP_MS - current.elapsed;
      if (remaining >= needed) {
        remaining -= needed;
        cell = current.toCell;
        move = null;
        handleArrival();
        if (gameOver) return;
        setPacmanState(true, false);
      } else {
        current.elapsed += remaining;
        remaining = 0;
        const t = easeInOut(current.elapsed / PACMAN_STEP_MS);
        drawPac({
          x: current.from.x + (current.to.x - current.from.x) * t,
          y: current.from.y + (current.to.y - current.from.y) * t,
        });
      }
    }
  }

  function shouldRun(): boolean {
    if (dead || paused || gameOver || !started || media.matches) return false;
    if (document.hidden || cols <= 0) return false;
    return visible;
  }

  function tick(now: number) {
    raf = null;
    const dt = Math.min(Math.max(now - (last || now), 0), MAX_DT_MS);
    last = now;
    advance(dt);
    if (shouldRun()) raf = requestAnimationFrame(tick);
  }

  function sync() {
    if (raf !== null) {
      cancelAnimationFrame(raf);
      raf = null;
    }
    last = 0;
    if (media.matches) {
      setPacmanState(false, false);
      setActorsActive(false, false);
      if (pauseBtn && !gameOver) {
        pauseBtn.disabled = true;
        pauseBtn.textContent = "Motion reduced";
      }
      return;
    }
    if (pauseBtn && !gameOver) pauseBtn.disabled = false;
    if (started && !media.matches) {
      setActorsActive(true, mode === "manual");
    }
    if (shouldRun()) raf = requestAnimationFrame(tick);
  }

  function resetRun() {
    seed = Date.now() & 0x7fffffff;
    score = 0;
    gameOver = false;
    pacmanEl.removeAttribute("data-gameover");
    cell = { ...START_CELL };
    facing = "right";
    move = null;
    queued = null;
    manualUntil = 0;
    target = null;
    monsterCells = spawnCells();
    updateStatus();
    drawPac(centre(cell));
    drawActors();
  }

  function enterManual() {
    mode = "manual";
    started = true;
    paused = false;
    resetRun();
    setPacmanState(true, false);
    setActorsActive(true, true);
    if (controls) controls.hidden = false;
    if (playBtn) playBtn.textContent = "Restart round";
    if (pauseBtn) {
      pauseBtn.disabled = false;
      pauseBtn.textContent = "Back to animation";
    }
    updateStatus();
    boardEl.focus({ preventScroll: true });
    sync();
  }

  function exitToAuto() {
    mode = "auto";
    paused = false;
    gameOver = false;
    pacmanEl.removeAttribute("data-gameover");
    move = null;
    queued = null;
    manualUntil = 0;
    if (controls) controls.hidden = true;
    if (playBtn) playBtn.textContent = "New Game";
    if (pauseBtn) {
      pauseBtn.disabled = false;
      pauseBtn.textContent = "Pause";
    }
    setPacmanState(started, false);
    setActorsActive(started, false);
    drawPac(centre(cell));
    updateStatus();
    sync();
  }

  function setDirection(direction: Direction) {
    if (mode !== "manual" || paused || gameOver) return;
    if (media.matches) {
      startMove(direction);
      return;
    }
    if (move) {
      queued = direction;
      manualUntil = performance.now() + MANUAL_OVERRIDE_MS;
      return;
    }
    queued = direction;
    manualUntil = performance.now() + MANUAL_OVERRIDE_MS;
    if (startMove(direction)) {
      queued = null;
      sync();
    }
  }

  function onClick(event: MouseEvent) {
    const target = event.target as HTMLElement | null;
    if (!target?.closest) return;
    const dirBtn = target.closest<HTMLElement>("[data-pacman-direction]");
    if (dirBtn?.dataset.pacmanDirection) {
      setDirection(dirBtn.dataset.pacmanDirection as Direction);
      return;
    }
    if (target.closest("[data-pacman-play]")) {
      enterManual();
      return;
    }
    if (target.closest("[data-pacman-pause]")) {
      if (mode === "manual") {
        exitToAuto();
        return;
      }
      paused = !paused;
      if (paused) {
        queued = null;
        setPacmanState(true, false);
      }
      if (pauseBtn) pauseBtn.textContent = paused ? "Resume" : "Pause";
      sync();
    }
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Escape") {
      if (mode === "manual") exitToAuto();
      return;
    }
    if (mode !== "manual") return;
    const dir = ARROW_DIRECTIONS[event.key];
    if (dir) {
      event.preventDefault();
      setDirection(dir);
    }
  }

  function onMotionChange() {
    if (media.matches) {
      if (move) {
        cell = move.toCell;
        move = null;
        handleArrival();
      }
      queued = null;
      manualUntil = 0;
    }
    sync();
  }

  const observer = new IntersectionObserver(
    (entries) => {
      const entry = entries[entries.length - 1];
      if (!entry) return;
      visible = entry.isIntersecting;
      if (visible && !started) {
        started = true;
        cell = { ...START_CELL };
        drawPac(centre(cell));
        if (!media.matches) setPacmanState(true, false);
      }
      sync();
    },
    { threshold: 0 },
  );
  observer.observe(boardEl);

  const onVisibility = () => sync();
  document.addEventListener("visibilitychange", onVisibility);
  media.addEventListener("change", onMotionChange);
  root.addEventListener("click", onClick);
  boardEl.addEventListener("keydown", onKeyDown);

  monsterCells = spawnCells();
  updateStatus();
  drawPac(centre(cell));
  drawActors();
  sync();

  return {
    destroy() {
      dead = true;
      if (raf !== null) cancelAnimationFrame(raf);
      raf = null;
      observer.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      media.removeEventListener("change", onMotionChange);
      root.removeEventListener("click", onClick);
      boardEl.removeEventListener("keydown", onKeyDown);
    },
  };
}
