/**
 * The `sim` object that a controller gets.
 *
 * The wasm sim identifies cars and stops by entity ref (`4294967297n`),
 * or by the low 32 bits of the ref in events and calls, and it reports a
 * failed call as `{ kind: "err" }`. The curriculum numbers cars and stops
 * from 0 as in `configRon`, and returns plain values. This module
 * translates between the two and makes a failed call throw.
 */

import type { EventDto, JsRankContext, WasmSim } from "../../types";

/** Event as a controller sees it: `stop` and `elevator` hold curriculum ids. */
export interface PlayerEvent {
  readonly kind: string;
  readonly [field: string]: unknown;
}

type EventHandler = (event: PlayerEvent) => void;
type RankFn = (ctx: object) => number | null | undefined;
type PlayerMethod = (...args: never[]) => unknown;

export interface PlayerApi {
  /**
   * The object that the controller source receives as `sim`. `unlockedApi`
   * limits the methods that it can call; `null` unlocks all of them.
   */
  simFor(unlockedApi: readonly string[] | null): Readonly<Record<string, PlayerMethod>>;
  /** Entity ref of a stop, by curriculum id. Throws if there is no such stop. */
  stopRef(id: number): bigint;
  /**
   * Step one tick, then run the `onEvent` handlers. Returns the events of
   * the tick. Throws what a rank function or a handler threw.
   */
  step(): EventDto[];
  /** Run the `onEvent` handlers for an event that the stage makes. */
  notify(event: PlayerEvent): void;
}

const STOP_FIELDS: ReadonlySet<string> = new Set([
  "stop",
  "origin",
  "destination",
  "new_destination",
  "at_stop",
  "to_stop",
  "affected_stop",
  "brake_target",
  "floor",
]);
const CAR_FIELDS: ReadonlySet<string> = new Set(["elevator", "car"]);

const DIRECTION_SIGN: Readonly<Record<string, 1 | -1>> = { up: 1, down: -1 };

class IdTable {
  readonly #noun: string;
  readonly #refs: bigint[] = [];
  readonly #idBySlot = new Map<number, number>();

  constructor(noun: string, lookup: BigUint64Array) {
    this.#noun = noun;
    for (let i = 0; i + 1 < lookup.length; i += 2) {
      this.#set(Number(lookup[i]), lookup[i + 1] as bigint);
    }
  }

  add(ref: bigint): bigint {
    const id = this.#refs.length;
    this.#set(id, ref);
    return BigInt(id);
  }

  ref(id: bigint | number): bigint {
    const ref = this.#refs[Number(id)];
    if (ref === undefined) {
      const known = [...this.#refs.keys()].join(", ");
      throw new Error(`There is no ${this.#noun} ${String(id)}. Use one of: ${known}.`);
    }
    return ref;
  }

  id(refOrSlot: bigint | number): number | undefined {
    return this.#idBySlot.get(slotOf(refOrSlot));
  }

  refs(): readonly bigint[] {
    return this.#refs;
  }

  #set(id: number, ref: bigint): void {
    this.#refs[id] = ref;
    this.#idBySlot.set(slotOf(ref), id);
  }
}

function slotOf(refOrSlot: bigint | number): number {
  return Number(BigInt.asUintN(32, BigInt(refOrSlot)));
}

type WasmResult<T> = ({ kind: "ok" } & T) | { kind: "err"; error: string };

function unwrap<T>(result: WasmResult<T>): T {
  if (result.kind === "err") throw new Error(result.error);
  return result;
}

export function createPlayerApi(wasm: WasmSim): PlayerApi {
  const cars = new IdTable("car", wasm.elevatorLookupIter());
  const stops = new IdTable("stop", wasm.stopLookupIter());
  const handlers = new Map<string, EventHandler[]>();
  const directions = new Map<bigint, 1 | -1 | 0>();
  let hasRank = false;
  let rankFailure: { readonly cause: unknown } | null = null;

  const stopIds = (refsOrSlots: Iterable<bigint | number>): number[] =>
    [...refsOrSlots].map((ref) => stops.id(ref)).filter((id) => id !== undefined);

  const translate = (event: EventDto): PlayerEvent => {
    const entries = Object.entries(event).map(([field, value]): [string, unknown] => {
      if (typeof value !== "number") return [field, value];
      if (STOP_FIELDS.has(field)) return [field, stops.id(value)];
      if (CAR_FIELDS.has(field)) return [field, cars.id(value)];
      return [field, value];
    });
    return Object.fromEntries(entries) as PlayerEvent;
  };

  const methods = {
    pushDestination(car: bigint, stop: bigint): void {
      unwrap(wasm.pushDestination(cars.ref(car), stops.ref(stop)));
    },
    hallCalls: () =>
      wasm.hallCalls().map(({ stop, direction }) => ({ stop: stops.id(stop), direction })),
    carCalls: (car: bigint) => stopIds(wasm.carCalls(cars.ref(car)).map(({ floor }) => floor)),
    drainEvents: () => wasm.drainEvents().map(translate),
    onEvent(kind: string, handler: EventHandler): void {
      handlers.set(kind, [...(handlers.get(kind) ?? []), handler]);
    },
    setStrategy: (name: string) => wasm.setStrategy(name),
    setStrategyJs(name: string, rank: RankFn): boolean {
      hasRank = true;
      return wasm.setStrategyJs(name, (ctx: JsRankContext) => {
        if (rankFailure !== null) return null;
        try {
          return rank({
            car: BigInt(cars.id(ctx.car) ?? 0),
            carPosition: ctx.carPosition,
            carDirection: directions.get(ctx.car) ?? 0,
            stop: BigInt(stops.id(ctx.stop) ?? 0),
            stopPosition: ctx.stopPosition,
          });
        } catch (cause) {
          // The wasm side reads a throw as `null`, so keep it for `step`.
          rankFailure = { cause };
          return null;
        }
      });
    },
    setServiceMode(car: bigint, mode: string): void {
      unwrap(wasm.setServiceMode(cars.ref(car), mode));
    },
    setTargetVelocity(car: bigint, velocity: number): void {
      unwrap(wasm.setTargetVelocity(cars.ref(car), velocity));
    },
    holdDoor(car: bigint, ticks: number): void {
      unwrap(wasm.holdDoor(cars.ref(car), ticks));
    },
    cancelDoorHold(car: bigint): void {
      unwrap(wasm.cancelDoorHold(cars.ref(car)));
    },
    emergencyStop(car: bigint): void {
      unwrap(wasm.emergencyStop(cars.ref(car)));
    },
    shortestRoute: (origin: bigint, destination: bigint) =>
      stopIds(wasm.shortestRoute(stops.ref(origin), stops.ref(destination))?.stops ?? []),
    reroute(rider: bigint, stop: bigint): void {
      const waiting = stops.refs().flatMap((ref) => [...wasm.waitingAt(ref)]);
      const ref = waiting.find((candidate) => slotOf(candidate) === Number(rider));
      if (ref === undefined) throw new Error(`Rider ${String(rider)} is not waiting at a stop.`);
      unwrap(wasm.reroute(ref, stops.ref(stop)));
    },
    transferPoints: () => stopIds(wasm.transferPoints()).sort((a, b) => a - b),
    reachableStopsFrom: (stop: bigint) =>
      stopIds(wasm.reachableStopsFrom(stops.ref(stop))).sort((a, b) => a - b),
    lineForElevator: (car: bigint) => wasm.lineForElevator(cars.ref(car)),
    addStop: (line: bigint, name: string, position: number) =>
      stops.add(BigInt(unwrap(wasm.addStop(line, name, position)).value)),
    addStopToLine(stop: bigint, line: bigint): void {
      unwrap(wasm.addStopToLine(stops.ref(stop), line));
    },
    assignLineToGroup: (line: bigint, group: number) =>
      unwrap(wasm.assignLineToGroup(line, group)).value,
    reassignElevatorToLine(car: bigint, line: bigint): void {
      unwrap(wasm.reassignElevatorToLine(cars.ref(car), line));
    },
  };

  const notify = (event: PlayerEvent): void => {
    for (const handler of handlers.get(event.kind) ?? []) handler(event);
  };

  const deliver = (): EventDto[] => {
    const events = wasm.drainEvents();
    if (handlers.size > 0) events.map(translate).forEach(notify);
    return events;
  };

  return {
    simFor(unlockedApi) {
      const gate = ([name, method]: [string, PlayerMethod]): [string, PlayerMethod] => {
        if (unlockedApi === null || unlockedApi.includes(name)) return [name, method];
        const locked = (): never => {
          const unlocked = [...unlockedApi].sort().join(", ") || "(none)";
          throw new Error(`sim.${name} is locked at this stage. Unlocked methods: ${unlocked}.`);
        };
        return [name, locked];
      };
      return Object.fromEntries(Object.entries(methods).map(gate));
    },
    stopRef: (id) => stops.ref(id),
    notify,
    step() {
      if (hasRank) {
        for (const car of cars.refs()) {
          directions.set(car, DIRECTION_SIGN[wasm.elevatorDirection(car) ?? ""] ?? 0);
        }
      }
      // Before the tick, because a rider at an open car boards in it.
      const spawned = deliver();
      wasm.stepMany(1);
      if (rankFailure !== null) throw rankFailure.cause;
      return [...spawned, ...deliver()];
    },
  };
}
