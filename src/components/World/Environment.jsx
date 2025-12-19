import React, { useRef, useMemo, useState } from 'react';
import { useFrame } from '@react-three/fiber';
import { Trail } from '@react-three/drei';
import * as THREE from 'three';

// More left-biased lanes so comets have time to travel down before exiting right side.
// 16 lanes = 16 comets
const COMET_LANES_X = [-80, -75, -70, -65, -60, -55, -50, -45, -40, -35, -30, -25, -20, -15, -10, -5, 0, 5, 10, 15, 20, 25, 30, 35, 40, 45, 50, 55, 60, 65, 70, 75, 80, ];
const COMET_Z = -25;
// Original diagonal angle (parallel diagonals)
const COMET_DIR = new THREE.Vector3(1, -1.5, 0).normalize(); // fixed angle (parallel diagonals)
const COMET_SPEED_MIN = 14; // units per second (slowest)
const COMET_SPEED_MAX = 20; // units per second (fastest, still not "super fast")
const COMET_Y_START = 55; // spawn from top
const COMET_RESET_Y = -35;
const COMET_RESET_X = 90;

// Match Galaxy palette (inside/outside)
const GALAXY_INSIDE_COLOR = new THREE.Color('#ff6030');
const GALAXY_OUTSIDE_COLOR = new THREE.Color('#1b3984');

const Galaxy = () => {
  const pointsRef = useRef();

  const { positions, colors } = useMemo(() => {
    const parameters = {
      count: 5000,
      size: 0.02,
      radius: 20,
      branches: 3,
      spin: 1,
      randomness: 0.5,
      randomnessPower: 3,
      insideColor: '#ff6030',
      outsideColor: '#1b3984'
    };

    const positions = new Float32Array(parameters.count * 3);
    const colors = new Float32Array(parameters.count * 3);

    const colorInside = new THREE.Color(parameters.insideColor);
    const colorOutside = new THREE.Color(parameters.outsideColor);

    for (let i = 0; i < parameters.count; i++) {
      const i3 = i * 3;
      const radius = Math.random() * parameters.radius;
      const spinAngle = radius * parameters.spin;
      const branchAngle = ((i % parameters.branches) / parameters.branches) * Math.PI * 2;

      const randomX = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
      const randomY = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;
      const randomZ = Math.pow(Math.random(), parameters.randomnessPower) * (Math.random() < 0.5 ? 1 : -1) * parameters.randomness * radius;

      positions[i3] = Math.cos(branchAngle + spinAngle) * radius + randomX;
      positions[i3 + 1] = randomY;
      positions[i3 + 2] = Math.sin(branchAngle + spinAngle) * radius + randomZ;

      const mixedColor = colorInside.clone().lerp(colorOutside, radius / parameters.radius);
      colors[i3] = mixedColor.r;
      colors[i3 + 1] = mixedColor.g;
      colors[i3 + 2] = mixedColor.b;
    }

    return { positions, colors };
  }, []);

  useFrame(() => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y += 0.0002;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={positions.length / 3} array={positions} itemSize={3} />
        <bufferAttribute attach="attributes-color" count={colors.length / 3} array={colors} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial size={0.02} sizeAttenuation depthWrite={false} blending={THREE.AdditiveBlending} vertexColors />
    </points>
  );
};

const BALLOON_COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6', '#e67e22', '#1abc9c'];

const playPopSound = () => {
    try {
        const AudioContext = window.AudioContext || window.webkitAudioContext;
        if (!AudioContext) return;
        
        const ctx = new AudioContext();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();

        // Frequency sweep for "pop" sound
        osc.frequency.setValueAtTime(600, ctx.currentTime);
        osc.frequency.exponentialRampToValueAtTime(100, ctx.currentTime + 0.1);
        
        // Envelope
        gain.gain.setValueAtTime(0.3, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.01, ctx.currentTime + 0.1);

        osc.connect(gain);
        gain.connect(ctx.destination);

        osc.start();
        osc.stop(ctx.currentTime + 0.15);
    } catch (e) {
        // Ignore if audio not supported or blocked
    }
};

const Balloon = ({ laneX, initialDelay, onPop }) => {
    const meshRef = useRef();
    const [data] = useState(() => ({
        delay: initialDelay,
        speed: 2 + Math.random() * 2, // Upward speed
        color: BALLOON_COLORS[Math.floor(Math.random() * BALLOON_COLORS.length)],
        offset: Math.random() * 100, // random phase for sway
        xJitter: (Math.random() - 0.5) * 4, // random X offset from lane
        popping: false
    }));

    useFrame((state, delta) => {
        const dt = Math.min(delta, 1/30);

        if (data.popping) {
            // Pop animation: scale up fast then vanish
            const s = meshRef.current.scale.x + dt * 10;
            meshRef.current.scale.setScalar(s);
            
            if (s > 1.8) {
                meshRef.current.visible = false;
                data.popping = false;
                meshRef.current.scale.setScalar(1); // Reset scale
                data.delay = 1000 + Math.random() * 2000;
                meshRef.current.position.y = -10; // Reset position
            }
            return;
        }
        
        if (data.delay > 0) {
            data.delay -= dt * 1000;
            return;
        }

        if (!meshRef.current.visible) {
            meshRef.current.visible = true;
            // Spawn at bottom (below view)
            meshRef.current.position.set(laneX + data.xJitter, -10, -15 - Math.random() * 5);
        }

        // Move Up
        meshRef.current.position.y += data.speed * dt;
        // Sway
        const time = state.clock.elapsedTime;
        meshRef.current.position.x += Math.sin(time + data.offset) * dt * 0.5;

        // Reset if too high
        if (meshRef.current.position.y > 20) {
            meshRef.current.visible = false;
            data.delay = Math.random() * 2000;
        }
    });

    const handlePop = (e) => {
        e.stopPropagation();
        if (meshRef.current && !data.popping && meshRef.current.visible) {
            playPopSound();
            data.popping = true;
            if (onPop) onPop();
        }
    };

    return (
        <group 
            ref={meshRef} 
            visible={false} 
            onClick={handlePop}
            onPointerOver={() => { document.body.style.cursor = 'pointer'; }}
            onPointerOut={() => { document.body.style.cursor = 'auto'; }}
        >
            {/* Body */}
            <mesh>
                <sphereGeometry args={[0.5, 32, 32]} />
                <meshStandardMaterial color={data.color} roughness={0.3} metalness={0.1} />
            </mesh>
            {/* Knot */}
            <mesh position={[0, -0.5, 0]}>
                <coneGeometry args={[0.1, 0.15, 16]} />
                <meshStandardMaterial color={data.color} />
            </mesh>
            {/* String */}
            <mesh position={[0, -1.25, 0]}>
                <cylinderGeometry args={[0.005, 0.005, 1.5]} />
                <meshBasicMaterial color="#ffffff" opacity={0.6} transparent />
            </mesh>
        </group>
    );
};

const Comet = ({ initialDelay, laneX, respawnDelayMsMin, respawnDelayMsMax }) => {
  const meshRef = useRef();
  const [data] = useState(() => ({
    delay: initialDelay,
    velocity: new THREE.Vector3(),
    // Each comet gets its own speed (constant for that comet) to avoid "sync" feeling.
    speed: COMET_SPEED_MIN + Math.random() * (COMET_SPEED_MAX - COMET_SPEED_MIN),
    // Each comet gets its own color from the galaxy palette.
    color: GALAXY_INSIDE_COLOR.clone().lerp(GALAXY_OUTSIDE_COLOR, Math.random()),
    // no "life" counter; we reset based on bounds to ensure they reach lower screen area
  }));

  const getRandomDelay = () =>
    respawnDelayMsMin + Math.random() * (respawnDelayMsMax - respawnDelayMsMin);

  const resetComet = (mesh) => {
    // Start from the TOP, but on fixed "lanes" so they don't cluster together.
    const jitter = (Math.random() - 0.5) * 3; // small natural variation without clustering
    const x = laneX + jitter;
    const y = COMET_Y_START + Math.random() * 8; // small variation so they don't look "lined up"
    const z = COMET_Z; // fixed depth -> consistent perceived speed
    mesh.position.set(x, y, z);
    
    // Constant angle and speed for parallel movement
    data.velocity.copy(COMET_DIR).multiplyScalar(data.speed);
  };

  useFrame((state, delta) => {
    if (!meshRef.current) return;

    // Clamp delta to avoid big "jumps" when FPS drops / tab is inactive.
    // This prevents comets from looking like they suddenly go faster.
    const dt = Math.min(delta, 1 / 30); // cap to ~33ms per frame

    if (data.delay > 0) {
      data.delay -= dt * 1000;
      return;
    }

    if (!meshRef.current.visible) {
        resetComet(meshRef.current);
        meshRef.current.visible = true;
    }

    // IMPORTANT: scale by delta so speed is consistent regardless of FPS
    meshRef.current.position.addScaledVector(data.velocity, dt);

    // Reset when it leaves the view area (ensures they travel into lower half)
    if (meshRef.current.position.y < COMET_RESET_Y || meshRef.current.position.x > COMET_RESET_X) {
      meshRef.current.visible = false;
      // Random respawn delay so they don't feel synchronized
      data.delay = getRandomDelay();
    }
  });

  return (
    <Trail
        width={1.5}
        length={4}
        color={data.color}
        attenuation={(t) => t * t}
    >
        <mesh ref={meshRef} visible={false}>
            <sphereGeometry args={[0.05, 8, 8]} />
            <meshBasicMaterial color={data.color} transparent opacity={0.9} />
        </mesh>
    </Trail>
  );
};

const Environment = ({ theme = 'space', onBalloonPop, showComets, showBalloons }) => {
  // Backwards compatibility or default logic if props are missing
  const _showComets = showComets !== undefined ? showComets : (theme === 'space');
  const _showBalloons = showBalloons !== undefined ? showBalloons : (theme === 'balloons');

  return (
    <group>
      <ambientLight intensity={0.5} color="#ffffff" />
      <directionalLight
        position={[3, 3, -2]}
        intensity={1.5}
        castShadow
        shadow-camera-far={15}
        shadow-mapSize={[1024, 1024]}
        shadow-normalBias={0.05}
      />
      <pointLight position={[-5, 5, -5]} color="#a020f0" intensity={1} />
      
      <Galaxy />
      
      {_showComets && COMET_LANES_X.map((laneX, i) => (
            <Comet
            key={`comet-${laneX}`}
            laneX={laneX}
            initialDelay={Math.random() * 5000}
            respawnDelayMsMin={1200}
            respawnDelayMsMax={4200}
            />
      ))}

      {_showBalloons && COMET_LANES_X.map((laneX, i) => (
            <Balloon 
                key={`balloon-${laneX}`}
                laneX={laneX}
                initialDelay={Math.random() * 5000}
                onPop={onBalloonPop}
            />
      ))}
    </group>
  );
};

export default Environment;
