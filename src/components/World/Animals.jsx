import React, { useRef, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { useAchievements, ACHIEVEMENTS } from '../../context/AchievementsContext';
import * as THREE from 'three';

// Base Character Component
const Character = ({ position, rotation, color, type, onClick, name, speed = 1, offset = 0, range = 16, startX = -8, zOffset = 2, achievementId, caughtPosition, isDancing = false }) => {
    const groupRef = useRef();
    const [isHovered, setIsHovered] = useState(false);
    const { unlocked, unlockAchievement } = useAchievements();
    const isCaught = unlocked.has(achievementId);
    
    useFrame(({ clock }) => {
        if (!groupRef.current) return;

        if (isDancing) {
            // Dance Logic
            const time = clock.getElapsedTime();
            // Jump Up and Down
            groupRef.current.position.y = -2 + Math.abs(Math.sin(time * 10)) * 1.5;
            // Spin
            groupRef.current.rotation.y += 0.1;
            // Scale pulse
            const scale = 1 + Math.sin(time * 15) * 0.2;
            groupRef.current.scale.set(scale, scale, scale);
            return;
        }

        if (isCaught) {
             // Move to caught position and face front
             // Smooth transition
             const targetPos = new THREE.Vector3(...caughtPosition);
             groupRef.current.position.lerp(targetPos, 0.05);
             
             // Face Front: Model faces +X naturally (0 rotation). Front is +Z. 
             // Rotation needed: -90 deg (-Math.PI/2) to face +Z.
             const currentRot = groupRef.current.rotation.y;
             const targetRot = -Math.PI / 2;
             
             // Simple lerp for rotation
             // Using basic interpolation since we are staying within small range (0 to -PI/2)
             groupRef.current.rotation.y += (targetRot - currentRot) * 0.05;
             
             // Reset scale/bounce
             groupRef.current.scale.lerp(new THREE.Vector3(1, 1, 1), 0.1);
             return;
        }

        const time = clock.getElapsedTime() + offset;
        // Loop every 10 seconds
        const t = (time * speed % 10) / 10; 
        
        // Move left to right
        groupRef.current.position.x = startX + t * range;
        
        // Bounce
        groupRef.current.position.y = -2 + Math.abs(Math.sin(time * 5)) * 0.2;
        
        // Z Offset (Depth) to avoid collision with cake and each other
        groupRef.current.position.z = zOffset;

        // Always face right (direction of movement)
        groupRef.current.rotation.y = 0;
        
        // Simple bounce effect when hovered
        if (isHovered) {
            groupRef.current.scale.x = 1.1 + Math.sin(time * 10) * 0.05;
            groupRef.current.scale.y = 1.1 + Math.cos(time * 10) * 0.05;
            groupRef.current.scale.z = 1.1;
        } else {
            groupRef.current.scale.set(1, 1, 1);
        }
    });

    const handlePointerOver = () => {
        if (isCaught) {
            document.body.style.cursor = 'auto';
            return;
        }
        document.body.style.cursor = 'pointer';
        setIsHovered(true);
    };

    const handlePointerOut = () => {
        document.body.style.cursor = 'auto';
        setIsHovered(false);
    };

    return (
        <group 
            ref={groupRef} 
            position={position} 
            rotation={rotation}
            onClick={(e) => {
                e.stopPropagation();
                if (!isCaught) {
                    onClick();
                    unlockAchievement(achievementId);
                }
            }}
            onPointerOver={handlePointerOver}
            onPointerOut={handlePointerOut}
        >
             {type === 'dog' ? (
                 <DogModel color={color} />
             ) : (
                 <CatModel color={color} isCalico={name === 'Mochi'} />
             )}
        </group>
    );
};

const CatModel = ({ color, isCalico }) => (
    <group>
        {/* Body */}
        <mesh position={[0, 0.3, 0]} castShadow>
            <boxGeometry args={[0.8, 0.5, 0.4]} />
            <meshStandardMaterial color={isCalico ? "#FFFFFF" : color} />
        </mesh>
        
        {isCalico && (
            <>
                {/* Manchas cuerpo */}
                <mesh position={[0.2, 0.31, 0.21]} castShadow>
                    <boxGeometry args={[0.3, 0.4, 0.01]} />
                    <meshStandardMaterial color="#FFA500" />
                </mesh>
                <mesh position={[-0.2, 0.31, -0.21]} castShadow>
                    <boxGeometry args={[0.3, 0.4, 0.01]} />
                    <meshStandardMaterial color="#000000" />
                </mesh>
                {/* Mancha lomo */}
                <mesh position={[-0.2, 0.56, 0]} castShadow>
                     <boxGeometry args={[0.3, 0.01, 0.3]} />
                     <meshStandardMaterial color="#000000" />
                </mesh>
                
                {/* Manchas Cabeza (Top) */}
                {/* Mancha negra grande derecha */}
                <mesh position={[0.6, 0.81, 0.1]} castShadow>
                     <boxGeometry args={[0.2, 0.01, 0.2]} />
                     <meshStandardMaterial color="#000000" />
                </mesh>
                 {/* Mancha negra pequeña izquierda */}
                 <mesh position={[0.45, 0.81, -0.15]} castShadow>
                     <boxGeometry args={[0.1, 0.01, 0.1]} />
                     <meshStandardMaterial color="#000000" />
                </mesh>
                {/* Mancha naranja frente */}
                <mesh position={[0.65, 0.81, -0.05]} castShadow>
                     <boxGeometry args={[0.1, 0.01, 0.1]} />
                     <meshStandardMaterial color="#FFA500" />
                </mesh>
            </>
        )}

        {/* Head */}
        <mesh position={[0.5, 0.6, 0]} castShadow>
            <boxGeometry args={[0.4, 0.4, 0.45]} />
            <meshStandardMaterial color={isCalico ? "#FFFFFF" : color} />
        </mesh>
        
        {/* Ears */}
        <mesh position={[0.5, 0.85, 0.15]}>
            <coneGeometry args={[0.08, 0.2, 4]} />
            <meshStandardMaterial color={isCalico ? "#FFA500" : color} />
        </mesh>
        <mesh position={[0.5, 0.85, -0.15]}>
            <coneGeometry args={[0.08, 0.2, 4]} />
            <meshStandardMaterial color={isCalico ? "#000000" : color} />
        </mesh>
        
        {/* Eyes */}
        <mesh position={[0.7, 0.65, 0.1]}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshStandardMaterial color="#000000" />
        </mesh>
        <mesh position={[0.7, 0.65, -0.1]}>
            <sphereGeometry args={[0.03, 8, 8]} />
            <meshStandardMaterial color="#000000" />
        </mesh>
        
        {/* Tail */}
        <mesh position={[-0.5, 0.5, 0]} rotation={[0, 0, 0.5]}>
            <cylinderGeometry args={[0.05, 0.05, 0.6]} />
            <meshStandardMaterial color={color} />
        </mesh>
        
        {/* Legs */}
        <mesh position={[-0.3, 0, 0.15]}> <boxGeometry args={[0.15, 0.4, 0.15]} /> <meshStandardMaterial color={color} /> </mesh>
        <mesh position={[-0.3, 0, -0.15]}> <boxGeometry args={[0.15, 0.4, 0.15]} /> <meshStandardMaterial color={color} /> </mesh>
        <mesh position={[0.3, 0, 0.15]}> <boxGeometry args={[0.15, 0.4, 0.15]} /> <meshStandardMaterial color={color} /> </mesh>
        <mesh position={[0.3, 0, -0.15]}> <boxGeometry args={[0.15, 0.4, 0.15]} /> <meshStandardMaterial color={color} /> </mesh>
    </group>
);

const DogModel = ({ color }) => (
    <group>
        {/* Body - slightly longer/bigger */}
        <mesh position={[0, 0.4, 0]} castShadow>
            <boxGeometry args={[1.0, 0.6, 0.5]} />
            <meshStandardMaterial color={color} />
        </mesh>

        {/* Head - bigger */}
        <mesh position={[0.6, 0.7, 0]} castShadow>
            <boxGeometry args={[0.45, 0.45, 0.5]} />
            <meshStandardMaterial color={color} />
        </mesh>
        
        {/* Snout */}
         <mesh position={[0.85, 0.65, 0]} castShadow>
            <boxGeometry args={[0.2, 0.2, 0.3]} />
            <meshStandardMaterial color="#000000" opacity={0.3} transparent /> 
        </mesh>
        <mesh position={[0.85, 0.65, 0]} castShadow>
            <boxGeometry args={[0.15, 0.15, 0.25]} />
             <meshStandardMaterial color={color} />
        </mesh>

        {/* Ears - Floppy (boxes on side) */}
        <mesh position={[0.6, 0.75, 0.3]} rotation={[0, 0, -0.2]}>
            <boxGeometry args={[0.2, 0.3, 0.1]} />
            <meshStandardMaterial color={color} />
        </mesh>
        <mesh position={[0.6, 0.75, -0.3]} rotation={[0, 0, -0.2]}>
            <boxGeometry args={[0.2, 0.3, 0.1]} />
            <meshStandardMaterial color={color} />
        </mesh>
        
        {/* Eyes */}
        <mesh position={[0.8, 0.75, 0.15]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color="#000000" />
        </mesh>
        <mesh position={[0.8, 0.75, -0.15]}>
            <sphereGeometry args={[0.04, 8, 8]} />
            <meshStandardMaterial color="#000000" />
        </mesh>
        
        {/* Tail - Wagging */}
        <mesh position={[-0.6, 0.6, 0]} rotation={[0, 0, 2.5]}>
            <cylinderGeometry args={[0.06, 0.04, 0.7]} />
            <meshStandardMaterial color={color} />
        </mesh>
        
        {/* Legs */}
        <mesh position={[-0.4, 0, 0.2]}> <boxGeometry args={[0.18, 0.5, 0.18]} /> <meshStandardMaterial color={color} /> </mesh>
        <mesh position={[-0.4, 0, -0.2]}> <boxGeometry args={[0.18, 0.5, 0.18]} /> <meshStandardMaterial color={color} /> </mesh>
        <mesh position={[0.4, 0, 0.2]}> <boxGeometry args={[0.18, 0.5, 0.18]} /> <meshStandardMaterial color={color} /> </mesh>
        <mesh position={[0.4, 0, -0.2]}> <boxGeometry args={[0.18, 0.5, 0.18]} /> <meshStandardMaterial color={color} /> </mesh>
    </group>
);

export const Bingo = ({ isDancing, ...props }) => {
    return (
        <Character 
            name="Bingo" 
            color="#888888" 
            type="cat" 
            achievementId={ACHIEVEMENTS.FIND_BINGO.id}
            onClick={() => {}}
            speed={1.5}
            startX={-8}
            zOffset={3}
            caughtPosition={[-6, -2, -1.5]}
            isDancing={isDancing}
            {...props}
        />
    );
};

export const Mochi = ({ isDancing, ...props }) => {
    return (
        <Character 
            name="Mochi" 
            color="#ffffff" 
            type="cat" 
            achievementId={ACHIEVEMENTS.FIND_MOCHI.id}
            onClick={() => {}}
            speed={0.8}
            offset={3}
            startX={-12}
            range={24}
            zOffset={4}
            caughtPosition={[6, -2, -1.5]}
            isDancing={isDancing}
            {...props}
        />
    );
};

export const Bailey = ({ isDancing, ...props }) => {
    return (
        <Character 
            name="Bailey" 
            color="#DAA520" 
            type="dog" 
            achievementId={ACHIEVEMENTS.FIND_BAILEY.id}
            onClick={() => {}}
            speed={3.5}
            offset={7}
            startX={-15}
            range={30}
            zOffset={5}
            caughtPosition={[-8, -2, -1.5]} 
            isDancing={isDancing}
            {...props}
        />
    );
};
