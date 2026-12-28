import { RoundedBox } from "@react-three/drei";

export default function BadgeClip() {
  return (
    <group position={[0, 2.3, 0]}>

      {/* Metal attachment ring */}
      <mesh position={[0, 0.04, 0]}>
        <torusGeometry args={[0.16, 0.035, 16, 48]} />
        <meshStandardMaterial
          color="#cbd5e1"
          metalness={0.95}
          roughness={0.22}
        />
      </mesh>

      {/* Metal swivel connector */}
      <RoundedBox
        args={[0.15, 0.25, 0.12]}
        radius={0.035}
        position={[0, 0.3, 0]}
      >
        <meshStandardMaterial
          color="#d1d5db"
          metalness={0.95}
          roughness={0.25}
        />
      </RoundedBox>

      {/* Upper attachment ring */}
      <mesh position={[0, 0.51, 0]}>
        <torusGeometry args={[0.15, 0.035, 16, 48]} />
        <meshStandardMaterial
          color="#e2e8f0"
          metalness={0.95}
          roughness={0.2}
        />
      </mesh>

      {/* Fabric connector */}
      <RoundedBox
        args={[0.38, 0.24, 0.1]}
        radius={0.025}
        position={[0, 0.72, 0]}
      >
        <meshStandardMaterial
          color="#202c46"
          metalness={0}
          roughness={0.9}
        />
      </RoundedBox>

    </group>
  );
}
