import React, { useState, useEffect, useRef } from 'react';
import Terminal from './components/Terminal';
import Experience from './components/Experience';
import { AnimatePresence, motion } from 'framer-motion';
import confetti from 'canvas-confetti';
import victorySoundUrl from './assets/victory.mp3';
import challengeSoundUrl from './assets/challenge.mp3';
import happyBirthdaySoundUrl from './assets/hb.mp3';
import celebrationSoundUrl from './assets/celebration.mp3';
import fireworksSoundUrl from './assets/fireworks.mp3';
// import creditsSoundUrl from './assets/credits.mp3'; // Deprecated for UndertaleCredits
import { AchievementsProvider, useAchievements, ACHIEVEMENTS } from './context/AchievementsContext';
import AchievementNotification from './components/AchievementNotification';
import AchievementsList from './components/AchievementsList';
import UndertaleCredits from './components/UndertaleCredits';

const LYRICS = [
  "HAPPY BIRTHDAY TO YOU",
  "HAPPY BIRTHDAY TO YOU",
  "HAPPY BIRTHDAY ANN",
  "HAPPY BIRTHDAY TO YOU",
  "QUE LOS CUMPLAS FELIZ",
  "QUE LOS VUELVAS A CUMPLIR",
  "QUE LOS SIGAS CUMPLIENDO",
  "HASTA EL AÑO 100 MIL"
];

const VIDEO_DURATION_MS = 25000; // 25 seconds for the video
const LYRIC_DURATION_MS = 4000; // 0.9 segundos por línea (ajustable)

/*
function CreditsOverlay({ onReset }) {
  // ... (Original CreditsOverlay code removed/commented out for brevity)
  // Replaced by UndertaleCredits
  return null;
}
*/

function AppContent() {
  const [showExperience, setShowExperience] = useState(false);
  const [theme, setTheme] = useState('balloons');

  // Birthday Sequence State
  const [birthdayPhase, setBirthdayPhase] = useState('idle'); // idle, text, video, candles
  const [currentLyricIndex, setCurrentLyricIndex] = useState(0);
  const [forceExtinguish, setForceExtinguish] = useState(false);
  const [resetCandles, setResetCandles] = useState(false);

  // Emergency / The Game State
  const [emergencyMode, setEmergencyMode] = useState(false);
  const [countdown, setCountdown] = useState(null);
  const [gameTextOverride, setGameTextOverride] = useState(null);

  // Existing Game State
  const [showGameText, setShowGameText] = useState(false); // Used for 3D text visibility
  const { unlockAchievement, unlocked } = useAchievements();
  const [showAchievementsList, setShowAchievementsList] = useState(false);
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [timeLeft, setTimeLeft] = useState(0);
  const [gameActive, setGameActive] = useState(false);
  const [showNewRecord, setShowNewRecord] = useState(false);

  const challengeAudioRef = useRef(null);
  const happyBirthdayAudioRef = useRef(null);
  const celebrationAudioRef = useRef(null);
  const fireworksAudioRef = useRef(null);
  // const creditsAudioRef = useRef(null); // Handled by UndertaleCredits
  const audioPlayCountRef = useRef(0);

  // Emergency Logic
  const triggerEmergency = () => {
    setEmergencyMode(true);
    setCountdown(3);
  };

  useEffect(() => {
    let interval;
    if (emergencyMode && countdown !== null) {
      interval = setInterval(() => {
        setCountdown((prev) => {
          if (prev === 1) {
            clearInterval(interval);
            finishEmergency();
            return null;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [emergencyMode, countdown]);

  const finishEmergency = () => {
    setEmergencyMode(false);

    // Confetti
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { x: 0.1, y: 1 },
      colors: ['#ff0000', '#00ff00', '#0000ff']
    });
    confetti({
      particleCount: 100,
      spread: 70,
      origin: { x: 0.9, y: 1 },
      colors: ['#ff0000', '#00ff00', '#0000ff']
    });

    setGameTextOverride("THE GAME XD");
    setShowGameText(true);
    unlockAchievement(ACHIEVEMENTS.THE_GAME.id);
    
    setTimeout(() => {
      setShowGameText(false);
      setGameTextOverride(null);
    }, 4000);
  };

  // Birthday Text Sequence Logic
  useEffect(() => {
    let interval;
    if (birthdayPhase === 'text') {
      // Play first lyric immediately
      // Cycle through lyrics
      interval = setInterval(() => {
        setCurrentLyricIndex(prev => {
          if (prev >= LYRICS.length - 1) {
            // End of lyrics
            clearInterval(interval);
            setTimeout(() => {
              setBirthdayPhase('video');
              setCurrentLyricIndex(0);
            }, 3000); // Wait a bit after last lyric
            return prev;
          }
          return prev + 1;
        });
      }, LYRIC_DURATION_MS);
    } else {
      setCurrentLyricIndex(0);
    }
    return () => clearInterval(interval);
  }, [birthdayPhase]);

  // Video Timer
  useEffect(() => {
    let timeout;
    if (birthdayPhase === 'video') {
      timeout = setTimeout(() => {
        setBirthdayPhase('candles');
      }, VIDEO_DURATION_MS);
    }
    return () => clearTimeout(timeout);
  }, [birthdayPhase]);

  const startBirthdaySequence = () => {
    setBirthdayPhase('text');

    // Play Happy Birthday Song
    if (!happyBirthdayAudioRef.current) {
      happyBirthdayAudioRef.current = new Audio(happyBirthdaySoundUrl);
      happyBirthdayAudioRef.current.volume = 0.5;

      // Reproducir 2 veces
      happyBirthdayAudioRef.current.addEventListener('ended', () => {
        if (audioPlayCountRef.current < 1) { // 0 = primera vez, < 1 significa que reproducirá una vez más (total 2)
          audioPlayCountRef.current += 1;
          happyBirthdayAudioRef.current.currentTime = 0;
          happyBirthdayAudioRef.current.play().catch(console.error);
        }
      });
    }

    // Reiniciar contador y reproducir
    audioPlayCountRef.current = 0;
    happyBirthdayAudioRef.current.currentTime = 0;
    happyBirthdayAudioRef.current.play().catch(e => console.error("HB audio play failed:", e));
  };

  const handleBlowCandles = () => {
    setForceExtinguish(true);
    unlockAchievement(ACHIEVEMENTS.EXTINGUISHER.id); // Moved to end of credits

    // Stop HB music if still playing
    if (happyBirthdayAudioRef.current) {
      happyBirthdayAudioRef.current.pause();
      happyBirthdayAudioRef.current.currentTime = 0;
    }

    // Play Celebration and Fireworks
    if (!celebrationAudioRef.current) {
      celebrationAudioRef.current = new Audio(celebrationSoundUrl);
      celebrationAudioRef.current.volume = 0.5;
    }
    celebrationAudioRef.current.currentTime = 0;
    celebrationAudioRef.current.play().catch(e => console.error("Celebration audio failed:", e));

    if (!fireworksAudioRef.current) {
      fireworksAudioRef.current = new Audio(fireworksSoundUrl);
      fireworksAudioRef.current.loop = true;
      fireworksAudioRef.current.volume = 0.2; // Lower volume for fireworks
    }
    
    // Explicitly set loop and play safely
    fireworksAudioRef.current.loop = true;
    fireworksAudioRef.current.currentTime = 0;
    fireworksAudioRef.current.play().catch(e => console.error("Fireworks audio failed:", e));

    setBirthdayPhase('celebration');

    // Confetti logic
    const duration = 34000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0 };

    const random = (min, max) => Math.random() * (max - min) + min;

    const interval = setInterval(function () {
      const timeLeft = animationEnd - Date.now();

      if (timeLeft <= 0) {
        return clearInterval(interval);
      }

      const particleCount = 50 * (timeLeft / duration);
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: random(0.1, 0.3), y: Math.random() - 0.2 } }));
      confetti(Object.assign({}, defaults, { particleCount, origin: { x: random(0.7, 0.9), y: Math.random() - 0.2 } }));
    }, 250);

    // Transition to credits after 34 seconds + 5 seconds wait
    setTimeout(() => {
      setBirthdayPhase('credits');
      //unlockAchievement(ACHIEVEMENTS.EXTINGUISHER.id); // Unlock here
      
      // Stop celebration music
      if (celebrationAudioRef.current) {
          celebrationAudioRef.current.pause();
          celebrationAudioRef.current.currentTime = 0;
      }
      if (fireworksAudioRef.current) {
          fireworksAudioRef.current.pause();
          fireworksAudioRef.current.currentTime = 0;
      }

      // Play credits music logic MOVED to UndertaleCredits component
      /*
      if (!creditsAudioRef.current) {
          creditsAudioRef.current = new Audio(creditsSoundUrl);
          creditsAudioRef.current.volume = 0.6;
      }
      creditsAudioRef.current.currentTime = 0;
      creditsAudioRef.current.play().catch(e => console.error("Credits audio failed:", e));
      */

    }, 39000); // 34s celebration + 5s wait
  };

  const resetExperience = () => {
    setForceExtinguish(false);
    setResetCandles(true);
    setTimeout(() => setResetCandles(false), 100);
    setBirthdayPhase('idle');

    if (celebrationAudioRef.current) {
      celebrationAudioRef.current.pause();
      celebrationAudioRef.current.currentTime = 0;
    }
    if (fireworksAudioRef.current) {
      fireworksAudioRef.current.pause();
      fireworksAudioRef.current.currentTime = 0;
    }
    // Credits audio handled by component now
    /*
    if (creditsAudioRef.current) {
        creditsAudioRef.current.pause();
        creditsAudioRef.current.currentTime = 0;
    }
    */
  };

  // Timer Effect (Game)
  useEffect(() => {
    let interval;
    if (gameActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((t) => Math.max(0, t - 0.1));
      }, 100);
    }
    return () => clearInterval(interval);
  }, [gameActive, timeLeft]);

  // Handle Game Audio
  useEffect(() => {
    if (gameActive) {
      if (!challengeAudioRef.current) {
        challengeAudioRef.current = new Audio(challengeSoundUrl);
        challengeAudioRef.current.loop = true;
        challengeAudioRef.current.volume = 0.5;
      }
      challengeAudioRef.current.currentTime = 0;
      challengeAudioRef.current.play().catch(e => console.error("Audio play failed:", e));
    } else {
      if (challengeAudioRef.current) {
        challengeAudioRef.current.pause();
        challengeAudioRef.current.currentTime = 0;
      }
    }

    return () => {
      if (challengeAudioRef.current) {
        challengeAudioRef.current.pause();
      }
    }
  }, [gameActive]);

  // Game Over Check
  useEffect(() => {
    if (gameActive && timeLeft === 0) {
      setGameActive(false);
      if (score > highScore) {
        setHighScore(score);
        setShowNewRecord(true);

        const audio = new Audio(victorySoundUrl);
        audio.volume = 0.6;
        audio.play().catch(e => console.log("Audio play failed", e));

        unlockAchievement(ACHIEVEMENTS.BALLOON_MASTER.id);

        confetti({
          particleCount: 150,
          spread: 100,
          origin: { y: 0.6 },
          colors: ['#FFD700', '#FFA500', '#FF4500']
        });

        setTimeout(() => setShowNewRecord(false), 3000);
      }
      setScore(0);
    }
  }, [timeLeft, gameActive, score, highScore, unlockAchievement]);

  const handleBalloonPop = () => {
    if (!gameActive) {
      setGameActive(true);
      setScore(1);
      setTimeLeft(5);
    } else {
      setScore((prev) => prev + 1);
      const difficultyFactor = Math.min(4.0, score * 0.05);
      setTimeLeft(5.0 - difficultyFactor);
    }
  };

  const toggleTheme = () => {
    setTheme(prev => {
      const newTheme = prev === 'space' ? 'balloons' : 'space';
      if (newTheme === 'space') {
        unlockAchievement(ACHIEVEMENTS.COMETS.id);
      }
      return newTheme;
    });
  };

  return (
    <div style={{ width: '100vw', height: '100vh', backgroundColor: '#000', overflow: 'hidden' }}>

      <AchievementNotification />
      <AchievementsList isOpen={showAchievementsList} onClose={() => setShowAchievementsList(false)} />

      {/* Emergency Flash Overlay */}
      <AnimatePresence>
        {emergencyMode && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: [0, 0.6, 0] }}
            transition={{ duration: 0.5, repeat: Infinity }}
            style={{
              position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
              backgroundColor: 'red', zIndex: 100, pointerEvents: 'none'
            }}
          />
        )}
      </AnimatePresence>

      {/* Countdown Overlay */}
      <AnimatePresence>
        {countdown !== null && (
          <motion.div
            initial={{ scale: 0.5, opacity: 0 }}
            animate={{ scale: 1.5, opacity: 1 }}
            exit={{ scale: 2, opacity: 0 }}
            key={countdown}
            style={{
              position: 'fixed', top: '50%', left: '50%', transform: 'translate(-50%, -50%)',
              color: 'white', fontSize: '10rem', fontWeight: 'bold', zIndex: 101,
              textShadow: '0 0 20px black', fontFamily: 'monospace'
            }}
          >
            {countdown}
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!showExperience && (
          <Terminal onComplete={() => setShowExperience(true)} />
        )}
      </AnimatePresence>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: showExperience ? 1 : 0 }}
        transition={{ duration: 2 }}
        style={{ width: '100%', height: '100%', position: 'relative' }}
      >
        {/* UI Overlay - Title / Lyrics */}
        <div style={{
          position: 'absolute', top: 0, left: 0, width: '100%',
          display: 'flex', justifyContent: 'center', paddingTop: '50px',
          zIndex: 10, pointerEvents: 'none'
        }}>
          <AnimatePresence mode="wait">
            {birthdayPhase === 'text' ? (
              <motion.h1
                key={currentLyricIndex}
                initial={{ opacity: 0, y: 20, scale: 0.8 }}
                animate={{ opacity: 1, y: 0, scale: 1.2 }}
                exit={{ opacity: 0, y: -20, scale: 0.8 }}
                transition={{ duration: 0.5 }}
                style={{
                  color: '#ff69b4', // Hot pink for lyrics
                  fontSize: '4rem',
                  fontWeight: 900,
                  textShadow: '0 0 20px rgba(255, 105, 180, 0.8)',
                  fontFamily: "'Roboto', sans-serif", margin: 0,
                  textAlign: 'center'
                }}
              >
                {LYRICS[currentLyricIndex]}
              </motion.h1>
            ) : (
              <motion.h1
                key="title"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                style={{
                  color: 'white', fontSize: '3rem', fontWeight: 700,
                  textShadow: '0 0 10px rgba(255, 255, 255, 0.5)',
                  fontFamily: "'Roboto', sans-serif", margin: 0
                }}
              >
                Feliz cumpleaños Ann
              </motion.h1>
            )}
          </AnimatePresence>
        </div>

        {/* Emergency Button - Top Left */}
        <div style={{
          position: 'absolute', top: '20px', left: '20px',
          zIndex: 20, pointerEvents: 'auto'
        }}>
          <button
            onClick={triggerEmergency}
            disabled={emergencyMode || showGameText || birthdayPhase !== 'idle'}
            style={{
              padding: '10px 20px',
              fontSize: '0.8rem',
              color: 'white',
              background: 'rgba(255, 0, 0, 0.3)',
              border: '1px solid rgba(255, 0, 0, 0.5)',
              borderRadius: '30px',
              cursor: 'pointer',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.3s ease',
              fontFamily: "'Roboto', sans-serif",
              boxShadow: '0 4px 15px rgba(255,0,0,0.2)'
            }}
            onMouseOver={(e) => !emergencyMode && (e.currentTarget.style.background = 'rgba(255, 0, 0, 0.5)')}
            onMouseOut={(e) => !emergencyMode && (e.currentTarget.style.background = 'rgba(255, 0, 0, 0.3)')}
          >
            ⛔ No oprimas este botón
          </button>
        </div>

        {/* Video Overlay */}
        <AnimatePresence>
          {birthdayPhase === 'video' && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              style={{
                position: 'fixed', top: 0, left: 0, width: '100%', height: '100%',
                backgroundColor: 'black', zIndex: 200, display: 'flex',
                justifyContent: 'center', alignItems: 'center'
              }}
            >
              <iframe
                width="80%"
                height="80%"
                src="https://www.youtube.com/embed/soqhV6v_9-E?autoplay=1&controls=0"
                title="Happy Birthday"
                frameBorder="0"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Achievements Button */}
        <div style={{
          position: 'absolute', top: '20px', right: '20px',
          zIndex: 20, pointerEvents: 'auto'
        }}>
          <button
            onClick={() => setShowAchievementsList(true)}
            style={{
              background: 'none',
              border: '2px solid rgba(255, 255, 255, 0.5)',
              borderRadius: '50%',
              width: '50px',
              height: '50px',
              color: 'white',
              fontSize: '1.5rem',
              cursor: 'pointer',
              display: 'flex',
              justifyContent: 'center',
              alignItems: 'center',
              backdropFilter: 'blur(5px)',
              transition: 'all 0.3s ease'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'scale(1.1)';
              e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)';
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'scale(1)';
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            🏆
          </button>
        </div>

        {/* Game UI - Right Side */}
        {gameActive && (
          <div style={{
            position: 'absolute', top: '100px', right: '50px',
            display: 'flex', flexDirection: 'column', alignItems: 'flex-end',
            zIndex: 20, pointerEvents: 'none',
            fontFamily: "'Roboto', sans-serif", color: 'white'
          }}>
            <div style={{ fontSize: '3rem', fontWeight: 'bold', textShadow: '0 0 10px rgba(0,0,0,0.5)' }}>
              🎈 {score}
            </div>
            <div style={{
              fontSize: '2rem',
              color: timeLeft < 2 ? '#ff4d4d' : 'white',
              fontWeight: 'bold',
              textShadow: '0 0 10px rgba(0,0,0,0.5)'
            }}>
              ⏱️ {timeLeft.toFixed(1)}s
            </div>
          </div>
        )}

        {/* High Score / New Record Display */}
        <div style={{
          position: 'absolute', top: '220px', right: '50px',
          display: 'flex', flexDirection: 'column', alignItems: 'flex-end',
          zIndex: 20, pointerEvents: 'none',
          fontFamily: "'Roboto', sans-serif", color: 'white'
        }}>
          {highScore > 0 && (
            <div style={{ fontSize: '1.5rem', opacity: 0.9, textShadow: '0 0 5px rgba(0,0,0,0.5)' }}>
              🏆 Récord: {highScore}
            </div>
          )}
          <AnimatePresence>
            {showNewRecord && (
              <motion.div
                initial={{ scale: 0, rotate: -10 }}
                animate={{ scale: 1.2, rotate: 0 }}
                exit={{ opacity: 0, scale: 2 }}
                style={{
                  fontSize: '2.5rem', fontWeight: 'bold', color: '#f1c40f',
                  textShadow: '0 0 20px rgba(255,215,0,0.8)',
                  marginTop: '20px', textAlign: 'right'
                }}
              >
                NUEVO RECORD! 👑
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Buttons Container */}
        <div style={{
          position: 'absolute', bottom: '30px', left: '50%', transform: 'translateX(-50%)',
          zIndex: 20, pointerEvents: 'auto',
          display: 'flex', gap: '20px', alignItems: 'center'
        }}>
          {/* Theme Switcher */}
          <button
            onClick={toggleTheme}
            style={{
              padding: '12px 24px',
              fontSize: '1rem',
              color: 'white',
              background: 'rgba(255, 255, 255, 0.15)',
              border: '1px solid rgba(255, 255, 255, 0.3)',
              borderRadius: '30px',
              cursor: 'pointer',
              backdropFilter: 'blur(10px)',
              transition: 'all 0.3s ease',
              fontFamily: "'Roboto', sans-serif",
              boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
            }}
            onMouseOver={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.25)'}
            onMouseOut={(e) => e.currentTarget.style.background = 'rgba(255, 255, 255, 0.15)'}
          >
            {theme === 'space' ? '🎈 Activar Globos' : '🌠 Activar Cometas'}
          </button>

          {/* Birthday Sequence Button */}
          {birthdayPhase === 'idle' && (
            <div style={{ position: 'relative' }}>
              <button
                onClick={startBirthdaySequence}
                disabled={!Object.values(ACHIEVEMENTS).filter(a => a.id !== ACHIEVEMENTS.EXTINGUISHER.id).every(a => unlocked.has(a.id))}
                style={{
                  padding: '12px 24px',
                  fontSize: '1rem',
                  color: 'white',
                  background: Object.values(ACHIEVEMENTS).filter(a => a.id !== ACHIEVEMENTS.EXTINGUISHER.id).every(a => unlocked.has(a.id))
                    ? 'rgba(255, 105, 180, 0.3)'
                    : 'rgba(100, 100, 100, 0.3)',
                  border: Object.values(ACHIEVEMENTS).filter(a => a.id !== ACHIEVEMENTS.EXTINGUISHER.id).every(a => unlocked.has(a.id))
                    ? '1px solid rgba(255, 105, 180, 0.5)'
                    : '1px solid rgba(100, 100, 100, 0.5)',
                  borderRadius: '30px',
                  cursor: Object.values(ACHIEVEMENTS).filter(a => a.id !== ACHIEVEMENTS.EXTINGUISHER.id).every(a => unlocked.has(a.id)) ? 'pointer' : 'not-allowed',
                  backdropFilter: 'blur(10px)',
                  transition: 'all 0.3s ease',
                  fontFamily: "'Roboto', sans-serif",
                  boxShadow: Object.values(ACHIEVEMENTS).filter(a => a.id !== ACHIEVEMENTS.EXTINGUISHER.id).every(a => unlocked.has(a.id))
                    ? '0 4px 15px rgba(255, 105, 180, 0.2)'
                    : 'none'
                }}
                onMouseOver={(e) => {
                  if (Object.values(ACHIEVEMENTS).filter(a => a.id !== ACHIEVEMENTS.EXTINGUISHER.id).every(a => unlocked.has(a.id))) {
                    e.currentTarget.style.background = 'rgba(255, 105, 180, 0.5)';
                  }
                }}
                onMouseOut={(e) => {
                  if (Object.values(ACHIEVEMENTS).filter(a => a.id !== ACHIEVEMENTS.EXTINGUISHER.id).every(a => unlocked.has(a.id))) {
                    e.currentTarget.style.background = 'rgba(255, 105, 180, 0.3)';
                  }
                }}
              >
                {Object.values(ACHIEVEMENTS).filter(a => a.id !== ACHIEVEMENTS.EXTINGUISHER.id).every(a => unlocked.has(a.id))
                  ? '🎂 FELIZ CUMPLEAÑOS'
                  : '🔒 Completa los logros primero'}
              </button>
            </div>
          )}

          {/* Soplar Velas Button */}
          {birthdayPhase === 'candles' && (
            <button
              onClick={handleBlowCandles}
              style={{
                padding: '16px 32px',
                fontSize: '1.2rem',
                fontWeight: 'bold',
                color: 'white',
                background: 'linear-gradient(45deg, #FFD700, #FFA500)',
                border: 'none',
                borderRadius: '50px',
                cursor: 'pointer',
                transition: 'all 0.3s ease',
                fontFamily: "'Roboto', sans-serif",
                boxShadow: '0 0 20px rgba(255, 215, 0, 0.5)',
                animation: 'pulse 1.5s infinite'
              }}
              onMouseOver={(e) => e.currentTarget.style.transform = 'scale(1.05)'}
              onMouseOut={(e) => e.currentTarget.style.transform = 'scale(1)'}
            >
              🌬️ SOPLAR VELAS
            </button>
          )}
        </div>

        {/* 3D Scene */}
        {showExperience && (
          <Experience
            theme={theme}
            showGameText={showGameText}
            gameTextContent={gameTextOverride || ""} // No longer sending lyrics to 3D text
            forceExtinguish={forceExtinguish}
            resetCandles={resetCandles}
            onBalloonPop={handleBalloonPop}
            isCredits={birthdayPhase === 'credits'}
          />
        )}

        {/* Credits Overlay */}
        <AnimatePresence>
          {birthdayPhase === 'credits' && (
            <UndertaleCredits onReset={resetExperience} />
          )}
        </AnimatePresence>
      </motion.div>
      <style>{`
          @keyframes pulse {
              0% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 215, 0, 0.7); }
              70% { transform: scale(1.05); box-shadow: 0 0 0 10px rgba(255, 215, 0, 0); }
              100% { transform: scale(1); box-shadow: 0 0 0 0 rgba(255, 215, 0, 0); }
          }
      `}</style>
    </div>
  );
}

function App() {
  return (
    <AchievementsProvider>
      <AppContent />
    </AchievementsProvider>
  );
}

export default App;
