import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useMedia } from '../../utils/useMotion';
import { introPose } from './introPlayback';
import PortraitFrame from './PortraitFrame';

function Orbit({ satellite, radius, tilt, slant, dim = false }) {
  return (
    <group rotation-z={slant}>
      <group rotation-x={tilt}>
        <mesh>
          <torusGeometry args={[radius, dim ? .0035 : .0055, 5, 128]} />
          <meshBasicMaterial color="#f6c878" transparent opacity={dim ? .33 : .65} />
        </mesh>
        <group ref={satellite}>
          <mesh position-x={radius}>
            <sphereGeometry args={[dim ? .024 : .035, 14, 9]} />
            <meshBasicMaterial color="#fff3d2" />
          </mesh>
          <mesh position-x={radius}>
            <sphereGeometry args={[.081, 12, 8]} />
            <meshBasicMaterial color="#ffb74b" transparent opacity={.23} depthWrite={false} />
          </mesh>
          <mesh position-x={-radius}>
            <sphereGeometry args={[.019, 12, 8]} />
            <meshBasicMaterial color="#deb570" />
          </mesh>
        </group>
      </group>
    </group>
  );
}

function dustCloud(count) {
  const points = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const angle = i * 2.39996;
    const r = 1.15 + 2.6 * ((i * .75488) % 1);
    points[i * 3] = r * Math.cos(angle);
    points[i * 3 + 1] = .58 * r * Math.sin(angle);
    points[i * 3 + 2] = Math.sin(i * 83.51) * 1.5 - 2.35;
  }
  return points;
}

function Reveal({ photo, small, onReady, onFailure }) {
  const { gl } = useThree();
  const portrait = useRef();
  const halo = useRef();
  const sparks = useRef();
  const time = useRef(0);
  const uniforms = useMemo(() => ({ sweep: { value: -1.8 } }), []);
  const points = useMemo(() => dustCloud(small ? 100 : 260), [small]);
  const near = useRef();
  const far = useRef();

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener('webglcontextlost', onFailure);
    const frame = requestAnimationFrame(onReady);
    return () => {
      cancelAnimationFrame(frame);
      canvas.removeEventListener('webglcontextlost', onFailure);
    };
  }, [gl, onReady, onFailure]);

  useFrame(({ pointer }, delta) => {
    time.current += Math.min(delta, .1);
    const pose = introPose(time.current);
    const follow = small ? 0 : .065;
    portrait.current.rotation.set(pose.tilt - pointer.y * follow, pose.turn + pointer.x * follow, 0);
    portrait.current.scale.setScalar(pose.scale);
    uniforms.sweep.value = pose.glint;
    halo.current.rotation.z = -.34 + pose.orbit * .12;
    halo.current.rotation.y = .09 * Math.sin(pose.orbit);
    near.current.rotation.z = pose.orbit + .5;
    far.current.rotation.z = -pose.orbit + 2.8;
    sparks.current.rotation.z = pose.orbit * .064;
    sparks.current.position.z = pose.orbit * .12;
  });

  return (
    <>
      <ambientLight intensity={.54} />
      <directionalLight position={[-3, 5, 4]} color="#ffe3ac" intensity={2.1} />
      <directionalLight position={[3, -2, 4]} color="#aebad9" intensity={1.35} />
      <points ref={sparks}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[points, 3]} />
        </bufferGeometry>
        <pointsMaterial color="#fbd18b" size={.014} transparent opacity={.74} depthWrite={false} />
      </points>
      <group ref={halo}>
        <Orbit satellite={near} radius={2.19} tilt={1.055} slant={.32} />
        <Orbit satellite={far} radius={2.04} tilt={-1.03} slant={-.32} dim />
      </group>
      <group ref={portrait}><PortraitFrame photo={photo} uniforms={uniforms} /></group>
    </>
  );
}

export default function IntroScene({ photo, onReady, onFailure }) {
  const small = useMedia('(max-width: 620px), (pointer: coarse)');
  if (!photo) return null;
  return (
    <Canvas aria-hidden="true" camera={{ position: [0, 0, 6], fov: 37, near: .1, far: 16 }}
      gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
      dpr={[1, small ? 1.25 : 1.65]}>
      <Reveal photo={photo} small={small} onReady={onReady} onFailure={onFailure} />
    </Canvas>
  );
}
