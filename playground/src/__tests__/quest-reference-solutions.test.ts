import { describe, expect, it } from "vitest";
import { STAGES } from "../features/quest";

// `Stage.referenceSolution` is the canonical-solution payload that
// gets unlocked in the Quest pane after a 1★ pass. Every stage must
// ship a non-empty one: a blank or whitespace-only entry would render
// an empty unlocked panel, which is worse than no panel at all.
// `quest-stage-runs.test.ts` runs each solution against the wasm sim.

describe("quest: referenceSolution authoring", () => {
  it.each(STAGES.map((s) => [s.id, s] as const))(
    "%s ships a non-empty referenceSolution",
    (_id, stage) => {
      expect(stage.referenceSolution).toBeDefined();
      expect(typeof stage.referenceSolution).toBe("string");
      expect(stage.referenceSolution?.trim().length ?? 0).toBeGreaterThan(0);
    },
  );

  it("every shipped reference solution mentions the `sim` API", () => {
    // Sanity check: the curriculum's reference solutions are JS/TS
    // controllers that drive the sim, so a solution that never
    // calls `sim.*` is almost certainly placeholder text. Cheap
    // guard against an authoring slip where the comment block was
    // committed without the actual code.
    for (const stage of STAGES) {
      if (stage.referenceSolution === undefined) continue;
      expect(
        stage.referenceSolution.includes("sim."),
        `stage ${stage.id} reference solution doesn't reference sim.*`,
      ).toBe(true);
    }
  });
});
