import { GridConfig, GridMode } from './types';

export const GRID_COLOR_OPTIONS: { hex: string; label: string }[] = [
  { hex: '#FFFFFF', label: 'White' },
  { hex: '#111318', label: 'Dark' },
  { hex: '#A3E635', label: 'Lime' },
  { hex: '#38BDF8', label: 'Cyan' },
  { hex: '#FBBF24', label: 'Amber' },
  { hex: '#F472B6', label: 'Rose' },
];

export function getDefaultTileSizeForSheet(sheetW: number, sheetH: number): {
  width: number;
  height: number;
} {
  const minDim = Math.max(1, Math.min(sheetW, sheetH));
  if (minDim <= 8) return { width: Math.max(2, Math.floor(sheetW / 2)), height: Math.max(2, Math.floor(sheetH / 2)) };
  if (minDim <= 16) return { width: 4, height: 4 };
  if (minDim <= 32) return { width: 8, height: 8 };
  if (minDim <= 64) return { width: 8, height: 8 };
  if (minDim <= 128) return { width: 16, height: 16 };
  if (minDim <= 256) return { width: 32, height: 32 };
  return { width: 64, height: 64 };
}

export function getDefaultIsoTileSizeForSheet(sheetW: number, sheetH: number): {
  width: number;
  height: number;
} {
  const candidates = [64, 32, 16, 8, 4];
  const target = Math.max(4, Math.floor(Math.min(sheetW, sheetH * 2) / 4));
  for (const w of candidates) {
    const h = Math.max(2, Math.round(w / 2));
    if (w <= target && w <= sheetW && h <= sheetH) {
      return { width: w, height: h };
    }
  }
  const fallbackW = Math.max(4, Math.min(sheetW, Math.floor(Math.min(sheetW, sheetH * 2) / 2) * 2));
  return { width: fallbackW, height: Math.max(2, Math.round(fallbackW / 2)) };
}

export function getDefaultGridConfig(sheetW: number, sheetH: number): GridConfig {
  const tile = getDefaultTileSizeForSheet(sheetW, sheetH);
  return {
    visible: true,
    mode: 'pixel',
    pixelGridOverlay: true,
    cellWidth: tile.width,
    cellHeight: tile.height,
    majorEvery: 4,
    origin: 'top-left',
    color: '#FFFFFF',
    opacity: 35,
    showFrameNumbers: true,
    showCellCenters: true,
    guideDivision: 'center',
  };
}

export function getMaxMajorInterval(
  sheetW: number,
  sheetH: number,
  cellW: number,
  cellH: number,
  mode: GridMode
): number {
  if (mode === 'pixel') {
    const maxDim = Math.max(sheetW, sheetH);
    return Math.max(2, Math.min(32, Math.floor(maxDim / 2) || 2));
  }
  const countX = Math.floor(sheetW / Math.max(1, cellW));
  const countY = Math.floor(sheetH / Math.max(1, cellH));
  const maxCells = Math.max(countX, countY);
  return Math.max(2, Math.min(16, maxCells));
}

export function resolveGridConfigForSheet(
  cfg: GridConfig,
  sheetW: number,
  sheetH: number
): GridConfig {
  const w = Math.max(1, sheetW);
  const h = Math.max(1, sheetH);

  let cellWidth = Math.max(1, Math.min(w, Math.round(cfg.cellWidth || 8)));
  let cellHeight = Math.max(1, Math.min(h, Math.round(cfg.cellHeight || 8)));

  if (cfg.mode === 'iso') {
    const maxIsoW = Math.max(4, Math.min(w, h * 2));
    cellWidth = Math.max(4, Math.min(maxIsoW, Math.round(cellWidth / 2) * 2));
    cellHeight = Math.max(2, Math.round(cellWidth / 2));
  }

  const maxMajor = getMaxMajorInterval(w, h, cellWidth, cellHeight, cfg.mode);
  const majorEvery = Math.max(2, Math.min(maxMajor, Math.round(cfg.majorEvery || 4)));

  return {
    ...cfg,
    cellWidth,
    cellHeight,
    majorEvery,
    opacity: Math.max(10, Math.min(100, Math.round(cfg.opacity || 35))),
  };
}

export function getDynamicTilePresets(
  sheetW: number,
  sheetH: number
): { width: number; height: number; label: string }[] {
  const result: { width: number; height: number; label: string }[] = [];
  const seen = new Set<string>();
  const add = (width: number, height: number) => {
    if (width < 2 || height < 2 || width > sheetW || height > sheetH) return;
    if (width === sheetW && height === sheetH) return;
    const key = `${width}x${height}`;
    if (seen.has(key)) return;
    seen.add(key);
    result.push({ width, height, label: `${width}×${height}` });
  };

  const candidates = [2, 4, 8, 16, 32, 64, 128];
  const minDim = Math.min(sheetW, sheetH);

  // Prefer clean divisors first
  for (const s of candidates) {
    if (s <= minDim && sheetW % s === 0 && sheetH % s === 0) {
      add(s, s);
    }
  }

  // If non-power-of-two sheet, add clean quarter/half sheet divisions
  if (sheetW % 4 === 0 && sheetH % 4 === 0) {
    add(sheetW / 4, sheetH / 4);
  }
  if (sheetW % 2 === 0 && sheetH % 2 === 0) {
    add(sheetW / 2, sheetH / 2);
  }

  // Fill in standard presets that fit cleanly
  for (const s of candidates) {
    if (s <= minDim && result.length < 5) {
      add(s, s);
    }
  }

  result.sort((a, b) => a.width * a.height - b.width * b.height);
  return result.slice(0, 5);
}

export function getDynamicIsoPresets(
  sheetW: number,
  sheetH: number
): { width: number; height: number; label: string }[] {
  const candidates = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128];
  const fitting: { width: number; height: number; label: string }[] = [];
  for (const tw of candidates) {
    const th = tw / 2;
    if (tw <= sheetW && th <= sheetH) {
      fitting.push({ width: tw, height: th, label: `${tw}×${th}` });
    }
  }
  if (fitting.length <= 4) return fitting;
  // Prioritize powers-of-two / clean multiples for uncluttered bar
  const preferred = fitting.filter((p) => [4, 8, 16, 32, 64, 128].includes(p.width));
  return (preferred.length >= 2 ? preferred : fitting).slice(0, 5);
}

export function hexToRgbTuple(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const full = clean.length >= 6 ? clean.slice(0, 6) : 'FFFFFF';
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return {
    r: Number.isNaN(r) ? 255 : r,
    g: Number.isNaN(g) ? 255 : g,
    b: Number.isNaN(b) ? 255 : b,
  };
}
