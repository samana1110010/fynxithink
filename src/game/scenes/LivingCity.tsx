import { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

export function Traffic() {
  const cars = useMemo(() => {
    const list = [];
    for (let i = 0; i < 10; i++) {
      const isXRoad = Math.random() > 0.5;
      const direction = Math.random() > 0.5 ? 1 : -1;
      
      list.push({
        id: i,
        x: isXRoad ? (Math.random() - 0.5) * 200 : (direction > 0 ? 4 : -4),
        z: !isXRoad ? (Math.random() - 0.5) * 200 : (direction > 0 ? 4 : -4),
        isXRoad,
        direction,
        speed: 15 + Math.random() * 10,
        color: new THREE.Color().setHSL(Math.random(), 0.8, 0.5)
      });
    }
    return list;
  }, []);

  const groupRef = useRef<THREE.Group>(null);

  useFrame((_, delta) => {
    if (!groupRef.current) return;
    cars.forEach((car, i) => {
      if (car.isXRoad) {
        car.x += car.speed * car.direction * delta;
        if (car.x > 100) car.x = -100;
        if (car.x < -100) car.x = 100;
      } else {
        car.z += car.speed * car.direction * delta;
        if (car.z > 100) car.z = -100;
        if (car.z < -100) car.z = 100;
      }
      
      const child = groupRef.current!.children[i] as THREE.Group;
      if (child) {
        child.position.set(car.x, 0.5, car.z);
      }
    });
  });

  return (
    <group ref={groupRef}>
      {cars.map((car, i) => (
        <group key={i} rotation={[0, car.isXRoad ? (car.direction > 0 ? 0 : Math.PI) : (car.direction > 0 ? Math.PI/2 : -Math.PI/2), 0]}>
          {/* Car Body */}
          <mesh castShadow receiveShadow position={[0, 0.5, 0]}>
            <boxGeometry args={[4, 1, 2]} />
            <meshStandardMaterial color={car.color} />
          </mesh>
          {/* Car Top */}
          <mesh castShadow receiveShadow position={[0, 1.25, 0]}>
            <boxGeometry args={[2, 0.5, 1.8]} />
            <meshStandardMaterial color="#222" />
          </mesh>
          {/* Headlights */}
          <mesh position={[2.01, 0.5, 0.7]}>
            <boxGeometry args={[0.1, 0.3, 0.4]} />
            <meshBasicMaterial color="#ffffee" />
          </mesh>
          <mesh position={[2.01, 0.5, -0.7]}>
            <boxGeometry args={[0.1, 0.3, 0.4]} />
            <meshBasicMaterial color="#ffffee" />
          </mesh>
          {/* Taillights */}
          <mesh position={[-2.01, 0.5, 0.7]}>
            <boxGeometry args={[0.1, 0.3, 0.4]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
          <mesh position={[-2.01, 0.5, -0.7]}>
            <boxGeometry args={[0.1, 0.3, 0.4]} />
            <meshBasicMaterial color="#ef4444" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function Pedestrians() {
  const peds = useMemo(() => {
    const list = [];
    for (let i = 0; i < 65; i++) {
      const isXSidewalk = Math.random() > 0.5;
      const direction = Math.random() > 0.5 ? 1 : -1;
      
      list.push({
        id: i,
        x: isXSidewalk ? (Math.random() - 0.5) * 200 : (direction > 0 ? 12 : -12),
        z: !isXSidewalk ? (Math.random() - 0.5) * 200 : (direction > 0 ? 12 : -12),
        isXSidewalk,
        direction,
        speed: 2 + Math.random() * 2,
        color: new THREE.Color().setHSL(Math.random(), 0.5, 0.4)
      });
    }
    return list;
  }, []);

  const groupRef = useRef<THREE.Group>(null);
  
  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const time = state.clock.elapsedTime;
    peds.forEach((ped, i) => {
      if (ped.isXSidewalk) {
        ped.x += ped.speed * ped.direction * delta;
        if (ped.x > 100) ped.x = -100;
        if (ped.x < -100) ped.x = 100;
      } else {
        ped.z += ped.speed * ped.direction * delta;
        if (ped.z > 100) ped.z = -100;
        if (ped.z < -100) ped.z = 100;
      }
      
      const child = groupRef.current!.children[i] as THREE.Group;
      if (child) {
        child.position.set(ped.x, 1, ped.z);
        // Bobbing to simulate walking
        child.position.y = 1 + Math.abs(Math.sin(time * ped.speed * 4)) * 0.15;
      }
    });
  });

  return (
    <group ref={groupRef}>
      {peds.map((ped, i) => (
        <group key={i} rotation={[0, ped.isXSidewalk ? (ped.direction > 0 ? 0 : Math.PI) : (ped.direction > 0 ? Math.PI/2 : -Math.PI/2), 0]}>
          {/* Capsule Body */}
          <mesh castShadow receiveShadow position={[0, 0.5, 0]}>
            <capsuleGeometry args={[0.3, 1, 4, 8]} />
            <meshStandardMaterial color={ped.color} />
          </mesh>
          {/* Head */}
          <mesh castShadow receiveShadow position={[0, 1.3, 0]}>
            <sphereGeometry args={[0.25, 8, 8]} />
            <meshStandardMaterial color="#ffccaa" />
          </mesh>
          {/* Eyes */}
          <mesh position={[0.2, 1.4, 0.08]}>
            <sphereGeometry args={[0.04, 4, 4]} />
            <meshBasicMaterial color="#000" />
          </mesh>
          <mesh position={[0.2, 1.4, -0.08]}>
            <sphereGeometry args={[0.04, 4, 4]} />
            <meshBasicMaterial color="#000" />
          </mesh>
          {/* Mouth */}
          <mesh position={[0.22, 1.22, 0]}>
            <boxGeometry args={[0.02, 0.03, 0.08]} />
            <meshBasicMaterial color="#c00" />
          </mesh>
        </group>
      ))}
    </group>
  );
}

export function StreetProps({ isNight }: { isNight: boolean }) {
  const props = useMemo(() => {
    const list = [];
    // Place streetlamps along the main X road
    for (let x = -80; x <= 80; x += 30) {
      if (Math.abs(x) < 15) continue; // Skip intersection
      list.push({ type: 'lamp', x, z: 11 });
      list.push({ type: 'lamp', x, z: -11 });
    }
    // Place streetlamps along the main Z road
    for (let z = -80; z <= 80; z += 30) {
      if (Math.abs(z) < 15) continue; // Skip intersection
      list.push({ type: 'lamp', x: 11, z });
      list.push({ type: 'lamp', x: -11, z });
    }
    // Place benches
    list.push({ type: 'bench', x: 20, z: 11 });
    list.push({ type: 'bench', x: -20, z: -11 });
    list.push({ type: 'bench', x: 11, z: 20 });
    return list;
  }, []);

  return (
    <group>
      {props.map((p, i) => {
        if (p.type === 'lamp') {
          return (
            <group key={i} position={[p.x, 0, p.z]}>
              <mesh position={[0, 4, 0]} castShadow>
                <cylinderGeometry args={[0.1, 0.1, 8]} />
                <meshStandardMaterial color="#222" />
              </mesh>
              <mesh position={[0, 8, 0]}>
                <sphereGeometry args={[0.5]} />
                <meshBasicMaterial color={isNight ? "#ffffcc" : "#e2e8f0"} />
              </mesh>
              {isNight && (
                <pointLight position={[0, 7, 0]} intensity={1} color="#ffffcc" distance={20} />
              )}
            </group>
          );
        }
        if (p.type === 'bench') {
          const rotation = p.x === 11 ? Math.PI/2 : (p.z > 0 ? Math.PI : 0);
          return (
            <group key={i} position={[p.x, 0.5, p.z]} rotation={[0, rotation, 0]}>
              <mesh castShadow position={[0, 0, 0]}>
                <boxGeometry args={[3, 0.2, 1]} />
                <meshStandardMaterial color="#8b4513" roughness={0.9} />
              </mesh>
              <mesh castShadow position={[0, 0.8, -0.4]}>
                <boxGeometry args={[3, 1, 0.2]} />
                <meshStandardMaterial color="#8b4513" roughness={0.9} />
              </mesh>
            </group>
          );
        }
        return null;
      })}
    </group>
  );
}
