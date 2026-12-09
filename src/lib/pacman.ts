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

const DIRECTION_DELTAS: Record<Direction, GridCell> = {
  right: { col: 1, row: 0 },
  down: { col: 0, row: 1 },
  left: { col: -1, row: 0 },
  up: { col: 0, row: -1 },
};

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
  const delta = DIRECTION_DELTAS[direction];
  const col = cell.col + delta.col;
  const row = cell.row + delta.row;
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

export function buildLoopPath(cols: number, rows: number): GridCell[] {
  if (cols <= 0 || rows <= 0) return [];
  const path: GridCell[] = [];

  for (let row = 0; row < rows; row += 1) {
    if (row % 2 === 0) {
      for (let col = 0; col < cols; col += 1) path.push({ col, row });
    } else {
      for (let col = cols - 1; col >= 0; col -= 1) path.push({ col, row });
    }
  }

  for (let index = path.length - 2; index > 0; index -= 1) {
    path.push(path[index]);
  }

  return path;
}

export function sameCell(a: GridCell, b: GridCell): boolean {
  return a.col === b.col && a.row === b.row;
}
