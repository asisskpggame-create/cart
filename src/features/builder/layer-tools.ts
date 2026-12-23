export function coverCrop(
  iw: number,
  ih: number,
  w: number,
  h: number,
  zoom = 1,
  x = 0.5,
  y = 0.5
) {
  const scale = Math.max(w / iw, h / ih) * zoom;
  const width = Math.min(iw, w / scale),
    height = Math.min(ih, h / scale);
  return { x: (iw - width) * x, y: (ih - height) * y, width, height };
}
export function moveLayers<T extends { id: string; isLocked: boolean; x: number; y: number }>(
  layers: T[],
  ids: string[],
  dx: number,
  dy: number
): T[] {
  return layers.map((el) =>
    ids.includes(el.id) && !el.isLocked ? { ...el, x: el.x + dx, y: el.y + dy } : el
  );
}

export const SAFE_MARGIN = 32;
/** Text and image layers whose box, after rotation around its top-left, crosses the margin. */
export function outsideSafeArea<
  T extends { type: string; x: number; y: number; width: number; height: number; rotation: number },
>(layers: T[], canvasWidth: number, canvasHeight: number, margin = SAFE_MARGIN): T[] {
  return layers.filter((el) => {
    // Frames and dividers are decoration and may reach the edge.
    if (el.type === 'ORNAMENT_FRAME' || el.type === 'DIVIDER') return false;
    const a = (el.rotation * Math.PI) / 180;
    const corners = [
      [0, 0],
      [el.width, 0],
      [0, el.height],
      [el.width, el.height],
    ];
    return corners.some(([w, h]) => {
      const x = el.x + w * Math.cos(a) - h * Math.sin(a);
      const y = el.y + w * Math.sin(a) + h * Math.cos(a);
      return (
        x < margin - 0.5 ||
        y < margin - 0.5 ||
        x > canvasWidth - margin + 0.5 ||
        y > canvasHeight - margin + 0.5
      );
    });
  });
}

/** Position that puts a layer's centre on the card's centre line, allowing for rotation. */
export function centerOnCard(
  el: { x: number; y: number; width: number; height: number; rotation: number },
  axis: 'x' | 'y',
  canvasSize: number
): number {
  const a = (el.rotation * Math.PI) / 180;
  const w = el.width / 2;
  const h = el.height / 2;
  const offset = axis === 'x' ? w * Math.cos(a) - h * Math.sin(a) : w * Math.sin(a) + h * Math.cos(a);
  return Math.round(canvasSize / 2 - offset);
}

/** One above the highest layer; the layer count can repeat a number after a deletion. */
export const nextZIndex = (layers: { zIndex: number }[]): number =>
  layers.reduce((top, el) => Math.max(top, el.zIndex), 0) + 1;

export type LayerMove = 'up' | 'down' | 'front' | 'back';
/** Returns the input array itself when the layer cannot move that way. */
export function reorderLayer<T extends { id: string; zIndex: number }>(
  layers: T[],
  id: string,
  move: LayerMove
): T[] {
  const ordered = [...layers].sort((a, b) => a.zIndex - b.zIndex);
  const from = ordered.findIndex((el) => el.id === id);
  const last = ordered.length - 1;
  const to = { up: from + 1, down: from - 1, front: last, back: 0 }[move];
  if (from < 0 || to < 0 || to > last || to === from) return layers;
  ordered.splice(to, 0, ...ordered.splice(from, 1));
  return ordered.map((el, i) => ({ ...el, zIndex: i + 1 }));
}

/** Ctrl/Cmd+Z and Y; falls back to the physical key when the layout types no Latin letter. */
export function historyShortcut(event: {
  key: string;
  code: string;
  ctrlKey: boolean;
  metaKey: boolean;
  altKey: boolean;
  shiftKey: boolean;
}): 'undo' | 'redo' | null {
  if (!(event.ctrlKey || event.metaKey) || event.altKey) return null;
  let key = event.key.toLowerCase();
  if (!/^[a-z]$/.test(key)) key = { KeyZ: 'z', KeyY: 'y' }[event.code] ?? '';
  if (key === 'y') return 'redo';
  if (key === 'z') return event.shiftKey ? 'redo' : 'undo';
  return null;
}

/** Controls that keep their own undo. Sliders, checkboxes and colour pickers have none. */
export const TEXT_ENTRY_SELECTOR =
  'textarea, [contenteditable="true"], input:not([type="range"], [type="checkbox"], [type="radio"], [type="color"])';
