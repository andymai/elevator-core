import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";
import { describe, expect, it } from "vitest";

// Static guard: every `quest-…` id referenced by the quest feature
// modules must have a matching `id="…"` in index.html. Missing
// anchors cause Quest mode to throw on boot — invisible in unit
// tests because vitest doesn't run the page DOM.
//
// Scans both `document.getElementById("…")` (legacy direct lookups)
// and `requireElement("…", …)` (the dom-utils helper).
const root = join(dirname(fileURLToPath(import.meta.url)), "../..");
const questDir = join(root, "src/features/quest");
const featureFiles = readdirSync(questDir).filter((file) => file.endsWith(".ts"));
const html = readFileSync(join(root, "index.html"), "utf8");

const idRefRes = [
  /document\.getElementById\("(quest-[^"]+)"\)/g,
  /requireElement\("(quest-[^"]+)"/g,
];
const referencedIds = new Set<string>();
for (const file of featureFiles) {
  const src = readFileSync(join(questDir, file), "utf8");
  for (const re of idRefRes) {
    for (const m of src.matchAll(re)) {
      referencedIds.add(m[1]);
    }
  }
}

describe("quest: DOM anchors", () => {
  it("scans more than one referenced id (sanity)", () => {
    expect(referencedIds.size).toBeGreaterThan(5);
  });

  for (const id of [...referencedIds].sort()) {
    it(`index.html has #${id}`, () => {
      expect(html).toContain(`id="${id}"`);
    });
  }
});
