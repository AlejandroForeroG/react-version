import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import credits2SoundUrl from '../assets/credits_2.mp3';
import refusedSoundUrl from '../assets/refused.mp3';

// Constants
const CANVAS_WIDTH = 800;
const CANVAS_HEIGHT = 600;
const BOX_SIZE = 500; 
const PLAYER_SIZE = 16;
const PLAYER_SPEED = 4;
const OBSTACLE_SPEED = 3;
const SONG_DURATION_SEC = 138; // 2m 18s exactly
const creditsDuration = 170;

// Assets
const OBSTACLE_TYPES = [
    { type: 'star', symbol: '⭐', color: 'yellow', size: 20 },
    // Phase 1: Emojis
    { type: 'heart', symbol: '💙', color: 'cyan', size: 20 },
    { type: 'note', symbol: '🎵', color: 'white', size: 20 },
];

const ANIMALS = [
    { type: 'cat', symbol: '🐱', color: 'orange', size: 30 },
    { type: 'dog', symbol: '🐶', color: 'brown', size: 32 },
    { type: 'cat2', symbol: '🐈', color: 'grey', size: 30 },
    { type: 'cake', symbol: '🎂', color: 'pink', size: 30 },
    { type: 'balloon', symbol: '🎈', color: 'yellow', size: 30 },
    { type: 'confetti', symbol: '🎉', color: 'yellow', size: 30 }
];

const BALLOONS = [
    { type: 'balloon', symbol: '🎈', color: 'red', size: 28 },
    { type: 'balloon2', symbol: '🎈', color: 'blue', size: 28 },
    { type: 'balloon3', symbol: '🎈', color: 'green', size: 28 }
];

const CREDITS_LIST = [
    "¡FELIZ CUMPLEAÑOS ANN!",
    "",
    "-- CRÉDITOS --",
    "",
    "PROGRAMACIÓN",
    "Ale, un ataque maniaco y fe",
    "",
    "DISEÑO",
    "Mugi Tostada",
    "",
    "MÚSICA",
    "Toby Fox (Undertale)",
    "Efectos de sonido de youtube xd",
    "",
    "",
    "ELENCO ESTELAR",
    "Mochi como Mochi",
    "Bailey como Bailey de bailey ",
    "Bingo como Bingo criminal de guerra",
    "Sr. Globo  Invitado estrella",
    "Dan y Phil (para nada ilegal)",
    "",
    "AGRADECIMIENTOS ESPECIALES",
    "A ti por existir",
    "A la vida por coincidir",
    "A el arte por permitirme crear y darte este regalo",
    "A la programacion",
    "A Dan y Phil por no demandarnos",
    "A Bingo por ser tan bonita",
    "",
    "LOGROS DESBLOQUEADOS",
    "Sobrevivir 22 años",
    "Ser increíble",
    "Mejor sonrisa 2025",
    "Decir perdon un total de 68 veces",
    "Sonreir otra vez mas",
    "MENSAJE FINAL",
    "Ann,",
    "Espero este sea el",
    "primero de muchos cumpleaños",
    "eres la persona mas increible",
    "con la que pude encontrarme.",
    "Espero que este regalo te guste",
    "di mi mejor esfuerzo, para que asi fuera", 
    "feliz cumpleaños",
    "",
    "",
    "",
    "",
    "",
    "Con mucho cariño,",
    "Ale ❤️",
    "",
    "FIN",
    "",
    "",
    "",
    "",
    "",
    "",
    "ya no hay mas jsjs",
    "(Ya puedes salir)",
    "(si quieres)",
    "",
    "",
    ""
];

// Typewriter Component (Defined outside to prevent re-renders)
const TypewriterText = React.memo(({ text, speed = 100, onDone }) => {
    const [displayText, setDisplayText] = useState('');
    
    useEffect(() => {
        let i = 0;
        setDisplayText('');
        const timer = setInterval(() => {
            if (i < text.length) {
                setDisplayText(text.slice(0, i + 1));
                i++;
            } else {
                clearInterval(timer);
                if (onDone) onDone();
            }
        }, speed);
        return () => clearInterval(timer);
    }, [text, speed, onDone]);
    
    return <span>{displayText}</span>;
});

const UndertaleCredits = ({ onReset }) => {
    // Phases: 'intro1', 'intro2', 'silence', 'impact', 'game', 'end'
    const [phase, setPhase] = useState('intro1');
    const [showExitButton, setShowExitButton] = useState(false);
    const [bgOpacity, setBgOpacity] = useState(1);
    const [canvasReady, setCanvasReady] = useState(false);
    
    const canvasRef = useRef(null);
    
    // Callback ref to track when canvas is actually mounted in DOM
    const canvasCallbackRef = React.useCallback((node) => {
        canvasRef.current = node;
        setCanvasReady(!!node);
    }, []);

    const audioRef = useRef(null);
    const refusedAudioRef = useRef(null);
    const requestRef = useRef(null);
    
    // Game Over Animation State
    const [heartState, setHeartState] = useState('intact'); // intact, broken, moving, united
    const [showRefusedText, setShowRefusedText] = useState(false);
    const [showSecondLine, setShowSecondLine] = useState(false);
    
    // Game State
    const gameState = useRef({
        playerX: CANVAS_WIDTH / 2,
        playerY: CANVAS_HEIGHT / 2 + 100, 
        obstacles: [],
        keys: { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false },
        creditsY: CANVAS_HEIGHT + 50,
        boxX: CANVAS_WIDTH / 2 - BOX_SIZE / 2,
        boxY: 0, // Initialized in loop
        frame: 0,
        isHit: false,
        hitTimer: 0,
        spawnTimer: 0,
        stage: 0, // 0: Emojis, 1: Structures, 2: Animals, 3: Balloons, 4: Cake
        hp: 10,
        maxHp: 10
    });

    // Sequence Management
    useEffect(() => {
        let timeout;
        
        const runSequence = async () => {
            if (phase === 'intro1') {
                timeout = setTimeout(() => setPhase('intro2'), 5000);
            } else if (phase === 'intro2') {
                timeout = setTimeout(() => setPhase('silence'), 5000);
            } else if (phase === 'silence') {
                timeout = setTimeout(() => setPhase('impact'), 5000); // 10s silence
            } else if (phase === 'impact') {
                timeout = setTimeout(() => {
                    setPhase('game');
                }, 4000); // Longer impact
            } else if (phase === 'game') {
                // Audio logic moved here, triggered by phase change to 'game'
                if (!audioRef.current) {
                    audioRef.current = new Audio(credits2SoundUrl);
                    audioRef.current.volume = 0.6;
                }
                // Only reset if we are starting fresh or restarting
                // But this runs on every 'game' phase entry.
                // If resuming? No, 'game' phase is the only active one.
                
                // If coming from gameOver, we need to restart audio.
                // Audio is paused in gameOver.
                
                const playAudio = () => {
                     if (audioRef.current.paused) {
                        audioRef.current.currentTime = 0;
                        const playPromise = audioRef.current.play();
                        if (playPromise !== undefined) {
                            playPromise.catch(error => {
                                console.log("Autoplay prevented:", error);
                                const resumeAudio = () => {
                                    if(audioRef.current) audioRef.current.play();
                                    document.removeEventListener('click', resumeAudio);
                                    document.removeEventListener('keydown', resumeAudio);
                                };
                                document.addEventListener('click', resumeAudio);
                                document.addEventListener('keydown', resumeAudio);
                            });
                        }
                     }
                };
                playAudio();

                // End game exactly when song ends
                timeout = setTimeout(() => {
                    setShowExitButton(true);
                }, creditsDuration * 1000);
            } else if (phase === 'gameOver') {
                if (audioRef.current) audioRef.current.pause();
                
                // Play refused audio
                if (!refusedAudioRef.current) {
                    refusedAudioRef.current = new Audio(refusedSoundUrl);
                    refusedAudioRef.current.volume = 0.8;
                }
                refusedAudioRef.current.currentTime = 0;
                refusedAudioRef.current.play().catch(e => console.log("Refused audio blocked", e));

                // Reset animation states
                setHeartState('intact');
                setShowRefusedText(false);
                setShowSecondLine(false);

                // Timeline:
                // 0s: Intact (Already set)
                // 1s: Break
                setTimeout(() => setHeartState('broken'), 1000);
                
                // 3s: Move (Shake)
                setTimeout(() => setHeartState('moving'), 3000);
                
                // 5s: Unite
                setTimeout(() => setHeartState('united'), 5000);
                
                // 6s: Text appears
                setTimeout(() => setShowRefusedText(true), 6000);

                // 14s: Restart (Allow time for typing both lines + 3s pause)
                timeout = setTimeout(() => {
                    // Reset Game State
                    gameState.current = {
                        playerX: CANVAS_WIDTH / 2,
                        playerY: (CANVAS_HEIGHT - BOX_SIZE) / 2 + BOX_SIZE / 2, // Center player in box
                        obstacles: [],
                        keys: { ArrowUp: false, ArrowDown: false, ArrowLeft: false, ArrowRight: false }, // Reset keys to avoid stuck movement
                        creditsY: CANVAS_HEIGHT + 50,
                        boxX: CANVAS_WIDTH / 2 - BOX_SIZE / 2,
                        boxY: (CANVAS_HEIGHT - BOX_SIZE) / 2, // Initialize correct position here
                        frame: 0,
                        isHit: false,
                        hitTimer: 0,
                        spawnTimer: 0,
                        stage: 0,
                        hp: 10,
                        maxHp: 10
                    };
                    setShowExitButton(false);
                    setBgOpacity(1);
                    setHeartState('intact');
                    setShowRefusedText(false);
                    setShowSecondLine(false);
                    if(refusedAudioRef.current) refusedAudioRef.current.pause();
                    // Force flush to ensure fresh remount
                    setPhase('temp');
                    setTimeout(() => setPhase('game'), 100);
                }, 14000);
            }
        };

        runSequence();

        return () => clearTimeout(timeout);
    }, [phase]);

    // Game Loop
    useEffect(() => {
        if (phase !== 'game' || !canvasReady) return;

        const canvas = canvasRef.current;
        if (!canvas) return;
        
        const ctx = canvas.getContext('2d');
        if (!ctx) {
            console.error("Could not get 2D context");
            return;
        }
        
        // Ensure initial box position is set immediately before any updates
        if (gameState.current.boxY === 0) {
             gameState.current.boxY = (CANVAS_HEIGHT - BOX_SIZE) / 2; // Center Vertically
             gameState.current.boxX = CANVAS_WIDTH / 2 - BOX_SIZE / 2;
             gameState.current.playerX = CANVAS_WIDTH / 2;
             gameState.current.playerY = gameState.current.boxY + BOX_SIZE / 2;
        }

        // Calculate scroll speed to match song duration
        const totalScrollDistance = CANVAS_HEIGHT + 100 + (CREDITS_LIST.length * 50);
        const totalFrames = creditsDuration * 60; // 60 FPS assumption
        const scrollSpeed = totalScrollDistance / totalFrames;

        const drawPixelHeart = (x, y, color) => {
            ctx.fillStyle = color;
            const size = 2; // Pixel scale
            // Simple 8x8 heart bitmap
            const heart = [
                "0110110",
                "1111111",
                "1111111",
                "0111110",
                "0011100",
                "0001000"
            ];
            
            for (let r = 0; r < heart.length; r++) {
                for (let c = 0; c < heart[r].length; c++) {
                    if (heart[r][c] === '1') {
                        ctx.fillRect(x + (c - 3) * size * 2, y + (r - 3) * size * 2, size * 2, size * 2);
                    }
                }
            }
        };

        const update = (timeScale = 1) => {
            const state = gameState.current;
            state.frame += timeScale;
            
            // Time-based Logic
            // Use frame count for consistent visual progression regardless of audio duration
            const progressionTime = state.frame / 60;
            const currentTime = audioRef.current ? audioRef.current.currentTime : 0;
            
            // Background Opacity Ramp (Reveal 3D World)
            // Start fading out black bg at 60s, fully transparent by 90s
            // Fade back to black 10s before the end of credits (creditsDuration)
            const fadeStart = SONG_DURATION_SEC - 40; // Start fading back 20s before end
            const fadeEnd = SONG_DURATION_SEC - 20;   // Fully black 10s before end

            if (progressionTime > 60 && progressionTime < 90) {
                const opacity = 1 - ((progressionTime - 60) / 30);
                setBgOpacity(Math.max(0, opacity));
            } else if (progressionTime >= 90 && progressionTime < fadeStart) {
                setBgOpacity(0);
            } else if (progressionTime >= fadeStart) {
                const opacity = (progressionTime - fadeStart) / (fadeEnd - fadeStart);
                setBgOpacity(Math.min(1, opacity));
            } else {
                setBgOpacity(1);
            }

            // Stage Logic
            if (progressionTime < 30) state.stage = 0; // Emojis
            else if (progressionTime < 60) state.stage = 1; // Structures
            else if (progressionTime < 80) state.stage = 2; // Animals
            else if (progressionTime < 90) state.stage = 3; // Chaos (Emojis + Structures + Exploding Ball)
            else if (progressionTime < 110) state.stage = 3; // Balloons

            // Handle Hit Recovery
            if (state.isHit) {
                state.hitTimer -= timeScale;
                if (state.hitTimer <= 0) state.isHit = false;
            }

            // 1. Update Player Position
            let dx = 0;
            let dy = 0;
            if (state.keys.ArrowUp) dy -= PLAYER_SPEED;
            if (state.keys.ArrowDown) dy += PLAYER_SPEED;
            if (state.keys.ArrowLeft) dx -= PLAYER_SPEED;
            if (state.keys.ArrowRight) dx += PLAYER_SPEED;

            // Normalize diagonal speed
            if (dx !== 0 && dy !== 0) {
                dx *= 0.707;
                dy *= 0.707;
            }

            state.playerX += dx * timeScale;
            state.playerY += dy * timeScale;

            // Clamp Player to Box
            const border = 6;
            state.playerX = Math.max(state.boxX + border + 8, Math.min(state.boxX + BOX_SIZE - border - 8, state.playerX));
            state.playerY = Math.max(state.boxY + border + 8, Math.min(state.boxY + BOX_SIZE - border - 8, state.playerY));

            // 2. Spawn Obstacles (Only if not ended and not in final quiet phase)
            // Stop spawning 10 seconds before end
            state.spawnTimer += timeScale;
            if (!showExitButton && state.spawnTimer >= 35 && progressionTime < (SONG_DURATION_SEC - 30)) { // Spawn rate
                state.spawnTimer -= 35;
                let obstacle = null;
                const side = Math.floor(Math.random() * 4);
                let startX, startY;
                
                // Target the box area randomly
                const targetX = state.boxX + Math.random() * BOX_SIZE;
                const targetY = state.boxY + Math.random() * BOX_SIZE;

                if (side === 0) { startX = Math.random() * CANVAS_WIDTH; startY = -50; }
                else if (side === 1) { startX = CANVAS_WIDTH + 50; startY = Math.random() * CANVAS_HEIGHT; }
                else if (side === 2) { startX = Math.random() * CANVAS_WIDTH; startY = CANVAS_HEIGHT + 50; }
                else { startX = -50; startY = Math.random() * CANVAS_HEIGHT; }

                const angle = Math.atan2(targetY - startY, targetX - startX);
                const velX = Math.cos(angle) * OBSTACLE_SPEED;
                const velY = Math.sin(angle) * OBSTACLE_SPEED;

                // Select obstacle type based on stage
                if (state.stage === 0) {
                    const type = OBSTACLE_TYPES[Math.floor(Math.random() * OBSTACLE_TYPES.length)];
                    obstacle = { ...type, x: startX, y: startY, vx: velX, vy: velY, shape: 'text' };
                } else if (state.stage === 1) {
                    // Structures (Bars/Bones)
                    const isVertical = Math.random() > 0.5;
                    obstacle = { 
                        type: 'structure', 
                        x: startX, y: startY, vx: velX, vy: velY, 
                        shape: 'rect', 
                        width: isVertical ? 10 : 60, 
                        height: isVertical ? 60 : 10,
                        color: 'white'
                    };
                } else if (state.stage === 2) {
                    const type = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
                    obstacle = { ...type, x: startX, y: startY, vx: velX, vy: velY, shape: 'text' };
                } else if (state.stage === 3) {
                    // Chaos Stage: Emojis + Animals + Structures + Exploding Balls
                    const chaosType = Math.random();
                    if (chaosType < 0.25) {
                        // Basic Emojis
                        const type = OBSTACLE_TYPES[Math.floor(Math.random() * OBSTACLE_TYPES.length)];
                        obstacle = { ...type, x: startX, y: startY, vx: velX, vy: velY, shape: 'text' };
                    } else if (chaosType < 0.5) {
                        // Animals / Party Items
                        const type = ANIMALS[Math.floor(Math.random() * ANIMALS.length)];
                        obstacle = { ...type, x: startX, y: startY, vx: velX, vy: velY, shape: 'text' };
                    } else if (chaosType < 0.75) {
                         // Structures
                        const isVertical = Math.random() > 0.5;
                        obstacle = { 
                            type: 'structure', 
                            x: startX, y: startY, vx: velX, vy: velY, 
                            shape: 'rect', 
                            width: isVertical ? 10 : 60, 
                            height: isVertical ? 60 : 10,
                            color: 'white'
                        };
                    } else {
                        // Exploding Ball
                        obstacle = { 
                            type: 'bomb', 
                            symbol: '💣', 
                            color: 'white', 
                            size: 25,
                            x: startX, y: startY, 
                            vx: velX * 0.8, vy: velY * 0.8, // Slightly slower
                            shape: 'bomb',
                            targetX: targetX, targetY: targetY // Remember target for proximity check
                        };
                    }
                } else if (state.stage === 4) {
                    // Final Balloons Stage
                    const type = BALLOONS[Math.floor(Math.random() * BALLOONS.length)];
                    obstacle = { ...type, x: startX, y: startY, vx: velX, vy: velY, shape: 'text' };
                }

                if (obstacle) state.obstacles.push(obstacle);
            }

            // 3. Update Obstacles
            // New obstacles array to handle spawning inside loop (for shrapnel)
            const nextObstacles = [];
            
            state.obstacles.forEach(obs => {
                obs.x += obs.vx * timeScale;
                obs.y += obs.vy * timeScale;
                
                // Special Logic for Bombs
                if (obs.shape === 'bomb') {
                    // Check distance to center of box (approximate "danger zone")
                    const centerX = state.boxX + BOX_SIZE / 2;
                    const centerY = state.boxY + BOX_SIZE / 2;
                    const dx = obs.x - centerX;
                    const dy = obs.y - centerY;
                    const distToCenter = Math.sqrt(dx * dx + dy * dy);
                    
                    // Explode if near center (or random chance to make it unpredictable?)
                    // Let's explode when it gets "inside" the box deep enough
                    // Box is 500x500. Center is 0. Edge is 250.
                    // Explode when within 150px of center
                    if (distToCenter < 150) {
                        // EXPLODE!
                        // Don't add 'obs' to nextObstacles (it dies)
                        
                        // Spawn Shrapnel
                        for (let i = 0; i < 8; i++) {
                            const angle = (Math.PI * 2 * i) / 8;
                            const speed = 4;
                            nextObstacles.push({
                                type: 'shrapnel',
                                symbol: '💥',
                                color: 'orange',
                                size: 15,
                                x: obs.x,
                                y: obs.y,
                                vx: Math.cos(angle) * speed,
                                vy: Math.sin(angle) * speed,
                                shape: 'text'
                            });
                        }
                        return; // Skip adding the bomb itself
                    }
                }

                if (obs.shape === 'rect') {
                    // Slight rotation for structures? Maybe simpler just linear movement for now
                }
                
                nextObstacles.push(obs);
            });
            
            state.obstacles = nextObstacles.filter(obs => 
                obs.x > -100 && obs.x < CANVAS_WIDTH + 100 && 
                obs.y > -100 && obs.y < CANVAS_HEIGHT + 100
            );

            // 4. Update Credits
            state.creditsY -= scrollSpeed * timeScale; 

            // 5. Collision Detection
            if (!state.isHit) {
                state.obstacles.forEach(obs => {
                    let hit = false;
                    if (obs.shape === 'rect') {
                        // AABB / Circle collision
                        // Closest point on rect to circle center
                        const testX = Math.max(obs.x - obs.width/2, Math.min(state.playerX, obs.x + obs.width/2));
                        const testY = Math.max(obs.y - obs.height/2, Math.min(state.playerY, obs.y + obs.height/2));
                        const distX = state.playerX - testX;
                        const distY = state.playerY - testY;
                        if ((distX*distX + distY*distY) < (6*6)) { // 6 is player radius approx
                            hit = true;
                        }
                    } else {
                        // Circle collision
                        const dx = state.playerX - obs.x;
                        const dy = state.playerY - obs.y;
                        const dist = Math.sqrt(dx * dx + dy * dy);
                        if (dist < (12 + obs.size/2)) {
                            hit = true;
                        }
                    }

                    if (hit) {
                        state.hp = Math.max(0, state.hp - 1);
                        state.isHit = true;
                        state.hitTimer = 30; // 0.5s invincibility
                        
                        if (state.hp <= 0) {
                           setPhase('gameOver');
                        }
                    }
                });
            }
        };

        const draw = () => {
            const state = gameState.current;
            
            // Clear
            ctx.clearRect(0, 0, CANVAS_WIDTH, CANVAS_HEIGHT); // Needed for transparency

            // Draw Battle Box
            ctx.strokeStyle = 'white';
            ctx.lineWidth = 5;
            // Fill black inside box so 3D doesn't bleed through gameplay area
            ctx.fillStyle = 'black';
            ctx.fillRect(state.boxX, state.boxY, BOX_SIZE, BOX_SIZE);
            ctx.strokeRect(state.boxX, state.boxY, BOX_SIZE, BOX_SIZE); // Lines visible for debug/visuals

            // Draw Credits (Clipped to Box)
            ctx.save();
            ctx.beginPath();
            ctx.rect(state.boxX, state.boxY, BOX_SIZE, BOX_SIZE);
            ctx.clip();

            ctx.font = "bold 24px 'VT323', monospace";
            ctx.fillStyle = 'white';
            ctx.textAlign = 'center';
            CREDITS_LIST.forEach((line, index) => {
                const y = state.creditsY + (index * 50);
                // Draw if within box range (plus some buffer)
                if (y > state.boxY - 50 && y < state.boxY + BOX_SIZE + 50) {
                    // Check if it's a header
                    if (line.includes("FELIZ") || line.includes("CRÉDITOS") || line.includes("FIN")) {
                         ctx.font = "bold 32px 'VT323', monospace";
                         ctx.fillStyle = '#FFFF00'; // Yellow for headers
                    } else {
                         ctx.font = "20px 'VT323', monospace";
                         ctx.fillStyle = 'white';
                    }
                    // Text Shadow for readability against 3D bg
                    ctx.shadowColor = "black";
                    ctx.shadowBlur = 4;
                    ctx.fillText(line, CANVAS_WIDTH / 2, y);
                    ctx.shadowBlur = 0;
                }
            });
            ctx.restore();

            // Draw Player
            if (!state.isHit || Math.floor(Date.now() / 50) % 2 === 0) {
                drawPixelHeart(state.playerX, state.playerY, 'red');
            }
            
            // Draw Obstacles
            state.obstacles.forEach(obs => {
                if (obs.shape === 'rect') {
                    ctx.fillStyle = obs.color;
                    ctx.fillRect(obs.x - obs.width/2, obs.y - obs.height/2, obs.width, obs.height);
                } else {
                    ctx.font = `${obs.size}px Arial`;
                    ctx.textAlign = 'center';
                    ctx.textBaseline = 'middle';
                    ctx.fillText(obs.symbol, obs.x, obs.y);
                }
            });

            // Draw HP Bar
            const hpWidth = 200;
            const hpHeight = 25;
            const hpX = (CANVAS_WIDTH / 2) - (hpWidth / 2);
            const hpY = CANVAS_HEIGHT - 40;
            
            ctx.font = "bold 24px 'VT323', monospace";
            ctx.fillStyle = 'white';
            ctx.textAlign = 'right';
            ctx.fillText("HP", hpX - 15, hpY + 20);
            
            // Background (Red)
            ctx.fillStyle = 'red';
            ctx.fillRect(hpX, hpY, hpWidth, hpHeight);
            
            // Foreground (Yellow)
            ctx.fillStyle = '#FFFF00';
            ctx.fillRect(hpX, hpY, (state.hp / state.maxHp) * hpWidth, hpHeight);
            
            // Text 10 / 10
            ctx.textAlign = 'left';
            ctx.fillStyle = 'white';
            ctx.fillText(`${state.hp} / ${state.maxHp}`, hpX + hpWidth + 15, hpY + 20);
        };

        let lastTime = 0;
        const loop = (timestamp) => {
            if (!lastTime) {
                lastTime = timestamp;
                requestRef.current = requestAnimationFrame(loop);
                return;
            }
            
            const deltaTime = timestamp - lastTime;
            lastTime = timestamp;

            // Limit deltaTime to prevent huge jumps
            const safeDelta = Math.min(deltaTime, 100); 
            
            // 60 FPS target
            const timeScale = safeDelta / (1000 / 60);

            update(timeScale);
            draw();
            requestRef.current = requestAnimationFrame(loop);
        };

        requestRef.current = requestAnimationFrame(loop);

        const handleKeyDown = (e) => { 
            if(["ArrowUp","ArrowDown","ArrowLeft","ArrowRight"].indexOf(e.code) > -1) {
                e.preventDefault();
            }
            gameState.current.keys[e.code] = true; 
        };
        const handleKeyUp = (e) => { gameState.current.keys[e.code] = false; };

        window.addEventListener('keydown', handleKeyDown);
        window.addEventListener('keyup', handleKeyUp);

        return () => {
            cancelAnimationFrame(requestRef.current);
            window.removeEventListener('keydown', handleKeyDown);
            window.removeEventListener('keyup', handleKeyUp);
            if (audioRef.current) {
                audioRef.current.pause();
            }
        };
    }, [phase, showExitButton, canvasReady]); // Re-run if showExitButton changes (to stop spawning)

    const handleFinalReset = () => {
        if (audioRef.current) audioRef.current.pause();
        onReset();
    };

    // Pixel Heart Component for Game Over
    const PixelHeart = ({ color = 'red', scale = 4 }) => {
        const heart = [
            "0110110",
            "1111111",
            "1111111",
            "0111110",
            "0011100",
            "0001000"
        ];
        return (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                {heart.map((row, r) => (
                    <div key={r} style={{ display: 'flex' }}>
                        {row.split('').map((pixel, c) => (
                            <div 
                                key={`${r}-${c}`} 
                                style={{ 
                                    width: scale * 2, height: scale * 2, 
                                    backgroundColor: pixel === '1' ? color : 'transparent' 
                                }} 
                            />
                        ))}
                    </div>
                ))}
            </div>
        );
    };

    // Removed inner TypewriterText definition to avoid re-creation


    // Memoize the callback to prevent it from changing on every render
    const handleFirstLineDone = React.useCallback(() => {
        setShowSecondLine(true);
    }, []);

    return (
        <div style={{
            position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
            backgroundColor: `rgba(0, 0, 0, ${bgOpacity})`, // Dynamic background opacity
            zIndex: 1000,
            display: 'flex', justifyContent: 'center', alignItems: 'center',
            fontFamily: "'VT323', monospace",
            overflow: 'hidden',
            pointerEvents: 'none' // Let clicks pass through if fully transparent? No, game needs focus
        }}>
            {/* Allow interactions only when game is active or ending */}
            <div style={{ position: 'absolute', width: '100%', height: '100%', pointerEvents: 'auto' }}>
                <AnimatePresence mode="wait">
                    {phase === 'intro1' && (
                        <motion.div
                            key="intro1"
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            style={{ textAlign: 'center', marginTop: '40vh', color: 'white' }}
                        >
                            <h1><TypewriterText text="Felices 22, lo estás haciendo bien.!" speed={50} /></h1>
                        </motion.div>
                    )}
                    {phase === 'intro2' && (
                        <motion.div
                            key="intro2"
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                            style={{ textAlign: 'center', marginTop: '40vh', color: 'white' }}
                        >
                            <p style={{ fontSize: '1.5rem', color: '#ccc' }}>
                                <TypewriterText text="Hoy sera un dia increible" speed={50} />
                            </p>
                        </motion.div>
                    )}
                    {phase === 'silence' && (
                        <motion.div key="silence" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
                    )}
                    {phase === 'impact' && (
                        <motion.div
                            key="impact"
                            initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1.2, opacity: 1 }} exit={{ scale: 3, opacity: 0 }}
                            transition={{ type: 'spring', bounce: 0.5 }}
                            style={{ textAlign: 'center', marginTop: '40vh' }}
                        >
                            <h1 style={{ fontSize: '4rem', color: 'red', textShadow: '4px 4px black', fontFamily: 'VT323, monospace' }}>PERO ESTO NO ACABA AUN</h1>
                        </motion.div>
                    )}
                    {phase === 'gameOver' && (
                        <div
                            key="gameOver"
                            style={{ 
                                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', 
                                width: '100%', height: '100%', backgroundColor: 'black' 
                            }}
                        >
                            <div style={{ position: 'relative', width: 100, height: 100, marginBottom: '30px' }}>
                                {/* INTACT */}
                                {heartState === 'intact' && (
                                     <div style={{ 
                                        position: 'absolute', left: 0, top: 0, width: '100%', height: '100%',
                                        display: 'flex', justifyContent: 'center', alignItems: 'center'
                                     }}>
                                         <PixelHeart scale={3} />
                                     </div>
                                )}
                                
                                {/* BROKEN or MOVING (Split) */}
                                {(heartState === 'broken' || heartState === 'moving') && (
                                    <>
                                        <div 
                                            style={{ 
                                                position: 'absolute', 
                                                left: heartState === 'moving' ? -25 : -10, // Move MORE
                                                top: 5, width: '100%', height: '100%',
                                                display: 'flex', justifyContent: 'center', alignItems: 'center',
                                                clipPath: 'polygon(0 0, 45% 0, 45% 100%, 0 100%)',
                                                transform: 'rotate(0deg)',
                                                transition: heartState === 'moving' ? 'left 0.1s' : 'none'
                                            }}
                                        >
                                            <PixelHeart scale={3} />
                                        </div>
                                        <div 
                                            style={{ 
                                                position: 'absolute', 
                                                left: heartState === 'moving' ? 25 : 10, // Move MORE
                                                top: 5, width: '100%', height: '100%',
                                                display: 'flex', justifyContent: 'center', alignItems: 'center',
                                                clipPath: 'polygon(55% 0, 100% 0, 100% 100%, 55% 100%)',
                                                transform: 'rotate(0deg)',
                                                transition: heartState === 'moving' ? 'left 0.1s' : 'none'
                                            }}
                                        >
                                            <PixelHeart scale={3} />
                                        </div>
                                    </>
                                )}

                                {/* UNITED */}
                                {(heartState === 'united') && (
                                     <div style={{ 
                                        position: 'absolute', left: 0, top: 0, width: '100%', height: '100%',
                                        display: 'flex', justifyContent: 'center', alignItems: 'center'
                                     }}>
                                         <PixelHeart scale={3} />
                                     </div>
                                )}
                            </div>
                            
                            {/* Text Container with fixed height to prevent jumping */}
                            <div style={{ 
                                height: '80px', 
                                display: 'flex', 
                                flexDirection: 'column', 
                                alignItems: 'center', 
                                justifyContent: 'flex-start',
                                gap: '10px'
                            }}>
                                {showRefusedText && (
                                    <>
                                        <div
                                            style={{ 
                                                color: 'white', fontSize: '1.5rem', 
                                                fontFamily: "'VT323', monospace", textAlign: 'center',
                                                margin: 0
                                            }}
                                        >
                                            <TypewriterText 
                                                text="* But she refused," 
                                                speed={100} 
                                                onDone={handleFirstLineDone} 
                                            />
                                        </div>
                                        <div
                                            style={{ 
                                                color: 'white', fontSize: '1.5rem', 
                                                fontFamily: "'VT323', monospace", textAlign: 'center',
                                                margin: 0,
                                                minHeight: '1.5rem' // Keep space for second line? No, we want it to appear.
                                            }}
                                        >
                                            {showSecondLine && (
                                                <TypewriterText
                                                    text="*because she kept going."
                                                    speed={100}
                                                />
                                            )}
                                        </div>
                                    </>
                                )}
                            </div>
                        </div>
                    )}
                    {phase === 'game' && (
                        <motion.div
                            key="game"
                            initial={{ opacity: 0 }} animate={{ opacity: 1 }}
                            style={{ position: 'relative', width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}
                        >
                            <canvas 
                                ref={canvasCallbackRef} 
                                width={CANVAS_WIDTH} 
                                height={CANVAS_HEIGHT}
                                style={{ 
                                    imageRendering: 'pixelated',
                                    maxWidth: '100%', maxHeight: '100vh',
                                    objectFit: 'contain'
                                }}
                            />
                            {showExitButton && (
                                <motion.button 
                                    initial={{ opacity: 0, y: 20 }}
                                    animate={{ opacity: 1, y: 0 }}
                                    onClick={handleFinalReset}
                                    style={{
                                        position: 'absolute', bottom: '20px', right: '20px',
                                        background: 'transparent', color: 'white', border: '2px solid white',
                                        padding: '15px 30px', cursor: 'pointer', fontFamily: "'VT323', monospace",
                                        fontSize: '1.2rem', fontWeight: 'bold',
                                        pointerEvents: 'auto'
                                    }}
                                >
                                    [ SALIR ]
                                </motion.button>
                            )}
                        </motion.div>
                    )}
                </AnimatePresence>
            </div>
        </div>
    );
};

export default UndertaleCredits;
