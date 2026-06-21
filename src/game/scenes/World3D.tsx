import { useRef, useEffect, useMemo, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { PointerLockControls, Sky, Stars, Text, useTexture } from '@react-three/drei';
import * as THREE from 'three';
import { BankBuilding, OfficeBuilding, HospitalBuilding, ApartmentBuilding, MallBuilding, UniversityBuilding, RealEstateBuilding, CarDealershipBuilding, PlayerHouseBuilding } from './Buildings';
import { Traffic, Pedestrians, StreetProps } from './LivingCity';
import { GameManager } from '../GameManager';

const BUILDINGS = [
  { id: 'bank', color: '#ffffff', position: [-30, 0, -30], size: [20, 20, 20], label: 'CITY BANK', textureMap: '/textures/bank.png' },
  { id: 'office', color: '#d1d5db', position: [-30, 0, 30], size: [20, 40, 20], label: 'CORPORATE HQ', textureMap: '/textures/office.png', rotation: [0, Math.PI, 0] },
  { id: 'apartment', color: '#f59e0b', position: [30, 0, 30], size: [20, 30, 20], label: 'LUXURY APARTMENTS', textureMap: '/textures/apartment.png', rotation: [0, Math.PI, 0] },
  { id: 'hospital', color: '#f8fafc', position: [30, 0, -30], size: [24, 15, 20], label: 'CITY HOSPITAL', textureMap: '/textures/hospital.png' },
  { id: 'mall', color: '#8b5cf6', position: [0, 0, 50], size: [40, 12, 20], label: 'THE MALL', textureMap: '/textures/apartment.png', rotation: [0, Math.PI, 0] },
  { id: 'university', color: '#e5e7eb', position: [60, 0, -30], size: [25, 20, 20], label: 'CITY UNIVERSITY' },
  { id: 'realestate', color: '#0284c7', position: [60, 0, 30], size: [20, 16, 20], label: 'REAL ESTATE', rotation: [0, Math.PI, 0] },
  { id: 'dealership', color: '#f43f5e', position: [-60, 0, 30], size: [20, 16, 20], label: 'CAR DEALERSHIP', rotation: [0, Math.PI, 0] },
  { id: 'playerhouse', color: '#10b981', position: [-60, 0, -30], size: [16, 10, 16], label: 'MY COTTAGE HOUSE' },
];

const RECEPTIONISTS: Record<string, { name: string, color: string }> = {
  bank: { name: 'BANK TELLER', color: '#10b981' },
  office: { name: 'HR MANAGER', color: '#3b82f6' },
  hospital: { name: 'DOCTOR', color: '#ef4444' },
  apartment: { name: 'LANDLORD', color: '#f59e0b' },
  mall: { name: 'STORE CLERK', color: '#a855f7' },
  university: { name: 'ADVISOR', color: '#6b7280' },
  realestate: { name: 'BROKER', color: '#0ea5e9' },
  dealership: { name: 'CAR DEALER', color: '#e11d48' }
};

const MOVEMENT_SPEED = 20;

function PlayerController({ onInteract, onHover, isPaused, onOpenProfile }: any) {
  const { camera } = useThree();
  const keys = useRef<{ [key: string]: boolean }>({});
  const bobbingTime = useRef(0);
  const lastHover = useRef<string | null>(null);
  const initialized = useRef(false);

  const playerModelRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const characterYaw = useRef(0);
  
  // Driving State
  const [isDriving, setIsDriving] = useState(false);
  const carPos = useRef(new THREE.Vector3(15, 2, 15));
  const carYaw = useRef(0);
  const carSpeed = useRef(0);

  // View state & walking logical position
  const [isThirdPerson, setIsThirdPerson] = useState(true);
  const playerPos = useRef(new THREE.Vector3(0, 0, 0));
  
  useEffect(() => {
    if (!initialized.current) {
      camera.position.set(0, 2, 0);
      playerPos.current.set(0, 0, 0);
      initialized.current = true;
    }
  }, [camera]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => { 
      keys.current[e.code] = true; 
      
      // Toggle Driving on 'F' key
      if (e.code === 'KeyF' && !isPaused) {
        const gm = GameManager.getInstance();
        if (!gm.carOwned) {
          gm.pushNotification("You do not own this vehicle! Visit the Car Dealership to purchase one.", "danger");
          return;
        }
        setIsDriving(prev => {
          if (!prev) {
            // Check if close to car (using playerPos.current)
            const dist = playerPos.current.distanceTo(new THREE.Vector3(15, playerPos.current.y, 15));
            if (dist < 10) {
              gm.pushNotification("Entered car. Drive with WASD! [F] to Exit.", "success");
              carPos.current.copy(playerPos.current);
              carPos.current.y = 2; // Driving height
              return true;
            } else {
              gm.pushNotification("You are too far from your car (parked near apartments).", "warning");
              return false;
            }
          } else {
            gm.pushNotification("Exited car.", "info");
            // Set walking player position to where car was parked
            playerPos.current.copy(carPos.current);
            playerPos.current.y = 0;
            return false;
          }
        });
      }

      // Toggle camera view mode on 'V' key
      if (e.code === 'KeyV' && !isPaused && !isDriving) {
        setIsThirdPerson(prev => !prev);
        const gm = GameManager.getInstance();
        gm.pushNotification("Camera view toggled.", "info");
      }
    };
    
    const handleKeyUp = (e: KeyboardEvent) => { keys.current[e.code] = false; };
    
    const handleKeySpace = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !isPaused && !isDriving) {
        let nearest = null;
        let minDist = 8;
        const refPos = playerPos.current;
        BUILDINGS.forEach((b: any) => {
          const isRotated = !!b.rotation;
          const deskX = b.position[0];
          const localZ = b.size[2] / 2 - 4;
          const deskZ = b.position[2] + (isRotated ? -localZ : localZ);
          const dist = Math.hypot(refPos.x - deskX, refPos.z - deskZ);
          if (dist < minDist) {
            nearest = b.id;
            minDist = dist;
          }
        });
        if (nearest) {
          document.exitPointerLock();
          onInteract(nearest);
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('keydown', handleKeySpace);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('keydown', handleKeySpace);
    };
  }, [camera, onInteract, isPaused, isDriving]);

  useFrame((state, delta) => {
    if (isPaused) return;

    const moveDir = new THREE.Vector3(0, 0, 0);

    if (isDriving) {
      // Car Physics & Driving Control
      const maxSpeed = 60;
      const acceleration = 30;
      const friction = 15;
      const turnSpeed = 2.0;

      // Accelerating
      if (keys.current['KeyW'] || keys.current['ArrowUp']) {
        carSpeed.current = Math.min(maxSpeed, carSpeed.current + acceleration * delta);
      } else if (keys.current['KeyS'] || keys.current['ArrowDown']) {
        carSpeed.current = Math.max(-maxSpeed/2, carSpeed.current - acceleration * delta);
      } else {
        // Slow down with friction
        if (carSpeed.current > 0) carSpeed.current = Math.max(0, carSpeed.current - friction * delta);
        else if (carSpeed.current < 0) carSpeed.current = Math.min(0, carSpeed.current + friction * delta);
      }

      // Steering
      if (keys.current['KeyA'] || keys.current['ArrowLeft']) {
        carYaw.current += turnSpeed * delta * (carSpeed.current >= 0 ? 1 : -1);
      }
      if (keys.current['KeyD'] || keys.current['ArrowRight']) {
        carYaw.current -= turnSpeed * delta * (carSpeed.current >= 0 ? 1 : -1);
      }

      // Calculate new position
      const dirX = Math.sin(carYaw.current);
      const dirZ = Math.cos(carYaw.current);
      carPos.current.x += dirX * carSpeed.current * delta;
      carPos.current.z += dirZ * carSpeed.current * delta;

      // Collision checks with buildings
      BUILDINGS.forEach((b: any) => {
        const dist = Math.hypot(carPos.current.x - b.position[0], carPos.current.z - b.position[2]);
        const collisionThreshold = Math.max(b.size[0], b.size[2]) / 2 + 3;
        if (dist < collisionThreshold) {
          // Bounce off
          carSpeed.current = -carSpeed.current * 0.4;
          carPos.current.x += dirX * carSpeed.current * delta * 2;
          carPos.current.z += dirZ * carSpeed.current * delta * 2;
          
          // Trigger visual collision dent event
          const gm = GameManager.getInstance();
          gm.pushNotification("💥 Fender Bender! Car dented slightly. Visual-only damage.", "warning");
        }
      });

      // Clamp position to boundaries (extended map)
      if (carPos.current.x > 195) { carPos.current.x = 195; carSpeed.current = 0; }
      if (carPos.current.x < -195) { carPos.current.x = -195; carSpeed.current = 0; }
      if (carPos.current.z > 195) { carPos.current.z = 195; carSpeed.current = 0; }
      if (carPos.current.z < -195) { carPos.current.z = -195; carSpeed.current = 0; }

      // Update camera position to follow car
      camera.position.copy(carPos.current);
      camera.position.y = 2.2; // Dashboard height

      // Smoothly rotate camera direction towards car heading direction
      const targetQuat = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), carYaw.current + Math.PI);
      camera.quaternion.slerp(targetQuat, 0.05);

    } else {
      // Normal Walking Controls
      const dir = new THREE.Vector3();
      const right = new THREE.Vector3();
      camera.getWorldDirection(dir);
      dir.y = 0;
      dir.normalize();
      right.crossVectors(camera.up, dir).normalize();

      let isMoving = false;

      const oldX = playerPos.current.x;
      const oldZ = playerPos.current.z;

      if (keys.current['KeyW'] || keys.current['ArrowUp']) { 
        playerPos.current.addScaledVector(dir, MOVEMENT_SPEED * delta); 
        moveDir.add(dir); 
        isMoving = true; 
      }
      if (keys.current['KeyS'] || keys.current['ArrowDown']) { 
        playerPos.current.addScaledVector(dir, -MOVEMENT_SPEED * delta); 
        moveDir.addScaledVector(dir, -1); 
        isMoving = true; 
      }
      if (keys.current['KeyA'] || keys.current['ArrowLeft']) { 
        playerPos.current.addScaledVector(right, MOVEMENT_SPEED * delta); 
        moveDir.add(right); 
        isMoving = true; 
      }
      if (keys.current['KeyD'] || keys.current['ArrowRight']) { 
        playerPos.current.addScaledVector(right, -MOVEMENT_SPEED * delta); 
        moveDir.addScaledVector(right, -1); 
        isMoving = true; 
      }
      
      // Collision checks with buildings during walking
      BUILDINGS.forEach((b: any) => {
        let dx = playerPos.current.x - b.position[0];
        let dz = playerPos.current.z - b.position[2];
        const isRotated = !!b.rotation;

        if (isRotated) {
          dx = -dx;
          dz = -dz;
        }

        const halfW = b.size[0] / 2;
        const halfD = b.size[2] / 2;

        const insideX = Math.abs(dx) < (halfW + 0.5);
        const insideZ = dz > -halfD - 0.5 && dz < (halfD - 5.5);

        if (insideX && insideZ) {
          playerPos.current.x = oldX;
          playerPos.current.z = oldZ;
        }
      });

      // Boundaries (extended map)
      if (playerPos.current.x > 195) playerPos.current.x = 195;
      if (playerPos.current.x < -195) playerPos.current.x = -195;
      if (playerPos.current.z > 195) playerPos.current.z = 195;
      if (playerPos.current.z < -195) playerPos.current.z = -195;
      
      let bob = 0;
      if (isMoving) {
        bobbingTime.current += delta * 12;
        bob = Math.sin(bobbingTime.current) * 0.15;
      } else {
        bobbingTime.current = 0;
      }

      // Camera view positioning
      if (isThirdPerson) {
        const camDir = new THREE.Vector3();
        camera.getWorldDirection(camDir);
        // Position camera behind player
        const targetCamPos = playerPos.current.clone()
          .add(new THREE.Vector3(0, 2.5, 0))
          .addScaledVector(camDir, -6);
        camera.position.copy(targetCamPos);
      } else {
        camera.position.copy(playerPos.current).add(new THREE.Vector3(0, 2 + bob, 0));
      }
    }

    // Interaction Prompt Detection (using refPos)
    let nearest: any = null;
    let minDist = 8;
    const refPos = isDriving ? carPos.current : playerPos.current;
    BUILDINGS.forEach((b: any) => {
      const isRotated = !!b.rotation;
      const deskX = b.position[0];
      const localZ = b.size[2] / 2 - 4;
      const deskZ = b.position[2] + (isRotated ? -localZ : localZ);
      const dist = Math.hypot(refPos.x - deskX, refPos.z - deskZ);
      if (dist < minDist) {
        nearest = b;
        minDist = dist;
      }
    });

    const currentHover = nearest ? nearest.label : null;
    if (currentHover !== lastHover.current) {
      lastHover.current = currentHover;
      if (onHover) onHover(currentHover);
    }

    // Update player model position, rotation and limb swing
    const isMovingVal = keys.current['KeyW'] || keys.current['ArrowUp'] || 
                        keys.current['KeyS'] || keys.current['ArrowDown'] || 
                        keys.current['KeyA'] || keys.current['ArrowLeft'] || 
                        keys.current['KeyD'] || keys.current['ArrowRight'];

    if (playerModelRef.current) {
      if (!isDriving && isThirdPerson) {
        playerModelRef.current.position.set(playerPos.current.x, 0, playerPos.current.z);
        playerModelRef.current.visible = true;

        if (isMovingVal) {
          const swingSpeed = 10;
          const time = state.clock.getElapsedTime() * swingSpeed;
          const swingAngle = Math.sin(time) * 0.6;

          if (leftLegRef.current) leftLegRef.current.rotation.x = swingAngle;
          if (rightLegRef.current) rightLegRef.current.rotation.x = -swingAngle;
          if (leftArmRef.current) leftArmRef.current.rotation.x = -swingAngle;
          if (rightArmRef.current) rightArmRef.current.rotation.x = swingAngle;
          
          playerModelRef.current.position.y = Math.abs(Math.sin(time * 2)) * 0.08;

          // Rotate character smoothly to face actual walk direction
          if (moveDir.lengthSq() > 0.001) {
            moveDir.normalize();
            const targetAngle = Math.atan2(moveDir.x, moveDir.z);
            let diff = targetAngle - characterYaw.current;
            diff = Math.atan2(Math.sin(diff), Math.cos(diff));
            characterYaw.current += diff * 12 * delta;
          }
        } else {
          const lerpSpeed = 0.15;
          if (leftLegRef.current) leftLegRef.current.rotation.x = THREE.MathUtils.lerp(leftLegRef.current.rotation.x, 0, lerpSpeed);
          if (rightLegRef.current) rightLegRef.current.rotation.x = THREE.MathUtils.lerp(rightLegRef.current.rotation.x, 0, lerpSpeed);
          if (leftArmRef.current) leftArmRef.current.rotation.x = THREE.MathUtils.lerp(leftArmRef.current.rotation.x, 0, lerpSpeed);
          if (rightArmRef.current) rightArmRef.current.rotation.x = THREE.MathUtils.lerp(rightArmRef.current.rotation.x, 0, lerpSpeed);
          
          playerModelRef.current.position.y = THREE.MathUtils.lerp(playerModelRef.current.position.y, 0, lerpSpeed);
        }

        playerModelRef.current.rotation.y = characterYaw.current;
      } else {
        playerModelRef.current.visible = false;
      }
    }
  });


  return (
    <group>
      {/* Player Model (always in tree, visibility controlled via ref in useFrame) */}
      <group 
        ref={playerModelRef} 
        visible={false}
        onClick={(e) => {
          e.stopPropagation();
          if (onOpenProfile) onOpenProfile();
        }}
      >
        {/* Shirt/Body */}
        <mesh castShadow receiveShadow position={[0, 1.0, 0]}>
          <capsuleGeometry args={[0.3, 0.6, 4, 8]} />
          <meshStandardMaterial color="#3b82f6" roughness={0.5} />
        </mesh>
        {/* Backpack */}
        <mesh position={[0, 1.0, -0.36]} castShadow>
          <boxGeometry args={[0.42, 0.55, 0.2]} />
          <meshStandardMaterial color="#f59e0b" roughness={0.7} />
        </mesh>
        <mesh position={[0, 0.85, -0.47]} castShadow>
          <boxGeometry args={[0.32, 0.28, 0.08]} />
          <meshStandardMaterial color="#d97706" />
        </mesh>
        {/* Left Leg */}
        <group ref={leftLegRef} position={[-0.15, 0.6, 0]}>
          <mesh castShadow position={[0, -0.3, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          {/* Left Shoe */}
          <mesh position={[0, -0.6, 0.08]} castShadow>
            <boxGeometry args={[0.16, 0.12, 0.3]} />
            <meshStandardMaterial color="#ffffff" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.65, 0.08]} castShadow>
            <boxGeometry args={[0.18, 0.04, 0.32]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
        {/* Right Leg */}
        <group ref={rightLegRef} position={[0.15, 0.6, 0]}>
          <mesh castShadow position={[0, -0.3, 0]}>
            <cylinderGeometry args={[0.09, 0.09, 0.6]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
          {/* Right Shoe */}
          <mesh position={[0, -0.6, 0.08]} castShadow>
            <boxGeometry args={[0.16, 0.12, 0.3]} />
            <meshStandardMaterial color="#ffffff" roughness={0.5} />
          </mesh>
          <mesh position={[0, -0.65, 0.08]} castShadow>
            <boxGeometry args={[0.18, 0.04, 0.32]} />
            <meshStandardMaterial color="#1e293b" />
          </mesh>
        </group>
        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.4, 1.1, 0]}>
          <mesh castShadow position={[0, -0.25, 0]}>
            <capsuleGeometry args={[0.08, 0.4, 4, 8]} />
            <meshStandardMaterial color="#3b82f6" />
          </mesh>
          {/* Left Hand */}
          <mesh position={[0, -0.48, 0]} castShadow>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial color="#ffccaa" />
          </mesh>
        </group>
        {/* Right Arm */}
        <group ref={rightArmRef} position={[0.4, 1.1, 0]}>
          <mesh castShadow position={[0, -0.25, 0]}>
            <capsuleGeometry args={[0.08, 0.4, 4, 8]} />
            <meshStandardMaterial color="#3b82f6" />
          </mesh>
          {/* Right Hand */}
          <mesh position={[0, -0.48, 0]} castShadow>
            <sphereGeometry args={[0.08, 8, 8]} />
            <meshStandardMaterial color="#ffccaa" />
          </mesh>
        </group>
        {/* Head */}
        <mesh castShadow position={[0, 1.55, 0]}>
          <sphereGeometry args={[0.22, 8, 8]} />
          <meshStandardMaterial color="#ffccaa" />
        </mesh>
        {/* Hair */}
        <group position={[0, 1.67, -0.05]}>
          <mesh castShadow>
            <boxGeometry args={[0.45, 0.18, 0.45]} />
            <meshStandardMaterial color="#4a3728" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.06, 0.18]} castShadow>
            <boxGeometry args={[0.42, 0.08, 0.08]} />
            <meshStandardMaterial color="#4a3728" roughness={0.8} />
          </mesh>
          <mesh position={[0, -0.12, -0.15]} castShadow>
            <boxGeometry args={[0.45, 0.2, 0.18]} />
            <meshStandardMaterial color="#4a3728" roughness={0.8} />
          </mesh>
        </group>
        {/* Headphones */}
        <group position={[0, 1.55, 0]}>
          {/* Band */}
          <mesh castShadow>
            <torusGeometry args={[0.24, 0.025, 8, 24, Math.PI]} />
            <meshStandardMaterial color="#10b981" roughness={0.3} />
          </mesh>
          {/* Left Earpad */}
          <mesh position={[-0.23, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.08, 12]} />
            <meshStandardMaterial color="#1f2937" roughness={0.5} />
          </mesh>
          <mesh position={[-0.26, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.04, 12]} />
            <meshStandardMaterial color="#10b981" />
          </mesh>
          {/* Right Earpad */}
          <mesh position={[0.23, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.07, 0.07, 0.08, 12]} />
            <meshStandardMaterial color="#1f2937" roughness={0.5} />
          </mesh>
          <mesh position={[0.26, 0, 0]} rotation={[0, 0, Math.PI / 2]} castShadow>
            <cylinderGeometry args={[0.09, 0.09, 0.04, 12]} />
            <meshStandardMaterial color="#10b981" />
          </mesh>
        </group>
        {/* Face */}
        <group>
          {/* Eyes */}
          <mesh position={[0.07, 1.6, 0.18]}>
            <sphereGeometry args={[0.035, 4, 4]} />
            <meshBasicMaterial color="#000" />
          </mesh>
          <mesh position={[-0.07, 1.6, 0.18]}>
            <sphereGeometry args={[0.035, 4, 4]} />
            <meshBasicMaterial color="#000" />
          </mesh>
          {/* Smile */}
          <mesh position={[0, 1.45, 0.2]}>
            <boxGeometry args={[0.07, 0.03, 0.02]} />
            <meshBasicMaterial color="#c00" />
          </mesh>
        </group>
      </group>

      {/* Static Car Visual (rendered when not driving, parked near home) */}
      {!isDriving && (
        <group position={[15, 0.5, 15]}>
          <mesh castShadow receiveShadow>
            <boxGeometry args={[4, 1.2, 2]} />
            <meshStandardMaterial color="#ef4444" roughness={0.2} metalness={0.8} />
          </mesh>
          <mesh position={[0.2, 0.9, 0]} castShadow>
            <boxGeometry args={[2, 0.8, 1.8]} />
            <meshStandardMaterial color="#1e293b" opacity={0.6} transparent />
          </mesh>
          <Text position={[0, 1.8, 0]} fontSize={0.8} color="white" outlineWidth={0.05} outlineColor="#000">
            [F] DRIVE CAR
          </Text>
        </group>
      )}

      {/* Hood Visual (rendered in front of camera when driving) */}
      {isDriving && (
        <DrivingCarModel cameraPosition={camera.position} cameraRotation={camera.quaternion} />
      )}
    </group>
  );
}

function DrivingCarModel({ cameraPosition, cameraRotation }: any) {
  const pos = cameraPosition.clone();
  const dir = new THREE.Vector3(0, 0, -1).applyQuaternion(cameraRotation);
  pos.addScaledVector(dir, 2.5);
  pos.y -= 1.0;

  return (
    <group position={pos} rotation={new THREE.Euler().setFromQuaternion(cameraRotation)}>
      {/* Hood of the Car */}
      <mesh castShadow>
        <boxGeometry args={[2.5, 0.3, 2]} />
        <meshStandardMaterial color="#ef4444" roughness={0.1} metalness={0.9} />
      </mesh>
      {/* Front bumper */}
      <mesh position={[0, -0.1, -1.05]}>
        <boxGeometry args={[2.6, 0.4, 0.2]} />
        <meshStandardMaterial color="#1e293b" roughness={0.5} />
      </mesh>
    </group>
  );
}

function Companion() {
  const { camera } = useThree();
  const companionRef = useRef<THREE.Mesh>(null);
  
  useFrame((state) => {
    if (!companionRef.current) return;
    
    const target = camera.position.clone();
    const dir = new THREE.Vector3();
    camera.getWorldDirection(dir);
    dir.y = 0;
    dir.normalize();
    
    const right = new THREE.Vector3();
    right.crossVectors(camera.up, dir).normalize();
    
    target.addScaledVector(dir, -3);
    target.addScaledVector(right, -2);
    target.y += Math.sin(state.clock.elapsedTime * 2) * 0.2;

    companionRef.current.position.lerp(target, 0.05);
    companionRef.current.lookAt(camera.position);
  });

  return (
    <mesh ref={companionRef}>
      <sphereGeometry args={[0.4, 32, 32]} />
      <meshStandardMaterial color="#4a90e2" emissive="#2a5c92" emissiveIntensity={0.8} />
      <pointLight color="#4a90e2" intensity={2} distance={10} />
    </mesh>
  );
}

function Trees() {
  const treeCount = 100;
  
  const positions = useMemo(() => {
    const pos = [];
    for (let i = 0; i < treeCount; i++) {
      let x = (Math.random() - 0.5) * 180;
      let z = (Math.random() - 0.5) * 180;
      let inBuilding = BUILDINGS.some(b => Math.abs(x - b.position[0]) < 20 && Math.abs(z - b.position[2]) < 20);
      if (Math.abs(x) < 15 || Math.abs(z) < 15) inBuilding = true;
      if (!inBuilding) pos.push([x, 0, z]);
    }
    return pos;
  }, []);

  return (
    <>
      {positions.map((p, i) => (
        <group key={i} position={p as any}>
          <mesh position={[0, 2, 0]} castShadow receiveShadow>
            <cylinderGeometry args={[0.5, 0.7, 4, 8]} />
            <meshStandardMaterial color="#5c4033" roughness={0.9} />
          </mesh>
          <mesh position={[0, 5, 0]} castShadow receiveShadow>
            <sphereGeometry args={[3, 16, 16]} />
            <meshStandardMaterial color="#2e8b57" roughness={0.8} />
          </mesh>
          <mesh position={[1.5, 4.5, 1]} castShadow receiveShadow>
            <sphereGeometry args={[2, 16, 16]} />
            <meshStandardMaterial color="#3cb371" roughness={0.8} />
          </mesh>
          <mesh position={[-1.5, 4.5, -1]} castShadow receiveShadow>
            <sphereGeometry args={[2, 16, 16]} />
            <meshStandardMaterial color="#2e8b57" roughness={0.8} />
          </mesh>
        </group>
      ))}
    </>
  );
}

function Rain() {
  const count = 3000;
  const mesh = useRef<THREE.InstancedMesh>(null);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  
  const particles = useMemo(() => {
    const temp = [];
    for (let i = 0; i < count; i++) {
      temp.push({
        x: (Math.random() - 0.5) * 200,
        y: Math.random() * 100,
        z: (Math.random() - 0.5) * 200,
        speed: 10 + Math.random() * 5
      });
    }
    return temp;
  }, []);

  useFrame((_, delta) => {
    if (!mesh.current) return;
    particles.forEach((p, i) => {
      p.y -= p.speed * delta * 5;
      if (p.y < 0) p.y = 100;
      dummy.position.set(p.x, p.y, p.z);
      p.x -= delta * 5;
      if (p.x < -100) p.x = 100;
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
  });

  return (
    <instancedMesh ref={mesh} args={[null as any, null as any, count]}>
      <boxGeometry args={[0.05, 1, 0.05]} />
      <meshBasicMaterial color="#aaccff" transparent opacity={0.4} />
    </instancedMesh>
  );
}

function RaceTrack() {
  return (
    <group>
      {/* Main Speedway Loop */}
      {/* West Straight */}
      <mesh position={[-160, 0.02, 0]} rotation={[-Math.PI/2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 320]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.85} />
      </mesh>
      {/* East Straight */}
      <mesh position={[-100, 0.02, 0]} rotation={[-Math.PI/2, 0, 0]} receiveShadow>
        <planeGeometry args={[24, 320]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.85} />
      </mesh>
      {/* North Turn Connector */}
      <mesh position={[-130, 0.02, 160]} rotation={[-Math.PI/2, 0, 0]} receiveShadow>
        <planeGeometry args={[84, 24]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.85} />
      </mesh>
      {/* South Turn Connector */}
      <mesh position={[-130, 0.02, -160]} rotation={[-Math.PI/2, 0, 0]} receiveShadow>
        <planeGeometry args={[84, 24]} />
        <meshStandardMaterial color="#1a1a1a" roughness={0.85} />
      </mesh>

      {/* Start/Finish Checkerboard Line */}
      <mesh position={[-130, 0.03, -150]} rotation={[-Math.PI/2, 0, 0]}>
        <planeGeometry args={[84, 2]} />
        <meshBasicMaterial color="#ffffff" />
      </mesh>

      {/* Red/White Curbs along the edges */}
      {/* West outer curb */}
      <mesh position={[-173, 0.06, 0]}>
        <boxGeometry args={[1, 0.2, 320]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>
      {/* West inner curb */}
      <mesh position={[-147, 0.06, 0]}>
        <boxGeometry args={[1, 0.2, 320]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {/* East inner curb */}
      <mesh position={[-113, 0.06, 0]}>
        <boxGeometry args={[1, 0.2, 320]} />
        <meshStandardMaterial color="#ffffff" />
      </mesh>
      {/* East outer curb */}
      <mesh position={[-87, 0.06, 0]}>
        <boxGeometry args={[1, 0.2, 320]} />
        <meshStandardMaterial color="#ef4444" />
      </mesh>

      {/* Speedway sign */}
      <Text position={[-130, 8, -168]} fontSize={4} color="#f59e0b" outlineWidth={0.2} outlineColor="#000">
        FYNX SPEEDWAY
      </Text>
      
      {/* Decorative Cones */}
      <mesh position={[-147, 0.4, -50]}>
        <coneGeometry args={[0.3, 1, 8]} />
        <meshStandardMaterial color="#f97316" />
      </mesh>
      <mesh position={[-147, 0.4, 50]}>
        <coneGeometry args={[0.3, 1, 8]} />
        <meshStandardMaterial color="#f97316" />
      </mesh>
      <mesh position={[-113, 0.4, -50]}>
        <coneGeometry args={[0.3, 1, 8]} />
        <meshStandardMaterial color="#f97316" />
      </mesh>
      <mesh position={[-113, 0.4, 50]}>
        <coneGeometry args={[0.3, 1, 8]} />
        <meshStandardMaterial color="#f97316" />
      </mesh>
    </group>
  );
}

function Environment({ isNight, isRaining }: { isNight: boolean, isRaining: boolean }) {
  const [grass] = useTexture(['/textures/grass.png']);

  const textures = useMemo(() => {
    grass.wrapS = THREE.RepeatWrapping;
    grass.wrapT = THREE.RepeatWrapping;
    grass.repeat.set(40, 40);
    return { grass };
  }, [grass]);

  return (
    <>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0, 0]}>
        <planeGeometry args={[400, 400]} />
        <meshStandardMaterial map={textures.grass} roughness={0.8} metalness={0.1} />
      </mesh>
      
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0.05, 0]}>
        <planeGeometry args={[400, 20]} />
        <meshStandardMaterial color="#333333" roughness={isRaining ? 0.2 : 0.9} metalness={isRaining ? 0.8 : 0} />
      </mesh>
      <mesh rotation={[-Math.PI / 2, 0, 0]} receiveShadow position={[0, 0.05, 0]}>
        <planeGeometry args={[20, 400]} />
        <meshStandardMaterial color="#333333" roughness={isRaining ? 0.2 : 0.9} metalness={isRaining ? 0.8 : 0} />
      </mesh>
      
      {BUILDINGS.map(b => {
        const rec = RECEPTIONISTS[b.id] || { name: 'RECEPTIONIST', color: '#fff' };
        const w = b.size[0];
        const h = b.size[1];
        const d = b.size[2];

        let CustomBuilding = null;
        if (b.id === 'bank') CustomBuilding = BankBuilding;
        if (b.id === 'office') CustomBuilding = OfficeBuilding;
        if (b.id === 'hospital') CustomBuilding = HospitalBuilding;
        if (b.id === 'apartment') CustomBuilding = ApartmentBuilding;
        if (b.id === 'mall') CustomBuilding = MallBuilding;
        if (b.id === 'university') CustomBuilding = UniversityBuilding;
        if (b.id === 'realestate') CustomBuilding = RealEstateBuilding;
        if (b.id === 'dealership') CustomBuilding = CarDealershipBuilding;
        if (b.id === 'playerhouse') CustomBuilding = PlayerHouseBuilding;

        return (
          <group key={b.id} position={b.position as any} rotation={(b as any).rotation as any || [0, 0, 0]}>
            {CustomBuilding && <CustomBuilding isNight={isNight} w={w} h={h} d={d} />}

            {/* Front Facade Signage */}
            <Text 
              position={[0, 10, d / 2 + 0.1]} 
              fontSize={3} 
              color="white"
              anchorX="center"
              anchorY="middle"
              outlineWidth={0.2}
              outlineColor="#000"
            >
              {b.label}
            </Text>

            {/* Reception Desk */}
            {b.id !== 'playerhouse' && (
              <mesh position={[0, 1.5, d / 2 - 4]} castShadow receiveShadow>
                <boxGeometry args={[6, 3, 2]} />
                <meshStandardMaterial color="#333" roughness={0.7} />
              </mesh>
            )}
            
            {/* The Character */}
            {b.id !== 'playerhouse' && (
              <group position={[0, 3, d / 2 - 5]}>
                <mesh position={[0, 0.5, 0]} castShadow receiveShadow>
                  <cylinderGeometry args={[0.8, 0.8, 1, 16]} />
                  <meshStandardMaterial color={rec.color} />
                </mesh>
                <mesh position={[0, 1.5, 0]} castShadow receiveShadow>
                  <sphereGeometry args={[0.6, 16, 16]} />
                  <meshStandardMaterial color="#ffccaa" />
                </mesh>
                {/* Receptionist Eyes */}
                <mesh position={[0.2, 1.65, 0.52]}>
                  <sphereGeometry args={[0.07, 8, 8]} />
                  <meshBasicMaterial color="#000" />
                </mesh>
                <mesh position={[-0.2, 1.65, 0.52]}>
                  <sphereGeometry args={[0.07, 8, 8]} />
                  <meshBasicMaterial color="#000" />
                </mesh>
                {/* Receptionist Smile */}
                <mesh position={[0, 1.35, 0.52]} rotation={[0.2, 0, 0]}>
                  <boxGeometry args={[0.2, 0.05, 0.05]} />
                  <meshBasicMaterial color="#c00" />
                </mesh>
                <Text position={[0, 3, 0]} fontSize={0.8} color={rec.color} outlineWidth={0.1} outlineColor="#000">
                  {rec.name}
                </Text>
                <Text position={[0, 2.3, 0]} fontSize={0.4} color="yellow" outlineWidth={0.05} outlineColor="#000">
                  [SPACE TO TALK]
                </Text>
                <Text position={[0, 4.5, 0]} fontSize={0.35} color="#e2e8f0" maxWidth={6} textAlign="center" outlineWidth={0.08} outlineColor="#000">
                  {b.id === 'bank' ? `"The market has been volatile this week."` : 
                   b.id === 'office' ? `"Management is reviewing promotions."` :
                   b.id === 'apartment' ? `"Rent goes up next month, be prepared."` :
                   b.id === 'mall' ? `"Treat yourself! You only live once."` :
                   b.id === 'hospital' ? `"Health is wealth. Don't skip meals."` : 
                   b.id === 'university' ? `"Knowledge is power. Keep learning."` :
                   b.id === 'realestate' ? `"Real estate is the safest long-term bet."` :
                   b.id === 'dealership' ? `"A car is a depreciating asset, but it saves time!"` : ''}
                </Text>
              </group>
            )}

            {/* Custom Cottage Prompt */}
            {b.id === 'playerhouse' && (
              <group position={[0, 1.5, d / 2 - 2]}>
                <Text position={[0, 2.3, 0]} fontSize={0.5} color="#10b981" outlineWidth={0.05} outlineColor="#000">
                  MY BEDROOM
                </Text>
                <Text position={[0, 1.6, 0]} fontSize={0.4} color="yellow" outlineWidth={0.05} outlineColor="#000">
                  [SPACE TO REST / SLEEP]
                </Text>
              </group>
            )}
          </group>
        );
      })}
      
      {/* Living City Components */}
      <Traffic />
      <Pedestrians />
      <StreetProps isNight={isNight} />
      
      <Trees />
    </>
  );
}

interface World3DProps {
  onInteract: (zone: string) => void;
  onHover?: (label: string | null) => void;
  isPaused: boolean;
  hour?: number;
  day?: number;
  onOpenProfile?: () => void;
}

export const World3D: React.FC<World3DProps> = ({ onInteract, onHover, isPaused, hour = 8, day = 1, onOpenProfile }) => {
  const isNight = hour >= 20 || hour < 6;
  const isSunset = (hour >= 17 && hour < 20) || (hour >= 6 && hour < 8);
  const isRaining = day % 3 === 0;
  
  const sunPos: [number, number, number] = isNight ? [0, -100, 0] : isSunset ? [100, 10, 100] : [100, 50, 100];
  const ambientIntensity = isNight ? 0.2 : isSunset ? 0.4 : isRaining ? 0.4 : 0.6;
  const dirLightIntensity = isNight ? 0.0 : isSunset ? 0.8 : isRaining ? 0.5 : 1.5;
  const skyColor = isNight ? '#050510' : isSunset ? '#fd5e53' : isRaining ? '#5a6b7c' : '#87CEEB';

  return (
    <div style={{ width: '100vw', height: '100vh', position: 'absolute', top: 0, left: 0, zIndex: 0, backgroundColor: skyColor }}>
      <Canvas shadows camera={{ fov: 75 }}>
        {!isNight && !isRaining && <Sky sunPosition={sunPos} turbidity={isSunset ? 10 : 0.1} rayleigh={isSunset ? 3 : 0.1} />}
        {(isNight || isSunset) && !isRaining && <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />}
        {isRaining && !isNight && <Sky sunPosition={sunPos} turbidity={20} rayleigh={5} mieCoefficient={0.1} />}
        {isRaining && <Rain />}
        
        <ambientLight intensity={ambientIntensity} />
        {!isNight && (
          <directionalLight 
            position={sunPos} 
            intensity={dirLightIntensity} 
            castShadow 
            shadow-mapSize={[2048, 2048]} 
            shadow-camera-left={-100} 
            shadow-camera-right={100} 
            shadow-camera-top={100} 
            shadow-camera-bottom={-100} 
          />
        )}
        
        {isNight && (
          // Add some fake street lighting overall if night
          <pointLight position={[0, 20, 0]} intensity={0.5} color="#aaaaff" distance={150} />
        )}
        
        <Environment isNight={isNight} isRaining={isRaining} />
        <RaceTrack />
        <Companion />
        <PlayerController onInteract={onInteract} onHover={onHover} isPaused={isPaused} onOpenProfile={onOpenProfile} />
        {!isPaused && <PointerLockControls makeDefault />}
      </Canvas>
      
      {!isPaused && (
        <div style={{
          position: 'absolute', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
          color: 'rgba(255, 255, 255, 0.5)', pointerEvents: 'none', fontSize: '24px', fontWeight: 'lighter'
        }}>
          +
        </div>
      )}
      
      {!isPaused && (
        <div style={{
          position: 'absolute', bottom: '20px', left: '50%', transform: 'translateX(-50%)',
          color: 'white', backgroundColor: 'rgba(0,0,0,0.5)', padding: '10px 20px', borderRadius: '20px',
          fontFamily: 'Inter, sans-serif', fontSize: '14px', pointerEvents: 'none'
        }}>
          WASD to Move | Mouse to Look | Click screen to Lock Mouse | SPACE to Interact
        </div>
      )}
    </div>
  );
}
