import { useEffect, useEffectEvent, useRef, useState, type RefObject } from "react";
import { Html } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import type { RapierRigidBody } from "@react-three/rapier";
import { MathUtils, type Group, type Vector3 } from "three";

const key = "badge-guide-seen";
const motion = "(prefers-reduced-motion: reduce)";

interface GuideProps {
  badge: RefObject<RapierRigidBody>;
  target: RefObject<Vector3>;
  beginDrag: (body: RapierRigidBody) => void;
  release: () => void;
  settle: () => void;
  flip: (direction: -1 | 1) => void;
  interrupt: () => void;
}

function shouldPlay() {
  if (window.matchMedia(motion).matches) return false;
  try {
    return !localStorage.getItem(key);
  } catch {
    return false;
  }
}

export default function GhostHand(props: GuideProps) {
  const [visible, setVisible] = useState(shouldPlay);
  return visible ? <Demo {...props} dismiss={() => setVisible(false)} /> : null;
}

function Demo({
  badge, target, beginDrag, release, settle, flip, interrupt, dismiss,
}: GuideProps & { dismiss: () => void }) {
  const point = useRef<Group>(null);
  const hand = useRef<SVGSVGElement>(null);
  const ring = useRef<SVGCircleElement>(null);
  const elapsed = useRef(0);
  const stopped = useRef(false);

  function stop() {
    if (stopped.current) return;
    stopped.current = true;
    if (hand.current) hand.current.style.opacity = "0";
    interrupt();
    try {
      localStorage.setItem(key, "true");
    } catch {
      // Storage may become unavailable during playback.
    }
    dismiss();
  }

  const cancel = useEffectEvent(stop);
  useEffect(() => {
    const preference = window.matchMedia(motion);
    const onInput = () => cancel();
    window.addEventListener("pointerdown", onInput, true);
    window.addEventListener("wheel", onInput, { capture: true, passive: true });
    preference.addEventListener("change", onInput);
    return () => {
      window.removeEventListener("pointerdown", onInput, true);
      window.removeEventListener("wheel", onInput, true);
      preference.removeEventListener("change", onInput);
    };
  }, []);

  // Run just before the badge controller so both use the same physics frame.
  useFrame(({ viewport }, delta) => {
    const body = badge.current;
    const svg = hand.current;
    if (stopped.current || document.hidden || !body || !svg || !point.current || !ring.current) return;
    const previous = elapsed.current;
    const t = elapsed.current += Math.min(delta, 0.08);
    const crossed = (at: number) => previous < at && t >= at;
    const ease = (a: number, b: number) => MathUtils.smoothstep(t, a, b);
    const reach = Math.min(1.35, viewport.width * 0.19);

    if (crossed(3)) beginDrag(body);
    if (t >= 3 && t < 4.7) {
      const lift = ease(3, 4.5);
      target.current.set(-reach * lift, 1.65 * lift, 0);
    }
    if (crossed(4.7)) release();
    if (crossed(7.35)) settle();
    if (crossed(7.62)) flip(1);
    if (crossed(10.32)) flip(-1);
    if (t >= 11.8) return stop();

    // The fingertip follows the body during the lift, then moves to the edge.
    const p = body.translation();
    const approach = 1 - ease(2, 2.9);
    const edge = Math.min(1.14, viewport.width * 0.29);
    const travel = ease(4.7, 6.95);
    const side = 1 - 2 * ease(8.35, 9.85);
    const x = t < 4.7 ? p.x + approach * edge : MathUtils.lerp(-reach, edge * side, travel);
    const y = t < 4.7 ? p.y - approach * 0.7 : 1.65 - 1.15 * travel + 0.95 * ease(7.7, 8.45) * (1 - ease(9.2, 9.9));
    point.current.position.set(x, y, 0.1);

    const sinceTap = t - (t < 7.62 ? 7.35 : t < 10.05 ? 7.62 : t < 10.32 ? 10.05 : 10.32);
    const pulse = sinceTap < 0 ? 0 : Math.max(0, 1 - sinceTap / 0.26);
    ring.current.setAttribute("r", String(5 + 18 * (1 - pulse)));
    ring.current.style.opacity = String(pulse);
    const hold = ease(2.82, 3) * (1 - ease(4.7, 4.91));
    svg.style.transform = "scale(" + (1 - 0.14 * hold - 0.2 * pulse) + ")";
    svg.style.opacity = String(ease(2, 2.55) * (1 - ease(11, 11.8)));
  }, -0.1);

  return (
    <group ref={point}>
      <Html style={{ pointerEvents: "none", userSelect: "none" }}>
        <svg ref={hand} aria-hidden="true" viewBox="-26 -26 72 86"
          style={{
            position: "absolute", width: "clamp(62px, 9vmin, 88px)",
            height: "auto", translate: "-36.11% -30.23%", transformOrigin: "36.11% 30.23%",
            opacity: 0, filter: "drop-shadow(0 2px 5px #7442ce)",
          }}
          stroke="white" strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
          <circle ref={ring} fill="none" />
          <path fill="rgba(114,83,185,0.62)" d="M-4 26V1a4 4 0 0 1 8 0v16-4a4 4 0 0 1 8 0v5-3a4 4 0 0 1 8 0v5-2a4 4 0 0 1 8 0v12c0 7-5 11-5 17H3c0-5-5-8-8-12l-9-12c-3-5 2-9 6-5l4 5Z" />
        </svg>
      </Html>
    </group>
  );
}
