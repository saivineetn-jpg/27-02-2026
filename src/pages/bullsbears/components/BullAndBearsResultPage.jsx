import React from 'react';
import { Trophy, Star, Clock, Target, Zap, TrendingUp, Home, RotateCcw } from 'lucide-react';
import { motion } from 'framer-motion';

const BullAndBearsResultPage = ({ result, onRestart, onHome }) => {
    const timeBonus = result?.timeLeft ? Math.floor(result.timeLeft * 10) : 0;
    const attemptsBonus = result?.attempts ? Math.max(0, (6 - result.attempts) * 100) : 0;
    const hintsPenalty = result?.hintsUsed ? (result.hintsUsed * 50) : 0;
    
    return (
        <div className="container fade-up" style={{ textAlign: 'center', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '80vh' }}>
            {/* <motion.div initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ type: 'spring', damping: 10 }}>
                {result?.status === 'win' ? (
                    <Trophy size={120} color="var(--primary)" style={{ marginBottom: '2rem' }} />
                ) : (
                    <Star size={120} color="var(--text-muted)" style={{ marginBottom: '2rem' }} />
                )}
            </motion.div> */}

            <motion.div 
                className="card"
                style={{ 
                    maxWidth: '500px', 
                    width: '100%', 
                    padding: '2rem',
                    marginBottom: '2rem',
                    background: result?.status === 'win' 
                        ? 'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)' 
                        : 'linear-gradient(135deg, #f3f4f6 0%, #e5e7eb 100%)',
                    border: result?.status === 'win' ? '3px solid #f59e0b' : '3px solid #d1d5db'
                }}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.2 }}
            >
                <h1 style={{ 
                    fontSize: '2.5rem', 
                    fontWeight: 800, 
                    marginBottom: '1rem',
                    color: result?.status === 'win' ? '#92400e' : '#374151'
                }}>
                    {result?.status === 'win' ? '🎉 Victory!' : result?.reason === 'time' ? '⏰ Time Up!' : '💪 Nice Try!'}
                </h1>

                <div style={{
                    background: result?.status === 'win' ? '#fff' : '#f9fafb',
                    padding: '1.5rem',
                    borderRadius: '1rem',
                    marginBottom: '1.5rem',
                    border: `2px solid ${result?.status === 'win' ? '#f59e0b' : '#d1d5db'}`
                }}>
                    <div style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: '0.5rem', color: '#111827' }}>
                        The word was: <span style={{ color: 'var(--primary)' }}>{result?.word || 'BEARED'}</span>
                    </div>
                    <div style={{ fontSize: '1.1rem', color: '#6b7280' }}>
                        {result?.status === 'win'
                            ? `Guessed in ${result.attempts} ${result.attempts === 1 ? 'attempt' : 'attempts'}!`
                            : result?.reason === 'time'
                                ? `You ran out of time!`
                                : `Better luck next time!`}
                    </div>
                </div>

                {result?.score !== undefined && (
                    <div style={{
                        background: result?.status === 'win' ? '#065f46' : '#1f2937',
                        color: 'white',
                        padding: '1.5rem',
                        borderRadius: '1rem',
                        marginBottom: '1.5rem'
                    }}>
                        <div style={{ fontSize: '2rem', fontWeight: 800, marginBottom: '0.5rem' }}>
                            {result.score}
                        </div>
                        <div style={{ fontSize: '0.9rem', opacity: 0.9 }}>TOTAL SCORE</div>
                    </div>
                )}

                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '1rem', marginBottom: '1.5rem' }}>
                    <motion.div style={{ textAlign: 'center' }} whileHover={{ scale: 1.05 }}>
                        <div style={{
                            background: 'var(--primary-light)',
                            width: '50px',
                            height: '50px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 0.5rem',
                            color: 'var(--primary)'
                        }}>
                            <Target size={24} />
                        </div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#374151' }}>
                            {result?.attempts || 0}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>Attempts</div>
                    </motion.div>

                    <motion.div style={{ textAlign: 'center' }} whileHover={{ scale: 1.05 }}>
                        <div style={{
                            background: '#dbeafe',
                            width: '50px',
                            height: '50px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 0.5rem',
                            color: '#1e40af'
                        }}>
                            <Clock size={24} />
                        </div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#374151' }}>
                            {result?.timeLeft ? `${Math.floor(result.timeLeft / 60)}:${(result.timeLeft % 60).toString().padStart(2, '0')}` : '0:00'}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>Time Left</div>
                    </motion.div>

                    <motion.div style={{ textAlign: 'center' }} whileHover={{ scale: 1.05 }}>
                        <div style={{
                            background: '#fce7f3',
                            width: '50px',
                            height: '50px',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            margin: '0 auto 0.5rem',
                            color: '#be185d'
                        }}>
                            <Zap size={24} />
                        </div>
                        <div style={{ fontSize: '1.25rem', fontWeight: 700, color: '#374151' }}>
                            {result?.hintsUsed || 0}
                        </div>
                        <div style={{ fontSize: '0.8rem', color: '#6b7280' }}>Hints Used</div>
                    </motion.div>
                </div>

                {result?.score !== undefined && (
                    <div style={{
                        background: '#f9fafb',
                        padding: '1rem',
                        borderRadius: '0.5rem',
                        fontSize: '0.85rem',
                        color: '#6b7280',
                        border: '1px solid #e5e7eb'
                    }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                            <span>Time Bonus:</span>
                            <span style={{ fontWeight: 600, color: '#059669' }}>+{timeBonus}</span>
                        </div>
                        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '0.25rem' }}>
                            <span>Attempts Bonus:</span>
                            <span style={{ fontWeight: 600, color: '#059669' }}>+{attemptsBonus}</span>
                        </div>
                        {hintsPenalty > 0 && (
                            <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                                <span>Hints Penalty:</span>
                                <span style={{ fontWeight: 600, color: '#dc2626' }}>-{hintsPenalty}</span>
                            </div>
                        )}
                    </div>

                    
                )}

                <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'center' }}>
                <motion.button 
                    className="card primary" 
                    style={{ 
                        padding: '1rem 2rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem'
                    }} 
                    onClick={onRestart}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    <RotateCcw size={20} />
                    Play Again
                </motion.button>
                
                <motion.button 
                    className="card" 
                    style={{ 
                        padding: '1rem 2rem',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '0.5rem',
                        background: '#f3f4f6',
                        color: '#374151',
                        border: '2px solid #d1d5db'
                    }} 
                    onClick={onHome}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                >
                    <Home size={20} />
                    Home
                </motion.button>
            </div>
            </motion.div>


        </div>
    );
};

export default BullAndBearsResultPage;
