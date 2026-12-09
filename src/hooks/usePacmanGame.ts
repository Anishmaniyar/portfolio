"use client";

import { useCallback, useEffect, useRef, useState, type RefObject } from "react";
import {
  buildLoopPath,
  clampCell,
  directionBetween,
  easeInOut,
  nextCell,
  PACMAN_STEP_MS,
  sameCell,
  type Direction,
  type GameMode,
  type GridCell,
  type Point,
} from "@/lib/pacman";

interface Move {
  fromCell: GridCell;
  toCell: GridCell;
  from: Point;
  to: Point;
  direction: Direction;
  elapsed: number;
}

interface Runtime {
  mode: GameMode;
  paused: boolean;
  cell: GridCell;
  pathIndex: number;
  move: Move | null;
  pendingDirection: Direction | null;
}

const ARROW_DIRECTIONS: Record<string, Direction> = {
  ArrowUp: "up",
  ArrowDown: "down",
  ArrowLeft: "left",
  ArrowRight: "right",
};

const MAX_FRAME_MS = 64;

function pointAlong(move: Move): Point {
  const progress = easeInOut(move.elapsed / PACMAN_STEP_MS);
  return {
    x: move.from.x + (move.to.x - move.from.x) * progress,
    y: move.from.y + (move.to.y - move.from.y) * progress,
  };
}

export interface PacmanGameApi {
  playfieldRef: RefObject<HTMLDivElement | null>;
  pacmanRef: RefObject<HTMLDivElement | null>;
  spriteRef: RefObject<HTMLDivElement | null>;
  mode: GameMode;
  paused: boolean;
  startManualGame: () => void;
  togglePause: () => void;
}

export function usePacmanGame(weekCount: number): PacmanGameApi {
  const playfieldRef = useRef<HTMLDivElement | null>(null);
  const pacmanRef = useRef<HTMLDivElement | null>(null);
  const spriteRef = useRef<HTMLDivElement | null>(null);

  const [mode, setMode] = useState<GameMode>("idle");
  const [paused, setPaused] = useState(false);

  const centersRef = useRef<Point[][]>([]);
  const colsRef = useRef(0);
  const rowsRef = useRef(0);
  const sizeRef = useRef(16);
  const startCellRef = useRef<GridCell>({ col: 0, row: 0 });
  const pathRef = useRef<GridCell[]>([]);
  const rafRef = useRef<number | null>(null);
  const lastFrameRef = useRef(0);
  const inViewRef = useRef(false);
  const pageVisibleRef = useRef(true);
  const reducedMotionRef = useRef(false);

  const runtimeRef = useRef<Runtime>({
    mode: "idle",
    paused: false,
    cell: { col: 0, row: 0 },
    pathIndex: 0,
    move: null,
    pendingDirection: null,
  });

  const centerOf = useCallback((cell: GridCell): Point | null => {
    return centersRef.current[cell.col]?.[cell.row] ?? null;
  }, []);

  const renderAt = useCallback((point: Point | null) => {
    const overlay = pacmanRef.current;
    if (!overlay || !point) return;
    const half = sizeRef.current / 2;
    overlay.style.transform = `translate3d(${point.x - half}px, ${point.y - half}px, 0)`;
  }, []);

  const setFacing = useCallback((direction: Direction) => {
    spriteRef.current?.setAttribute("data-facing", direction);
  }, []);

  const setMoving = useCallback((moving: boolean) => {
    pacmanRef.current?.setAttribute("data-moving", moving ? "true" : "false");
  }, []);

  const setActive = useCallback((active: boolean) => {
    pacmanRef.current?.setAttribute("data-active", active ? "true" : "false");
  }, []);

  const startMove = useCallback(
    (direction: Direction, runtime: Runtime): boolean => {
      const target = nextCell(
        runtime.cell,
        direction,
        colsRef.current,
        rowsRef.current,
      );
      if (!target) return false;
      const from = centerOf(runtime.cell);
      const to = centerOf(target);
      if (!from || !to) return false;

      setFacing(direction);
      if (reducedMotionRef.current) {
        runtime.cell = target;
        runtime.move = null;
        setMoving(false);
        renderAt(to);
        return true;
      }

      runtime.move = {
        fromCell: runtime.cell,
        toCell: target,
        from,
        to,
        direction,
        elapsed: 0,
      };
      setMoving(true);
      renderAt(from);
      return true;
    },
    [centerOf, renderAt, setFacing, setMoving],
  );

  const advance = useCallback(
    (dt: number) => {
      const runtime = runtimeRef.current;
      let remaining = dt;

      while (remaining > 0) {
        if (!runtime.move) {
          if (runtime.mode === "auto") {
            const path = pathRef.current;
            if (path.length === 0) break;
            runtime.pathIndex = (runtime.pathIndex + 1) % path.length;
            const target = path[runtime.pathIndex];
            if (!startMove(directionBetween(runtime.cell, target), runtime)) {
              break;
            }
          } else {
            const queued = runtime.pendingDirection;
            runtime.pendingDirection = null;
            if (!queued || !startMove(queued, runtime)) break;
          }
        }

        const move = runtime.move;
        if (!move) break;
        const needed = PACMAN_STEP_MS - move.elapsed;

        if (remaining >= needed) {
          remaining -= needed;
          runtime.cell = move.toCell;
          runtime.move = null;
          setMoving(false);
          renderAt(centerOf(runtime.cell));
          if (runtime.mode === "manual" && runtime.pendingDirection) {
            const queued = runtime.pendingDirection;
            runtime.pendingDirection = null;
            startMove(queued, runtime);
          }
        } else {
          move.elapsed += remaining;
          remaining = 0;
          renderAt(pointAlong(move));
        }
      }
    },
    [centerOf, renderAt, setMoving, startMove],
  );

  const shouldRun = useCallback(() => {
    const runtime = runtimeRef.current;
    if (runtime.paused || runtime.mode === "idle") return false;
    if (colsRef.current === 0 || rowsRef.current === 0) return false;
    if (!pageVisibleRef.current || reducedMotionRef.current) return false;
    if (runtime.mode === "auto") return inViewRef.current;
    return runtime.move !== null;
  }, []);

  const tickRef = useRef<(now: number) => void>(() => {});
  const syncLoopRef = useRef<() => void>(() => {});

  const tick = useCallback(
    (now: number) => {
      rafRef.current = null;
      const previous = lastFrameRef.current || now;
      const dt = Math.min(Math.max(now - previous, 0), MAX_FRAME_MS);
      lastFrameRef.current = now;
      advance(dt);
      if (shouldRun()) syncLoopRef.current();
    },
    [advance, shouldRun],
  );

  const syncLoop = useCallback(() => {
    if (shouldRun()) {
      if (rafRef.current === null) {
        lastFrameRef.current = 0;
        rafRef.current = requestAnimationFrame((now) => tickRef.current(now));
      }
    } else if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, [shouldRun]);

  useEffect(() => {
    tickRef.current = tick;
    syncLoopRef.current = syncLoop;
  }, [tick, syncLoop]);

  const measure = useCallback(() => {
    const field = playfieldRef.current;
    if (!field) return;
    const fieldRect = field.getBoundingClientRect();
    const weeks = Array.from(field.querySelectorAll<HTMLElement>(".gh-week"));
    if (weeks.length === 0) return;

    const nextCenters: Point[][] = [];
    let cellWidth = 0;
    let cellHeight = 0;
    let firstFilledCell: GridCell | null = null;

    weeks.forEach((week, col) => {
      const cells = Array.from(week.querySelectorAll<HTMLElement>(".gh-cell"));
      const column: Point[] = [];
      cells.forEach((cell, row) => {
        const rect = cell.getBoundingClientRect();
        column.push({
          x: rect.left + rect.width / 2 - fieldRect.left,
          y: rect.top + rect.height / 2 - fieldRect.top,
        });
        if (cellWidth === 0) {
          cellWidth = rect.width;
          cellHeight = rect.height;
        }
        if (!firstFilledCell && cell.tagName === "BUTTON") {
          firstFilledCell = { col, row };
        }
      });
      if (column.length > 0) nextCenters.push(column);
    });

    const rows = nextCenters.reduce(
      (minimum, column) => Math.min(minimum, column.length),
      Number.POSITIVE_INFINITY,
    );
    if (!Number.isFinite(rows) || rows === 0) return;

    const columnsChanged = colsRef.current !== nextCenters.length;
    const rowsChanged = rowsRef.current !== rows;
    const size = Math.max(
      13,
      Math.min(20, Math.round(Math.min(cellWidth, cellHeight) * 1.7)),
    );

    sizeRef.current = size;
    if (pacmanRef.current) {
      pacmanRef.current.style.width = `${size}px`;
      pacmanRef.current.style.height = `${size}px`;
    }
    colsRef.current = nextCenters.length;
    rowsRef.current = rows;
    centersRef.current = nextCenters.map((column) => column.slice(0, rows));
    startCellRef.current = firstFilledCell ?? { col: 0, row: 0 };
    pathRef.current = buildLoopPath(colsRef.current, rows);

    const runtime = runtimeRef.current;
    runtime.cell = clampCell(runtime.cell, colsRef.current, rows);

    if (columnsChanged || rowsChanged) {
      runtime.move = null;
      runtime.pendingDirection = null;
      setMoving(false);
      const index = pathRef.current.findIndex((cell) =>
        sameCell(cell, runtime.cell),
      );
      runtime.pathIndex = index >= 0 ? index : 0;
      if (index < 0 && pathRef.current.length > 0) {
        runtime.cell = pathRef.current[0];
      }
      renderAt(centerOf(runtime.cell));
    } else if (runtime.move) {
      runtime.move.from =
        centerOf(runtime.move.fromCell) ?? runtime.move.from;
      runtime.move.to = centerOf(runtime.move.toCell) ?? runtime.move.to;
      renderAt(pointAlong(runtime.move));
    } else {
      renderAt(centerOf(runtime.cell));
    }
    syncLoop();
  }, [centerOf, renderAt, setMoving, syncLoop]);

  const startManualGame = useCallback(() => {
    const runtime = runtimeRef.current;
    runtime.mode = "manual";
    runtime.paused = false;
    runtime.move = null;
    runtime.pendingDirection = null;
    runtime.cell = { ...startCellRef.current };
    runtime.pathIndex = 0;
    setMode("manual");
    setPaused(false);
    setFacing("right");
    setMoving(false);
    setActive(true);
    renderAt(centerOf(runtime.cell));
    playfieldRef.current?.focus();
    syncLoop();
  }, [centerOf, renderAt, setActive, setFacing, setMoving, syncLoop]);

  const togglePause = useCallback(() => {
    const runtime = runtimeRef.current;
    runtime.paused = !runtime.paused;
    if (runtime.paused) {
      runtime.pendingDirection = null;
      setMoving(false);
    } else if (runtime.move) {
      setMoving(true);
    }
    setPaused(runtime.paused);
    syncLoop();
  }, [setMoving, syncLoop]);

  useEffect(() => {
    const field = playfieldRef.current;
    if (!field) return;
    measure();

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[entries.length - 1];
        if (!entry) return;
        inViewRef.current = entry.isIntersecting;
        const runtime = runtimeRef.current;
        if (entry.isIntersecting) {
          if (runtime.mode === "idle") {
            runtime.mode = "auto";
            runtime.cell = { ...startCellRef.current };
            const index = pathRef.current.findIndex((cell) =>
              sameCell(cell, runtime.cell),
            );
            runtime.pathIndex = index >= 0 ? index : 0;
            if (index < 0 && pathRef.current.length > 0) {
              runtime.cell = pathRef.current[0];
            }
            renderAt(centerOf(runtime.cell));
            setMode("auto");
          }
          setActive(true);
        }
        syncLoop();
      },
      { threshold: 0 },
    );
    observer.observe(field);

    const resizeObserver = new ResizeObserver(() => measure());
    resizeObserver.observe(field);

    const motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updateMotion = () => {
      reducedMotionRef.current = motionQuery.matches;
      if (motionQuery.matches) {
        const runtime = runtimeRef.current;
        if (runtime.move) {
          runtime.cell = runtime.move.toCell;
          runtime.move = null;
          setMoving(false);
          renderAt(centerOf(runtime.cell));
        }
        runtime.pendingDirection = null;
      }
      syncLoop();
    };
    updateMotion();
    motionQuery.addEventListener("change", updateMotion);

    const handleVisibility = () => {
      pageVisibleRef.current = document.visibilityState === "visible";
      syncLoop();
    };
    document.addEventListener("visibilitychange", handleVisibility);

    return () => {
      observer.disconnect();
      resizeObserver.disconnect();
      motionQuery.removeEventListener("change", updateMotion);
      document.removeEventListener("visibilitychange", handleVisibility);
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [
    weekCount,
    centerOf,
    measure,
    renderAt,
    setActive,
    setMoving,
    syncLoop,
  ]);

  useEffect(() => {
    const field = playfieldRef.current;
    if (!field || mode !== "manual" || paused) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      const direction = ARROW_DIRECTIONS[event.key];
      if (!direction) return;
      const runtime = runtimeRef.current;
      if (runtime.mode !== "manual" || runtime.paused) return;
      if (!field.contains(document.activeElement)) return;
      event.preventDefault();
      if (runtime.move) {
        runtime.pendingDirection = direction;
        return;
      }
      if (startMove(direction, runtime)) syncLoop();
    };

    field.addEventListener("keydown", handleKeyDown);
    return () => field.removeEventListener("keydown", handleKeyDown);
  }, [mode, paused, startMove, syncLoop]);

  return {
    playfieldRef,
    pacmanRef,
    spriteRef,
    mode,
    paused,
    startManualGame,
    togglePause,
  };
}
