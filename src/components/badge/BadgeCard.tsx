import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { Html, useTexture, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import BadgeSocials from "./BadgeSocials";
import BadgeClip from "./BadgeClip";

const socialPosition = new THREE.Vector3(0, -1.35, 0.046);
const axisX = new THREE.Vector3(1, 0, 0);
const axisY = new THREE.Vector3(0, 1, 0);

interface BadgeCardProps {
  front: string;
  back: string;
}

export default function BadgeCard({
  front,
  back,
}: BadgeCardProps) {
  const body = useRef<THREE.Mesh>(null!);
  const links = useRef<HTMLDivElement>(null);
  const lastTransform = useRef<{ element: HTMLDivElement; value: string } | null>(null);
  const axes = useRef([new THREE.Vector3(), new THREE.Vector3(), new THREE.Vector3()]);

  // Project the card axes into CSS pixels. A flat transform keeps mobile
  // hit testing aligned with the rendered links during swings and zooms.
  useFrame(({ camera, size }) => {
    if (!links.current || !body.current) return;
    const [x, y, origin] = axes.current;
    const mesh = body.current;
    mesh.updateWorldMatrix(true, false);
    origin.copy(socialPosition).applyMatrix4(mesh.matrixWorld).project(camera);
    x.copy(socialPosition).addScaledVector(axisX, 0.01).applyMatrix4(mesh.matrixWorld).project(camera).sub(origin);
    y.copy(socialPosition).addScaledVector(axisY, -0.01).applyMatrix4(mesh.matrixWorld).project(camera).sub(origin);
    const w = size.width / 2;
    const h = -size.height / 2;
    const element = links.current;
    const transform = `matrix(${x.x * w},${x.y * h},${y.x * w},${y.y * h},0,0)`;
    if (
      lastTransform.current?.element !== element ||
      lastTransform.current.value !== transform
    ) {
      element.style.transform = transform;
      lastTransform.current = { element, value: transform };
    }
  });
  const [frontTexture, backTexture] = useTexture([
    front,
    back,
  ]);

  return (
    <group>
      {/* Metallic Clip */}
      <BadgeClip />

      {/* Physical Badge Body */}
      <RoundedBox
        ref={body}
        args={[3.2, 4.6, 0.08]}
        radius={0.035}
        smoothness={4}
      >
        <meshStandardMaterial
          color="#252044"
          metalness={0.35}
          roughness={0.4}
        />
      </RoundedBox>

      {/* Front */}
      <mesh position={[0, 0, 0.045]}>
        <planeGeometry args={[3.2, 4.6]} />

        <meshBasicMaterial
          map={frontTexture}
          map-colorSpace={THREE.SRGBColorSpace}
          map-anisotropy={8}
          transparent
          alphaTest={0.1}
          toneMapped={false}
        />
      </mesh>

      {/* Match the 320px texture to the 3.2-unit card and hide links on flips. */}
      <Html center position={socialPosition} occlude={[body]} eps={0}>
        <div ref={links} style={{ pointerEvents: "none" }}>
          <BadgeSocials />
        </div>
      </Html>

      {/* Back */}
      <mesh
        position={[0, 0, -0.045]}
        rotation={[0, Math.PI, 0]}
      >
        <planeGeometry args={[3.2, 4.6]} />

        <meshBasicMaterial
          map={backTexture}
          map-colorSpace={THREE.SRGBColorSpace}
          map-anisotropy={8}
          transparent
          alphaTest={0.1}
          toneMapped={false}
        />
      </mesh>

    </group>
  );
}
