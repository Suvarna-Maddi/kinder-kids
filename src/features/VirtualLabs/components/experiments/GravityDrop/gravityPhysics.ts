// gravityPhysics.ts
// Deterministic falling-body physics for "Gravity & Falling Objects: Feather vs Bowl".
//
// Model (1-D vertical, y = height above the chamber floor, v = vertical velocity, + is up):
//   a = -g - (½ ρ Cd A / m) · v·|v|
// - Gravity:  F_g = m·g (downward), g = 9.81 m/s²
// - Drag:     F_d = ½ ρ Cd A v² (opposes motion). ρ = 0 in a vacuum -> pure free fall.
// Integration: classic RK4 with a FIXED timestep (1/240 s) driven by an accumulator, so results
// are identical every run regardless of frame rate, pause/resume or slow motion.
// Landing time and impact speed are linearly interpolated inside the final step.

export const G = 9.81; // m/s²
export const SEA_LEVEL_AIR_DENSITY = 1.225; // kg/m³
export const FIXED_DT = 1 / 240; // s
const SAMPLE_INTERVAL = 1 / 60; // graph sampling (s)
const STROBE_INTERVAL = 0.1; // stroboscopic marker spacing (s)
const REST_SPEED = 0.12; // bounce speed below which an object comes to rest (m/s)

export type ObjectId = "feather" | "bowl";
export const OBJECT_IDS: ObjectId[] = ["feather", "bowl"];

export interface BodySpec {
  id: ObjectId;
  name: string;
  mass: number; // kg
  area: number; // m² (frontal area facing the airflow)
  cd: number; // drag coefficient
  restitution: number; // bounce coefficient on the steel base plate
  color: string;
}

export const BODY_SPECS: Record<ObjectId, BodySpec> = {
  // A large goose/pigeon flight feather: ~0.5 g, broad vane -> terminal velocity ≈ 1 m/s
  feather: {
    id: "feather",
    name: "Feather",
    mass: 0.0005,
    area: 0.006,
    cd: 1.3,
    restitution: 0,
    color: "#e11d48",
  },
  // A small stainless-steel mixing bowl: 350 g, Ø18 cm -> terminal velocity ≈ 15 m/s
  bowl: {
    id: "bowl",
    name: "Metal Bowl",
    mass: 0.35,
    area: Math.PI * 0.09 * 0.09,
    cd: 1.0,
    restitution: 0.18,
    color: "#2563eb",
  },
};

export type BodyStatus = "ready" | "falling" | "landed";

export interface Sample {
  t: number;
  h: number;
  v: number; // downward speed (positive while falling) for friendlier graphs
}

export interface StrobePoint {
  t: number;
  y: number;
}

export interface BodyState {
  id: ObjectId;
  active: boolean;
  y: number;
  v: number;
  a: number;
  dragForce: number; // N (magnitude)
  status: BodyStatus;
  resting: boolean; // fully settled after any bounce
  landTime: number | null;
  impactSpeed: number;
  samples: Sample[];
  strobe: StrobePoint[];
}

/** Terminal velocity v_t = √(2mg / ρCdA). Infinity in a vacuum. */
export function terminalVelocity(spec: BodySpec, airDensity: number): number {
  if (airDensity <= 0) return Infinity;
  return Math.sqrt((2 * spec.mass * G) / (airDensity * spec.cd * spec.area));
}

/** Exact free-fall time t = √(2h/g). */
export function vacuumFallTime(height: number): number {
  return Math.sqrt((2 * height) / G);
}

function makeBody(id: ObjectId, active: boolean, height: number): BodyState {
  return {
    id,
    active,
    y: height,
    v: 0,
    a: 0,
    dragForce: 0,
    status: "ready",
    resting: !active,
    landTime: null,
    impactSpeed: 0,
    samples: [],
    strobe: [],
  };
}

export class FallSimulation {
  t = 0;
  running = false;
  finished = false;
  dropHeight: number;
  airDensity = SEA_LEVEL_AIR_DENSITY;
  bodies: Record<ObjectId, BodyState>;
  /** Increments on every configure() so observers can detect resets. */
  version = 0;

  private accumulator = 0;
  private nextSample = 0;
  private nextStrobe = 0;

  constructor(dropHeight = 5) {
    this.dropHeight = dropHeight;
    this.bodies = {
      feather: makeBody("feather", true, dropHeight),
      bowl: makeBody("bowl", true, dropHeight),
    };
  }

  /** Reset to the start position at the given height with the given objects loaded. */
  configure(dropHeight: number, active: Record<ObjectId, boolean>) {
    this.dropHeight = dropHeight;
    this.t = 0;
    this.running = false;
    this.finished = false;
    this.accumulator = 0;
    this.nextSample = 0;
    this.nextStrobe = 0;
    this.bodies = {
      feather: makeBody("feather", active.feather, dropHeight),
      bowl: makeBody("bowl", active.bowl, dropHeight),
    };
    this.version++;
  }

  start() {
    const anyActive = OBJECT_IDS.some((id) => this.bodies[id].active);
    if (!anyActive || this.running || this.finished) return false;
    OBJECT_IDS.forEach((id) => {
      const b = this.bodies[id];
      if (b.active) {
        b.status = "falling";
        b.a = -G;
      }
    });
    this.running = true;
    this.recordSample();
    this.recordStrobe();
    return true;
  }

  /** Advance by real elapsed time (already multiplied by any slow-motion factor). */
  advance(dt: number) {
    if (!this.running) return;
    this.accumulator += Math.min(dt, 0.1); // clamp to avoid spiral-of-death after tab switches
    while (this.accumulator >= FIXED_DT && this.running) {
      this.step(FIXED_DT);
      this.accumulator -= FIXED_DT;
    }
  }

  private accel(spec: BodySpec, v: number): number {
    const k = (0.5 * this.airDensity * spec.cd * spec.area) / spec.mass;
    return -G - k * v * Math.abs(v);
  }

  private step(dt: number) {
    const tPrev = this.t;

    OBJECT_IDS.forEach((id) => {
      const b = this.bodies[id];
      if (!b.active || b.resting) return;
      const spec = BODY_SPECS[id];

      if (b.status === "falling") {
        // RK4 on (y, v)
        const y0 = b.y;
        const v0 = b.v;
        const k1v = this.accel(spec, v0);
        const k1y = v0;
        const k2v = this.accel(spec, v0 + 0.5 * dt * k1v);
        const k2y = v0 + 0.5 * dt * k1v;
        const k3v = this.accel(spec, v0 + 0.5 * dt * k2v);
        const k3y = v0 + 0.5 * dt * k2v;
        const k4v = this.accel(spec, v0 + dt * k3v);
        const k4y = v0 + dt * k3v;
        const y1 = y0 + (dt / 6) * (k1y + 2 * k2y + 2 * k3y + k4y);
        const v1 = v0 + (dt / 6) * (k1v + 2 * k2v + 2 * k3v + k4v);

        if (y1 <= 0) {
          // Interpolate the exact instant of first contact inside this step
          const f = y0 / (y0 - y1);
          b.landTime = tPrev + f * dt;
          b.impactSpeed = Math.abs(v0 + f * (v1 - v0));
          b.status = "landed";
          b.y = 0;
          b.dragForce = 0;
          b.a = 0;
          const rebound = b.impactSpeed * spec.restitution;
          if (rebound > REST_SPEED) {
            b.v = rebound; // small bounce off the base plate
          } else {
            b.v = 0;
            b.resting = true;
          }
        } else {
          b.y = y1;
          b.v = v1;
          b.a = this.accel(spec, v1);
          b.dragForce = 0.5 * this.airDensity * spec.cd * spec.area * v1 * v1;
        }
      } else if (b.status === "landed") {
        // Post-impact bounce / settle (gravity only; drag negligible at these tiny speeds)
        const v1 = b.v - G * dt;
        const y1 = b.y + b.v * dt - 0.5 * G * dt * dt;
        if (y1 <= 0) {
          const rebound = Math.abs(v1) * spec.restitution;
          b.y = 0;
          if (rebound > REST_SPEED) {
            b.v = rebound;
          } else {
            b.v = 0;
            b.resting = true;
          }
        } else {
          b.y = y1;
          b.v = v1;
        }
      }
    });

    this.t += dt;

    if (this.t >= this.nextSample) this.recordSample();
    if (this.t >= this.nextStrobe) this.recordStrobe();

    const allDone = OBJECT_IDS.every((id) => {
      const b = this.bodies[id];
      return !b.active || b.resting;
    });
    if (allDone) {
      this.recordSample();
      this.running = false;
      this.finished = true;
    }
  }

  private recordSample() {
    OBJECT_IDS.forEach((id) => {
      const b = this.bodies[id];
      if (!b.active) return;
      b.samples.push({
        t: this.t,
        h: Math.max(0, b.y),
        v: b.status === "falling" ? -b.v : 0,
      });
    });
    this.nextSample = this.t + SAMPLE_INTERVAL;
  }

  private recordStrobe() {
    OBJECT_IDS.forEach((id) => {
      const b = this.bodies[id];
      if (!b.active || b.status !== "falling") return;
      b.strobe.push({ t: this.t, y: b.y });
    });
    this.nextStrobe = this.t + STROBE_INTERVAL;
  }
}
