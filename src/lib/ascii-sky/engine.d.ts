import { type SkyCells, type SkyVariant, type Stars } from "./cells.js";
import { type CellSize } from "./shade.js";
export declare const FULL_RATE = 60;
export declare const HALF_RATE = 30;
export declare const STEP: number;
export declare const CONTROLS = "a, button, input, textarea, select, label, [role]";
export declare const beat: (drawnAt: number, rate: number, now: number) => number;
type Ink = Readonly<{
    up: number;
    down: number;
    left: number;
    right: number;
}>;
export declare const fitGlyphs: (ink: Ink, cellWidth: number, cellHeight: number) => {
    size: number;
    x: number;
    y: number;
};
export declare const measureShapes: (cellWidth: number, cellHeight: number) => Float32Array;
export type SkyConfig = Readonly<{
    variant: SkyVariant;
    faintFrom: number | undefined;
    ignore: string;
    night?: Stars;
}>;
export type Sky = {
    setTheme: (variant: SkyVariant) => void;
    stop: () => void;
};
export declare const startSky: (canvas: HTMLCanvasElement, cells: SkyCells, skyWidth: number, cell: CellSize, { variant: chosen, faintFrom, ignore, night }: SkyConfig) => Sky;
export {};
