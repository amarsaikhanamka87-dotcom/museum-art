export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export const MOBILE_BREAKPOINT = 768;
const PANEL_WIDTH = 410;
const GUTTER = 40;
const TOP = 92;
const BOTTOM = 108;
const MOBILE_TOP = 72;
const MOBILE_SHEET_PEEK = 236;

export const isMobileWidth = (viewportWidth: number) => viewportWidth < MOBILE_BREAKPOINT;

/** Area reserved for the artwork while the detail view is open (left of the glass panels). */
export function stageBox(viewportWidth: number, viewportHeight: number): Rect {
  if (isMobileWidth(viewportWidth)) {
    return { x: 12, y: MOBILE_TOP, width: viewportWidth - 24, height: viewportHeight - MOBILE_TOP - MOBILE_SHEET_PEEK };
  }
  return {
    x: GUTTER,
    y: TOP,
    width: viewportWidth - PANEL_WIDTH - GUTTER * 3,
    height: viewportHeight - TOP - BOTTOM,
  };
}

/** Largest rect with the artwork's aspect ratio that fits (contain) inside `box`, centred. */
export function fitRect(box: Rect, aspect: number): Rect {
  const width = Math.min(box.width, box.height * aspect);
  const height = width / aspect;
  return { x: box.x + (box.width - width) / 2, y: box.y + (box.height - height) / 2, width, height };
}

export function artworkStageRect(viewportWidth: number, viewportHeight: number, aspect: number): Rect {
  return fitRect(stageBox(viewportWidth, viewportHeight), aspect);
}
