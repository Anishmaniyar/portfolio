import { type CSSProperties, type ReactElement } from "react";
import { type MountOptions } from "./index.js";
export type AsciiSkyProps = Omit<MountOptions, "night"> & {
    className?: string;
    style?: CSSProperties;
};
export declare const AsciiSky: ({ appearance, skyTheme, variant, assets, faintFrom, ignore, className, style, }: AsciiSkyProps) => ReactElement;
