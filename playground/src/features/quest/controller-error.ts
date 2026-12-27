/**
 * Custom error class carrying the line/column where a player's
 * controller threw, so the host can pin a Monaco marker at that
 * location instead of just dumping the message into a status span.
 *
 * Worker.ts names the compiled source {@link CONTROLLER_SOURCE_NAME}
 * and reads the topmost stack frame with that name; worker-sim
 * re-throws as a `ControllerError` so the stage-runner / quest-pane
 * catch path can branch on it without awkward duck-typing.
 */

/** File name that the player's code has in a stack trace. */
export const CONTROLLER_SOURCE_NAME = "quest-controller.js";

export interface ControllerErrorLocation {
  /** 1-based line number in the player's source. */
  readonly line: number;
  /** 1-based column number. May be approximate on older browsers. */
  readonly column: number;
}

export class ControllerError extends Error {
  readonly location: ControllerErrorLocation | null;

  constructor(message: string, location: ControllerErrorLocation | null) {
    super(message);
    this.name = "ControllerError";
    this.location = location;
  }
}

/**
 * Pull the topmost `:line:column` pair out of an error stack. Browsers
 * differ on the exact frame format (Chrome's `at anonymous:5:10`,
 * Safari's `<anonymous>:5:10`, Firefox's `@<anonymous>:5:10`), but
 * they all end frames with `:N:M` (sometimes wrapped in parens).
 * With `sourceName`, only frames that contain that name count.
 *
 * Returns `null` when no frame matches — the caller should fall back
 * to an inline message instead of pinning a marker at a guessed line.
 */
const TRAILING_LINE_COL = /:(\d+):(\d+)\)?\s*$/;

export function extractTopFrameLineCol(
  stack: string | undefined,
  sourceName = "",
): ControllerErrorLocation | null {
  if (!stack) return null;
  for (const raw of stack.split("\n")) {
    if (!raw.includes(sourceName)) continue;
    const match = TRAILING_LINE_COL.exec(raw.trim());
    if (!match) continue;
    const line = Number.parseInt(match[1] ?? "", 10);
    const column = Number.parseInt(match[2] ?? "", 10);
    if (Number.isInteger(line) && Number.isInteger(column)) {
      return { line, column };
    }
  }
  return null;
}
