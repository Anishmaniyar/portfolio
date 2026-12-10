export type Direction = "right" | "down" | "left" | "up";

export type GameMode = "idle" | "auto" | "manual";

export interface GridCell {
  col: number;
  row: number;
}

export interface Point {
  x: number;
  y: number;
}

export const PACMAN_STEP_MS = 170;

export const CELL_PITCH = 12;

export const CELL_SIZE = 10;

export function easeInOut(t: number): number {
  const clamped = Math.min(Math.max(t, 0), 1);
  return clamped < 0.5
    ? 2 * clamped * clamped
    : 1 - Math.pow(-2 * clamped + 2, 2) / 2;
}

export function directionBetween(from: GridCell, to: GridCell): Direction {
  if (to.col > from.col) return "right";
  if (to.col < from.col) return "left";
  if (to.row > from.row) return "down";
  return "up";
}

export function nextCell(
  cell: GridCell,
  direction: Direction,
  cols: number,
  rows: number,
): GridCell | null {
  const delta: Record<Direction, GridCell> = {
    right: { col: 1, row: 0 },
    down: { col: 0, row: 1 },
    left: { col: -1, row: 0 },
    up: { col: 0, row: -1 },
  };
  const d = delta[direction];
  const col = cell.col + d.col;
  const row = cell.row + d.row;
  if (col < 0 || col >= cols || row < 0 || row >= rows) return null;
  return { col, row };
}

export function clampCell(cell: GridCell, cols: number, rows: number): GridCell {
  if (cols <= 0 || rows <= 0) return { col: 0, row: 0 };
  return {
    col: Math.min(Math.max(cell.col, 0), cols - 1),
    row: Math.min(Math.max(cell.row, 0), rows - 1),
  };
}

export function sameCell(a: GridCell, b: GridCell): boolean {
  return a.col === b.col && a.row === b.row;
}

const BFS_ORDER: Direction[] = ["right", "down", "up", "left"];

/** BFS from `from` over in-grid cells to the nearest cell where
 * `isTarget(cell)` is true. Returns the first step, or null.
 * Mirrors the Snake reference's ambient `autoStep` search.
 */
export function findBfsStep(
  from: GridCell,
  isTarget: (cell: GridCell) => boolean,
  cols: number,
  rows: number,
  isBlocked?: (cell: GridCell) => boolean,
): GridCell | null {
  if (cols <= 0 || rows <= 0) return null;

  const visited = new Set<string>([`${from.col},${from.row}`]);
  const prev = new Map<string, GridCell>();
  const queue: GridCell[] = [from];

  while (queue.length > 0) {
    const current = queue.shift()!;

    if (isTarget(current)) {
      if (sameCell(current, from)) continue;

      // Walk back to the step adjacent to `from`.
      let step = current;
      let cursor: GridCell | undefined = current;
      while (cursor && !sameCell(cursor, from)) {
        step = cursor;
        cursor = prev.get(`${cursor.col},${cursor.row}`);
      }
      return step;
    }

    for (const dir of BFS_ORDER) {
      const next = nextCell(current, dir, cols, rows);
      if (!next) continue;
      if (isBlocked?.(next)) continue;

      const k = `${next.col},${next.row}`;
      if (visited.has(k)) continue;

      visited.add(k);
      prev.set(k, current);
      queue.push(next);
    }
  }

  return null;
}