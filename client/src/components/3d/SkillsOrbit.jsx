import React, { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei/core/OrbitControls.js';
import { Vector3 } from 'three';
import { skills } from '../../data/skills';

// Stagger the four latitudes. The camera orbits horizontally so the bands
// stay readable and the page can scroll normally on either side.
const positions = skills.map((_, index) => {
  const row = Math.floor(index / 3);
  const y = 0.75 - row * 0.5;
  const radius = Math.sqrt(1 - y * y);
  const angle = index % 3 * 2 * Math.PI / 3 + row * 0.78 - 0.42;
  return [radius * Math.sin(angle), y, radius * Math.cos(angle)];
});
const gold = '#ffd474';

function Constellation({ active, labels, bindings, rotating, reduced, onFailure }) {
  const group = useRef();
  const dragging = useRef(false);
  const { gl, size, camera } = useThree();
  const projected = useMemo(() => positions.map(() => new Vector3()), []);
  const scale = Math.min(size.width * 0.46, size.height * 0.44);
  const height = Math.min(size.height * 0.44, Math.max(146, scale));

  useEffect(() => {
    const canvas = gl.domElement;
    canvas.addEventListener('webglcontextlost', onFailure);
    return () => canvas.removeEventListener('webglcontextlost', onFailure);
  }, [gl, onFailure]);

  useFrame((_, delta) => {
    const sphere = group.current;
    if (!sphere) return;
    if (rotating && !dragging.current) sphere.rotation.y += Math.min(delta, 0.05) * 0.12;
    sphere.updateMatrixWorld();
    camera.updateMatrixWorld();
    // Project DOM buttons onto the actual mesh positions. Stagger the near
    // and far labels vertically when they pass, without a React render.
    const depthRange = camera.position.length() * scale;
    const offset = size.width < 390 ? 17 : 19;
    for (let i = 0; i < positions.length; i++) {
      const label = labels.current[i];
      if (!label) continue;
      const point = projected[i].fromArray(positions[i]).applyMatrix4(sphere.matrixWorld);
      const depth = point.dot(camera.position) / depthRange;
      point.project(camera);
      const x = Math.max(48, Math.min(size.width - 48, (point.x + 1) * size.width / 2));
      const y = (1 - point.y) * size.height / 2 - Math.max(-1, Math.min(1, depth * 2.8)) * offset;
      label.style.transform = `translate3d(${x}px,${y}px,0) translate(-50%, -50%)`;
      label.style.zIndex = String(i === active ? 30 : Math.round(10 + 8 * depth));
    }
  });

  // All geometry and materials belong to Fiber, which disposes declarative
  // resources on unmount. The scene uses no textures or external loaders.
  return (
    <>
      <OrbitControls enableZoom={false} enablePan={false} enableDamping={!reduced}
        minPolarAngle={Math.PI / 2} maxPolarAngle={Math.PI / 2}
        onStart={() => { dragging.current = true; }} onEnd={() => { dragging.current = false; }} />
      <group ref={group} scale={[scale, height, scale]}>
        <mesh>
          <sphereGeometry args={[1, 18, 12]} />
          <meshBasicMaterial color={gold} wireframe transparent opacity={0.105} depthWrite={false} />
        </mesh>
        <points>
          <sphereGeometry args={[0.99, 38, 22]} />
          <pointsMaterial color={gold} size={1.6} sizeAttenuation={false} transparent opacity={0.65} />
        </points>
        {[0.36, -0.82].map(angle => (
          <mesh key={angle} rotation={[angle, 0, 0.5]}>
            <torusGeometry args={[1.12, 0.002, 4, 96]} />
            <meshBasicMaterial color={gold} transparent opacity={0.45} />
          </mesh>
        ))}
        {positions.map((position, i) => (
          <group key={skills[i].name} position={position}>
            <mesh scale={i === active ? 1.65 : 1}
              onPointerOver={event => {
                event.stopPropagation();
                if (!dragging.current) bindings(i).onPointerEnter(event.nativeEvent);
              }}
              onPointerOut={() => bindings(i).onPointerLeave()}
              onClick={event => {
                event.stopPropagation();
                if (event.delta < 4) bindings(i).onClick();
              }}>
              <sphereGeometry args={[0.022, 12, 8]} />
              <meshBasicMaterial color={i === active ? gold : '#fff5da'} />
            </mesh>
            {i === active && <mesh>
              <sphereGeometry args={[0.078, 16, 10]} />
              <meshBasicMaterial color={gold} transparent opacity={0.25} />
            </mesh>}
          </group>
        ))}
      </group>
    </>
  );
}

export default function SkillsOrbit({ active, bindings, rotating, reduced, onFailure }) {
  const labels = useRef([]);
  return (
    <div className="orbit-stage">
      <div className="orbit-gl" aria-hidden="true">
        <Canvas orthographic camera={{ position: [0, 0, 500], zoom: 1, near: 1, far: 1100 }}
          dpr={[1, 1.5]} gl={{ antialias: true, alpha: true, powerPreference: 'low-power' }}
          frameloop={rotating ? 'always' : 'demand'}>
          <Constellation labels={labels} bindings={bindings} active={active} rotating={rotating}
            reduced={reduced} onFailure={onFailure} />
        </Canvas>
      </div>
      {skills.map((skill, i) => (
        <button key={skill.name} ref={node => { labels.current[i] = node; }}
          className="orbit-node" {...bindings(i)}>{skill.name}</button>
      ))}
    </div>
  );
}
