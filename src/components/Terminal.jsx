import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

const messages = [
  "Conectando al servidor del corazón...",
  "Verificando credenciales: Ann...",
  "Acceso concedido.",
  "Preparando celebración...",
  "Alistando ingredientes...",
  "Secuestrando a Dan y Phil en el mundo virtual...",
  "Adecuando todo para la mejor persona del mundo mundial...",
  "Cargando texturas de felicidad...",
  "Renderizando sonrisas...",
  "Compilando abrazos...",
  "Programa: Día Internacional de Ann",
  "Estado: Listo para ejecutar.",
  "Iniciando en..."
];

const Terminal = ({ onComplete }) => {
  const [lines, setLines] = useState([]);
  const [currentLine, setCurrentLine] = useState('');
  const [msgIndex, setMsgIndex] = useState(0);
  const terminalBodyRef = useRef(null);

  // Auto-scroll
  useEffect(() => {
    if (terminalBodyRef.current) {
      terminalBodyRef.current.scrollTop = terminalBodyRef.current.scrollHeight;
    }
  }, [lines, currentLine]);

  useEffect(() => {
    if (msgIndex >= messages.length) {
      // Countdown logic
      let countdown = ["3...", "2...", "1..."];
      let i = 0;
      
      const interval = setInterval(() => {
        if (i < countdown.length) {
          setLines(prev => [...prev, countdown[i]]);
          i++;
        } else {
          clearInterval(interval);
          setTimeout(onComplete, 1000);
        }
      }, 1000);
      
      return () => clearInterval(interval);
    }

    const message = messages[msgIndex];
    let charIndex = 0;
    
    const typeInterval = setInterval(() => {
      if (charIndex < message.length) {
        setCurrentLine(prev => prev + message.charAt(charIndex));
        charIndex++;
      } else {
        clearInterval(typeInterval);
        setLines(prev => [...prev, message]);
        setCurrentLine('');
        setTimeout(() => setMsgIndex(prev => prev + 1), 500);
      }
    }, 30);

    return () => clearInterval(typeInterval);
  }, [msgIndex, onComplete]);

  return (
    <motion.div 
      initial={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 1 }}
      className="terminal-container"
      style={{
        position: 'fixed',
        top: 0, left: 0, width: '100%', height: '100%',
        backgroundColor: '#1a1a1a',
        display: 'flex', justifyContent: 'center', alignItems: 'center',
        zIndex: 10
      }}
    >
      <div className="terminal-window" style={{
        width: '80%', maxWidth: '600px', height: '400px',
        backgroundColor: '#000', borderRadius: '8px',
        boxShadow: '0 20px 50px rgba(0,0,0,0.5)',
        display: 'flex', flexDirection: 'column',
        border: '1px solid #333', fontFamily: "'Courier New', monospace"
      }}>
        <div className="terminal-header" style={{
          backgroundColor: '#2d2d2d', height: '30px',
          display: 'flex', alignItems: 'center', padding: '0 10px',
          position: 'relative'
        }}>
          <div style={{ display: 'flex', gap: '8px' }}>
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#ff5f56' }} />
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#ffbd2e' }} />
            <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: '#27c93f' }} />
          </div>
          <div style={{
            position: 'absolute', width: '100%', textAlign: 'center',
            color: '#999', fontSize: '12px', pointerEvents: 'none', left: 0
          }}>bash — 80x24</div>
        </div>
        <div ref={terminalBodyRef} className="terminal-body" style={{
          flex: 1, padding: '15px', color: '#33ff00', fontSize: '14px',
          lineHeight: 1.5, overflowY: 'auto', textShadow: '0 0 5px rgba(51, 255, 0, 0.5)'
        }}>
          {lines.map((line, i) => (
            <div key={i}>{line}</div>
          ))}
          <div>{currentLine}<span className="cursor" style={{ animation: 'blink 1s step-end infinite' }}>_</span></div>
        </div>
      </div>
      <style>{`
        @keyframes blink { 0%, 100% { opacity: 1; } 50% { opacity: 0; } }
      `}</style>
    </motion.div>
  );
};

export default Terminal;
