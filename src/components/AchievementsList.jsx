import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useAchievements, ACHIEVEMENTS } from '../context/AchievementsContext';

const AchievementsList = ({ isOpen, onClose }) => {
    const { unlocked } = useAchievements();
    const achievementsList = Object.values(ACHIEVEMENTS);

    return (
        <AnimatePresence>
            {isOpen && (
                <>
                    {/* Backdrop */}
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 0.5 }}
                        exit={{ opacity: 0 }}
                        onClick={onClose}
                        style={{
                            position: 'fixed',
                            top: 0,
                            left: 0,
                            width: '100%',
                            height: '100%',
                            backgroundColor: 'black',
                            zIndex: 999
                        }}
                    />
                    
                    {/* Modal */}
                    <motion.div
                        initial={{ scale: 0.8, opacity: 0, x: '-50%', y: '-50%' }}
                        animate={{ scale: 1, opacity: 1, x: '-50%', y: '-50%' }}
                        exit={{ scale: 0.8, opacity: 0, x: '-50%', y: '-50%' }}
                        style={{
                            position: 'fixed',
                            top: '50%',
                            left: '50%',
                            zIndex: 1000,
                            backgroundColor: '#2d2d2d',
                            color: 'white',
                            padding: '30px',
                            borderRadius: '8px',
                            border: '4px solid #ffffff',
                            width: '90%',
                            maxWidth: '500px',
                            maxHeight: '80vh',
                            overflowY: 'auto',
                            fontFamily: "'Minecraft', 'Courier New', monospace",
                            boxShadow: '0 0 20px rgba(0,0,0,0.8)'
                        }}
                    >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                            <h2 style={{ margin: 0, fontSize: '1.5rem', color: '#ffff55' }}>Logros</h2>
                            <button 
                                onClick={onClose}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: 'white',
                                    fontSize: '1.5rem',
                                    cursor: 'pointer'
                                }}
                            >
                                ✖
                            </button>
                        </div>

                        <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                            {achievementsList.map((achievement) => {
                                const isUnlocked = unlocked.has(achievement.id);
                                return (
                                    <div 
                                        key={achievement.id}
                                        style={{
                                            display: 'flex',
                                            alignItems: 'center',
                                            gap: '15px',
                                            padding: '10px',
                                            backgroundColor: isUnlocked ? 'rgba(255, 255, 255, 0.1)' : 'rgba(0, 0, 0, 0.2)',
                                            border: isUnlocked ? '2px solid #55ff55' : '2px solid #555',
                                            borderRadius: '4px',
                                            opacity: isUnlocked ? 1 : 0.6
                                        }}
                                    >
                                        <div style={{ fontSize: '2rem', filter: isUnlocked ? 'none' : 'grayscale(100%)' }}>
                                            {achievement.icon}
                                        </div>
                                        <div>
                                            <div style={{ fontWeight: 'bold', color: isUnlocked ? '#ffffff' : '#aaaaaa' }}>
                                                {achievement.title}
                                            </div>
                                            {isUnlocked ? (
                                                <div style={{ fontSize: '0.8rem', color: '#dddddd' }}>
                                                    {achievement.description}
                                                </div>
                                            ) : (
                                                <div style={{ fontSize: '0.8rem', color: '#777777', fontStyle: 'italic' }}>
                                                    Bloqueado
                                                </div>
                                            )}
                                        </div>
                                        {isUnlocked && (
                                            <div style={{ marginLeft: 'auto', color: '#55ff55', fontSize: '1.2rem' }}>
                                                ✓
                                            </div>
                                        )}
                                    </div>
                                );
                            })}
                        </div>
                    </motion.div>
                </>
            )}
        </AnimatePresence>
    );
};

export default AchievementsList;


