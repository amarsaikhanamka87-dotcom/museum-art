'use client';
import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { MathUtils, type PerspectiveCamera } from 'three';
import { artworkStageRect } from '@/components/viewer/stage-geometry';
import { EYE_HEIGHT, type Placement } from './placements';

export type CameraGoal = { kind: 'walk'; x: number } | { kind: 'focus'; placement: Placement };

interface Pose {
  px: number;
  py: number;
  pz: number;
  tx: number;
  ty: number;
  tz: number;
  parallax: number;
}

const WALK_DISTANCE = 6.6;

/**
 * Solves the camera pose that projects the artwork exactly onto the viewer's stage
 * rectangle, so the DOM detail image can take over without a visible jump.
 */
function focusPose(placement: Placement, camera: PerspectiveCamera, width: number, height: number): Pose {
  const { artwork, position, displayHeight } = placement;
  const rect = artworkStageRect(width, height, artwork.image.width / artwork.image.height);
  const halfFov = Math.tan(MathUtils.degToRad(camera.fov) / 2);
  const distance = (displayHeight * height) / (rect.height * 2 * halfFov);
  const worldPerPixel = (2 * distance * halfFov) / height;
  const offsetX = (rect.x + rect.width / 2 - width / 2) * worldPerPixel;
  const offsetY = (rect.y + rect.height / 2 - height / 2) * worldPerPixel;
  const [x, y, z] = position;
  return { px: x - offsetX, py: y + offsetY, pz: z + distance, tx: x - offsetX, ty: y + offsetY, tz: z, parallax: 0 };
}

function walkPose(x: number): Pose {
  return { px: x, py: EYE_HEIGHT, pz: WALK_DISTANCE, tx: x, ty: 1.55, tz: 0, parallax: 1 };
}

export function CameraRig({ goal, reduceMotion }: { goal: CameraGoal; reduceMotion: boolean }) {
  const camera = useThree((state) => state.camera) as PerspectiveCamera;
  const size = useThree((state) => state.size);
  const pose = useRef<Pose>(goal.kind === 'walk' ? walkPose(goal.x) : walkPose(goal.placement.position[0]));
  const pointer = useRef({ x: 0, y: 0 });
  const isFirst = useRef(true);

  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      pointer.current = { x: event.clientX / window.innerWidth - 0.5, y: event.clientY / window.innerHeight - 0.5 };
    };
    window.addEventListener('pointermove', onMove);
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  useEffect(() => {
    const next = goal.kind === 'walk' ? walkPose(goal.x) : focusPose(goal.placement, camera, size.width, size.height);
    if (isFirst.current || reduceMotion) {
      isFirst.current = false;
      Object.assign(pose.current, next);
      return;
    }
    const tween = gsap.to(pose.current, {
      ...next,
      duration: goal.kind === 'focus' ? 1.35 : 1.1,
      ease: 'power3.inOut',
      overwrite: true,
    });
    return () => {
      tween.kill();
    };
  }, [goal, camera, size.width, size.height, reduceMotion]);

  useFrame(() => {
    const current = pose.current;
    const sway = reduceMotion ? 0 : current.parallax;
    camera.position.set(current.px + pointer.current.x * 0.35 * sway, current.py - pointer.current.y * 0.12 * sway, current.pz);
    camera.lookAt(current.tx + pointer.current.x * 0.12 * sway, current.ty, current.tz);
  });

  return null;
}
