import React from 'react';
import { useNavigate } from 'react-router-dom';

const Hero = () => {
    const navigate = useNavigate();

    return (
        <section className="relative overflow-hidden pt-8 pb-8 md:pt-10 md:pb-10 text-center px-4">
            <div className="max-w-5xl mx-auto relative z-10">

                {/* Badge */}
                <div className="inline-flex items-center justify-center gap-2 px-4 py-1.5 rounded-full bg-green-50 dark:bg-green-900/30 border border-green-100 dark:border-green-800 text-green-700 dark:text-green-400 text-sm font-semibold mb-8 shadow-sm hover:scale-[1.02] transition-transform duration-300 cursor-default">
                    <svg className="w-4 h-4 text-green-600 dark:text-green-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    Fast-Paced Anagram Challenge
                </div>

                {/* Heading */}
                <h1 className="text-5xl md:text-7xl font-black text-green-600 dark:text-green-500 tracking-tight mb-6 leading-[1.1] font-['Poppins'] relative inline-block">
                    MAGRANA
                    <div className="absolute -bottom-2 left-0 w-full h-1.5 bg-green-200 dark:bg-green-800/50 -rotate-1 rounded-full opacity-50"></div>
                </h1>

                {/* Subtitle */}
                <p className="text-lg md:text-xl text-gray-500 dark:text-gray-400 mb-10 max-w-2xl mx-auto leading-relaxed font-['Inter']">
                    Rearrange jumbled letters, race against the clock, and test your vocabulary skills with MAGRANA.
                </p>

                {/* CTA Button */}
                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                    <button
                        onClick={() => navigate('/game')}
                        className="w-full sm:w-auto px-10 py-4 bg-green-600 hover:bg-green-700 text-white rounded-xl font-bold shadow-[0_4px_14px_0_rgba(22,163,74,0.39)] hover:shadow-[0_6px_20px_rgba(22,163,74,0.23)] hover:-translate-y-0.5 transition-all duration-300 flex items-center justify-center gap-3 text-lg group active:scale-95"
                    >
                        <svg className="w-5 h-5 fill-current" viewBox="0 0 24 24">
                            <path d="M8 5v14l11-7z" />
                        </svg>
                        Start Game
                    </button>
                </div>
            </div>

            {/* Background Decor */}
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] bg-green-400/5 dark:bg-green-500/10 rounded-full blur-3xl -z-10 pointer-events-none"></div>
        </section>
    );
};

export default Hero;
