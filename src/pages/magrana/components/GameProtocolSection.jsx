import React from 'react';

const GameProtocolCard = ({ step, title, description, iconPath, delay }) => (
    <div
        className="relative bg-green-50/50 dark:bg-slate-800/80 border border-green-600/20 dark:border-green-700/30 rounded-2xl p-8 flex flex-col h-full shadow-lg hover:shadow-xl hover:shadow-green-600/20 transform hover:-translate-y-2 transition-all duration-300 ease-out group overflow-hidden"
        style={{ animationDelay: `${delay}ms` }}
    >
        {/* Step Watermark */}
        <div className="absolute top-4 right-6 text-[8rem] font-bold text-gray-50/80 dark:text-gray-700/20 leading-none select-none pointer-events-none group-hover:text-green-50/50 transition-colors duration-500 font-['Poppins'] rotate-12 origin-top-right">
            {step}
        </div>

        {/* Icon Box */}
        <div className="relative w-14 h-14 bg-green-500 dark:bg-green-600 rounded-2xl flex items-center justify-center mb-6 shadow-md shadow-green-200 dark:shadow-green-900/50 group-hover:scale-110 group-hover:bg-green-600 transition-all duration-300 z-10 text-white">
            <svg className="w-7 h-7 stroke-[2]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {iconPath}
            </svg>
        </div>

        {/* Content */}
        <div className="relative z-10 flex-1 flex flex-col">
            <h3 className="text-xl font-bold text-gray-900 dark:text-green-400 mb-3 font-['Poppins'] group-hover:text-green-700 dark:group-hover:text-green-300 transition-colors">
                {title}
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm leading-relaxed font-['Inter'] group-hover:text-gray-600 dark:group-hover:text-gray-300">
                {description}
            </p>
        </div>

        {/* Bottom Accent Line */}
        <div className="absolute bottom-0 left-0 w-full h-1 bg-green-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left"></div>
    </div>
);

const GameProtocolSection = () => {
    const steps = [
        {
            title: "Observe",
            description: "Study the target word and the options available.",
            icon: <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
        },
        {
            title: "Classify",
            description: "Drag options to Synonym or Antonym boxes.",
            icon: <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16m-7 6h7" />
        },
        {
            title: "Acceleration",
            description: "Maintain speed to maximize your bonus points.",
            icon: <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
        },
        {
            title: "Ascend",
            description: "Climb the ranks and validate your expertise.",
            icon: <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        }
    ];

    return (
        <section className="bg-white dark:bg-slate-900 py-16 px-4 md:px-8 bg-gradient-to-b from-white via-gray-50/50 to-white dark:from-slate-900 dark:via-slate-800/50 dark:to-slate-900">
            <div className="max-w-7xl mx-auto">
                <div className="text-center mb-16 animate-fade-in-up">
                    <h2 className="text-4xl md:text-5xl font-black text-gray-900 dark:text-white mb-6 font-['Poppins'] tracking-tight">
                        Game Protocol
                    </h2>
                    <p className="text-lg text-gray-500 dark:text-gray-400 max-w-2xl mx-auto font-['Inter']">
                        Four simple steps to vocabulary mastery
                    </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                    {steps.map((item, index) => (
                        <div key={index} className="opacity-0 animate-fade-in-up" style={{ animationDelay: `${(index + 1) * 150}ms` }}>
                            <GameProtocolCard
                                step={index + 1}
                                title={item.title}
                                description={item.description}
                                iconPath={item.icon}
                                delay={0} // Delays handled on container for entrance
                            />
                        </div>
                    ))}
                </div>
            </div>
        </section>
    );
};

export default GameProtocolSection;
