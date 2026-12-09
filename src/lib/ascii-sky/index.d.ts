import { type SkyAppearance, type SkyThemeName, type SkyVariant, type Stars } from "./cells.js";
import { type Sky } from "./engine.js";
export type { SkyAppearance, SkyThemeName, SkyVariant, Stars } from "./cells.js";
export { CONTROLS } from "./engine.js";
export { resolveSkyVariant } from "./cells.js";
export { NIGHT } from "./shade.js";
export declare const sky: {
    columns: number;
    rows: number;
    cellWidth: number;
    cellHeight: number;
    version: string;
};
export declare const SKY_WIDTH: number;
export declare const SKY_HEIGHT: number;
declare const SKY_FILES: {
    readonly text: "sky.txt";
    readonly light: "sky-light.webp";
    readonly dark: "sky-dark.webp";
    readonly near: "clouds-near.webp";
    readonly far: "clouds-far.webp";
};
export type SkyAssets = string | Readonly<Record<keyof typeof SKY_FILES, string>>;
export type StillSkyStyle = {
    background: string;
    imageRendering: "pixelated";
    opacity: number;
};
export declare const stillSky: (variant?: SkyVariant, assets?: SkyAssets) => StillSkyStyle;
export type MountOptions = {
    appearance?: SkyAppearance;
    skyTheme?: SkyThemeName;
    variant?: SkyVariant;
    assets?: SkyAssets;
    faintFrom?: number;
    ignore?: string;
    night?: Stars;
};
export type MountedSky = Sky & {
    ready: Promise<void>;
};
export declare const mountSky: (canvas: HTMLCanvasElement, { appearance, skyTheme, variant, assets, faintFrom, ignore, night, }?: MountOptions) => MountedSky;
