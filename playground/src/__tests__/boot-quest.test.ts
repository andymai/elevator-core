import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { DEFAULT_STATE } from "../domain";
import { bootQuestPane } from "../features/quest";
import { bootQuest } from "../shell/boot-quest";
import { FakeElement, installFakeDom } from "./fake-dom";

vi.mock("../features/quest", () => ({ bootQuestPane: vi.fn() }));

beforeEach(() => {
  installFakeDom();
  vi.stubGlobal("window", Object.assign(window, { location: { search: "?m=quest" } }));
});

afterEach(() => {
  vi.unstubAllGlobals();
});

it("a quest pane that does not start gives a toast", async () => {
  vi.mocked(bootQuestPane).mockRejectedValue(new Error("missing anchor"));
  const toastEl = new FakeElement();
  await bootQuest({ permalink: { ...DEFAULT_STATE } }, toastEl as unknown as HTMLElement);
  expect(toastEl.textContent).toBe("Quest did not start: missing anchor");
  expect(toastEl.classList.contains("show")).toBe(true);
});
