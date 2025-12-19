import React, { useRef, useState, useMemo, useEffect } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useAchievements, ACHIEVEMENTS } from '../../context/AchievementsContext';

// Helper to create texture
function createCardTexture(text) {
    const canvas = document.createElement('canvas');
    canvas.width = 512;
    canvas.height = 768; // Aspect ratio 2:3
    const ctx = canvas.getContext('2d');
    
    // Background
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    // Border
    ctx.strokeStyle = '#ffc0cb';
    ctx.lineWidth = 20;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);
    
    // Text
    ctx.font = 'bold 60px Roboto, Arial';
    ctx.fillStyle = '#333333';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(text, canvas.width / 2, canvas.height / 2);
    
    return new THREE.CanvasTexture(canvas);
}

const Card = ({ text, position, rotation, id, focusedId, setFocusedId, onFocus }) => {
    const meshRef = useRef();
    const texture = useMemo(() => createCardTexture(text), [text]);
    const isFocused = focusedId === id;

    // Store initial pos for animation
    const initialPos = useRef(position);
    const initialRot = useRef(rotation);

    useFrame(({ clock }) => {
        if (!meshRef.current) return;
        const time = clock.getElapsedTime();

        // Target state
        let targetPos = new THREE.Vector3(...initialPos.current);
        let targetRot = new THREE.Euler(...initialRot.current);

        if (isFocused) {
            // Move to center
            // Camera is at (0, 3.5, 10), looking down at (0, 1.5, 0)
            // Position card in front of camera, slightly tilted up
            targetPos.set(0, 2.8, 6);
            targetRot.set(-0.25, 0, 0); // Tilt back to face camera
        } else {
            // Idle float
            targetPos.y += Math.sin(time + id) * 0.1;
        }

        // Lerp
        meshRef.current.position.lerp(targetPos, 0.1);
        
        // Slerp rotation (manual approx with Euler)
        meshRef.current.rotation.x += (targetRot.x - meshRef.current.rotation.x) * 0.1;
        meshRef.current.rotation.y += (targetRot.y - meshRef.current.rotation.y) * 0.1;
        meshRef.current.rotation.z += (targetRot.z - meshRef.current.rotation.z) * 0.1;
    });

    const handleClick = (e) => {
        e.stopPropagation(); // Stop propagation so background click doesn't trigger unfocus immediately
        if (isFocused) {
            // If already focused, do nothing or maybe unfocus?
            // Requirement says click outside to unfocus.
        } else {
            setFocusedId(id);
            if (onFocus) onFocus(id);
        }
    };

    return (
        <mesh 
            ref={meshRef} 
            position={position} 
            rotation={rotation}
            onClick={handleClick}
        >
            <boxGeometry args={[2, 3, 0.1]} />
            <meshStandardMaterial map={texture} color="#ffffff" roughness={0.2} />
        </mesh>
    );
};

const Cards = () => {
    const [focusedId, setFocusedId] = useState(null);
    const { unlockAchievement } = useAchievements();
    const [readCards, setReadCards] = useState(new Set());

    const messages = [
        // Adjusted positions and added X tilt (-0.3) to face the higher camera
        { id: 0, text: "Eres Increíble", pos: [-4, 1.5, 0], rot: [-0.3, 0, 0.1] },
        { id: 1, text: "Felicidades", pos: [4, 1.5, 0], rot: [-0.3, 0, -0.1] },
        { id: 2, text: "Feliz Día", pos: [0, 5, -2], rot: [-0.3, 0, 0] }
    ];

    const handleCardFocus = (id) => {
        setReadCards(prev => {
            const newSet = new Set(prev);
            newSet.add(id);
            if (newSet.size === messages.length) {
                unlockAchievement(ACHIEVEMENTS.READER.id);
            }
            return newSet;
        });
    };

    return (
        <group>
            {/* Background click catcher */}
            <mesh 
                visible={false} 
                position={[0, 0, -5]} 
                rotation={[0, 0, 0]}
                onClick={() => setFocusedId(null)}
            >
                <planeGeometry args={[100, 100]} />
            </mesh>

            {messages.map((msg) => (
                <Card 
                    key={msg.id}
                    id={msg.id}
                    text={msg.text}
                    position={msg.pos}
                    rotation={msg.rot}
                    focusedId={focusedId}
                    setFocusedId={setFocusedId}
                    onFocus={handleCardFocus}
                />
            ))}
        </group>
    );
};

export default Cards;
