import { useTexture, RoundedBox } from "@react-three/drei";
import * as THREE from "three";
import BadgeClip from "./BadgeClip";

interface BadgeCardProps {
  front: string;
  back: string;
}

export default function BadgeCard({
  front,
  back,
}: BadgeCardProps) {
  const [frontTexture, backTexture] = useTexture([
    front,
    back,
  ]);

  frontTexture.colorSpace = THREE.SRGBColorSpace;
  backTexture.colorSpace = THREE.SRGBColorSpace;

  frontTexture.anisotropy = 8;
  backTexture.anisotropy = 8;

  return (
    <group>


<BadgeClip />
      {/* Metallic Clip */}
      <BadgeClip />

      {/* Physical Badge Body */}
      <RoundedBox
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
          transparent
          alphaTest={0.1}
          toneMapped={false}
        />
      </mesh>

      {/* Back */}
      <mesh
        position={[0, 0, -0.045]}
        rotation={[0, Math.PI, 0]}
      >
        <planeGeometry args={[3.2, 4.6]} />

        <meshBasicMaterial
          map={backTexture}
          transparent
          alphaTest={0.1}
          toneMapped={false}
        />
      </mesh>

    </group>
  );
}
