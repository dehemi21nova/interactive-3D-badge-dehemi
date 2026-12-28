import {
  OrbitControls,
  Environment,
  Lightformer,
} from "@react-three/drei";

import { Physics } from "@react-three/rapier";

import * as THREE from "three";

import BadgePhysics from "./BadgePhysics";

interface BadgeSceneProps {
  front: string;
  back: string;
}

export default function BadgeScene({
  front,
  back,
}: BadgeSceneProps) {
  return (
    <>
      {/* Ambient lighting */}
      <ambientLight intensity={0.7} />

      {/* Main light */}
      <directionalLight
        position={[5, 8, 6]}
        intensity={2.5}
        color="#ffffff"
      />

      {/* Blue rim light */}
      <directionalLight
        position={[-5, 3, -4]}
        intensity={2}
        color="#60a5fa"
      />

      {/* Purple fill light */}
      <directionalLight
        position={[5, -2, -3]}
        intensity={1.5}
        color="#a855f7"
      />

      {/* Metallic reflections */}
      <Environment resolution={256}>
        <Lightformer
          form="rect"
          intensity={3}
          position={[0, 5, 5]}
          scale={[5, 3, 1]}
          target={[0, 0, 0]}
        />

        <Lightformer
          form="rect"
          intensity={2}
          position={[-5, 0, 2]}
          scale={[2, 5, 1]}
          target={[0, 0, 0]}
          color="#dbeafe"
        />

        <Lightformer
          form="rect"
          intensity={2}
          position={[5, 2, -3]}
          scale={[3, 5, 1]}
          target={[0, 0, 0]}
          color="#ddd6fe"
        />
      </Environment>

      {/* Physics world */}
      <Physics
        gravity={[0, -9.81, 0]}
        timeStep={1 / 60}
        interpolate
        debug={false}
      >
        <BadgePhysics
          front={front}
          back={back}
        />
      </Physics>

      {/* Desktop and mobile camera controls */}
      <OrbitControls
        makeDefault
        enableRotate={false}
        enablePan={false}
        enableZoom={true}
        enableDamping={true}
        dampingFactor={0.08}
        zoomSpeed={1}
        minDistance={7}
        maxDistance={22}
        target={[0, 1.5, 0]}

        mouseButtons={{
          LEFT: undefined,
          MIDDLE: undefined,
          RIGHT: undefined,
        }}

        touches={{
          ONE: undefined,
          TWO: THREE.TOUCH.DOLLY_PAN,
        }}
      />
    </>
  );
}
