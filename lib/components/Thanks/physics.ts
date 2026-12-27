import { gsap } from "gsap";

export type BodyInit = {
  x: number;
  y: number;
  rotation: number;
};

type Body = {
  el: SVGGElement;
  tile: SVGGElement;
  x: number;
  y: number;
  vx: number;
  vy: number;
  rotation: number;
  vr: number;
  sleeping: boolean;
  hasMoved: boolean;
  grounded: boolean;
  wasAboveShelf: boolean;
};

type PhysicsConfig = {
  svg: SVGSVGElement;
  badges: SVGGElement[];
  tiles: SVGGElement[];
  letters: SVGGElement[];
  initial: BodyInit[];
  tileWidth: number;
  narrow: boolean;
};

const VIEWBOX_WIDTH = 1200;
const SUB_DT = 1 / 120;
const MAX_FRAME_DT = 0.032;
const BOUNCE = 0.45;
const WALL_BOUNCE = 0.55;
const TILE_BOUNCE = 0.35;
const MAX_THROW_SPEED = 1900;
const TILE_HEIGHT = 56;

/**
 * Interactive 2D drag, throw, gravity, shelf/floor bounce, and grounded
 * tile-stacking sandbox activated after the Thanks drop animation completes.
 */
export function createThanksPhysics({
  svg,
  badges,
  tiles,
  letters,
  initial,
  tileWidth,
  narrow,
}: PhysicsConfig) {
  const scale = narrow ? 1.9 : 1;
  const gravity = narrow ? 2300 : 1950;
  const hw = (tileWidth / 2) * scale;
  const hh = (TILE_HEIGHT / 2) * scale;
  const minLeft = hw + 10;
  const maxRight = VIEWBOX_WIDTH - hw - 10;
  const dragCeiling = narrow ? -120 : -80;
  const flightCeiling = narrow ? -140 : -95;
  const shelfY = narrow ? 450 : 372;
  const floorY = narrow ? 802 : 558;
  const shelfMinX = 68;
  const shelfMaxX = 1132;

  const bodies: Body[] = badges.map((el, i) => ({
    el,
    tile: tiles[i],
    x: initial[i].x,
    y: initial[i].y,
    vx: 0,
    vy: 0,
    rotation: initial[i].rotation,
    vr: 0,
    sleeping: true,
    hasMoved: false,
    grounded: true,
    wasAboveShelf: initial[i].y <= shelfY + 46,
  }));

  let enabled = false;
  let rafId = 0;
  let lastTime = 0;
  let dragIdx = -1;
  let activePointerId = -1;
  let grabOffsetX = 0;
  let grabOffsetY = 0;
  let lastMoveTime = 0;
  let smoothVx = 0;
  let smoothVy = 0;

  const toSvgPoint = (clientX: number, clientY: number) => {
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: 0, y: 0 };
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const mapped = pt.matrixTransform(ctm.inverse());
    return { x: mapped.x, y: mapped.y };
  };

  const nudgeLetter = (x: number) => {
    if (!letters.length) return;
    const idx = Math.max(
      0,
      Math.min(letters.length - 1, Math.floor(((x - shelfMinX) / (shelfMaxX - shelfMinX)) * letters.length))
    );
    const letterEl = letters[idx];
    if (!letterEl) return;
    gsap.killTweensOf(letterEl, "y");
    gsap.fromTo(letterEl, { y: 0 }, { y: 4, duration: 0.07, yoyo: true, repeat: 1, ease: "power1.out" });
  };

  /** Propagates grounded support upward from floor, THANKS shelf, and resting stacks. */
  const updateGrounded = () => {
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      if (i === dragIdx) {
        b.grounded = false;
        continue;
      }
      if (!b.hasMoved && b.sleeping) {
        b.grounded = true;
        continue;
      }
      const onShelf = Math.abs(b.y - shelfY) <= 2.5 && b.x >= shelfMinX && b.x <= shelfMaxX && Math.abs(b.vy) < 45;
      const onFloor = Math.abs(b.y - floorY) <= 2.5 && Math.abs(b.vy) < 45;
      b.grounded = onShelf || onFloor;
    }

    for (let pass = 0; pass < bodies.length; pass++) {
      let changed = false;
      for (let i = 0; i < bodies.length; i++) {
        const b = bodies[i];
        if (b.grounded || i === dragIdx || Math.abs(b.vy) >= 45) continue;
        for (let j = 0; j < bodies.length; j++) {
          if (i === j) continue;
          const other = bodies[j];
          if (
            other.grounded &&
            other.y > b.y &&
            other.y - b.y <= hh * 2.05 &&
            Math.abs(other.x - b.x) < hw * 1.9
          ) {
            b.grounded = true;
            changed = true;
            break;
          }
        }
      }
      if (!changed) break;
    }
  };

  /** Resolves rounded-box overlap between two tiles, only supporting when bot is grounded. */
  const resolvePair = (a: Body, b: Body, aDragged: boolean, bDragged: boolean, dragVel: { vx: number; vy: number }) => {
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const minX = hw * 1.9;
    const minY = hh * 1.82;
    const overlapX = minX - Math.abs(dx);
    const overlapY = minY - Math.abs(dy);
    if (overlapX <= 0 || overlapY <= 0) return;

    if (aDragged) {
      if (overlapX < overlapY) {
        const sx = dx >= 0 ? 1 : -1;
        b.x += sx * overlapX;
        b.vx = dragVel.vx * 0.65 + sx * 120;
      } else {
        const sy = dy >= 0 ? 1 : -1;
        b.y += sy * overlapY;
        b.vy = dragVel.vy * 0.65 + sy * 120;
      }
      b.vr += (dx >= 0 ? 1 : -1) * 40;
      b.sleeping = false;
      b.hasMoved = true;
      return;
    }

    if (bDragged) {
      if (overlapX < overlapY) {
        const sx = dx >= 0 ? -1 : 1;
        a.x += sx * overlapX;
        a.vx = dragVel.vx * 0.65 + sx * 120;
      } else {
        const sy = dy >= 0 ? -1 : 1;
        a.y += sy * overlapY;
        a.vy = dragVel.vy * 0.65 + sy * 120;
      }
      a.vr += (dx >= 0 ? -1 : 1) * 40;
      a.sleeping = false;
      a.hasMoved = true;
      return;
    }

    const relVx = b.vx - a.vx;
    const relVy = b.vy - a.vy;

    if (overlapY <= overlapX) {
      const top = a.y <= b.y ? a : b;
      const bot = top === a ? b : a;
      const botSolid = bot.sleeping || bot.grounded;
      const push = botSolid ? overlapY : overlapY * 0.5;
      top.y -= push;
      if (!botSolid) bot.y += overlapY * 0.5;

      const closingVy = top.vy - bot.vy;
      if (closingVy > 0) {
        if (botSolid) {
          top.vy = closingVy > 85 ? -closingVy * TILE_BOUNCE : 0;
          top.vx *= 0.86;
          top.rotation += (Math.max(-8, Math.min(8, top.rotation * 0.4)) - top.rotation) * 0.35;
          top.vr *= 0.5;
          if (closingVy > 240 && bot.sleeping) {
            bot.sleeping = false;
            bot.hasMoved = true;
            bot.vx += top.vx * 0.25;
          }
        } else {
          const impulse = (1 + TILE_BOUNCE) * closingVy * 0.5;
          top.vy -= impulse;
          bot.vy += impulse;
        }
      } else if (botSolid) {
        top.vy = Math.min(top.vy, 0);
        top.vx *= 0.88;
      }
      top.hasMoved = true;
      return;
    }

    const sx = dx >= 0 ? 1 : -1;
    a.x -= sx * overlapX * 0.5;
    b.x += sx * overlapX * 0.5;
    const relNormal = relVx * sx;
    if (relNormal < 0) {
      const impulse = -(1 + TILE_BOUNCE) * relNormal * 0.5;
      a.vx -= impulse * sx;
      b.vx += impulse * sx;
      a.vr += relVy * 0.05;
      b.vr -= relVy * 0.05;
    }
    a.sleeping = false;
    b.sleeping = false;
    a.hasMoved = true;
    b.hasMoved = true;
  };

  const simulateSubStep = (dt: number, dragVel: { vx: number; vy: number }) => {
    const airDamping = Math.pow(0.985, dt * 60);
    const spinDamping = Math.pow(0.95, dt * 60);
    const groundFriction = Math.pow(0.84, dt * 60);

    updateGrounded();

    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      if (i === dragIdx) continue;
      if (b.sleeping) {
        if (!b.hasMoved || b.grounded) continue;
        b.sleeping = false;
      }

      const prevY = b.y;
      b.vy += gravity * dt;
      b.vx *= airDamping;
      b.vy *= airDamping;
      b.vr *= spinDamping;

      b.x += b.vx * dt;
      b.y += b.vy * dt;
      b.rotation += b.vr * dt;

      if (b.x < minLeft) {
        b.x = minLeft;
        b.vx = Math.abs(b.vx) * WALL_BOUNCE;
        b.vr = b.vy * 0.04;
      } else if (b.x > maxRight) {
        b.x = maxRight;
        b.vx = -Math.abs(b.vx) * WALL_BOUNCE;
        b.vr = -b.vy * 0.04;
      }

      if (b.y < flightCeiling) {
        b.y = flightCeiling;
        b.vy = Math.abs(b.vy) * 0.45;
      }

      const inLetterSpan = b.x >= shelfMinX && b.x <= shelfMaxX;
      if (b.wasAboveShelf && inLetterSpan && prevY <= shelfY + 46 && b.y >= shelfY && b.vy >= 0) {
        const impact = b.vy;
        b.y = shelfY;
        b.vy = impact > 70 ? -impact * BOUNCE : 0;
        b.vx *= groundFriction;
        b.rotation += (Math.max(-10, Math.min(10, b.rotation * 0.5)) - b.rotation) * 0.35;
        b.vr = b.vx * 0.04;
        if (impact > 220) nudgeLetter(b.x);
      } else if (b.y >= floorY) {
        const impact = Math.max(0, b.vy);
        b.y = floorY;
        b.vy = impact > 70 ? -impact * BOUNCE : 0;
        b.vx *= groundFriction;
        b.rotation += (Math.max(-12, Math.min(12, b.rotation * 0.5)) - b.rotation) * 0.35;
        b.vr = b.vx * 0.04;
      }

      b.wasAboveShelf = b.y <= shelfY + 46;
    }

    for (let i = 0; i < bodies.length; i++) {
      for (let j = i + 1; j < bodies.length; j++) {
        if (bodies[i].sleeping && bodies[j].sleeping && dragIdx !== i && dragIdx !== j) continue;
        resolvePair(bodies[i], bodies[j], dragIdx === i, dragIdx === j, dragVel);
      }
    }

    updateGrounded();

    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      if (i === dragIdx || b.sleeping) continue;
      if (b.grounded && Math.abs(b.vx) < 14 && Math.abs(b.vy) < 28 && Math.abs(b.vr) < 8) {
        b.vx = 0;
        b.vy = 0;
        b.vr = 0;
        b.sleeping = true;
      }
    }
  };

  const applyBodyTransform = (b: Body) => {
    gsap.set(b.el, { x: b.x, y: b.y });
    gsap.set(b.tile, { rotation: b.rotation, transformOrigin: "50% 50%" });
  };

  const step = (now: number) => {
    rafId = 0;
    if (!enabled) return;

    const frameDt = lastTime ? Math.min(MAX_FRAME_DT, (now - lastTime) / 1000) : SUB_DT;
    lastTime = now;

    const dragVel = dragIdx !== -1 ? { vx: smoothVx, vy: smoothVy } : { vx: 0, vy: 0 };
    const subSteps = Math.max(1, Math.min(4, Math.ceil(frameDt / SUB_DT)));
    const stepDt = frameDt / subSteps;

    for (let s = 0; s < subSteps; s++) {
      simulateSubStep(stepDt, dragVel);
    }

    let anyAwake = dragIdx !== -1;
    for (let i = 0; i < bodies.length; i++) {
      const b = bodies[i];
      if (!b.sleeping || i === dragIdx) anyAwake = true;
      applyBodyTransform(b);
    }

    if (anyAwake) {
      rafId = requestAnimationFrame(step);
    } else {
      lastTime = 0;
    }
  };

  const ensureRunning = () => {
    if (!rafId && enabled) {
      lastTime = 0;
      rafId = requestAnimationFrame(step);
    }
  };

  const setCursor = (grabbingIndex = -1) => {
    badges.forEach((el, i) => {
      el.style.cursor = !enabled ? "default" : i === grabbingIndex ? "grabbing" : "grab";
      el.style.pointerEvents = enabled ? "auto" : "none";
      el.style.touchAction = enabled ? "none" : "auto";
    });
  };

  const onPointerDown = (index: number, e: PointerEvent) => {
    if (!enabled || (e.button !== 0 && e.pointerType === "mouse")) return;
    e.preventDefault();
    const b = bodies[index];
    const pt = toSvgPoint(e.clientX, e.clientY);

    dragIdx = index;
    activePointerId = e.pointerId;
    grabOffsetX = b.x - pt.x;
    grabOffsetY = b.y - pt.y;
    lastMoveTime = performance.now();
    smoothVx = 0;
    smoothVy = 0;
    b.vx = 0;
    b.vy = 0;
    b.vr = 0;
    b.sleeping = false;
    b.grounded = false;
    b.hasMoved = true;

    b.el.setPointerCapture(e.pointerId);
    gsap.set(b.tile, { scale: 1.07, transformOrigin: "50% 50%" });
    setCursor(index);
    ensureRunning();
  };

  const onPointerMove = (e: PointerEvent) => {
    if (!enabled || dragIdx === -1 || e.pointerId !== activePointerId) return;
    const b = bodies[dragIdx];
    const pt = toSvgPoint(e.clientX, e.clientY);
    const nextX = Math.max(minLeft, Math.min(maxRight, pt.x + grabOffsetX));
    const nextY = Math.max(dragCeiling, Math.min(floorY, pt.y + grabOffsetY));
    const now = performance.now();
    const dt = (now - lastMoveTime) / 1000;

    if (dt > 0.001) {
      const instVx = Math.max(-MAX_THROW_SPEED, Math.min(MAX_THROW_SPEED, (nextX - b.x) / dt));
      const instVy = Math.max(-MAX_THROW_SPEED, Math.min(MAX_THROW_SPEED, (nextY - b.y) / dt));
      smoothVx = smoothVx * 0.45 + instVx * 0.55;
      smoothVy = smoothVy * 0.45 + instVy * 0.55;
      lastMoveTime = now;
    }

    b.x = nextX;
    b.y = nextY;
    b.rotation = Math.max(-16, Math.min(16, smoothVx * 0.012));
    b.wasAboveShelf = b.y <= shelfY + 46;
    applyBodyTransform(b);
  };

  const releaseDrag = (e: PointerEvent) => {
    if (dragIdx === -1 || e.pointerId !== activePointerId) return;
    const b = bodies[dragIdx];
    if (b.el.hasPointerCapture(e.pointerId)) {
      b.el.releasePointerCapture(e.pointerId);
    }

    const pauseMs = performance.now() - lastMoveTime;
    const decay = Math.max(0, 1 - pauseMs / 95);
    b.vx = smoothVx * decay;
    b.vy = smoothVy * decay;
    b.vr = Math.max(-180, Math.min(180, b.vx * 0.08));
    b.sleeping = false;
    b.grounded = false;
    gsap.set(b.tile, { scale: 1, transformOrigin: "50% 50%" });

    dragIdx = -1;
    activePointerId = -1;
    smoothVx = 0;
    smoothVy = 0;
    setCursor();
    ensureRunning();
  };

  const downHandlers = badges.map((el, i) => {
    const fn = (e: PointerEvent) => onPointerDown(i, e);
    el.addEventListener("pointerdown", fn);
    return { el, fn };
  });

  window.addEventListener("pointermove", onPointerMove);
  window.addEventListener("pointerup", releaseDrag);
  window.addEventListener("pointercancel", releaseDrag);

  setCursor();

  return {
    enable() {
      enabled = true;
      bodies.forEach((b, i) => {
        b.x = initial[i].x;
        b.y = initial[i].y;
        b.vx = 0;
        b.vy = 0;
        b.vr = 0;
        b.rotation = initial[i].rotation;
        b.sleeping = true;
        b.hasMoved = false;
        b.grounded = true;
        b.wasAboveShelf = b.y <= shelfY + 46;
        gsap.set(b.tile, { scale: 1, transformOrigin: "50% 50%" });
      });
      setCursor();
    },
    disable() {
      enabled = false;
      dragIdx = -1;
      activePointerId = -1;
      smoothVx = 0;
      smoothVy = 0;
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
      tiles.forEach((tile) => gsap.set(tile, { scale: 1, transformOrigin: "50% 50%" }));
      setCursor();
    },
    destroy() {
      this.disable();
      downHandlers.forEach(({ el, fn }) => el.removeEventListener("pointerdown", fn));
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerup", releaseDrag);
      window.removeEventListener("pointercancel", releaseDrag);
    },
  };
}
