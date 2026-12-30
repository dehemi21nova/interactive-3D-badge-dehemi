import { useMemo, useRef } from "react";
import type { RefObject } from "react";
import { useFrame } from "@react-three/fiber";
import type { RapierRigidBody } from "@react-three/rapier";
import * as THREE from "three";

import { createLanyardTexture } from "../../utils/createLanyardTexture";

interface BadgeLanyardProps {
  anchor: RefObject<RapierRigidBody>;
  j1: RefObject<RapierRigidBody>;
  j2: RefObject<RapierRigidBody>;
  j3: RefObject<RapierRigidBody>;
}

const SEGMENTS = 64;
const WIDTH = 0.38;

function samePosition(
  point: THREE.Vector3,
  position: { x: number; y: number; z: number }
) {
  return point.x === position.x && point.y === position.y && point.z === position.z;
}

export default function BadgeLanyard({
  anchor,
  j1,
  j2,
  j3,
}: BadgeLanyardProps) {
  const geometryInitialized = useRef(false);

  // Premium lanyard texture
  const lanyardTexture = useMemo(
    () => createLanyardTexture(),
    []
  );

  const { geometry, curve, point, tangent, side, normal } =
    useMemo(() => {
      const geometry = new THREE.BufferGeometry();

      const positions = new Float32Array(
        (SEGMENTS + 1) * 2 * 3
      );

      const indices: number[] = [];

      for (let i = 0; i < SEGMENTS; i++) {
        const index = i * 2;

        indices.push(
          index,
          index + 1,
          index + 2,
          index + 1,
          index + 3,
          index + 2
        );
      }

      const attribute = new THREE.BufferAttribute(
        positions,
        3
      );

      attribute.setUsage(THREE.DynamicDrawUsage);

      geometry.setAttribute("position", attribute);
      geometry.setIndex(indices);

      // Texture UV coordinates
      const uvs = new Float32Array(
        (SEGMENTS + 1) * 2 * 2
      );

      for (let i = 0; i <= SEGMENTS; i++) {
        const t = i / SEGMENTS;

        uvs[i * 4] = 1;
        uvs[i * 4 + 1] = 1 - t;

        uvs[i * 4 + 2] = 0;
        uvs[i * 4 + 3] = 1 - t;
      }

      geometry.setAttribute(
        "uv",
        new THREE.BufferAttribute(uvs, 2)
      );

      const curve = new THREE.CatmullRomCurve3([
        new THREE.Vector3(0, 5.6, 0),
        new THREE.Vector3(0, 4.77, 0),
        new THREE.Vector3(0, 3.93, 0),
        new THREE.Vector3(0, 3.1, 0),
      ]);

      return {
        geometry,
        curve,
        point: new THREE.Vector3(),
        tangent: new THREE.Vector3(),
        side: new THREE.Vector3(),
        normal: new THREE.Vector3(0, 0, 1),
      };
    }, []);

  useFrame(() => {
    if (
      !anchor.current ||
      !j1.current ||
      !j2.current ||
      !j3.current
    ) {
      return;
    }

    const a = anchor.current.translation();
    const b = j1.current.translation();
    const c = j2.current.translation();
    const d = j3.current.translation();

    // Stable joint positions do not require rebuilding the ribbon.
    if (
      geometryInitialized.current &&
      samePosition(curve.points[0], a) &&
      samePosition(curve.points[1], b) &&
      samePosition(curve.points[2], c) &&
      samePosition(curve.points[3], d)
    ) {
      return;
    }

    geometryInitialized.current = true;

    curve.points[0].set(a.x, a.y, a.z);
    curve.points[1].set(b.x, b.y, b.z);
    curve.points[2].set(c.x, c.y, c.z);
    curve.points[3].set(d.x, d.y, d.z);

    const positions = geometry.getAttribute(
      "position"
    ) as THREE.BufferAttribute;

    for (let i = 0; i <= SEGMENTS; i++) {
      const t = i / SEGMENTS;

      curve.getPoint(t, point);
      curve.getTangent(t, tangent);

      side.crossVectors(tangent, normal);

      if (side.lengthSq() < 0.000001) {
        side.set(1, 0, 0);
      }

      side.normalize().multiplyScalar(WIDTH / 2);

      positions.setXYZ(
        i * 2,
        point.x - side.x,
        point.y - side.y,
        point.z - side.z
      );

      positions.setXYZ(
        i * 2 + 1,
        point.x + side.x,
        point.y + side.y,
        point.z + side.z
      );
    }

    positions.needsUpdate = true;

    geometry.computeVertexNormals();
  });

  return (
    <mesh
      geometry={geometry}
      frustumCulled={false}
    >
      <meshStandardMaterial
        map={lanyardTexture}
        color="#ffffff"
        roughness={0.48}
        metalness={0.08}
        side={THREE.DoubleSide}
      />
    </mesh>
  );
}