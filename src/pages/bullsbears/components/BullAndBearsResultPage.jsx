import React from 'react';
import { Trophy, Star, Clock, Target, Zap, Home, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';
import '../../bullsbears/assets/style/style.css';

const BullAndBearsResultPage = ({ result, onRestart, onHome }) => {
    const timeBonus = result?.timeLeft ? Math.floor(result.timeLeft * 10) : 0;
    const attemptsBonus = result?.attempts ? Math.max(0, (5 - result.attempts) * 100) : 0;
    const hintsPenalty = result?.hintsUsed ? (result.hintsUsed * 50) : 0;

    return (
        <div className="bab-container bab-fade-up" style={{
            height: '100vh',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden'
        }}>
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: 0.5, ease: "easeOut" }}
                style={{
                    width: '90%',
                    maxWidth: '450px',
                    textAlign: 'center'
                }}
            >
                {/* Status Icon */}
                <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.2, type: "spring", damping: 10 }}
                    style={{
                        width: '100px',
                        height: '100px',
                        margin: '0 auto 1.5rem',
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        background: result?.status === 'win' ? 'var(--primary)' : '#6b7280',
                        boxShadow: '0 10px 25px rgba(0, 184, 76, 0.3)'
                    }}
                >
                    {result?.status === 'win' ? (
                        <Trophy size={50} color="white" />
                    ) : (
                        <Clock size={50} color="white" />
                    )}
                </motion.div>

                {/* Title */}
                <motion.h1
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                    style={{
                        fontSize: '2.5rem',
                        fontWeight: 800,
                        marginBottom: '0.5rem',
                        color: result?.status === 'win' ? 'var(--primary)' : '#374151',
                        textShadow: result?.status === 'win' ? '0 2px 4px rgba(0, 184, 76, 0.2)' : 'none'
                    }}
                >
                    {result?.status === 'win' ? '🎉 Victory!' : result?.reason === 'time' ? '⏰ Time Up!' : '💪 Nice Try!'}
                </motion.h1>

                {/* Word Display */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.4 }}
                    style={{
                        background: 'white',
                        padding: '1.5rem',
                        borderRadius: '1rem',
                        marginBottom: '1.5rem',
                        border: '2px solid var(--primary)',
                        boxShadow: '0 4px 15px rgba(0, 184, 76, 0.1)'
                    }}
                >
                    <div style={{ fontSize: '1.2rem', fontWeight: 600, marginBottom: '0.5rem', color: '#6b7280' }}>
                        The word was:
                    </div>
                    <div style={{
                        fontSize: '2rem',
                        fontWeight: 800,
                        color: 'var(--primary)',
                        letterSpacing: '2px',
                        textTransform: 'uppercase'
                    }}>
                        {result?.word || 'BEARED'}
                    </div>
                </motion.div>

                {/* Score Card */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.5 }}
                    style={{
                        background: 'var(--primary)',
                        color: 'white',
                        padding: '2rem',
                        borderRadius: '1rem',
                        marginBottom: '1.5rem',
                        boxShadow: '0 8px 25px rgba(0, 184, 76, 0.3)',
                        position: 'relative',
                        overflow: 'hidden'
                    }}
                >
                    <div style={{
                        position: 'absolute',
                        top: '-50%',
                        right: '-50%',
                        width: '200%',
                        height: '200%',
                        background: 'radial-gradient(circle, rgba(255,255,255,0.1) 0%, transparent 70%)'
                    }} />

                    <div style={{ position: 'relative', zIndex: 1 }}>
                        <div style={{ fontSize: '3rem', fontWeight: 900, marginBottom: '0.5rem', lineHeight: 1 }}>
                            {result?.score || 0}
                        </div>
                        <div style={{ fontSize: '1rem', opacity: 0.9, fontWeight: 600 }}>
                            TOTAL SCORE
                        </div>
                    </div>
                </motion.div>

                {/* Stats Grid */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.6 }}
                    style={{
                        display: 'grid',
                        gridTemplateColumns: 'repeat(3, 1fr)',
                        gap: '1rem',
                        marginBottom: '2rem'
                    }}
                >
                    <div style={{
                        background: 'white',
                        padding: '1rem',
                        borderRadius: '0.75rem',
                        border: '1px solid var(--primary-light)',
                        boxShadow: '0 2px 8px rgba(0, 184, 76, 0.1)'
                    }}>
                        <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: 'var(--primary-light)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 0.5rem',
                            color: 'var(--primary)'
                        }}>
                            <Target size={20} />
                        </div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#374151' }}>
                            {result?.attempts || 0}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Attempts</div>
                    </div>

                    <div style={{
                        background: 'white',
                        padding: '1rem',
                        borderRadius: '0.75rem',
                        border: '1px solid var(--primary-light)',
                        boxShadow: '0 2px 8px rgba(0, 184, 76, 0.1)'
                    }}>
                        <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: 'var(--primary-light)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 0.5rem',
                            color: 'var(--primary)'
                        }}>
                            <Clock size={20} />
                        </div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#374151' }}>
                            {result?.timeLeft ? `${Math.floor(result.timeLeft / 60)}:${(result.timeLeft % 60).toString().padStart(2, '0')}` : '0:00'}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Time Left</div>
                    </div>

                    <div style={{
                        background: 'white',
                        padding: '1rem',
                        borderRadius: '0.75rem',
                        border: '1px solid var(--primary-light)',
                        boxShadow: '0 2px 8px rgba(0, 184, 76, 0.1)'
                    }}>
                        <div style={{
                            width: '40px',
                            height: '40px',
                            borderRadius: '50%',
                            background: 'var(--primary-light)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 0.5rem',
                            color: 'var(--primary)'
                        }}>
                            <Zap size={20} />
                        </div>
                        <div style={{ fontSize: '1.5rem', fontWeight: 700, color: '#374151' }}>
                            {result?.hintsUsed || 0}
                        </div>
                        <div style={{ fontSize: '0.75rem', color: '#6b7280' }}>Hints Used</div>
                    </div>
                </motion.div>

                {/* Action Buttons */}
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.7 }}
                    style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}
                >
                    <motion.button
                        style={{
                            flex: 1,
                            padding: '1rem 1.5rem',
                            background: 'var(--primary)',
                            color: 'white',
                            border: 'none',
                            borderRadius: '0.75rem',
                            fontSize: '1rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            boxShadow: '0 4px 15px rgba(0, 184, 76, 0.3)',
                            transition: 'all 0.2s ease'
                        }}
                        onClick={onRestart}
                        whileHover={{ scale: 1.05, boxShadow: '0 6px 20px rgba(0, 184, 76, 0.4)' }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <RotateCcw size={18} />
                        Play Again
                    </motion.button>

                    <motion.button
                        style={{
                            flex: 1,
                            padding: '1rem 1.5rem',
                            background: 'white',
                            color: 'var(--primary)',
                            border: '2px solid var(--primary)',
                            borderRadius: '0.75rem',
                            fontSize: '1rem',
                            fontWeight: 600,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            gap: '0.5rem',
                            transition: 'all 0.2s ease'
                        }}
                        onClick={onHome}
                        whileHover={{ scale: 1.05, background: 'var(--primary-light)' }}
                        whileTap={{ scale: 0.95 }}
                    >
                        <Home size={18} />
                        Home
                    </motion.button>
                </motion.div>
            </motion.div>
        </div>
    );
};

export default BullAndBearsResultPage;
