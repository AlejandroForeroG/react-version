import React, { useRef } from 'react';
import { useFrame } from '@react-three/fiber';

const Cat = () => {
    const groupRef = useRef();
    
    // Animation: Move from left to right
    useFrame(({ clock }) => {
        if (groupRef.current) {
            const time = clock.getElapsedTime();
            // Loop every 10 seconds
            // Position goes from -8 to 8
            const t = (time % 10) / 10; 
            groupRef.current.position.x = -8 + t * 16;
            
            // Simple bounce
            groupRef.current.position.y = -2 + Math.abs(Math.sin(time * 5)) * 0.2;
            
            // Face direction (always right since it only goes one way)
            // Model is built along X axis (Head at +X).
            // Rotation 0 keeps it aligned with world X axis (which is movement direction).
            groupRef.current.rotation.y = 0;
        }
    });

    return (
        <group ref={groupRef} position={[-8, -2, 2]}>
            {/* Body */}
            <mesh position={[0, 0.3, 0]} castShadow>
                <boxGeometry args={[0.8, 0.5, 0.4]} />
                <meshStandardMaterial color="#888888" />
            </mesh>
            
            {/* Head */}
            <mesh position={[0.5, 0.6, 0]} castShadow>
                <boxGeometry args={[0.4, 0.4, 0.45]} />
                <meshStandardMaterial color="#888888" />
            </mesh>
            
            {/* Ears */}
            <mesh position={[0.5, 0.85, 0.15]}>
                <coneGeometry args={[0.08, 0.2, 4]} />
                <meshStandardMaterial color="#888888" />
            </mesh>
            <mesh position={[0.5, 0.85, -0.15]}>
                <coneGeometry args={[0.08, 0.2, 4]} />
                <meshStandardMaterial color="#888888" />
            </mesh>
            
            {/* Eyes - facing movement direction (X+) */}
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
                <meshStandardMaterial color="#888888" />
            </mesh>
            
            {/* Legs */}
            <mesh position={[-0.3, 0, 0.15]}>
                <boxGeometry args={[0.15, 0.4, 0.15]} />
                <meshStandardMaterial color="#888888" />
            </mesh>
            <mesh position={[-0.3, 0, -0.15]}>
                <boxGeometry args={[0.15, 0.4, 0.15]} />
                <meshStandardMaterial color="#888888" />
            </mesh>
            <mesh position={[0.3, 0, 0.15]}>
                <boxGeometry args={[0.15, 0.4, 0.15]} />
                <meshStandardMaterial color="#888888" />
            </mesh>
            <mesh position={[0.3, 0, -0.15]}>
                <boxGeometry args={[0.15, 0.4, 0.15]} />
                <meshStandardMaterial color="#888888" />
            </mesh>
        </group>
    );
};

export default Cat;


