import React, { createContext, useContext, useState, useCallback } from 'react';
import challengeSoundUrl from '../assets/victory.mp3';

const AchievementsContext = createContext();

export const ACHIEVEMENTS = {
    COMETS: {
        id: 'COMETS',
        title: 'Explorador Espacial',
        description: 'Activar modo cometas',
        icon: '☄️'
    },
    BALLOON_MASTER: {
        id: 'BALLOON_MASTER',
        title: 'Rey de los Globos',
        description: 'Nuevo récord de globos',
        icon: '🎈'
    },
    PARTY_POOPER: {
        id: 'PARTY_POOPER',
        title: 'Aguafiestas',
        description: 'Apagar todas las velas',
        icon: '🕯️'
    },
    SPINNER: {
        id: 'SPINNER',
        title: 'Mareado',
        description: 'Dar una vuelta completa al pastel',
        icon: '😵‍💫'
    },
    READER: {
        id: 'READER',
        title: 'Curioso',
        description: 'Leer todas las cartas',
        icon: '📜'
    },
    EXTINGUISHER: {
        id: 'EXTINGUISHER',
        title: 'Pide un deseo',
        description: 'Feliz cumpleaños',
        icon: '🎉'
    },
    FIND_BINGO: {
        id: 'FIND_BINGO',
        title: '¡Bingo!',
        description: 'El caos personificado, crímenes de guerra',
        icon: '🐱'
    },
    FIND_MOCHI: {
        id: 'FIND_MOCHI',
        title: '¡Mochi!',
        description: 'Mochi solo quiere que la consientas',
        icon: '😺'
    },
    FIND_BAILEY: {
        id: 'FIND_BAILEY',
        title: '¡Bailey!',
        description: '¡Guau! Atrapaste a Bailey, ¿te quedaste sin brazos?',
        icon: '🐶'
    },
    THE_GAME: {
        id: 'THE_GAME',
        title: 'Las consecuencias de mis actos',
        description: 'Lo siento',
        icon: '🎮'
    }
};

export const AchievementsProvider = ({ children }) => {
    const [unlocked, setUnlocked] = useState(new Set());
    const [notification, setNotification] = useState(null);

    const unlockAchievement = useCallback((id) => {
        setUnlocked((prev) => {
            if (prev.has(id)) return prev;

            const newSet = new Set(prev);
            newSet.add(id);
            
            // Trigger notification
            const achievement = ACHIEVEMENTS[id];
            if (achievement) {
                setNotification(achievement);
                
                // Play achievement sound (using challenge.mp3 as a placeholder or generic sound)
                const audio = new Audio(challengeSoundUrl);
                audio.volume = 0.5;
                audio.play().catch(e => console.log('Audio play failed', e));

                // Clear notification after 5 seconds
                setTimeout(() => {
                    setNotification(null);
                }, 5000);
            }

            return newSet;
        });
    }, []);

    return (
        <AchievementsContext.Provider value={{ unlocked, unlockAchievement, notification }}>
            {children}
        </AchievementsContext.Provider>
    );
};

export const useAchievements = () => useContext(AchievementsContext);
