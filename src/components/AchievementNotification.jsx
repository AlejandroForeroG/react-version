import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAchievements } from '../context/AchievementsContext';

const AchievementNotification = () => {
    const { notification } = useAchievements();

    return (
        <AnimatePresence>
            {notification && (
                <motion.div
                    initial={{ y: -100, opacity: 0, x: '-50%' }}
                    animate={{ y: 50, opacity: 1, x: '-50%' }}
                    exit={{ y: -100, opacity: 0, x: '-50%' }}
                    style={{
                        position: 'fixed',
                        top: 0,
                        left: '50%',
                        zIndex: 1000,
                        backgroundColor: '#2d2d2d',
                        color: 'white',
                        padding: '12px 20px',
                        borderRadius: '4px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '15px',
                        fontFamily: "'Minecraft', 'Courier New', monospace",
                        border: '2px solid #ffffff',
                        boxShadow: '0 4px 8px rgba(0,0,0,0.5)',
                        width: '320px'
                    }}
                >
                    <div style={{ fontSize: '2rem' }}>{notification.icon}</div>
                    <div style={{ display: 'flex', flexDirection: 'column' }}>
                        <span style={{ color: '#ffff55', fontSize: '0.9rem', fontWeight: 'bold' }}>
                            ¡Logro desbloqueado!
                        </span>
                        <span style={{ fontSize: '1.1rem', fontWeight: 'bold' }}>
                            {notification.title}
                        </span>
                        <span style={{ fontSize: '0.8rem', color: '#aaaaaa' }}>
                            {notification.description}
                        </span>
                    </div>
                </motion.div>
            )}
        </AnimatePresence>
    );
};

export default AchievementNotification;


