import { bootQuestPane } from "../features/quest";
import { DEFAULT_STATE, syncPermalinkUrl } from "../domain";
import { toast } from "../platform";
import type { State } from "./state";

/**
 * Quest mode swaps the compare layout for the curriculum banner.
 * `bootQuestPane` lazy-loads Monaco, so the await is genuine —
 * the controls bar stays interactive in the meantime because `boot`
 * already completed the synchronous wiring.
 */
export async function bootQuest(
  state: Pick<State, "permalink">,
  toastEl: HTMLElement,
): Promise<void> {
  // Land on the curriculum grid by default. Only short-circuit
  // straight to the stage view when the URL explicitly carries a
  // `?qs=` — that's the recipient-of-shared-link case where the
  // sender meant "look at this exact stage".
  const hadStageInUrl = new URLSearchParams(window.location.search).has("qs");
  try {
    await bootQuestPane({
      initialStageId: state.permalink.questStage,
      landOn: hadStageInUrl ? "stage" : "grid",
      toastEl,
      // Both navigation paths funnel through `syncPermalinkUrl` so
      // the canonical query-string encoding lives in the permalink
      // domain module, not in ad-hoc `URL` construction here. This
      // is the seam that previously diverged: `onBackToGrid` cleared
      // `qs` directly via `URLSearchParams` while the encoder owns
      // its own "default → omit" rule. Routing both through the
      // domain function keeps them in lock-step.
      onStageChange: (stageId) => {
        state.permalink = { ...state.permalink, questStage: stageId };
        syncPermalinkUrl(state.permalink);
      },
      onBackToGrid: () => {
        // Grid is the default cold-boot view, so reset to the
        // default stage id and let `encodePermalink` drop `qs`
        // because of the default-omit rule.
        state.permalink = { ...state.permalink, questStage: DEFAULT_STATE.questStage };
        syncPermalinkUrl(state.permalink);
      },
    });
  } catch (err) {
    console.error(err);
    toast(toastEl, `Quest did not start: ${(err as Error).message}`);
  }
}
