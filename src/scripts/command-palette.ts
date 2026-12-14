/**
 * Lazy loader for the command palette. Listens for ⌘K / Ctrl+K and clicks on
 * [data-palette-trigger]; on first use it imports React + the palette and
 * mounts it. Opening re-renders with a new `openSignal`, which is reliable
 * even if React hasn't finished mounting. After mounting, the palette owns ⌘K.
 */
import type { PaletteItem } from "../lib/palette";

let render: ((openSignal: number) => void) | null = null;
let loading: Promise<void> | null = null;
let signal = 0;

function readItems(): PaletteItem[] {
  const el = document.getElementById("palette-data");
  try {
    return el?.textContent ? (JSON.parse(el.textContent) as PaletteItem[]) : [];
  } catch {
    return [];
  }
}

/**
 * Dev only: React islands get Vite's Fast Refresh preamble from Astro, but the
 * palette is imported by a plain script, so install the preamble ourselves or
 * the component throws "can't detect preamble" under `pnpm dev`.
 */
async function installDevPreamble(): Promise<void> {
  if (!import.meta.env.DEV) return;
  const w = window as unknown as Record<string, unknown>;
  if (w.__vite_plugin_react_preamble_installed__) return;
  const runtime = "/@react-refresh";
  const { default: refresh } = (await import(/* @vite-ignore */ runtime)) as {
    default: { injectIntoGlobalHook: (w: Window) => void };
  };
  refresh.injectIntoGlobalHook(window);
  w.$RefreshReg$ = () => {};
  w.$RefreshSig$ = () => (type: unknown) => type;
  w.__vite_plugin_react_preamble_installed__ = true;
}

function load(): Promise<void> {
  loading ??= (async () => {
    await installDevPreamble();
    const [{ createElement }, { createRoot }, mod] = await Promise.all([
      import("react"),
      import("react-dom/client"),
      import("../components/islands/CommandPalette"),
    ]);
    const host = document.createElement("div");
    host.id = "command-palette";
    document.body.append(host);
    const root = createRoot(host);
    const items = readItems();
    render = (openSignal) =>
      root.render(createElement(mod.default, { items, openSignal }));
    render(signal);
    document.removeEventListener("keydown", onKey);
  })();
  return loading;
}

function openPalette() {
  signal += 1;
  if (render) render(signal);
  else void load();
}

function onKey(e: KeyboardEvent) {
  if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
    e.preventDefault();
    openPalette();
  }
}

export function initCommandPalette(): void {
  document.addEventListener("keydown", onKey);
  // Show "Ctrl" instead of "⌘" outside Apple platforms.
  if (!/Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)) {
    document
      .querySelectorAll("[data-shortcut-mod]")
      .forEach((el) => (el.textContent = "Ctrl "));
  }
  for (const trigger of document.querySelectorAll<HTMLElement>(
    "[data-palette-trigger]",
  )) {
    trigger.addEventListener("click", openPalette);
    // Warm the chunk when the visitor shows intent. Touch has no hover, so
    // pointerdown starts the download while the finger is still down.
    trigger.addEventListener("pointerenter", () => void load(), { once: true });
    trigger.addEventListener("pointerdown", () => void load(), { once: true });
    trigger.addEventListener("focus", () => void load(), { once: true });
  }
}
