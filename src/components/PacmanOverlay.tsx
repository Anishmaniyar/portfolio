"use client";

const MONSTER_COUNT = 8;

/**
 * Pac-Man + monsters + bombs INSIDE the contribution SVG.
 * Shapes are centred on the group origin; the imperative engine
 * translates each group to its cell centre (pitch 12, cell 10).
 */
export default function PacmanOverlay() {
  return (
    <>
      <g
        data-pacman
        data-active="false"
        data-moving="false"
        aria-hidden="true"
        transform="translate(5 5)"
      >
        <path className="pm-jaw pm-jaw-top" d="M0 0 L5 0 A5 5 0 0 0 -5 0 Z" />
        <path className="pm-jaw pm-jaw-bottom" d="M0 0 L5 0 A5 5 0 0 1 -5 0 Z" />
        <circle className="pm-eye" cx="0" cy="-2.4" r="0.85" />
      </g>

      <g data-monsters aria-hidden="true">
        {Array.from({ length: MONSTER_COUNT }, (_, i) => (
          <g key={i} data-monster data-active="false">
            <path
              className="pm-monster-body"
              d="M-3.6 3.4 V0 A3.6 3.6 0 0 1 3.6 0 V3.4 L2.4 2.2 L1.2 3.4 L0 2.2 L-1.2 3.4 L-2.4 2.2 Z"
            />
            <circle className="pm-monster-eye" cx="-1.3" cy="-0.8" r="1" />
            <circle className="pm-monster-eye" cx="1.3" cy="-0.8" r="1" />
            <circle cx="-1.3" cy="-0.8" r="0.45" fill="#1b1410" />
            <circle cx="1.3" cy="-0.8" r="0.45" fill="#1b1410" />
          </g>
        ))}
      </g>

      <g data-bombs aria-hidden="true">
        {[0, 1].map((i) => (
          <g key={i} data-bomb data-active="false">
            <circle className="pm-bomb-body" cx="0" cy="0.8" r="3.4" />
            <rect x="-1.4" y="-3.4" width="2.8" height="1.4" rx="0.4" fill="#8a8a8a" />
            <path className="pm-bomb-fuse" d="M0 -3.4 C 1 -4.6, 2 -4.4, 2.6 -5.4" />
            <circle className="pm-bomb-spark" cx="2.8" cy="-5.6" r="0.7" />
          </g>
        ))}
      </g>
    </>
  );
}
