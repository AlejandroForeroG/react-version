import React, { useRef, useState, useMemo } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import { v4 as uuidv4 } from 'uuid';
import * as THREE from 'three';
import { useAchievements, ACHIEVEMENTS } from '../../context/AchievementsContext';

const Candle = ({ id, position, scale = 1, onExtinguish, shouldReset, forceExtinguish }) => {
    const flameRef = useRef();
    const lightRef = useRef();
    const [offset] = useState(Math.random() * 100);
    const [isExtinguished, setIsExtinguished] = useState(false);

    // Reset effect when shouldReset changes to true
    React.useEffect(() => {
        if (shouldReset) {
            setIsExtinguished(false);
            if (flameRef.current) flameRef.current.visible = true;
            if (lightRef.current) lightRef.current.intensity = 1;
        }
    }, [shouldReset]);

    // Force extinguish effect
    React.useEffect(() => {
        if (forceExtinguish) {
            setIsExtinguished(true);
        }
    }, [forceExtinguish]);

    useFrame(({ clock }) => {
        if (isExtinguished) {
             if (flameRef.current) flameRef.current.visible = false;
             if (lightRef.current) lightRef.current.intensity = 0;
             return;
        }

        const time = clock.getElapsedTime();
        if (flameRef.current) {
            flameRef.current.scale.setScalar(0.8 + Math.sin(time * 5 + offset) * 0.2);
            flameRef.current.position.y = 0.55 + Math.cos(time * 6 + offset) * 0.01;
        }
        if (lightRef.current) {
            lightRef.current.intensity = 0.8 + Math.sin(time * 8 + offset) * 0.2;
        }
    });

    const handleClick = (e) => {
        e.stopPropagation();
        if (!isExtinguished) {
            setIsExtinguished(true);
            if (onExtinguish) onExtinguish(id);
        }
    };

    return (
        <group position={position} scale={scale} onClick={handleClick}>
            {/* Body */}
            <mesh position={[0, 0.2, 0]} castShadow>
                <cylinderGeometry args={[0.05, 0.05, 0.4, 16]} />
                <meshStandardMaterial color="#e74c3c" />
            </mesh>
            {/* Wick */}
            <mesh position={[0, 0.45, 0]}>
                <cylinderGeometry args={[0.01, 0.01, 0.1]} />
                <meshBasicMaterial color="#000000" />
            </mesh>
            {/* Flame */}
            <mesh ref={flameRef} position={[0, 0.55, 0]}>
                <sphereGeometry args={[0.06, 8, 8]} />
                <meshBasicMaterial color="#ffcc00" />
            </mesh>
            {/* Light */}
            <pointLight ref={lightRef} position={[0, 0.6, 0]} color="#ffcc00" distance={3} intensity={1} />
        </group>
    );
};

const CreamDecor = ({ radius, heightLevel, isTopTier = false }) => {
    const dollops = useMemo(() => {
        const count = Math.floor(radius * 8);
        const items = [];
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            items.push({
                x: Math.cos(angle) * radius,
                z: Math.sin(angle) * radius,
                key: uuidv4()
            });
        }
        return items;
    }, [radius]);

    return (
        <group>
            {/* Top Icing Cover (only for top tier) */}
            {isTopTier && (
                <mesh position={[0, heightLevel, 0]} receiveShadow>
                    <cylinderGeometry args={[radius - 0.01, radius - 0.01, 0.05, 32]} />
                    <meshStandardMaterial color="#ffffff" roughness={0.2} metalness={0.0} />
                </mesh>
            )}

            {/* Ring (Base decoration) */}
            <mesh position={[0, heightLevel - 1, 0]} rotation={[Math.PI / 2, 0, 0]}>
                <torusGeometry args={[radius, 0.08, 16, 100]} />
                <meshStandardMaterial color="#ffffff" roughness={0.4} metalness={0.1} />
            </mesh>
            {/* Dollops (Top decoration) */}
            {dollops.map((d) => (
                <mesh key={d.key} position={[d.x, heightLevel, d.z]}>
                    <sphereGeometry args={[0.1, 8, 8]} />
                    <meshStandardMaterial color="#ffffff" roughness={0.4} metalness={0.1} />
                </mesh>
            ))}
        </group>
    );
};

const useSpongeTexture = () => {
    return useMemo(() => {
        const size = 512;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        
        // Base blanca para multiplicar con el color del material
        ctx.fillStyle = '#ffffff'; 
        ctx.fillRect(0, 0, size, size);
        
        // Ruido para porosidad (bizcocho)
        for (let i = 0; i < 80000; i++) {
            const x = Math.random() * size;
            const y = Math.random() * size;
            const radius = Math.random() * 1.5;
            
            // Puntos oscuros suaves (poros)
            ctx.fillStyle = `rgba(0, 0, 0, ${Math.random() * 0.08})`;
            ctx.beginPath();
            ctx.arc(x, y, radius, 0, Math.PI * 2);
            ctx.fill();
        }

        const texture = new THREE.CanvasTexture(canvas);
        texture.wrapS = THREE.RepeatWrapping;
        texture.wrapT = THREE.RepeatWrapping;
        texture.repeat.set(3, 1); 
        return texture;
    }, []);
};

const Cake = ({ forceExtinguish, resetExternal }) => {
    const spongeTexture = useSpongeTexture();
    const groupRef = useRef();
    const [rotationVelocity, setRotationVelocity] = useState(0);
    const isDragging = useRef(false);
    const previousMouseX = useRef(0);
    const { size, viewport } = useThree();
    
    // Achievement Logic
    const { unlockAchievement } = useAchievements();
    const [extinguishedCandles, setExtinguishedCandles] = useState(new Set());
    const [shouldResetCandles, setShouldResetCandles] = useState(false);
    const totalRotation = useRef(0);
    
    // Top candles: 3
    // Bottom candles: 8
    // Third level candles: 6
    // Total: 17
    const TOTAL_CANDLES = 17;

    const handleExtinguish = (id) => {
        setExtinguishedCandles((prev) => {
            const newSet = new Set(prev);
            newSet.add(id);
            if (newSet.size === TOTAL_CANDLES) {
                unlockAchievement(ACHIEVEMENTS.PARTY_POOPER.id);
                // Reset candles after short delay
                setTimeout(() => {
                    setShouldResetCandles(true);
                    // Reset the reset flag after a frame so it can be triggered again later
                    setTimeout(() => {
                        setShouldResetCandles(false);
                        setExtinguishedCandles(new Set());
                    }, 100);
                }, 1000);
            }
            return newSet;
        });
    };

    // React to forceExtinguish prop - if we wanted to trigger achievement from here we could
    // but the button likely triggers it directly. 
    // However, if we want to support resetting via forceExtinguish reset, we might need more logic,
    // but for now forceExtinguish just blows them out.
    // If we need to reset them back on, we rely on the parent not passing forceExtinguish=true anymore 
    // OR passing shouldReset.
    // Actually, `Candle` listens to `shouldReset`. If `forceExtinguish` is true, they stay out.
    // If `forceExtinguish` becomes false, they stay out until `shouldReset` is true? 
    // No, `isExtinguished` state in Candle handles it. 
    // If forceExtinguish becomes false, `isExtinguished` remains true until reset. That's fine.

    const handlePointerDown = (event) => {
        event.stopPropagation();
        isDragging.current = true;
        previousMouseX.current = event.clientX;
    };

    const handlePointerUp = () => {
        isDragging.current = false;
    };

    const handlePointerMove = (event) => {
        if (isDragging.current) {
            const deltaX = event.clientX - previousMouseX.current;
            setRotationVelocity((prev) => prev + deltaX * 0.001);
            previousMouseX.current = event.clientX;
        }
    };

    // Global listener for drag release and move, as user might drag outside the mesh
    React.useEffect(() => {
        const onUp = () => (isDragging.current = false);
        const onMove = (e) => {
             if (isDragging.current) {
                const deltaX = e.clientX - previousMouseX.current;
                setRotationVelocity((prev) => prev + deltaX * 0.0005); // Sensitivity
                previousMouseX.current = e.clientX;
             }
        }
        
        window.addEventListener('pointerup', onUp);
        window.addEventListener('pointermove', onMove);
        return () => {
            window.removeEventListener('pointerup', onUp);
            window.removeEventListener('pointermove', onMove);
        }
    }, []);

    useFrame(() => {
        if (groupRef.current) {
            groupRef.current.rotation.y += rotationVelocity;
            
            // Track total rotation for achievement
            if (Math.abs(rotationVelocity) > 0.001) {
                totalRotation.current += Math.abs(rotationVelocity);
                if (totalRotation.current > Math.PI * 2 * 3) { // 3 full rotations just to be sure it's "spinning"
                     unlockAchievement(ACHIEVEMENTS.SPINNER.id);
                }
            }
        }
        // Friction
        setRotationVelocity((prev) => prev * 0.95);
    });

    // Candles positions
    const bottomCandles = useMemo(() => {
        const items = [];
        const count = 8;
        const radius = 2.25;
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            items.push({
                x: Math.cos(angle) * radius,
                z: Math.sin(angle) * radius,
                key: uuidv4()
            });
        }
        return items;
    }, []);

    const thirdLevelCandles = useMemo(() => {
        const items = [];
        const count = 6;
        const radius = 1.25;
        for (let i = 0; i < count; i++) {
            const angle = (i / count) * Math.PI * 2;
            items.push({
                x: Math.cos(angle) * radius,
                z: Math.sin(angle) * radius,
                key: uuidv4()
            });
        }
        return items;
    }, []);

    // Palette: Pastel Rainbow
    const colors = [
        '#FFB7B2', // Level 1 (Base) - Red-ish Pink
        '#FFDAC1', // Level 2 - Peach
        '#E2F0CB', // Level 3 - Greenish
        '#B5EAD7', // Level 4 - Mint/Teal
        '#C7CEEA'  // Level 5 (Top) - Purple/Blue
    ];

    return (
        <group 
            ref={groupRef} 
            onPointerDown={handlePointerDown}
        >
            {/* Tiers - 5 Levels */}
            
            {/* Level 1 (Base) */}
            <group position={[0, -1, 0]}>
                <mesh castShadow receiveShadow>
                    <cylinderGeometry args={[2.5, 2.5, 1, 32]} />
                    <meshStandardMaterial 
                        color={colors[0]}
                        map={spongeTexture}
                        bumpMap={spongeTexture}
                        bumpScale={0.02}
                        roughness={0.9} 
                        metalness={0.0} 
                    />
                </mesh>
                <CreamDecor radius={2.5} heightLevel={0.5} />
            </group>

            {/* Level 2 */}
            <group position={[0, 0, 0]}>
                <mesh castShadow receiveShadow>
                    <cylinderGeometry args={[2.0, 2.0, 1, 32]} />
                    <meshStandardMaterial 
                        color={colors[1]}
                        map={spongeTexture}
                        bumpMap={spongeTexture}
                        bumpScale={0.02}
                        roughness={0.9} 
                        metalness={0.0} 
                    />
                </mesh>
                <CreamDecor radius={2.0} heightLevel={0.5} />
            </group>

            {/* Level 3 */}
            <group position={[0, 1, 0]}>
                <mesh castShadow receiveShadow>
                    <cylinderGeometry args={[1.5, 1.5, 1, 32]} />
                    <meshStandardMaterial 
                        color={colors[2]}
                        map={spongeTexture}
                        bumpMap={spongeTexture}
                        bumpScale={0.02}
                        roughness={0.9} 
                        metalness={0.0} 
                    />
                </mesh>
                <CreamDecor radius={1.5} heightLevel={0.5} />
            </group>

            {/* Level 4 */}
            <group position={[0, 2, 0]}>
                <mesh castShadow receiveShadow>
                    <cylinderGeometry args={[1.0, 1.0, 1, 32]} />
                    <meshStandardMaterial 
                        color={colors[3]}
                        map={spongeTexture}
                        bumpMap={spongeTexture}
                        bumpScale={0.02}
                        roughness={0.9} 
                        metalness={0.0} 
                    />
                </mesh>
                <CreamDecor radius={1.0} heightLevel={0.5} />
            </group>

            {/* Level 5 (Top) */}
            <group position={[0, 3, 0]}>
                <mesh castShadow receiveShadow>
                    <cylinderGeometry args={[0.5, 0.5, 1, 32]} />
                    <meshStandardMaterial 
                        color={colors[4]}
                        map={spongeTexture}
                        bumpMap={spongeTexture}
                        bumpScale={0.02}
                        roughness={0.9} 
                        metalness={0.0} 
                    />
                </mesh>
                <CreamDecor radius={0.5} heightLevel={0.5} isTopTier={true} />
            </group>

            {/* Top Candles (Triangle formation on Level 5) */}
            <Candle id="top-1" position={[0, 3.5, -0.2]} onExtinguish={handleExtinguish} shouldReset={shouldResetCandles || resetExternal} forceExtinguish={forceExtinguish} />         {/* Back */}
            <Candle id="top-2" position={[0.2, 3.5, 0.15]} onExtinguish={handleExtinguish} shouldReset={shouldResetCandles || resetExternal} forceExtinguish={forceExtinguish} />       {/* Front Right */}
            <Candle id="top-3" position={[-0.2, 3.5, 0.15]} onExtinguish={handleExtinguish} shouldReset={shouldResetCandles || resetExternal} forceExtinguish={forceExtinguish} />      {/* Front Left */}

            {/* Bottom Candles (on first tier ledge y=-0.5 relative to world) */}
            {bottomCandles.map((c) => (
                <Candle key={c.key} id={c.key} position={[c.x, -0.5, c.z]} scale={0.8} onExtinguish={handleExtinguish} shouldReset={shouldResetCandles || resetExternal} forceExtinguish={forceExtinguish} />
            ))}

            {/* Third Level Candles (on third tier ledge y=1.5 relative to world) */}
            {thirdLevelCandles.map((c) => (
                <Candle key={c.key} id={c.key} position={[c.x, 1.5, c.z]} scale={0.8} onExtinguish={handleExtinguish} shouldReset={shouldResetCandles || resetExternal} forceExtinguish={forceExtinguish} />
            ))}
        </group>
    );
};

export default Cake;
