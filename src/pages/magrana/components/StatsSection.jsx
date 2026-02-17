import React from 'react';

const StatsCard = ({ number, label, delay }) => (
    <div
        className="relative bg-white dark:bg-gray-800 rounded-lg border border-green-500 dark:border-green-500 p-3 flex flex-col items-center justify-center text-center shadow-sm hover:shadow-md transition-all duration-300 ease-in-out opacity-0 animate-fade-in-up group hover:-translate-y-1"
        style={{ animationDelay: `${delay}ms` }}
    >
        <span className="text-2xl md:text-3xl font-black text-gray-900 dark:text-white mb-0.5 font-['Poppins'] tracking-tight">
            {number}
        </span>
        <span className="text-[10px] md:text-xs font-bold text-gray-500 dark:text-gray-400 font-['Inter'] uppercase tracking-wider">
            {label}
        </span>
    </div>
);

const StatsSection = () => {
    return (
        <section className="bg-[#f8f9f8] dark:bg-slate-900 px-4 pb-10 pt-0 -mt-2 relative z-10 transition-colors duration-300">
            <div className="max-w-3xl mx-auto grid grid-cols-3 gap-3">
                <StatsCard number="10K+" label="Players" delay={100} />
                <StatsCard number="50K+" label="Words Solved" delay={200} />
                <StatsCard number="99%" label="Fun Rate" delay={300} />
            </div>
        </section>
    );
};

export default StatsSection;
