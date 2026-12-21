import React from 'react';
import { Path, Shape } from 'three';

// The open D and shared diagonal follow the portfolio's AD favicon.
// The letters have actual depth, including the triangular counter in the A.
function initials() {
  const a = new Shape();
  a.moveTo(-.75, -.43);
  a.lineTo(-.345, .44);
  a.lineTo(-.24, .44);
  a.lineTo(.16, -.43);
  a.lineTo(.025, -.43);
  a.lineTo(-.07, -.216);
  a.lineTo(-.515, -.216);
  a.lineTo(-.61, -.43);
  a.closePath();
  const hole = new Path();
  hole.moveTo(-.46, -.1);
  hole.lineTo(-.125, -.1);
  hole.lineTo(-.2925, .282);
  hole.closePath();
  a.holes.push(hole);

  const d = new Shape();
  d.moveTo(.006, .42);
  d.lineTo(.23, .42);
  d.bezierCurveTo(.84, .42, .854, -.335, .276, -.41);
  d.lineTo(.222, -.295);
  d.bezierCurveTo(.684, -.264, .68, .3, .23, .3);
  d.lineTo(.061, .3);
  d.closePath();
  return [a, d];
}

const letters = initials();
const bevel = { depth: .075, bevelThickness: .018, bevelSize: .014, bevelSegments: 3, curveSegments: 24 };

// Procedural studio reflections keep the metal responsive to the viewing
// angle without loading an environment map or running a postprocessing pass.
const vertexShader = `
  varying vec3 vNormalView;
  varying vec3 vEye;
  varying vec3 vPosition;
  void main() {
    vec4 point = modelViewMatrix * vec4(position, 1.);
    vNormalView = normalMatrix * normal;
    vEye = -point.xyz;
    vPosition = (modelMatrix * vec4(position, 1.)).xyz;
    gl_Position = projectionMatrix * point;
  }
`;
const fragmentShader = `
  uniform float sweep;
  varying vec3 vNormalView;
  varying vec3 vEye;
  varying vec3 vPosition;
  void main() {
    vec3 n = normalize(vNormalView);
    vec3 ray = reflect(-normalize(vEye), n);
    float angle = dot(ray, vec3(.83, .55, 0.));
    float softbox = .5 + .5 * cos(9. * angle + 1.4);
    float horizon = smoothstep(-.42, .25, ray.y);
    float light = .18 + .46 * softbox + .32 * horizon;
    vec3 bronze = vec3(.19, .069, .013);
    vec3 tint = mix(bronze, vec3(1., .63, .185), light);
    tint += vec3(.49, .41, .27) * pow(softbox, 6.);
    float stripe = vPosition.x + .4 * vPosition.y - sweep;
    tint += vec3(.85, .68, .41) * exp(-23. * stripe * stripe);
    tint *= .58 + .42 * abs(n.z);
    gl_FragColor = vec4(tint, 1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

function Gold({ uniforms }) {
  return <shaderMaterial vertexShader={vertexShader} fragmentShader={fragmentShader} uniforms={uniforms} />;
}

const ticks = new Float32Array(Array.from({ length: 96 }, (_, i) => {
  const angle = i * Math.PI / 48;
  const inner = i % 8 === 0 ? .862 : .895;
  const x = Math.cos(angle);
  const y = Math.sin(angle);
  return [inner * x, inner * y, .104, .928 * x, .928 * y, .104];
}).flat());

export default function Monogram({ uniforms }) {
  return (
    <group>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[1.015, 1.015, .165, 96]} />
        <Gold uniforms={uniforms} />
      </mesh>
      <mesh rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[.988, .988, .202, 96]} />
        <meshStandardMaterial color="#201d1b" metalness={.48} roughness={.46} />
      </mesh>
      {[[-.082, 1.001, .02], [.085, 1, .024], [.103, .958, .007], [.103, .846, .005]].map(([z, radius, tube]) =>
        <mesh key={radius} position-z={z}>
          <torusGeometry args={[radius, tube, 8, 112]} /><Gold uniforms={uniforms} />
        </mesh>
      )}
      <lineSegments>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[ticks, 3]} />
        </bufferGeometry>
        <lineBasicMaterial color="#efc579" opacity={.63} transparent />
      </lineSegments>
      <mesh position={[.032, 0, .11]} scale={[.92, .92, 1]}>
        <extrudeGeometry args={[letters, bevel]} />
        <Gold uniforms={uniforms} />
      </mesh>
    </group>
  );
}
