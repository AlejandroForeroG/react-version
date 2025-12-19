import React, { useRef, useEffect } from 'react';
import { Text } from '@react-three/drei';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const GameText = ({ visible, text = "HAPPY BIRTHDAY" }) => {
    const textRef = useRef();
    
    useEffect(() => {
        if (visible && textRef.current) {
            // Reset position when it becomes visible or text changes
            textRef.current.position.z = -50;
            textRef.current.scale.set(1, 1, 1);
        }
    }, [visible, text]);

    useFrame((state, delta) => {
        if (!textRef.current) return;
        
        if (!visible) {
             textRef.current.visible = false;
             return;
        }

        textRef.current.visible = true;
        
        // Move forward fast
        // Target Z is around 2 (close to camera)
        textRef.current.position.z = THREE.MathUtils.lerp(textRef.current.position.z, 2, delta * 4); // Slower for reading
        
        // Subtle rotation/wobble
        textRef.current.rotation.z = Math.sin(state.clock.elapsedTime * 2) * 0.1; // Slower wobble
        textRef.current.rotation.y = Math.sin(state.clock.elapsedTime * 1) * 0.1;
    });

    return (
        <Text
            ref={textRef}
            position={[0, 1, -50]}
            fontSize={3}
            color="#ff0080" // Pinkish for birthday
            anchorX="center"
            anchorY="middle"
            outlineWidth={0.05}
            outlineColor="#ffffff"
            visible={false}
        >
            {text}
            <meshStandardMaterial emissive="#ff0080" emissiveIntensity={1} toneMapped={false} />
        </Text>
    );
};

export default GameText;

