/**
 * Tap-to-insert chips beneath the editor.
 *
 * Each unlocked-API entry maps to a snippet — a paste-ready
 * one-liner the player can drop into the editor with a single
 * click/tap. On mobile the chip row is the primary input affordance
 * for adding code; on desktop it's a faster path than typing the
 * full call.
 */

import { unlockedEntries } from "./api-reference";
import { clearChildren, requireElement } from "./dom-utils";
import type { QuestEditor } from "./editor";
import type { Stage } from "./stages";

export interface SnippetPickerHandles {
  readonly root: HTMLElement;
}

/**
 * Curated insert templates per method. Mirrors API_REFERENCE
 * entries; missing names fall through to a generic `sim.{name}();`.
 */
const SNIPPETS: Record<string, string> = {
  pushDestination: "sim.pushDestination(0n, 2n);",
  hallCalls: "const calls = sim.hallCalls();",
  carCalls: "const inside = sim.carCalls(0n);",
  drainEvents: "const events = sim.drainEvents();",
  onEvent: `sim.onEvent("hall-button-pressed", (event) => {
  // event.stop, event.tick
});`,
  setStrategy: 'sim.setStrategy("etd");',
  setStrategyJs: `sim.setStrategyJs("my-rank", (ctx) => {
  const distance = Math.abs(ctx.carPosition - ctx.stopPosition);
  return distance < 0.1 ? 1000 : distance;
});`,
  setServiceMode: 'sim.setServiceMode(0n, "manual");',
  setTargetVelocity: "sim.setTargetVelocity(0n, 2.0);",
  holdDoor: "sim.holdDoor(0n, 60);",
  cancelDoorHold: "sim.cancelDoorHold(0n);",
  emergencyStop: "sim.emergencyStop(0n);",
  shortestRoute: "const route = sim.shortestRoute(0n, 4n);",
  reroute: "sim.reroute(/* riderRef */, /* newDestStop */ 4n);",
  transferPoints: "const transfers = sim.transferPoints();",
  reachableStopsFrom: "const reachable = sim.reachableStopsFrom(0n);",
  lineForElevator: "const line = sim.lineForElevator(0n);",
  addStop: 'const newStop = sim.addStop(sim.lineForElevator(0n), "F6", 20.0);',
  addStopToLine: "sim.addStopToLine(/* stopRef */, /* lineRef */);",
  assignLineToGroup: "sim.assignLineToGroup(/* lineRef */, /* groupId */ 1);",
  reassignElevatorToLine: "sim.reassignElevatorToLine(0n, /* lineRef */);",
};

function snippetFor(name: string): string {
  return SNIPPETS[name] ?? `sim.${name}();`;
}

export function wireSnippetPicker(): SnippetPickerHandles {
  return { root: requireElement("quest-snippets", "snippet-picker") };
}

export function renderSnippets(
  handles: SnippetPickerHandles,
  stage: Stage,
  editor: QuestEditor,
): void {
  clearChildren(handles.root);
  const entries = unlockedEntries(stage.unlockedApi);
  if (entries.length === 0) return;

  for (const entry of entries) {
    const chip = document.createElement("button");
    chip.type = "button";
    chip.className =
      "inline-flex items-center px-2 py-0.5 rounded-sm bg-surface-elevated border border-stroke-subtle text-content text-[11.5px] font-mono cursor-pointer transition-colors duration-fast hover:bg-surface-hover hover:border-stroke";
    chip.textContent = entry.name;
    chip.title = `Insert: ${snippetFor(entry.name)}`;
    chip.addEventListener("click", () => {
      editor.insertAtCursor(snippetFor(entry.name));
    });
    handles.root.appendChild(chip);
  }
}
