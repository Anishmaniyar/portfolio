"use client";
import { jsx as _jsx, jsxs as _jsxs } from "react/jsx-runtime";
import { useEffect, useRef, useState } from "react";
import { mountSky, resolveSkyVariant, SKY_HEIGHT, stillSky } from "./index.js";
const FADE = "opacity 700ms";
const fill = { position: "absolute", inset: 0, width: "100%", height: "100%" };
export const AsciiSky = ({ appearance = "dark", skyTheme = "ocean", variant, assets, faintFrom, ignore, className, style }) => {
    const canvasRef = useRef(null);
    const skyRef = useRef(undefined);
    const [isDrawn, setIsDrawn] = useState(false);
    const chosen = variant ?? resolveSkyVariant(appearance, skyTheme);
    const variantRef = useRef(chosen);
    useEffect(() => {
        const element = canvasRef.current;
        if (!element) {
            return;
        }
        const mounted = mountSky(element, {
            variant: variantRef.current,
            assets,
            faintFrom,
            ignore,
        });
        skyRef.current = mounted;
        mounted.ready
            .then(() => {
            if (skyRef.current === mounted) {
                setIsDrawn(true);
            }
        })
            .catch(() => undefined);
        return () => {
            mounted.stop();
            skyRef.current = undefined;
            setIsDrawn(false);
        };
    }, [assets, faintFrom, ignore]);
    useEffect(() => {
        variantRef.current = chosen;
        skyRef.current?.setTheme(chosen);
    }, [chosen]);
    const still = stillSky(chosen, assets);
    return (_jsxs("div", { "aria-hidden": "true", className: className, style: {
            position: "relative",
            width: "100%",
            height: SKY_HEIGHT,
            overflow: "hidden",
            pointerEvents: "none",
            userSelect: "none",
            ...style,
        }, children: [still !== undefined && (_jsx("div", { style: { ...fill, ...still, opacity: isDrawn ? 0 : still.opacity, transition: FADE } })), _jsx("canvas", { ref: canvasRef, style: { ...fill, display: "block", opacity: isDrawn ? 1 : 0, transition: FADE } })] }));
};
