import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";
import {
  RigidBody,
  BallCollider,
  CuboidCollider,
  useRopeJoint,
  useSphericalJoint,
  useRapier,
} from "@react-three/rapier";
import type { RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";

import GhostHand from "./GhostHand";
import BadgeCard from "./BadgeCard";
import BadgeLanyard from "./BadgeLanyard";

interface BadgePhysicsProps {
  front: string;
  back: string;
}

const LANYARD_LENGTH = 4;
const ATTACHMENT_Y = 3.1;
const ANCHOR_Y = ATTACHMENT_Y + LANYARD_LENGTH;
const SEGMENT_LENGTH = LANYARD_LENGTH / 3;

const DRAG_THRESHOLD = 5;
const DOUBLE_CLICK_MS = 350;
const DOUBLE_CLICK_DISTANCE = 24;
const FLIP_DURATION = 0.65;
const MAX_RELEASE_VELOCITY = 3.5;
const ZERO = { x: 0, y: 0, z: 0 };
const IDENTITY = { x: 0, y: 0, z: 0, w: 1 };

type Mode = "stable" | "dragging" | "swinging" | "flipping";
type Side = -1 | 1;

type ClickInfo = {
  time: number;
  x: number;
  y: number;
  side: Side;
};

export default function BadgePhysics({ front, back }: BadgePhysicsProps) {
  const { rapier } = useRapier();
  const anchor = useRef<RapierRigidBody>(null!);
  const j1 = useRef<RapierRigidBody>(null!);
  const j2 = useRef<RapierRigidBody>(null!);
  const j3 = useRef<RapierRigidBody>(null!);
  const badge = useRef<RapierRigidBody>(null!);

  const mode = useRef<Mode>("stable");
  const initialized = useRef(false);
  const activePointer = useRef<number | null>(null);
  const backgroundReset = useRef(false);
  const lastClick = useRef<ClickInfo | null>(null);
  const pointerStart = useRef(new THREE.Vector2());
  const clickedSide = useRef<Side>(1);

  const dragPlane = useRef(new THREE.Plane());
  const dragOffset = useRef(new THREE.Vector3());
  const dragTarget = useRef(new THREE.Vector3());
  const intersection = useRef(new THREE.Vector3());
  const cameraDirection = useRef(new THREE.Vector3());
  const previousPosition = useRef(new THREE.Vector3());
  const currentPosition = useRef(new THREE.Vector3());
  const releaseVelocity = useRef(new THREE.Vector3());

  const axisY = useRef(new THREE.Vector3(0, 1, 0));
  const faceNormal = useRef(new THREE.Vector3());
  const currentRotation = useRef(new THREE.Quaternion());
  const flipStart = useRef(new THREE.Quaternion());
  const flipDelta = useRef(new THREE.Quaternion());
  const flipCurrent = useRef(new THREE.Quaternion());
  const flipElapsed = useRef(0);
  const flipDirection = useRef<Side>(1);
  const screenCenter = useRef(new THREE.Vector3());
  const screenHit = useRef(new THREE.Vector3());

  useRopeJoint(anchor, j1, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useRopeJoint(j1, j2, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useRopeJoint(j2, j3, [[0, 0, 0], [0, 0, 0], SEGMENT_LENGTH]);
  useSphericalJoint(j3, badge, [[0, 0, 0], [0, ATTACHMENT_Y, 0]]);

  function zeroMomentum(body: RapierRigidBody) {
    body.setLinvel(ZERO, true);
    body.setAngvel(ZERO, true);
  }

  function setKinematic(body: RapierRigidBody) {
    if (!body.isKinematic()) {
      body.setBodyType(rapier.RigidBodyType.KinematicPositionBased, true);
    }
  }

  function setDynamic(body: RapierRigidBody) {
    if (!body.isDynamic()) {
      body.setBodyType(rapier.RigidBodyType.Dynamic, true);
    }
    body.wakeUp();
  }

  // Reset both the badge AND all rope segments together.
  // Hold them at their exact rest positions until the next drag.
  function stabilize() {
    const body = badge.current;
    if (!body || !j1.current || !j2.current || !j3.current) return;

    const q = body.rotation();
    currentRotation.current.set(q.x, q.y, q.z, q.w);

    // Retain whichever side of the badge is currently facing the camera.
    faceNormal.current.set(0, 0, 1).applyQuaternion(currentRotation.current);
    currentRotation.current.setFromAxisAngle(
      axisY.current,
      faceNormal.current.z < 0 ? Math.PI : 0
    );

    for (const [i, segment] of [j1.current, j2.current, j3.current].entries()) {
      const p = { x: 0, y: ANCHOR_Y - SEGMENT_LENGTH * (i + 1), z: 0 };
      setKinematic(segment);
      segment.setTranslation(p, true);
      segment.setRotation(IDENTITY, true);
      segment.setNextKinematicTranslation(p);
      segment.setNextKinematicRotation(IDENTITY);
      zeroMomentum(segment);
    }

    setKinematic(body);
    body.setTranslation(ZERO, true);
    body.setRotation(currentRotation.current, true);
    body.setNextKinematicTranslation(ZERO);
    body.setNextKinematicRotation(currentRotation.current);
    zeroMomentum(body);

    releaseVelocity.current.set(0, 0, 0);
    mode.current = "stable";
  }

  function startFlip(side: Side) {
    stabilize();
    const body = badge.current;
    if (!body) return;

    const q = body.rotation();
    flipStart.current.set(q.x, q.y, q.z, q.w);
    flipDirection.current = side;
    flipElapsed.current = 0;
    mode.current = "flipping";
  }

  // Screen-wide click detection. Capture-phase pointer-up runs before R3F
  // releases its active badge pointer, so a badge click is never a background click.
  useEffect(() => {
    let press: { id: number; x: number; y: number; moved: boolean } | null = null;

    function onDown(event: PointerEvent) {
      if (event.button !== 0 || !event.isPrimary) return;
      if (event.target instanceof Element && event.target.closest(".badge-socials")) return;
      press = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        moved: false,
      };
    }

    function onMove(event: PointerEvent) {
      if (!press || press.id !== event.pointerId) return;
      if (Math.hypot(event.clientX - press.x, event.clientY - press.y) >= DRAG_THRESHOLD) {
        press.moved = true;
      }
    }

    function onUp(event: PointerEvent) {
      const start = press;
      if (!start || start.id !== event.pointerId) return;
      press = null;
      if (event.button !== 0 || start.moved) return;
      if (Math.hypot(event.clientX - start.x, event.clientY - start.y) >= DRAG_THRESHOLD) return;
      if (activePointer.current === event.pointerId) return;
      lastClick.current = null;
      backgroundReset.current = true;
    }

    function onCancel(event: PointerEvent) {
      if (press?.id === event.pointerId) press = null;
    }

    window.addEventListener("pointerdown", onDown, true);
    window.addEventListener("pointermove", onMove, true);
    window.addEventListener("pointerup", onUp, true);
    window.addEventListener("pointercancel", onCancel, true);

    return () => {
      window.removeEventListener("pointerdown", onDown, true);
      window.removeEventListener("pointermove", onMove, true);
      window.removeEventListener("pointerup", onUp, true);
      window.removeEventListener("pointercancel", onCancel, true);
    };
  }, []);

  function handlePointerDown(event: ThreeEvent<PointerEvent>) {
    const body = badge.current;
    if (!body || event.button !== 0 || !event.isPrimary || activePointer.current !== null) return;

    event.stopPropagation();
    activePointer.current = event.pointerId;
    pointerStart.current.set(event.clientX, event.clientY);

    const p = body.translation();

    // Screen-space detection works for both the front and the back.
    screenCenter.current.set(p.x, p.y, p.z).project(event.camera);
    screenHit.current.copy(event.point).project(event.camera);
    clickedSide.current = screenHit.current.x < screenCenter.current.x ? -1 : 1;

    event.camera.getWorldDirection(cameraDirection.current);
    dragPlane.current.setFromNormalAndCoplanarPoint(cameraDirection.current, event.point);
    dragOffset.current.set(event.point.x - p.x, event.point.y - p.y, event.point.z - p.z);
    dragTarget.current.set(p.x, p.y, p.z);
    previousPosition.current.set(p.x, p.y, p.z);
    releaseVelocity.current.set(0, 0, 0);

    const target = event.target as unknown as Element;
    target.setPointerCapture(event.pointerId);
  }

  function beginDrag(body: RapierRigidBody) {
    for (const segment of [j1.current, j2.current, j3.current]) {
      setDynamic(segment);
    }
    setKinematic(body);
    zeroMomentum(body);

    const p = body.translation();
    previousPosition.current.set(p.x, p.y, p.z);
    releaseVelocity.current.set(0, 0, 0);
    mode.current = "dragging";
  }

  function handlePointerMove(event: ThreeEvent<PointerEvent>) {
    const body = badge.current;
    if (!body || activePointer.current !== event.pointerId) return;

    event.stopPropagation();

    if (mode.current !== "dragging") {
      const distance = Math.hypot(
        event.clientX - pointerStart.current.x,
        event.clientY - pointerStart.current.y
      );
      if (distance < DRAG_THRESHOLD) return;

      // Only real movement enters drag mode. No false drag on a click.
      lastClick.current = null;
      beginDrag(body);
    }

    if (event.ray.intersectPlane(dragPlane.current, intersection.current)) {
      dragTarget.current.copy(intersection.current).sub(dragOffset.current);
      dragTarget.current.x = THREE.MathUtils.clamp(dragTarget.current.x, -4, 4);
      dragTarget.current.y = THREE.MathUtils.clamp(dragTarget.current.y, -2, 4);
      dragTarget.current.z = THREE.MathUtils.clamp(dragTarget.current.z, -2, 2);
    }
  }

  function finishDrag() {
    const body = badge.current;
    if (!body) return;
    setDynamic(body);
    body.setLinvel({
      x: releaseVelocity.current.x,
      y: releaseVelocity.current.y,
      z: releaseVelocity.current.z,
    }, true);
    mode.current = "swinging";
  }

  function releaseCapture(event: ThreeEvent<PointerEvent>) {
    const target = event.target as unknown as Element;
    if (target.hasPointerCapture(event.pointerId)) {
      target.releasePointerCapture(event.pointerId);
    }
  }

  function handlePointerUp(event: ThreeEvent<PointerEvent>) {
    if (activePointer.current !== event.pointerId) return;
    event.stopPropagation();

    activePointer.current = null;
    releaseCapture(event);

    if (mode.current === "dragging") {
      lastClick.current = null;
      finishDrag();
      return;
    }

    const click: ClickInfo = {
      time: performance.now(),
      x: event.clientX,
      y: event.clientY,
      side: clickedSide.current,
    };
    const previous = lastClick.current;
    const isDoubleClick =
      previous !== null &&
      click.time - previous.time <= DOUBLE_CLICK_MS &&
      click.side === previous.side &&
      Math.hypot(click.x - previous.x, click.y - previous.y) <= DOUBLE_CLICK_DISTANCE;

    if (isDoubleClick) {
      lastClick.current = null;
      startFlip(click.side);
    } else {
      // No timer: stabilize immediately on the first click.
      stabilize();
      lastClick.current = click;
    }
  }

  function handlePointerCancel(event: ThreeEvent<PointerEvent>) {
    if (activePointer.current !== event.pointerId) return;
    activePointer.current = null;
    releaseCapture(event);
    lastClick.current = null;
    if (mode.current === "dragging") finishDrag();
  }

  useFrame((_, delta) => {
    const body = badge.current;
    if (!body || !j1.current || !j2.current || !j3.current) return;

    if (!initialized.current) {
      initialized.current = true;
      stabilize();
    }

    if (backgroundReset.current) {
      backgroundReset.current = false;
      stabilize();
    }

    if (mode.current === "flipping") {
      flipElapsed.current += delta;
      const t = Math.min(flipElapsed.current / FLIP_DURATION, 1);
      const eased = t * t * (3 - 2 * t);

      // Explicit signed yaw avoids shortest-path quaternion ambiguity at 180°.
      flipDelta.current.setFromAxisAngle(axisY.current, flipDirection.current * Math.PI * eased);
      flipCurrent.current.copy(flipStart.current).premultiply(flipDelta.current).normalize();
      body.setNextKinematicRotation(flipCurrent.current);
      body.setNextKinematicTranslation(ZERO);

      if (t >= 1) {
        body.setRotation(flipCurrent.current, true);
        body.setNextKinematicRotation(flipCurrent.current);
        zeroMomentum(body);
        mode.current = "stable";
      }
      return;
    }

    if (mode.current === "dragging") {
      const p = body.translation();
      currentPosition.current.set(p.x, p.y, p.z);
      currentPosition.current.sub(previousPosition.current)
        .divideScalar(Math.max(delta, 0.001))
        .clampLength(0, MAX_RELEASE_VELOCITY);

      releaseVelocity.current.lerp(currentPosition.current, 0.35);
      previousPosition.current.set(p.x, p.y, p.z);

      currentPosition.current.set(p.x, p.y, p.z)
        .lerp(dragTarget.current, 1 - Math.exp(-18 * delta));
      body.setNextKinematicTranslation(currentPosition.current);
    }

    // Swinging: Rapier handles the natural motion and damping.
    // There is no delayed auto-reset; a click resets immediately.
  });

  const segmentProps = {
    type: "dynamic" as const,
    colliders: false as const,
    linearDamping: 0.7,
    angularDamping: 1.2,
    canSleep: false,
  };

  return (
    <>
      <RigidBody ref={anchor} type="fixed" position={[0, ANCHOR_Y, 0]} colliders={false} />

      <RigidBody ref={j1} position={[0, ANCHOR_Y - SEGMENT_LENGTH, 0]} {...segmentProps}>
        <BallCollider args={[0.08]} mass={0.05} />
      </RigidBody>

      <RigidBody ref={j2} position={[0, ANCHOR_Y - 2 * SEGMENT_LENGTH, 0]} {...segmentProps}>
        <BallCollider args={[0.08]} mass={0.05} />
      </RigidBody>

      <RigidBody ref={j3} position={[0, ATTACHMENT_Y, 0]} {...segmentProps}>
        <BallCollider args={[0.08]} mass={0.05} />
      </RigidBody>

      <RigidBody
        ref={badge}
        type="dynamic"
        position={[0, 0, 0]}
        colliders={false}
        linearDamping={1.8}
        angularDamping={3}
        additionalSolverIterations={8}
        gravityScale={1}
        canSleep={false}
        ccd
      >
        <CuboidCollider args={[1.6, 2.3, 0.04]} mass={1} />
        <group
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
        >
          <BadgeCard front={front} back={back} />
        </group>
      </RigidBody>

      <GhostHand
        badge={badge}
        beginDrag={beginDrag}
        target={dragTarget}
        release={finishDrag}
        settle={stabilize}
        flip={startFlip}
        interrupt={() => {
          if (mode.current === "dragging") finishDrag();
          else if (mode.current === "flipping") stabilize();
        }}
      />
      <BadgeLanyard anchor={anchor} j1={j1} j2={j2} j3={j3} />
    </>
  );
}
