import React, { useLayoutEffect } from 'react';
import { useLoader } from '@react-three/fiber';
import { SRGBColorSpace, TextureLoader } from 'three';
import { portraitCrop } from './introPlayback';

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
  const inner = i % 8 === 0 ? .918 : .933;
  const x = Math.cos(angle);
  const y = Math.sin(angle);
  return [inner * x, inner * y, .104, .963 * x, .963 * y, .104];
}).flat());

export default function PortraitFrame({ photo, uniforms }) {
  // Load the chosen URL at native resolution. A responsive <img> can report
  // density-adjusted dimensions smaller than the pixels uploaded to WebGL.
  const portrait = useLoader(TextureLoader, photo);
  useLayoutEffect(() => {
    const crop = portraitCrop(portrait.image.width, portrait.image.height);
    portrait.colorSpace = SRGBColorSpace;
    portrait.repeat.set(...crop.repeat);
    portrait.offset.set(...crop.offset);
    portrait.needsUpdate = true;
    return () => {
      portrait.dispose();
      useLoader.clear(TextureLoader, photo);
    };
  }, [photo, portrait]);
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
      {[[-.082, 1.001, .02], [.085, 1, .024], [.103, .976, .006], [.11, .9, .012]].map(([z, radius, tube]) =>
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
      <mesh position-z={.107}>
        <circleGeometry args={[.9, 112]} />
        <meshBasicMaterial map={portrait} toneMapped={false} />
      </mesh>
    </group>
  );
}
