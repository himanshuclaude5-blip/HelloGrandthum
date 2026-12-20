// The typical IT tower floor, traced from the Tower B 4th floor plan (UI/T-B_4TH FLOOR PLAN.pdf).
// Every IT tower and floor uses this layout until we have the other towers' own plans.
// Coordinates are the drawing's own: the oval spans x 25 to 1290 and y 75 to 705.
// Shared by server and client code, so keep it free of server-only imports.

/** Which corridor a unit's door opens on. */
export type DoorSide = "top" | "bottom" | "left" | "right" | "coreTop" | "coreBottom";

export type PlanUnit = { id: string; x1: number; y1: number; x2: number; y2: number; side: DoorSide };
export type PlanArea = { label: string; x1: number; y1: number; x2: number; y2: number; kind: "lift" | "lobby" | "service" };

const row = (ids: string[], xs: number[], y1: number, y2: number, side: DoorSide): PlanUnit[] =>
  ids.map((id, i) => ({ id, x1: xs[i], y1, x2: xs[i + 1], y2, side }));

const TOP_X = [235, 300, 355, 405, 460, 515, 570, 622, 677, 730, 785, 835, 890, 955, 1320];
const BOTTOM_X = [235, 300, 355, 405, 460, 515, 570, 622, 677, 730, 785, 835, 890, 955, 1030, 1320];

export const PLAN_UNITS: PlanUnit[] = [
  ...row(["22", "23", "24", "25", "26", "27", "28", "29", "30", "31", "32", "33", "34", "35"], TOP_X, 40, 268, "top"),
  { id: "21", x1: 0, y1: 40, x2: 235, y2: 290, side: "left" },
  { id: "20", x1: 0, y1: 290, x2: 235, y2: 355, side: "left" },
  { id: "19", x1: 0, y1: 355, x2: 235, y2: 415, side: "left" },
  { id: "18", x1: 0, y1: 415, x2: 235, y2: 475, side: "left" },
  { id: "17", x1: 0, y1: 475, x2: 235, y2: 740, side: "left" },
  ...row(["16", "15", "14", "13", "12", "11", "10", "09", "08", "07", "06", "05", "04", "03", "02"], BOTTOM_X, 512, 740, "bottom"),
  { id: "01", x1: 1060, y1: 405, x2: 1320, y2: 512, side: "right" },
  ...row(["45", "44", "38"], [272, 316, 360, 405], 388, 483, "coreBottom"),
  ...row(["36B", "36A", "36"], [890, 937, 983, 1030], 297, 390, "coreTop"),
  ...row(["36E", "36D", "36C"], [890, 937, 983, 1030], 390, 483, "coreBottom"),
];

export const PLAN_AREAS: PlanArea[] = [
  { label: "Stairs", x1: 268, y1: 297, x2: 410, y2: 385, kind: "service" },
  { label: "AHU", x1: 410, y1: 297, x2: 473, y2: 380, kind: "service" },
  { label: "Lift lobby", x1: 405, y1: 380, x2: 473, y2: 483, kind: "lobby" },
  { label: "Elec.", x1: 473, y1: 297, x2: 523, y2: 370, kind: "service" },
  { label: "Lifts 10–11", x1: 473, y1: 370, x2: 523, y2: 483, kind: "lift" },
  { label: "Lifts 12–14", x1: 523, y1: 297, x2: 585, y2: 483, kind: "lift" },
  { label: "Lobby", x1: 585, y1: 297, x2: 632, y2: 483, kind: "lobby" },
  { label: "Lifts 15–17", x1: 632, y1: 297, x2: 690, y2: 483, kind: "lift" },
  { label: "Elec.", x1: 690, y1: 297, x2: 740, y2: 375, kind: "service" },
  { label: "AHU", x1: 690, y1: 375, x2: 740, y2: 483, kind: "service" },
  { label: "Toilets", x1: 745, y1: 297, x2: 885, y2: 483, kind: "service" },
  { label: "Service lifts, stairs", x1: 1060, y1: 268, x2: 1320, y2: 405, kind: "service" },
];

/** The corridor ring around the core. */
export const CORRIDOR = { x1: 237, y1: 268, x2: 1060, y2: 512 };

const LOBBY_X = 608;
const TOP_Y = 282;
const BOTTOM_Y = 497;
const LEFT_X = 252;
const RIGHT_X = 1045;

/** Position as percentages of the plan box. */
export function toPercent(x1: number, y1: number, x2: number, y2: number) {
  const X = (x: number) => ((x - 25) / 1265) * 100;
  const Y = (y: number) => ((y - 75) / 630) * 100;
  return { left: `${X(x1)}%`, top: `${Y(y1)}%`, width: `${X(x2) - X(x1)}%`, height: `${Y(y2) - Y(y1)}%` };
}

/** "B-406" → "06" on an IT tower floor; null if the label is not on this layout. */
export function planId(label: string, letter: string, floor: number) {
  const prefix = `${letter}-${floor}`;
  if (!label.startsWith(prefix)) return null;
  const id = label.slice(prefix.length);
  return PLAN_UNITS.some((u) => u.id === id) ? id : null;
}

export const unitLabel = (letter: string, floor: number, id: string) => `${letter}-${floor}${id}`;

export type Segment = { x1: number; y1: number; x2: number; y2: number };

const ORDINAL = ["", "first", "second", "third", "fourth", "fifth", "sixth", "seventh", "eighth", "ninth"];

/** The walk from the central lift lobby to a unit: lines to draw and the last step in words. */
export function routeTo(unit: PlanUnit, label: string) {
  const { x1, y1, x2, y2, side } = unit;
  const cx = Math.min(RIGHT_X, Math.max(LEFT_X, (x1 + x2) / 2));
  const cy = (y1 + y2) / 2;
  const upper = side === "top" || side === "coreTop" || (side === "left" && cy < 390);
  const ry = upper ? TOP_Y : BOTTOM_Y;

  let segments: Segment[];
  if (side === "left") {
    const door = Math.min(BOTTOM_Y, Math.max(TOP_Y, cy));
    segments = [
      { x1: LEFT_X, y1: ry, x2: LOBBY_X, y2: ry },
      { x1: LEFT_X, y1: Math.min(ry, door), x2: LEFT_X, y2: Math.max(ry, door) },
    ];
  } else if (side === "right") {
    segments = [
      { x1: LOBBY_X, y1: BOTTOM_Y, x2: RIGHT_X, y2: BOTTOM_Y },
      { x1: RIGHT_X, y1: cy, x2: RIGHT_X, y2: BOTTOM_Y },
    ];
  } else {
    const doorY = side === "top" ? 268 : side === "coreTop" ? 297 : side === "coreBottom" ? 483 : 512;
    segments = [
      { x1: Math.min(LOBBY_X, cx), y1: ry, x2: Math.max(LOBBY_X, cx), y2: ry },
      { x1: cx, y1: Math.min(ry, doorY), x2: cx, y2: Math.max(ry, doorY) },
    ];
  }

  let lastStep: string;
  if (side === "left" || side === "right") {
    lastStep = `Follow the corridor to its far end, past the ${side === "left" ? "stairs" : "toilets"}. ${label} is the door there.`;
  } else {
    const mid = (x1 + x2) / 2;
    const east = mid > LOBBY_X;
    const turn = upper === east ? "right" : "left";
    const count = PLAN_UNITS.filter((u) => {
      if (u.side !== side) return false;
      const m = (u.x1 + u.x2) / 2;
      return east ? m > LOBBY_X && m <= mid : m < LOBBY_X && m >= mid;
    }).length;
    const outer = side === "top" || side === "bottom";
    const onSide = outer ? (turn === "right" ? "left" : "right") : turn;
    const nth = ORDINAL[count] ?? `${count}th`;
    lastStep = `Turn ${turn}. ${label} is the ${nth} door on your ${onSide}${outer ? "" : ", in the central block"}.`;
  }

  return { segments, corridor: upper ? "upper" : "lower", lastStep };
}
