"use client";

import type { RefObject } from "react";

export default function PacmanOverlay({
  pacmanRef,
  spriteRef,
}: {
  pacmanRef: RefObject<HTMLDivElement | null>;
  spriteRef: RefObject<HTMLDivElement | null>;
}) {
  return (
    <div
      ref={pacmanRef}
      className="pm-overlay"
      data-active="false"
      data-moving="false"
      aria-hidden="true"
    >
      <div ref={spriteRef} className="pm-sprite" data-facing="right">
        <svg className="pm-body" viewBox="0 0 24 24" focusable="false">
          <path
            className="pm-jaw pm-jaw-top"
            d="M12 12 L23 12 A11 11 0 0 0 1 12 Z"
          />
          <path
            className="pm-jaw pm-jaw-bottom"
            d="M12 12 L23 12 A11 11 0 0 1 1 12 Z"
          />
          <circle className="pm-eye" cx="12" cy="5.6" r="1.4" />
        </svg>
      </div>
    </div>
  );
}
