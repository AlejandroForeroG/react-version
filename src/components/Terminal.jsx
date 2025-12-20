import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';

const MESSAGES = [
  { kind: 'BOOT', text: 'Iniciando “Día Internacional de Ann” v22.0.0…' },
  { kind: 'CHECK', text: 'Verificando identidad de la persona más increíble del mundo…' },
  { kind: 'OK', text: 'Identidad confirmada: Ann ✅' },
  { kind: 'INIT', text: 'Inicializando protocolo de cumpleaños' },
  { kind: 'AUTH', text: 'Iniciando sesión…' },
  { kind: 'LOAD', text: 'Preparando celebración…' },
  { kind: 'LOAD', text: 'Alistando ingredientes…' },
  { kind: 'LOAD', text: 'Creando modelos hiperrealistas de Bingo, Mochi y Bailey…' },
  { kind: 'WARN', text: 'Replicando las conciencias de Dan y Phil (sin consentimiento informado)…' },
  { kind: 'IO', text: 'Adquiriendo globos' },
  { kind: 'LOAD', text: 'Cargando velas…' },
  { kind: 'RENDER', text: 'Renderizando cometas…' },
  { kind: 'BUILD', text: 'Compilando…' },
  { kind: 'INFO', text: 'Programa: Día Internacional de Ann' },
  { kind: 'READY', text: 'Estado: listo para ejecutar.' },
];

const Terminal = ({ onComplete }) => {
  const [lines, setLines] = useState([]); // { ts, kind, text }
  const [currentLine, setCurrentLine] = useState('');
  const [msgIndex, setMsgIndex] = useState(0);
  const [waitingForEnter, setWaitingForEnter] = useState(false);
  const [startCountdown, setStartCountdown] = useState(false);
  const [currentKind, setCurrentKind] = useState(null);
  const terminalBodyRef = useRef(null);
  const inputRef = useRef(null);
  const startTimeRef = useRef(typeof performance !== 'undefined' ? performance.now() : Date.now());
  const audioCtxRef = useRef(null);
  const audioUnlockedRef = useRef(false);

  // Auto-scroll
  useEffect(() => {
    if (terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
    }
  }, [lines, currentLine, waitingForEnter]);

  const formatElapsed = () => {
    const now = typeof performance !== 'undefined' ? performance.now() : Date.now();
    const elapsedMs = Math.max(0, now - startTimeRef.current);
    const totalSec = Math.floor(elapsedMs / 1000);
    const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const ss = String(totalSec % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

  const ensureAudioUnlocked = () => {
    try {
      if (!audioCtxRef.current) {
        const Ctx = window.AudioContext || window.webkitAudioContext;
        if (!Ctx) return;
        audioCtxRef.current = new Ctx();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      audioUnlockedRef.current = true;
    } catch {
      // ignore
    }
  };

  const playTone = (freq = 660, durationSec = 0.05, volume = 0.025, type = 'sine') => {
    if (!audioUnlockedRef.current) return;
    const ctx = audioCtxRef.current;
    if (!ctx) return;
    try {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      gain.gain.value = volume;
      osc.connect(gain);
      gain.connect(ctx.destination);
      const t0 = ctx.currentTime;
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(volume, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + durationSec);
      osc.start(t0);
      osc.stop(t0 + durationSec + 0.02);
    } catch {
      // ignore
    }
  };

  // Focus hidden input to capture Enter key on mobile/desktop
  useEffect(() => {
    if (waitingForEnter && inputRef.current) {
      inputRef.current.focus();
    }
  }, [waitingForEnter]);

  // Messages Typing Logic
  useEffect(() => {
    if (startCountdown) return;

    if (msgIndex >= MESSAGES.length) {
      if (!waitingForEnter) {
        setWaitingForEnter(true);
      }
      return;
    }

    const message = MESSAGES[msgIndex];
    let charIndex = 0;
    
    // Ensure we start empty for the new line
    setCurrentLine('');
    setCurrentKind(message.kind);
    
    const typeInterval = setInterval(() => {
      if (charIndex < message.text.length) {
        charIndex++;
        setCurrentLine(message.text.slice(0, charIndex));
      } else {
        clearInterval(typeInterval);
        setLines(prev => [...prev, { ts: formatElapsed(), kind: message.kind, text: message.text }]);
        playTone(740, 0.045, 0.018, 'triangle'); // soft "line complete" tick
        setCurrentLine('');
        setCurrentKind(null);
        setTimeout(() => setMsgIndex(prev => prev + 1), 500);
      }
    }, 30);

    return () => clearInterval(typeInterval);
  }, [msgIndex, waitingForEnter, startCountdown]);

  // Countdown Logic
  useEffect(() => {
    if (!startCountdown) return;

    // Use timeouts for guaranteed sequencing to avoid interval closure issues
    const t1 = setTimeout(() => { setLines(prev => [...prev, { ts: formatElapsed(), kind: 'GO', text: '3…' }]); playTone(740, 0.08, 0.03, 'sine'); }, 0);
    const t2 = setTimeout(() => { setLines(prev => [...prev, { ts: formatElapsed(), kind: 'GO', text: '2…' }]); playTone(660, 0.08, 0.03, 'sine'); }, 1000);
    const t3 = setTimeout(() => { setLines(prev => [...prev, { ts: formatElapsed(), kind: 'GO', text: '1…' }]); playTone(520, 0.08, 0.03, 'sine'); }, 2000);
    const t4 = setTimeout(onComplete, 3000);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      clearTimeout(t4);
    };
  }, [startCountdown, onComplete]);

  const handleKeyDown = (e) => {
    ensureAudioUnlocked();
    if (waitingForEnter && e.key === 'Enter') {
      setWaitingForEnter(false);
      setStartCountdown(true);
    }
  };

  // Mobile/Click support for "Enter"
  const handleContainerClick = () => {
    ensureAudioUnlocked();
    if (waitingForEnter) {
      setWaitingForEnter(false);
      setStartCountdown(true);
    }
  };

  const KIND_STYLE = {
    BOOT: { bg: '#bbdefb', fg: '#0d47a1' },
    CHECK: { bg: '#c8e6c9', fg: '#1b5e20' },
    OK: { bg: '#c8e6c9', fg: '#1b5e20' },
    INIT: { bg: '#e1bee7', fg: '#4a148c' },
    AUTH: { bg: '#ffe0b2', fg: '#e65100' },
    LOAD: { bg: '#b3e5fc', fg: '#01579b' },
    IO: { bg: '#d7ccc8', fg: '#3e2723' },
    WARN: { bg: '#ffccbc', fg: '#bf360c' },
    RENDER: { bg: '#b2dfdb', fg: '#004d40' },
    BUILD: { bg: '#d1c4e9', fg: '#311b92' },
    INFO: { bg: '#e0e0e0', fg: '#263238' },
    READY: { bg: '#fff9c4', fg: '#827717' },
    GO: { bg: '#ffecb3', fg: '#ff6f00' },
    INPUT: { bg: '#f8bbd0', fg: '#880e4f' },
  };

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
      className="terminal-container"
      onClick={handleContainerClick}
      style={{
        position: 'fixed',
        top: 0, left: 0, width: '100%', height: '100%',
        backgroundColor: '#121212', // Dark background as requested
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        zIndex: 10
      }}
    >
        {/* Hidden input to capture keyboard on mobile/desktop */}
        <input 
            ref={inputRef}
            type="text" 
            style={{ opacity: 0, position: 'absolute' }} 
            onKeyDown={handleKeyDown} 
            autoFocus 
        />

      <div className="terminal-window" style={{
        width: '80%', maxWidth: '600px', height: '400px',
        backgroundColor: '#e3f2fd', // Pastel blue window background
        borderRadius: '20px', // Toy-like rounded corners
        boxShadow: '0 10px 30px rgba(176, 190, 197, 0.4)', // Soft shadow
        display: 'flex', flexDirection: 'column',
        border: '6px solid #bbdefb', // Thick soft blue border
        fontFamily: "'Consolas', 'Monaco', monospace"
      }}>
        <div className="terminal-header" style={{
          backgroundColor: '#90caf9', // Pastel header
          height: '40px',
          display: 'flex', alignItems: 'center', padding: '0 15px',
          position: 'relative',
          borderBottom: 'none',
          borderTopLeftRadius: '14px',
          borderTopRightRadius: '14px'
        }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <span style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#ffcc80', border: '2px solid #fff' }} />
            <span style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#a5d6a7', border: '2px solid #fff' }} />
            <span style={{ width: '14px', height: '14px', borderRadius: '50%', backgroundColor: '#ef9a9a', border: '2px solid #fff' }} />
          </div>
          <div style={{
            position: 'absolute', width: '100%', textAlign: 'center',
            color: '#fff', fontSize: '14px', fontWeight: 'bold', pointerEvents: 'none', left: 0,
            textShadow: '1px 1px 0px rgba(0,0,0,0.1)'
          }}>✨ Ann's Protocol ✨</div>
        </div>
        <div ref={terminalBodyRef} className="terminal-body" style={{
          flex: 1, padding: '20px', color: '#1565c0', fontSize: '16px', // Darker blue friendly text
          lineHeight: 1.6, overflowY: 'auto', fontWeight: '500'
        }}>
          {lines.map((line, i) => {
            const s = KIND_STYLE[line.kind] || { bg: '#e0e0e0', fg: '#263238' };
            return (
              <div key={i} style={{ marginBottom: '6px', display: 'flex', gap: '10px', alignItems: 'baseline' }}>
                <span style={{ fontSize: '12px', color: '#607d8b', minWidth: '48px' }}>[{line.ts}]</span>
                <span style={{
                  fontSize: '12px',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  background: s.bg,
                  color: s.fg,
                  border: '2px solid rgba(255,255,255,0.8)'
                }}>
                  {line.kind}
                </span>
                <span style={{ color: '#0d47a1' }}>{line.text}</span>
              </div>
            );
          })}
          {!waitingForEnter && !startCountdown && (
            <div style={{ display: 'flex', gap: '10px', alignItems: 'baseline' }}>
              <span style={{ fontSize: '12px', color: '#607d8b', minWidth: '48px' }}>[{formatElapsed()}]</span>
              {currentKind && (
                <span style={{
                  fontSize: '12px',
                  padding: '2px 8px',
                  borderRadius: '999px',
                  background: (KIND_STYLE[currentKind] || { bg: '#e0e0e0' }).bg,
                  color: (KIND_STYLE[currentKind] || { fg: '#263238' }).fg,
                  border: '2px solid rgba(255,255,255,0.8)'
                }}>
                  {currentKind}
                </span>
              )}
              <span style={{ color: '#0d47a1' }}>
                {currentLine}
                <span className="cursor" style={{ animation: 'blink 1s step-end infinite', color: '#0d47a1' }}>_</span>
              </span>
            </div>
          )}
          {waitingForEnter && (
            <div style={{ marginTop: '20px', display: 'flex', gap: '10px', alignItems: 'baseline' }}>
              <span style={{ fontSize: '12px', color: '#607d8b', minWidth: '48px' }}>[{formatElapsed()}]</span>
              <span style={{
                fontSize: '12px',
                padding: '2px 8px',
                borderRadius: '999px',
                background: KIND_STYLE.INPUT.bg,
                color: KIND_STYLE.INPUT.fg,
                border: '2px solid rgba(255,255,255,0.8)'
              }}>
                INPUT
              </span>
              <span style={{ color: '#e91e63', fontWeight: '700', animation: 'blink 1s step-end infinite' }}>
                &gt; Presione Enter para iniciar la mejor experiencia que has vivido en tu vida.
              </span>
            </div>
          )}
        </div>
      </div>
      <style>{`
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
      `}</style>
    </motion.div>
  );
};

export default Terminal;
