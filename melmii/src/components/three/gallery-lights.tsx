'use client';
import { Environment, Lightformer } from '@react-three/drei';
import { BackSide } from 'three';

/** Warm ambient fill plus a soft studio environment, so gilt and polished stone have something to reflect. */
export function GalleryLights() {
  return (
    <>
      <ambientLight intensity={0.3} color="#ffe9cc" />
      <hemisphereLight args={['#fff1dc', '#3a2c1c', 0.4]} />
      <Environment resolution={128} frames={1}>
        {/* Warm surroundings, so gilt reflects a lit room rather than black. */}
        <mesh scale={30}>
          <sphereGeometry args={[1, 32, 16]} />
          <meshBasicMaterial color="#5a4630" side={BackSide} />
        </mesh>
        <Lightformer form="rect" intensity={2.4} color="#ffe6c4" position={[0, 5, 4]} scale={[14, 1.2, 1]} rotation-x={Math.PI / 2} />
        <Lightformer form="rect" intensity={0.8} color="#c9d3e0" position={[-6, 2, 6]} scale={[4, 3, 1]} rotation-y={Math.PI / 3} />
        <Lightformer form="ring" intensity={1.4} color="#fff2df" position={[5, 3, 5]} scale={1.5} />
        <Lightformer form="rect" intensity={1.2} color="#f6d9a8" position={[0, 2, 8]} scale={[10, 2, 1]} />
      </Environment>
    </>
  );
}
