"use client";

import { useSyncExternalStore } from "react";
import { OPEN_COMMAND_PALETTE } from "./CommandPalette";

function subscribe() {
  return () => {};
}

function getShortcut() {
  return /Mac|iPhone|iPad/i.test(navigator.platform) ? "⌘ K" : "Ctrl K";
}

function getServerShortcut() {
  return "Ctrl K";
}

export default function SearchButton() {
  const shortcut = useSyncExternalStore(
    subscribe,
    getShortcut,
    getServerShortcut,
  );

  return (
    <button
      type="button"
      className="header-search"
      onClick={() => window.dispatchEvent(new Event(OPEN_COMMAND_PALETTE))}
      aria-label="Search (Ctrl+K or Command+K)"
      aria-keyshortcuts="Control+K Meta+K"
      data-cuelume-tap=""
      data-cuelume-emphasis="subtle"
    >
      <svg
        width={14}
        height={14}
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth={1.9}
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.6-3.6" />
      </svg>
      <span className="header-search-label">Search</span>
      <kbd className="header-search-kbd">{shortcut}</kbd>
    </button>
  );
}
