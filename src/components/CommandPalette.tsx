"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { KeyboardEvent } from "react";
import { CONTACT_EMAIL } from "../data/social";
import {
  COMMAND_CATEGORIES,
  buildCommands,
  type CommandIcon,
  type CommandItem,
} from "../lib/commands";
import { toggleTheme } from "../lib/theme";

export const OPEN_COMMAND_PALETTE = "open-command-palette";

const COMMANDS = buildCommands();

const SVG_BASE = {
  width: 16,
  height: 16,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.7,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true,
} as const;

function Glyph({ name }: { name: CommandIcon }) {
  switch (name) {
    case "home":
      return (
        <svg {...SVG_BASE}>
          <path d="m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1z" />
        </svg>
      );
    case "work":
      return (
        <svg {...SVG_BASE}>
          <rect x="3" y="7" width="18" height="13" rx="2" />
          <path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
        </svg>
      );
    case "writing":
      return (
        <svg {...SVG_BASE}>
          <path d="M4 4h13l3 3v13H4z" />
          <path d="M8 9h8M8 13h8M8 17h5" />
        </svg>
      );
    case "resume":
      return (
        <svg {...SVG_BASE}>
          <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7z" />
          <path d="M14 2v5h5M8 13h8M8 17h6" />
        </svg>
      );
    case "project":
      return (
        <svg {...SVG_BASE}>
          <path d="m12 3 9 5-9 5-9-5 9-5z" />
          <path d="m3 12 9 5 9-5M3 16l9 5 9-5" />
        </svg>
      );
    case "link":
      return (
        <svg {...SVG_BASE}>
          <path d="M10 13a4 4 0 0 0 6 .5l2-2a4 4 0 0 0-5.7-5.7L11 7" />
          <path d="M14 11a4 4 0 0 0-6-.5l-2 2a4 4 0 0 0 5.7 5.7L13 17" />
        </svg>
      );
    case "copy":
      return (
        <svg {...SVG_BASE}>
          <rect x="9" y="9" width="11" height="11" rx="2" />
          <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
        </svg>
      );
    case "mail":
      return (
        <svg {...SVG_BASE}>
          <rect x="2" y="4" width="20" height="16" rx="2" />
          <path d="m22 7-10 6L2 7" />
        </svg>
      );
    case "theme":
      return (
        <svg {...SVG_BASE}>
          <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
        </svg>
      );
    case "send":
      return (
        <svg {...SVG_BASE}>
          <path d="m22 2-7 20-4-9-9-4z" />
          <path d="M22 2 11 13" />
        </svg>
      );
  }
}

function SearchGlyph() {
  return (
    <svg {...SVG_BASE} width={17} height={17}>
      <circle cx="11" cy="11" r="7" />
      <path d="m20 20-3.6-3.6" />
    </svg>
  );
}

function ExternalGlyph() {
  return (
    <svg {...SVG_BASE} width={13} height={13} strokeWidth={1.9}>
      <path d="M7 17 17 7" />
      <path d="M8 7h9v9" />
    </svg>
  );
}

async function writeToClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const area = document.createElement("textarea");
  area.value = text;
  area.style.position = "fixed";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const copied = document.execCommand("copy");
  document.body.removeChild(area);
  if (!copied) throw new Error("Copy failed");
}

export default function CommandPalette() {
  const router = useRouter();
  const dialogRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const restoreRef = useRef<HTMLElement | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [toast, setToast] = useState<string | null>(null);
  const close = useCallback(() => setOpen(false), []);

  useEffect(() => {
    const openPalette = () => {
      setQuery("");
      setSelectedIndex(0);
      setOpen(true);
    };
    const onKeyDown = (event: globalThis.KeyboardEvent) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        openPalette();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener(OPEN_COMMAND_PALETTE, openPalette);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener(OPEN_COMMAND_PALETTE, openPalette);
    };
  }, []);

  const { groups, flat } = useMemo(() => {
    const terms = query.trim().toLowerCase().split(/\s+/).filter(Boolean);
    const filtered = COMMANDS.filter((item) => {
      if (terms.length === 0) return true;
      const haystack = [
        item.title,
        item.description ?? "",
        item.category,
        ...item.keywords,
      ]
        .join(" ")
        .toLowerCase();
      return terms.every((term) => haystack.includes(term));
    });
    const flat = filtered.map((item, index) => ({ item, index }));
    const groups = COMMAND_CATEGORIES.map((category) => ({
      category,
      items: flat.filter((entry) => entry.item.category === category),
    })).filter((group) => group.items.length > 0);
    return { groups, flat };
  }, [query]);

  useEffect(() => {
    if (!open) return;
    restoreRef.current = document.activeElement as HTMLElement | null;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => {
      cancelAnimationFrame(frame);
      document.body.style.overflow = previousOverflow;
      restoreRef.current?.focus();
    };
  }, [open]);

  const activeIndex = flat.length ? Math.min(selectedIndex, flat.length - 1) : 0;

  useEffect(() => {
    if (!open) return;
    const id = flat[activeIndex]?.item.id;
    if (id) document.getElementById(`cmd-${id}`)?.scrollIntoView({ block: "nearest" });
  }, [flat, open, activeIndex]);

  useEffect(
    () => () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    },
    [],
  );

  const showToast = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2400);
  }, []);

  const execute = useCallback(
    (item: CommandItem) => {
      close();

      if (item.action === "copy-email") {
        void writeToClipboard(CONTACT_EMAIL)
          .then(() => showToast("Email copied to clipboard"))
          .catch(() => showToast(`Copy failed — ${CONTACT_EMAIL}`));
        return;
      }
      if (item.action === "toggle-theme") {
        const next = toggleTheme();
        showToast(`Switched to ${next} mode`);
        return;
      }
      if (item.action === "send-email") {
        window.location.href = `mailto:${CONTACT_EMAIL}`;
        return;
      }
      if (!item.href) return;
      if (item.external) {
        window.open(item.href, "_blank", "noopener,noreferrer");
      } else {
        router.push(item.href);
      }
    },
    [close, router, showToast],
  );

  const onInputKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === "ArrowDown") {
      event.preventDefault();
      if (flat.length) setSelectedIndex((index) => (index + 1) % flat.length);
    } else if (event.key === "ArrowUp") {
      event.preventDefault();
      if (flat.length) {
        setSelectedIndex((index) => (index - 1 + flat.length) % flat.length);
      }
    } else if (event.key === "Enter") {
      event.preventDefault();
      const current = flat[activeIndex];
      if (current) execute(current.item);
    } else if (event.key === "Escape") {
      event.preventDefault();
      close();
    }
  };

  const onDialogKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key === "Escape") {
      event.preventDefault();
      close();
      return;
    }
    if (event.key !== "Tab") return;
    const focusable = dialogRef.current?.querySelectorAll<HTMLElement>(
      'input:not([disabled]), button:not([disabled]):not([tabindex="-1"]), a[href]',
    );
    if (!focusable?.length) return;
    const first = focusable[0];
    const last = focusable[focusable.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const activeId = flat[activeIndex]
    ? `cmd-${flat[activeIndex].item.id}`
    : undefined;

  return (
    <>
      {open ? (
        <div
          className="cp-overlay"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) close();
          }}
        >
          <div
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="cp-title"
            className="cp-dialog"
            onKeyDown={onDialogKeyDown}
          >
            <h2 id="cp-title" className="cp-sr-only">
              Command palette
            </h2>
            <div className="cp-search-row">
              <span className="cp-search-icon" aria-hidden="true">
                <SearchGlyph />
              </span>
              <input
                ref={inputRef}
                className="cp-input"
                type="text"
                role="combobox"
                aria-expanded="true"
                aria-controls="cp-listbox"
                aria-autocomplete="list"
                aria-activedescendant={activeId}
                aria-label="Search projects, writing, links, and actions"
                placeholder="Search projects, writing, links..."
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setSelectedIndex(0);
                }}
                onKeyDown={onInputKeyDown}
                autoComplete="off"
                spellCheck={false}
              />
              <button
                type="button"
                className="cp-esc"
                onClick={close}
                aria-label="Close command palette"
              >
                <kbd>esc</kbd>
              </button>
            </div>

            <div
              id="cp-listbox"
              role="listbox"
              aria-label="Commands"
              className="cp-list"
            >
              {flat.length === 0 ? (
                <p className="cp-empty">
                  No results for &ldquo;{query.trim()}&rdquo;
                </p>
              ) : (
                groups.map((group) => (
                  <div
                    key={group.category}
                    role="group"
                    aria-label={group.category}
                    className="cp-group"
                  >
                    <div className="cp-group-title">{group.category}</div>
                    {group.items.map(({ item, index }) => (
                      <button
                        key={item.id}
                        type="button"
                        role="option"
                        id={`cmd-${item.id}`}
                        aria-selected={index === activeIndex}
                        tabIndex={-1}
                        className="cp-option"
                        onMouseEnter={() => setSelectedIndex(index)}
                        onClick={() => execute(item)}
                      >
                        <span className="cp-option-icon" aria-hidden="true">
                          <Glyph name={item.icon} />
                        </span>
                        <span className="cp-option-body">
                          <span className="cp-option-title">{item.title}</span>
                          {item.description ? (
                            <span className="cp-option-desc">
                              {item.description}
                            </span>
                          ) : null}
                        </span>
                        {item.badge ? (
                          <span className="cp-badge">{item.badge}</span>
                        ) : null}
                        {item.external ? (
                          <span
                            className="cp-option-external"
                            aria-label="Opens in a new tab"
                          >
                            <ExternalGlyph />
                          </span>
                        ) : null}
                      </button>
                    ))}
                  </div>
                ))
              )}
            </div>

            <div className="cp-footer">
              <span className="cp-hint">
                <kbd className="cp-kbd">↑</kbd>
                <kbd className="cp-kbd">↓</kbd>
                navigate
              </span>
              <span className="cp-hint">
                <kbd className="cp-kbd">↵</kbd>
                select
              </span>
              <span className="cp-hint">
                <kbd className="cp-kbd">esc</kbd>
                close
              </span>
            </div>
          </div>
        </div>
      ) : null}

      {toast ? (
        <div className="cp-toast" role="status" aria-live="polite">
          {toast}
        </div>
      ) : null}
    </>
  );
}
