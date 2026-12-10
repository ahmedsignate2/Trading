import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { RoundedBoxGeometry } from "three-stdlib";

const COUNT = 150;
const SPRING_RADIUS = 3.5;
const COILS = 2;
const HEIGHT = 22;

/** Point on the spring for a normalised position t in [0, 1). */
function pointAt(t: number, out: THREE.Vector3, offsetX: number) {
  const angle = t * Math.PI * 2 * COILS;
  return out.set(Math.sin(angle) * SPRING_RADIUS + offsetX, (0.5 - t) * HEIGHT, Math.cos(angle) * SPRING_RADIUS);
}

/** Scale ramps 0 → 1 near the top and 1 → 0 near the bottom so the loop has no visible seam. */
function edgeScale(t: number) {
  const ramp = 0.08;
  const s = Math.min(t / ramp, (1 - t) / ramp, 1);
  return s * s * (3 - 2 * s); // smoothstep
}

export default function Sculpture({ paused }: { paused: boolean }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const time = useRef(0);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const target = useMemo(() => new THREE.Vector3(), []);
  const { viewport } = useThree();
  // +4 keeps the sculpture to the right of the copy; on narrow screens it moves to the right edge.
  const offsetX = viewport.width < 14 ? viewport.width * 0.55 : 4;

  const geometry = useMemo(() => new RoundedBoxGeometry(4, 0.3, 4, 2, 0.02), []);
  const material = useMemo(
    () =>
      new THREE.MeshPhysicalMaterial({
        color: "#ffffff",
        roughness: 0.15,
        metalness: 0.1,
        clearcoat: 1,
        clearcoatRoughness: 0.1,
      }),
    [],
  );
  useLayoutEffect(() => () => { geometry.dispose(); material.dispose(); }, [geometry, material]);

  const place = (elapsed: number) => {
    const m = mesh.current;
    if (!m) return;
    for (let i = 0; i < COUNT; i++) {
      const baseT = i / COUNT;
      const t = (baseT + elapsed * 0.003) % 1;
      pointAt(t, dummy.position, offsetX);
      pointAt(t + 0.001, target, offsetX);
      dummy.lookAt(target);
      dummy.rotateX(Math.PI / 2);
      const twist = t * Math.PI * 4 - elapsed * 0.005;
      dummy.rotateY(twist);
      dummy.scale.setScalar(edgeScale(t));
      dummy.updateMatrix();
      m.setMatrixAt(i, dummy.matrix);
    }
    m.instanceMatrix.needsUpdate = true;
  };

  // Static first frame, also used when motion is paused or reduced.
  useLayoutEffect(() => place(time.current), [offsetX]); // eslint-disable-line react-hooks/exhaustive-deps

  useFrame((_, delta) => {
    if (paused) return;
    time.current += Math.min(delta, 0.1);
    place(time.current);
  });

  return <instancedMesh ref={mesh} args={[geometry, material, COUNT]} castShadow receiveShadow />;
}
