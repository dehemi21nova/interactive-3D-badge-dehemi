import { useRef, useState } from "react";
import { useFrame } from "@react-three/fiber";
import type { ThreeEvent } from "@react-three/fiber";

import {
  RigidBody,
  BallCollider,
  CuboidCollider,
  useRopeJoint,
  useSphericalJoint,
} from "@react-three/rapier";

import type { RapierRigidBody } from "@react-three/rapier";

import * as THREE from "three";

import BadgeCard from "./BadgeCard";
import BadgeLanyard from "./BadgeLanyard";

interface BadgePhysicsProps {
  front: string;
  back: string;
}

// Lanyard configuration
const LANYARD_LENGTH = 4.0;
const ATTACHMENT_Y = 3.1;
const ANCHOR_Y = ATTACHMENT_Y + LANYARD_LENGTH;
const SEGMENT_LENGTH = LANYARD_LENGTH / 3;

export default function BadgePhysics({
  front,
  back,
}: BadgePhysicsProps) {
  const anchor = useRef<RapierRigidBody>(null!);
  const j1 = useRef<RapierRigidBody>(null!);
  const j2 = useRef<RapierRigidBody>(null!);
  const j3 = useRef<RapierRigidBody>(null!);
  const badge = useRef<RapierRigidBody>(null!);

  const [dragging, setDragging] = useState(false);

  const activePointer = useRef<number | null>(null);

  // Dragging references
  const dragPlane = useRef(new THREE.Plane());
  const dragOffset = useRef(new THREE.Vector3());
  const dragTarget = useRef(new THREE.Vector3());
  const intersection = useRef(new THREE.Vector3());
  const cameraDirection = useRef(new THREE.Vector3());

  // Momentum references
  const previousPosition = useRef(new THREE.Vector3());
  const currentPosition = useRef(new THREE.Vector3());
  const releaseVelocity = useRef(new THREE.Vector3());
  const pendingRelease = useRef(false);

  // Rotation references
  const rotating = useRef(false);
  const previousMouseX = useRef(0);
  const rotationAxis = useRef(new THREE.Vector3(0, 1, 0));
  const currentRotation = useRef(new THREE.Quaternion());
  const rotationDelta = useRef(new THREE.Quaternion());

  // Rope joints
  useRopeJoint(anchor, j1, [
    [0, 0, 0],
    [0, 0, 0],
    SEGMENT_LENGTH,
  ]);

  useRopeJoint(j1, j2, [
    [0, 0, 0],
    [0, 0, 0],
    SEGMENT_LENGTH,
  ]);

  useRopeJoint(j2, j3, [
    [0, 0, 0],
    [0, 0, 0],
    SEGMENT_LENGTH,
  ]);

  // Badge attachment
  useSphericalJoint(j3, badge, [
    [0, 0, 0],
    [0, ATTACHMENT_Y, 0],
  ]);

  // Start dragging or rotating
  function handlePointerDown(
    event: ThreeEvent<PointerEvent>
  ) {
    if (
      !badge.current ||
      activePointer.current !== null
    ) {
      return;
    }

    // Only accept left and right mouse buttons
    if (event.button !== 0 && event.button !== 2) {
      return;
    }

    event.stopPropagation();

    // Right-click rotation
    if (event.button === 2) {
      rotating.current = true;
      previousMouseX.current = event.clientX;
      pendingRelease.current = false;

      activePointer.current = event.pointerId;

      const target = event.target as unknown as Element;

      target.setPointerCapture(event.pointerId);

      badge.current.wakeUp();

      return;
    }

    // Left-click dragging
    const position = badge.current.translation();

    event.camera.getWorldDirection(
      cameraDirection.current
    );

    dragPlane.current.setFromNormalAndCoplanarPoint(
      cameraDirection.current,
      event.point
    );

    dragOffset.current.set(
      event.point.x - position.x,
      event.point.y - position.y,
      event.point.z - position.z
    );

    dragTarget.current.set(
      position.x,
      position.y,
      position.z
    );

    const target = event.target as unknown as Element;

    target.setPointerCapture(event.pointerId);

    activePointer.current = event.pointerId;

    badge.current.wakeUp();

    // Initialize momentum
    previousPosition.current.set(
      position.x,
      position.y,
      position.z
    );

    releaseVelocity.current.set(0, 0, 0);
    pendingRelease.current = false;

    setDragging(true);
  }

  // Move or rotate badge
  function handlePointerMove(
    event: ThreeEvent<PointerEvent>
  ) {
    if (activePointer.current !== event.pointerId) {
      return;
    }

    event.stopPropagation();

    // Physical rotation
    if (rotating.current && badge.current) {
      const deltaX =
        event.clientX - previousMouseX.current;

      previousMouseX.current = event.clientX;

      const rotation = badge.current.rotation();

      currentRotation.current.set(
        rotation.x,
        rotation.y,
        rotation.z,
        rotation.w
      );

      rotationDelta.current.setFromAxisAngle(
        rotationAxis.current,
        deltaX * 0.012
      );

      currentRotation.current
        .premultiply(rotationDelta.current)
        .normalize();

      badge.current.setRotation(
        currentRotation.current,
        true
      );

      badge.current.setAngvel(
        { x: 0, y: 0, z: 0 },
        true
      );

      return;
    }

    // Physical dragging
    if (
      event.ray.intersectPlane(
        dragPlane.current,
        intersection.current
      )
    ) {
      dragTarget.current
        .copy(intersection.current)
        .sub(dragOffset.current);

      // Dragging boundaries
      dragTarget.current.x = THREE.MathUtils.clamp(
        dragTarget.current.x,
        -4,
        4
      );

      dragTarget.current.y = THREE.MathUtils.clamp(
        dragTarget.current.y,
        -0.3,
        4
      );

      dragTarget.current.z = THREE.MathUtils.clamp(
        dragTarget.current.z,
        -2,
        2
      );
    }
  }

  // Release badge
  function handlePointerUp(
    event: ThreeEvent<PointerEvent>
  ) {
    if (activePointer.current !== event.pointerId) {
      return;
    }

    event.stopPropagation();

    activePointer.current = null;

    const target = event.target as unknown as Element;

    if (target.hasPointerCapture(event.pointerId)) {
      target.releasePointerCapture(event.pointerId);
    }

    // Finish rotation
    if (rotating.current) {
      rotating.current = false;

      badge.current?.wakeUp();

      return;
    }

    // Finish dragging
    pendingRelease.current = true;

    setDragging(false);

    badge.current?.wakeUp();
  }

  // Physics animation and release momentum
  useFrame((_, delta) => {
    const body = badge.current;

    if (!body) return;

    if (dragging) {
      const position = body.translation();

      currentPosition.current.set(
        position.x,
        position.y,
        position.z
      );

      // Calculate movement velocity
      currentPosition.current
        .sub(previousPosition.current)
        .divideScalar(Math.max(delta, 0.001))
        .clampLength(0, 5);

      // Smooth release velocity
      releaseVelocity.current.lerp(
        currentPosition.current,
        0.35
      );

      previousPosition.current.set(
        position.x,
        position.y,
        position.z
      );

      // Frame-rate-independent drag smoothing
      const smoothing = 1 - Math.exp(-18 * delta);

      currentPosition.current
        .set(position.x, position.y, position.z)
        .lerp(dragTarget.current, smoothing);

      body.setNextKinematicTranslation(
        currentPosition.current
      );
    } else if (
      pendingRelease.current &&
      body.isDynamic()
    ) {
      // Apply release momentum
      body.setLinvel(
        {
          x: releaseVelocity.current.x,
          y: releaseVelocity.current.y,
          z: releaseVelocity.current.z,
        },
        true
      );

      pendingRelease.current = false;
    }
  });

  // Optimized rope segment settings
  const segmentProps = {
    type: "dynamic" as const,
    colliders: false as const,
    linearDamping: 0.7,
    angularDamping: 1.2,
    canSleep: false,
  };

  return (
    <>
      {/* Fixed anchor */}
      <RigidBody
        ref={anchor}
        type="fixed"
        position={[0, ANCHOR_Y, 0]}
        colliders={false}
      />

      {/* Rope segment 01 */}
      <RigidBody
        ref={j1}
        position={[
          0,
          ANCHOR_Y - SEGMENT_LENGTH,
          0,
        ]}
        {...segmentProps}
      >
        <BallCollider
          args={[0.08]}
          mass={0.05}
        />
      </RigidBody>

      {/* Rope segment 02 */}
      <RigidBody
        ref={j2}
        position={[
          0,
          ANCHOR_Y - SEGMENT_LENGTH * 2,
          0,
        ]}
        {...segmentProps}
      >
        <BallCollider
          args={[0.08]}
          mass={0.05}
        />
      </RigidBody>

      {/* Rope segment 03 */}
      <RigidBody
        ref={j3}
        position={[0, ATTACHMENT_Y, 0]}
        {...segmentProps}
      >
        <BallCollider
          args={[0.08]}
          mass={0.05}
        />
      </RigidBody>

      {/* Interactive badge */}
      <RigidBody
        ref={badge}
        type={
          dragging
            ? "kinematicPosition"
            : "dynamic"
        }
        position={[0, 0, 0]}
        colliders={false}
        linearDamping={0.6}
        angularDamping={1.2}
        additionalSolverIterations={8}
        gravityScale={1}
        canSleep={false}
        ccd
      >
        <CuboidCollider
          args={[1.6, 2.3, 0.04]}
          mass={1}
        />

        <group
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
        >
          <BadgeCard
            front={front}
            back={back}
          />
        </group>
      </RigidBody>

      {/* Dynamic flexible lanyard */}
      <BadgeLanyard
        anchor={anchor}
        j1={j1}
        j2={j2}
        j3={j3}
      />
    </>
  );
}
