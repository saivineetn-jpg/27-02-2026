import React from 'react';
import { Play, Trophy, Users, Mail, Share2, Star, HelpCircle, Moon } from 'lucide-react';
import { motion } from 'framer-motion';

const BullAndBearsHomePage = ({ onPlay }) => {
    const cards = [
        { id: 'play', title: "Let's Play", subtitle: 'Start challenge', icon: <Play fill="currentColor" />, primary: true },
        { id: 'leaderboards', title: 'Leaderboards', subtitle: 'Top players', icon: <Trophy /> },
        { id: 'buddies', title: 'Follow Buddies', subtitle: 'Connect with friends', icon: <Users /> },
        { id: 'invite', title: 'Invite', subtitle: 'Share with others', icon: <Mail /> },
        { id: 'social', title: 'Go Social', subtitle: 'Community', icon: <Share2 /> },
        { id: 'performers', title: 'Star Performers', subtitle: 'Weekly best', icon: <Star /> },
        { id: 'help', title: 'Quick Help', subtitle: 'Support', icon: <HelpCircle />, bottom: true },
    ];

    return (
        <div className="container fade-up">
            <header className="header">
                <h1 className="logo">Bulls and Bears</h1>
            </header>

            <div className="home-grid">
                {cards.map((card, index) => (
                    <motion.div
                        key={card.id}
                        className={`card ${card.primary ? 'primary' : ''} ${card.bottom ? 'full-width-center' : ''}`}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.1 }}
                        onClick={() => card.id === 'play' && onPlay()}
                    >
                        <div className="card-icon">{card.icon}</div>
                        <div>
                            <div className="card-title">{card.title}</div>
                            <div className="card-subtitle">{card.subtitle}</div>
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default BullAndBearsHomePage;