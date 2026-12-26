import { vi } from "vitest";

/** The part of `HTMLElement` that the Quest pane uses. */
export class FakeElement extends EventTarget {
  textContent = "";
  className = "";
  type = "";
  title = "";
  hidden = false;
  disabled = false;
  onclick: (() => void) | null = null;
  readonly dataset: Record<string, string> = {};
  readonly children: FakeElement[] = [];
  readonly #classes = new Set<string>();
  readonly classList = {
    add: (name: string) => this.#classes.add(name),
    remove: (name: string) => this.#classes.delete(name),
    contains: (name: string) => this.#classes.has(name),
    toggle: (name: string, on: boolean) =>
      on ? this.#classes.add(name) : this.#classes.delete(name),
  };

  get firstChild(): FakeElement | null {
    return this.children[0] ?? null;
  }

  appendChild(child: FakeElement): FakeElement {
    this.children.push(child);
    return child;
  }

  removeChild(child: FakeElement): void {
    this.children.splice(this.children.indexOf(child), 1);
  }

  querySelectorAll(): FakeElement[] {
    return [];
  }

  getContext(): null {
    return null;
  }

  click(): void {
    this.dispatchEvent(new Event("click"));
  }

  setAttribute(): void {}
  removeAttribute(): void {}
  remove(): void {}
  focus(): void {}
}

class FakeDocument extends EventTarget {
  visibilityState = "visible";
  readonly #elements = new Map<string, FakeElement>();

  getElementById(id: string): FakeElement {
    const found = this.#elements.get(id) ?? new FakeElement();
    this.#elements.set(id, found);
    return found;
  }

  createElement(): FakeElement {
    return new FakeElement();
  }
}

export interface FakeDom {
  readonly document: FakeDocument;
  readonly window: EventTarget;
  readonly storage: ReadonlyMap<string, string>;
}

/** Stub the DOM globals. Undo with `vi.unstubAllGlobals()`. */
export function installFakeDom(): FakeDom {
  const document = new FakeDocument();
  const window = Object.assign(new EventTarget(), {
    setTimeout: (run: () => void, ms: number) => setTimeout(run, ms),
    clearTimeout: (id: number) => {
      clearTimeout(id);
    },
    confirm: () => true,
  });
  const storage = new Map<string, string>();
  vi.stubGlobal("document", document);
  vi.stubGlobal("window", window);
  vi.stubGlobal("requestAnimationFrame", () => 0);
  vi.stubGlobal("localStorage", {
    getItem: (key: string) => storage.get(key) ?? null,
    setItem: (key: string, value: string) => storage.set(key, value),
    removeItem: (key: string) => storage.delete(key),
  });
  return { document, window, storage };
}
