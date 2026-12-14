'use client';
import { useRef, type RefObject } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { Vector3, type PerspectiveCamera } from 'three';
import type { Exhibit } from '@/lib/exhibition/types';
import { seatPose, walkPose } from './gallery-geometry';

export interface WalkState {
  /** Where the visitor stands on the floor (the hall's centre is 0, 0; the door is at +z). */
  x: number;
  z: number;
  /** Radians; 0 looks north towards the altar, positive turns right. */
  yaw: number;
  /** Radians; 0 looks level, positive looks up towards the тооно. */
  pitch: number;
}

interface GalleryCameraProps {
  walk: RefObject<WalkState>;
  seated: Exhibit | null;
  reduceMotion: boolean;
}

/**
 * Glides between standing in the hall and "sitting" square-on in front of an exhibit.
 * Both the position and the point looked at ease towards their goal every frame.
 */
export function GalleryCamera({ walk, seated, reduceMotion }: GalleryCameraProps) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const size = useThree((state) => state.size);
  const position = useRef(new Vector3(0, 1.7, 11));
  const target = useRef(new Vector3(0, 1.65, 0));
  const goalPosition = useRef(new Vector3());
  const goalTarget = useRef(new Vector3());

  useFrame((state, delta) => {
    const pose = seated ? seatPose(seated, camera.fov, size.width / size.height) : walkPose(walk.current.x, walk.current.z, walk.current.yaw, walk.current.pitch);
    goalPosition.current.set(...pose.position);
    goalTarget.current.set(...pose.target);
    if (!seated && !reduceMotion) {
      // Gentle head movement following the cursor while standing.
      const yaw = walk.current.yaw;
      goalTarget.current.x += Math.cos(yaw) * state.pointer.x * 1.4;
      goalTarget.current.z += Math.sin(yaw) * state.pointer.x * 1.4;
      goalTarget.current.y += state.pointer.y * 0.9;
    }

    const speed = seated ? 2.3 : 3.6;
    const blend = reduceMotion ? 1 : 1 - Math.exp(-Math.min(delta, 0.1) * speed);
    position.current.lerp(goalPosition.current, blend);
    target.current.lerp(goalTarget.current, blend);
    camera.position.copy(position.current);
    camera.lookAt(target.current);
  });

  return null;
}
