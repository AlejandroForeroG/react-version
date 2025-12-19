import React, { Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { Environment } from '@react-three/drei'; // We will use our custom Environment too
import ParallaxCamera from './World/ParallaxCamera';
import GalaxyEnvironment from './World/Environment'; // Custom Galaxy
import Cake from './World/Cake';
import Cards from './World/Cards';
import GameText from './World/GameText';
import { Bingo, Mochi, Bailey } from './World/Animals';

  const Experience = ({ theme, onBalloonPop, showGameText, gameTextContent, forceExtinguish, resetCandles, isCredits }) => {
  // Determine if dancing should happen (when forceExtinguish is true, which is the celebration phase)
  const isDancing = forceExtinguish; 
  
  // During credits (3D reveal), show BOTH balloons and comets for maximum festivity
  const showComets = theme === 'space' || isCredits;
  const showBalloons = theme === 'balloons' || isCredits;

  return (
    <Canvas
      shadows
      dpr={[1, 2]} // Pixel ratio
      gl={{ 
        antialias: true,
        toneMapping: 3, // CineonToneMapping
        toneMappingExposure: 1.75
      }}
    >
      <ParallaxCamera />
      
      <GalaxyEnvironment 
        theme={theme} 
        onBalloonPop={onBalloonPop} 
        showComets={showComets}
        showBalloons={showBalloons}
      />

      <Suspense fallback={null}>
        {!isCredits && (
          <>
            <Cake forceExtinguish={forceExtinguish} resetExternal={resetCandles} />
            <Cards />
          </>
        )}
        
        {/* Original Animals */}
        <Bingo isDancing={isDancing} />
        <Mochi isDancing={isDancing} />
        <Bailey isDancing={isDancing} />

        {/* Extra Animals for Credits */}
        {isCredits && (
          <>
            {/* Running Animals */}
            <Bingo isDancing={false} startX={-20} zOffset={6} speed={2} />
            <Mochi isDancing={false} startX={0} zOffset={2} speed={1.2} />
            <Bailey isDancing={false} startX={10} zOffset={7} speed={4} />

            {/* Dancing Animals */}
            <Bingo isDancing={true} position={[-6, -2, 4]} />
            <Mochi isDancing={true} position={[6, -2, 4]} />
            <Bailey isDancing={true} position={[0, -2, 1]} />
          </>
        )}
      </Suspense>

      <GameText visible={showGameText} text={gameTextContent} />
    </Canvas>
  );
};

export default Experience;
