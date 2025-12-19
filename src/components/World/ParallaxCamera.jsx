import React, { useRef, useEffect } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

const ParallaxCamera = () => {
    const { camera, size } = useThree();
    const cursor = useRef({ x: 0, y: 0 });

    useEffect(() => {
        const handleMouseMove = (event) => {
            cursor.current.x = event.clientX / size.width - 0.5;
            cursor.current.y = event.clientY / size.height - 0.5;
        };

        const handleTouchMove = (event) => {
            const touch = event.touches[0];
            cursor.current.x = touch.clientX / size.width - 0.5;
            cursor.current.y = touch.clientY / size.height - 0.5;
        };

        window.addEventListener('mousemove', handleMouseMove);
        window.addEventListener('touchmove', handleTouchMove);

        // Initial Position
        camera.position.set(0, 3.5, 10);

        return () => {
            window.removeEventListener('mousemove', handleMouseMove);
            window.removeEventListener('touchmove', handleTouchMove);
        };
    }, [camera, size]);

    useFrame(() => {
        const parallaxX = cursor.current.x * 0.5;
        const parallaxY = -cursor.current.y * 0.5;

        // Smooth interpolation
        // Base position: (0, 3.5, 10)
        camera.position.x += (parallaxX - camera.position.x) * 0.05;
        camera.position.y += (3.5 + parallaxY - camera.position.y) * 0.05;
        
        // Look slightly above 0,0,0 to center the cake
        camera.lookAt(0, 1.5, 0);
    });

    return null;
};

export default ParallaxCamera;
