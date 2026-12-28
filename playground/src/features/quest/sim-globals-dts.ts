/**
 * Ambient declaration of the `sim` global the player's controller
 * runs against, fed to Monaco's TypeScript service via `addExtraLib`.
 *
 * Without this, every `sim.foo(...)` call in the editor flags as
 * "Cannot find name 'sim'", drowning the whole file in red squigglies
 * and breaking IntelliSense / autocomplete on the only API the
 * curriculum is teaching.
 *
 * The declaration lists every method in the `sim.*` surface — even
 * ones that aren't unlocked at the current stage. Stage-level
 * gating happens in the worker's player API at runtime; the editor
 * doesn't try to mirror that, both because re-deriving extra-libs
 * per stage swap would churn Monaco's TS service and because the
 * "method exists but is locked here" error is more useful surfaced
 * at run time (the failHint can name what to try) than as a static
 * unknown-name squiggle.
 */

export const SIM_GLOBALS_DTS = `// Quest curriculum — sim global declaration.
// Loaded into Monaco's TypeScript service so the editor knows about
// the methods the player can call on the elevator-core wasm sim.

/** Number of a car or a stop, such as 0n. A line ref comes from lineForElevator. */
declare type Ref = bigint;

declare type StrategyName = "scan" | "look" | "nearest" | "etd" | "destination" | "rsr";
declare type ServiceMode = "normal" | "manual" | "out-of-service";
declare type Direction = "up" | "down";

/** Pending hall call at a floor. */
declare interface HallCall {
  readonly stop: number;
  readonly direction: Direction;
}

/**
 * Per-(car, stop) context the rank function receives.
 *
 * \`carDirection\` is the car's signed sweep direction:
 * \`+1\` heading up, \`-1\` heading down, \`0\` idle. It's an
 * integer rather than the \`HallCall\` "up" / "down" string union
 * because the rank function typically multiplies it (e.g. against
 * \`stopPosition - carPosition\`) for direction-aware costs.
 */
declare interface RankCtx {
  readonly car: Ref;
  readonly carPosition: number;
  readonly carDirection: -1 | 0 | 1;
  readonly stop: Ref;
  readonly stopPosition: number;
}

/** Lower returned cost wins; \`null\` excludes the pair from assignment. */
declare type RankFn = (ctx: RankCtx) => number | null;

/**
 * An event of the sim, or one that the stage sends, such as "fire-alarm".
 * The wasm package has no type for the second kind, so the fields are loose.
 * \`stop\`, \`elevator\` and \`rider\` are plain numbers: wrap them in
 * \`BigInt()\` to pass them to a method.
 */
declare interface PlayerEvent {
  readonly kind: string;
  readonly tick: number;
  readonly [key: string]: any;
}

declare const sim: {
  /** Append a stop to the back of the car's destination queue. */
  pushDestination(carRef: Ref, stopRef: Ref): void;
  /** Pending hall calls — riders waiting at floors. */
  hallCalls(): readonly HallCall[];
  /** Stop ids the riders inside the car have pressed. */
  carCalls(carRef: Ref): readonly number[];
  /** Take the events that fired before your code ran. Use onEvent for later events. */
  drainEvents(): readonly PlayerEvent[];
  /** Run a handler for each event of a kind, such as "hall-button-pressed". */
  onEvent(kind: string, handler: (event: PlayerEvent) => void): void;
  /** Swap to a built-in dispatch strategy. */
  setStrategy(name: StrategyName): boolean;
  /** Register a JS rank function as the dispatcher. */
  setStrategyJs(name: string, rank: RankFn): boolean;
  /** Switch a car between normal / manual / out-of-service. */
  setServiceMode(carRef: Ref, mode: ServiceMode): void;
  /** Drive a manual-mode car directly. Positive is up, negative is down. */
  setTargetVelocity(carRef: Ref, vMps: number): void;
  /** Hold the car's doors open for extra ticks. If the doors are not open, the hold waits until they are next fully open. */
  holdDoor(carRef: Ref, ticks: number): void;
  /** Cancel the holds that were made before this call. Open doors then close after at most their normal open time. */
  cancelDoorHold(carRef: Ref): void;
  /** Brake a manual-mode car at once, also between two floors. */
  emergencyStop(carRef: Ref): void;
  /** Canonical route between two stops. First entry is origin, last is destination. */
  shortestRoute(originStop: Ref, destStop: Ref): readonly number[];
  /** Send a rider who waits at a stop to a new destination. */
  reroute(riderRef: Ref, newDestStop: Ref): void;
  /** Stops that bridge two lines. */
  transferPoints(): readonly number[];
  /** Every stop that a rider can reach, transfers included. */
  reachableStopsFrom(stop: Ref): readonly number[];
  /** The line that a car runs on. */
  lineForElevator(carRef: Ref): Ref;
  /** Create a new stop on a line. Returns the new stop's id. */
  addStop(lineRef: Ref, name: string, position: number): Ref;
  /** Bind an existing stop to one more line. */
  addStopToLine(stopRef: Ref, lineRef: Ref): void;
  /** Put a line under a group's dispatcher. Returns the group that had it before. */
  assignLineToGroup(lineRef: Ref, groupId: number): number;
  /** Move a car to a different line. */
  reassignElevatorToLine(carRef: Ref, lineRef: Ref): void;
};
`;
