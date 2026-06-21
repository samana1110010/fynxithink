import { useMemo } from 'react';
import { Text } from '@react-three/drei';

export function BankBuilding({ w, h, d }: any) {
  return (
    <group>
      {/* Upper Glass Tower */}
      <mesh position={[0, 8 + (h - 8) / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h - 8, d]} />
        <meshPhysicalMaterial color="#a0c4ff" transmission={0.8} opacity={1} transparent roughness={0.1} ior={1.5} envMapIntensity={1.5} />
      </mesh>
      {/* Pillars */}
      <mesh position={[-w / 4 - 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#f8f9fa" roughness={0.2} metalness={0.5} />
      </mesh>
      <mesh position={[w / 4 + 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#f8f9fa" roughness={0.2} metalness={0.5} />
      </mesh>
      {/* Back Wall */}
      <mesh position={[0, 4, -4]} castShadow receiveShadow>
        <boxGeometry args={[8, 8, d - 8]} />
        <meshStandardMaterial color="#f8f9fa" roughness={0.2} metalness={0.5} />
      </mesh>
      {/* Roof */}
      <mesh position={[0, h + 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
         <planeGeometry args={[w, d]} />
         <meshStandardMaterial color="#222" roughness={0.9} />
      </mesh>
      
      {/* ATM Machine */}
      <group position={[-w / 4, 2, d / 2 + 0.1]}>
        <mesh castShadow receiveShadow>
          <boxGeometry args={[2, 4, 1]} />
          <meshStandardMaterial color="#333" metalness={0.8} roughness={0.2} />
        </mesh>
        <mesh position={[0, 0.5, 0.55]}>
          <planeGeometry args={[1.5, 1]} />
          <meshBasicMaterial color="#10b981" />
        </mesh>
        <Text position={[0, 0.5, 0.6]} fontSize={0.2} color="white">
          ATM
        </Text>
      </group>

      {/* Digital Market Screen */}
      <group position={[w / 4, 5, d / 2 + 0.1]}>
        <mesh>
          <planeGeometry args={[6, 2]} />
          <meshBasicMaterial color="#000" />
        </mesh>
        <Text position={[0, 0.3, 0.1]} fontSize={0.4} color="#10b981" anchorX="center">
          TECH +5.2%
        </Text>
        <Text position={[0, -0.3, 0.1]} fontSize={0.4} color="#ef4444" anchorX="center">
          GRN -1.4%
        </Text>
      </group>
    </group>
  );
}

export function OfficeBuilding({ isNight, w, h, d }: any) {
  // Generate windows
  const windows = useMemo(() => {
    const list = [];
    for (let y = 10; y < h - 2; y += 4) {
      for (let x = -w / 2 + 2; x < w / 2 - 1; x += 3) {
        list.push([x, y, d / 2 + 0.05]);
      }
    }
    return list;
  }, [w, h, d]);

  return (
    <group>
      {/* Upper Building */}
      <mesh position={[0, 8 + (h - 8) / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h - 8, d]} />
        <meshStandardMaterial color="#343a40" roughness={0.7} metalness={0.3} />
      </mesh>
      
      {/* Procedural Windows */}
      {windows.map((pos, i) => {
        // Randomly light up some windows at night
        const isLit = isNight && Math.random() > 0.5;
        return (
          <mesh key={i} position={pos as any}>
            <planeGeometry args={[2, 3]} />
            <meshBasicMaterial color={isLit ? '#fef08a' : '#1e293b'} />
          </mesh>
        );
      })}

      {/* Pillars */}
      <mesh position={[-w / 4 - 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#475569" roughness={0.6} />
      </mesh>
      <mesh position={[w / 4 + 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#475569" roughness={0.6} />
      </mesh>
      {/* Back Wall */}
      <mesh position={[0, 4, -4]} castShadow receiveShadow>
        <boxGeometry args={[8, 8, d - 8]} />
        <meshStandardMaterial color="#475569" roughness={0.6} />
      </mesh>
      {/* Roof */}
      <mesh position={[0, h + 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
         <planeGeometry args={[w, d]} />
         <meshStandardMaterial color="#1e293b" roughness={0.9} />
      </mesh>
      {/* AC Unit */}
      <mesh position={[w/4, h + 1, -d/4]} castShadow receiveShadow>
         <boxGeometry args={[3, 2, 3]} />
         <meshStandardMaterial color="#94a3b8" metalness={0.8} />
      </mesh>
    </group>
  );
}

export function HospitalBuilding({ w, h, d }: any) {
  return (
    <group>
      {/* Upper Building */}
      <mesh position={[0, 8 + (h - 8) / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h - 8, d]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.8} />
      </mesh>
      {/* Red Cross Sign */}
      <group position={[0, h - 4, d / 2 + 0.1]}>
        <mesh>
          <planeGeometry args={[2, 6]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <planeGeometry args={[2, 6]} />
          <meshBasicMaterial color="#ef4444" />
        </mesh>
      </group>
      
      {/* Pillars */}
      <mesh position={[-w / 4 - 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>
      <mesh position={[w / 4 + 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>
      {/* Back Wall */}
      <mesh position={[0, 4, -4]} castShadow receiveShadow>
        <boxGeometry args={[8, 8, d - 8]} />
        <meshStandardMaterial color="#e2e8f0" roughness={0.8} />
      </mesh>
      {/* Roof */}
      <mesh position={[0, h + 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
         <planeGeometry args={[w, d]} />
         <meshStandardMaterial color="#cbd5e1" roughness={0.9} />
      </mesh>
      
      {/* Emergency Awning */}
      <mesh position={[0, 9, d / 2 + 2]} castShadow receiveShadow>
         <boxGeometry args={[10, 0.5, 4]} />
         <meshStandardMaterial color="#ef4444" />
      </mesh>
    </group>
  );
}

export function ApartmentBuilding({ isNight, w, h, d }: any) {
  // Generate balconies
  const balconies = useMemo(() => {
    const list = [];
    for (let y = 12; y < h - 2; y += 5) {
      for (let x = -w / 2 + 3; x < w / 2 - 2; x += 5) {
        list.push([x, y, d / 2 + 0.5]);
      }
    }
    return list;
  }, [w, h, d]);

  return (
    <group>
      {/* Upper Building */}
      <mesh position={[0, 8 + (h - 8) / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h - 8, d]} />
        <meshStandardMaterial color="#f59e0b" roughness={0.9} />
      </mesh>
      
      {/* Balconies */}
      {balconies.map((pos, i) => {
        const isLit = isNight && Math.random() > 0.4;
        return (
          <group key={i} position={pos as any}>
            <mesh castShadow receiveShadow>
              <boxGeometry args={[3, 1, 1]} />
              <meshStandardMaterial color="#b45309" />
            </mesh>
            <mesh position={[0, 1.5, -0.49]}>
              <planeGeometry args={[2.8, 2.5]} />
              <meshBasicMaterial color={isLit ? '#fef08a' : '#451a03'} />
            </mesh>
          </group>
        );
      })}

      {/* Pillars */}
      <mesh position={[-w / 4 - 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#d97706" roughness={0.9} />
      </mesh>
      <mesh position={[w / 4 + 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#d97706" roughness={0.9} />
      </mesh>
      {/* Back Wall */}
      <mesh position={[0, 4, -4]} castShadow receiveShadow>
        <boxGeometry args={[8, 8, d - 8]} />
        <meshStandardMaterial color="#d97706" roughness={0.9} />
      </mesh>
      {/* Roof */}
      <mesh position={[0, h + 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
         <planeGeometry args={[w, d]} />
         <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function MallBuilding({ w, h, d }: any) {
  return (
    <group>
      {/* Upper Building */}
      <mesh position={[0, 8 + (h - 8) / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h - 8, d]} />
        <meshStandardMaterial color="#8b5cf6" roughness={0.4} />
      </mesh>
      
      {/* Giant Neon Billboard */}
      <group position={[0, h - 2, d / 2 + 0.1]}>
        <mesh>
          <planeGeometry args={[w - 4, 4]} />
          <meshBasicMaterial color="#000" />
        </mesh>
        <Text position={[0, 0, 0.1]} fontSize={2} color="#c084fc" outlineWidth={0.1} outlineColor="#581c87">
          SHOP. DINE. LIVE.
        </Text>
      </group>

      {/* Pillars */}
      <mesh position={[-w / 4 - 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#7c3aed" roughness={0.4} />
      </mesh>
      <mesh position={[w / 4 + 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#7c3aed" roughness={0.4} />
      </mesh>
      {/* Back Wall */}
      <mesh position={[0, 4, -4]} castShadow receiveShadow>
        <boxGeometry args={[8, 8, d - 8]} />
        <meshStandardMaterial color="#7c3aed" roughness={0.4} />
      </mesh>
      {/* Roof */}
      <mesh position={[0, h + 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
         <planeGeometry args={[w, d]} />
         <meshStandardMaterial color="#4c1d95" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function UniversityBuilding({ w, h, d }: any) {
  return (
    <group>
      <mesh position={[0, 8 + (h - 8) / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h - 8, d]} />
        <meshStandardMaterial color="#e5e7eb" roughness={0.9} />
      </mesh>
      {/* Pillars */}
      <mesh position={[-w / 4 - 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#9ca3af" roughness={0.8} />
      </mesh>
      <mesh position={[w / 4 + 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#9ca3af" roughness={0.8} />
      </mesh>
      <mesh position={[0, 4, -4]} castShadow receiveShadow>
        <boxGeometry args={[8, 8, d - 8]} />
        <meshStandardMaterial color="#9ca3af" roughness={0.8} />
      </mesh>
      {/* Roof Dome */}
      <mesh position={[0, h + 2, 0]} castShadow receiveShadow>
         <sphereGeometry args={[w/3, 16, 16, 0, Math.PI * 2, 0, Math.PI / 2]} />
         <meshStandardMaterial color="#1f2937" roughness={0.5} metalness={0.5} />
      </mesh>
    </group>
  );
}

export function RealEstateBuilding({ w, h, d }: any) {
  return (
    <group>
      <mesh position={[0, 8 + (h - 8) / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h - 8, d]} />
        <meshStandardMaterial color="#0284c7" roughness={0.6} />
      </mesh>
      {/* Property Listings Board */}
      <group position={[0, h - 3, d / 2 + 0.1]}>
        <mesh>
          <planeGeometry args={[w - 2, 4]} />
          <meshBasicMaterial color="#bae6fd" />
        </mesh>
        <Text position={[0, 0, 0.1]} fontSize={1.5} color="#0369a1" outlineWidth={0.05} outlineColor="#fff">
          PROPERTIES
        </Text>
      </group>
      <mesh position={[-w / 4 - 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.6} />
      </mesh>
      <mesh position={[w / 4 + 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.6} />
      </mesh>
      <mesh position={[0, 4, -4]} castShadow receiveShadow>
        <boxGeometry args={[8, 8, d - 8]} />
        <meshStandardMaterial color="#38bdf8" roughness={0.6} />
      </mesh>
      <mesh position={[0, h + 0.1, 0]} rotation={[-Math.PI / 2, 0, 0]} receiveShadow>
         <planeGeometry args={[w, d]} />
         <meshStandardMaterial color="#0c4a6e" roughness={0.9} />
      </mesh>
    </group>
  );
}

export function CarDealershipBuilding({ w, h, d }: any) {
  return (
    <group>
      {/* Showroom Glass Ceiling */}
      <mesh position={[0, 8 + (h - 8) / 2, 0]} castShadow receiveShadow>
        <boxGeometry args={[w, h - 8, d]} />
        <meshPhysicalMaterial color="#ffc2d1" transmission={0.9} opacity={1} transparent roughness={0.1} ior={1.4} envMapIntensity={1.5} />
      </mesh>
      
      {/* Front Showroom Sign */}
      <group position={[0, h - 3, d / 2 + 0.1]}>
        <mesh>
          <planeGeometry args={[w - 2, 4]} />
          <meshBasicMaterial color="#e11d48" />
        </mesh>
        <Text position={[0, 0, 0.1]} fontSize={1.5} color="white" outlineWidth={0.05} outlineColor="#000">
          AUTO SHOWROOM
        </Text>
      </group>
      
      {/* Structure Columns */}
      <mesh position={[-w / 4 - 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#f43f5e" roughness={0.2} metalness={0.5} />
      </mesh>
      <mesh position={[w / 4 + 2, 4, 0]} castShadow receiveShadow>
        <boxGeometry args={[w / 2 - 4, 8, d]} />
        <meshStandardMaterial color="#f43f5e" roughness={0.2} metalness={0.5} />
      </mesh>
      <mesh position={[0, 4, -4]} castShadow receiveShadow>
        <boxGeometry args={[8, 8, d - 8]} />
        <meshStandardMaterial color="#f43f5e" roughness={0.2} metalness={0.5} />
      </mesh>
      
      {/* Tiny Showroom Cars (decorative box-cars inside showroom floor) */}
      <group position={[-w / 6, 0.5, 0]}>
        <mesh castShadow>
          <boxGeometry args={[2, 0.8, 1]} />
          <meshStandardMaterial color="#3b82f6" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
      <group position={[w / 6, 0.5, 0]}>
        <mesh castShadow>
          <boxGeometry args={[2, 0.8, 1]} />
          <meshStandardMaterial color="#e11d48" metalness={0.8} roughness={0.2} />
        </mesh>
      </group>
    </group>
  );
}

export function PlayerHouseBuilding({ w, h, d }: any) {
  return (
    <group>
      {/* House Base / Floor */}
      <mesh position={[0, 0.1, 0]} receiveShadow>
        <boxGeometry args={[w, 0.2, d]} />
        <meshStandardMaterial color="#78350f" roughness={0.8} />
      </mesh>
      {/* Cottage Walls (Open front, solid sides and back) */}
      <mesh position={[0, h/2, -d/2 + 0.5]} castShadow>
        <boxGeometry args={[w, h, 1]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.9} />
      </mesh>
      <mesh position={[-w/2 + 0.5, h/2, 0]} castShadow>
        <boxGeometry args={[1, h, d]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.9} />
      </mesh>
      <mesh position={[w/2 - 0.5, h/2, 0]} castShadow>
        <boxGeometry args={[1, h, d]} />
        <meshStandardMaterial color="#fef3c7" roughness={0.9} />
      </mesh>
      {/* Slanted Roof */}
      <mesh position={[0, h + 1.5, 0]} rotation={[0, Math.PI / 4, 0]} castShadow>
        <coneGeometry args={[w * 0.8, 4, 4]} />
        <meshStandardMaterial color="#991b1b" roughness={0.5} />
      </mesh>
      
      {/* Interior Furniture: The Bed! */}
      <group position={[-w/4, 0.2, -d/4]}>
        {/* Mattress */}
        <mesh position={[0, 0.4, 0]} castShadow>
          <boxGeometry args={[3, 0.8, 5]} />
          <meshStandardMaterial color="#38bdf8" roughness={0.8} />
        </mesh>
        {/* Pillow */}
        <mesh position={[0, 0.9, -2]} castShadow>
          <boxGeometry args={[2.4, 0.3, 1]} />
          <meshStandardMaterial color="#f8fafc" roughness={0.9} />
        </mesh>
        {/* Blanket/Sheet folded */}
        <mesh position={[0, 0.81, 1]} castShadow>
          <boxGeometry args={[3.05, 0.05, 3.01]} />
          <meshStandardMaterial color="#bae6fd" roughness={0.9} />
        </mesh>
        {/* Headboard */}
        <mesh position={[0, 1.2, -2.4]} castShadow>
          <boxGeometry args={[3.2, 2, 0.2]} />
          <meshStandardMaterial color="#78350f" />
        </mesh>
      </group>
      
      {/* Interior Furniture: Wardrobe/Cabinet */}
      <mesh position={[w/4, 2.5, -d/3]} castShadow>
        <boxGeometry args={[2, 5, 2.5]} />
        <meshStandardMaterial color="#78350f" roughness={0.9} />
      </mesh>
      
      {/* Cozy Rug */}
      <mesh position={[0, 0.21, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[6, 4]} />
        <meshStandardMaterial color="#ec4899" roughness={0.9} />
      </mesh>
    </group>
  );
}
