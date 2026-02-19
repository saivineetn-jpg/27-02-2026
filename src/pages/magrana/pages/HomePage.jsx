import React from 'react';
import { useNavigate } from 'react-router-dom';
import { useTheme } from '../context/useTheme';
import '../styles/style.css';

const Home = () => {
    const navigate = useNavigate();
    const { theme, toggleTheme } = useTheme();

    return (
        <div className="hp-root">

            {/* 1. Max Width Container */}
            <div className="hp-container">

                {/* 2. Top Header - Reduced Spacing */}
                <div className="hp-header">
                    <div className="hp-titleWrap">
                        <h1 className="hp-title">
                            MAGRANA
                        </h1>
                        <div className="hp-titleUnderline"></div>
                    </div>

                    <button
                        onClick={toggleTheme}
                        className="hp-themeBtn"
                        aria-label="Toggle Dark Mode"
                    >
                        {theme === 'dark' ? (
                            <svg className="hp-themeIcon hp-themeIconDark" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" />
                            </svg>
                        ) : (
                            <svg className="hp-themeIcon hp-themeIconLight" fill="currentColor" viewBox="0 0 20 20">
                                <path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4 8a4 4 0 11-8 0 4 4 0 018 0zm-.464 4.95l.707.707a1 1 0 001.414-1.414l-.707-.707a1 1 0 00-1.414 1.414zm2.12-10.607a1 1 0 010 1.414l-.706.707a1 1 0 11-1.414-1.414l.707-.707a1 1 0 011.414 0zM17 11a1 1 0 100-2h-1a1 1 0 100 2h1zm-7 4a1 1 0 011 1v1a1 1 0 11-2 0v-1a1 1 0 011-1zM5.05 6.464A1 1 0 106.465 5.05l-.708-.707a1 1 0 00-1.414 1.414l.707.707zm1.414 8.486l-.707.707a1 1 0 01-1.414-1.414l.707-.707a1 1 0 011.414 1.414zM4 11a1 1 0 100-2H3a1 1 0 000 2h1z" clipRule="evenodd" />
                            </svg>
                        )}
                    </button>
                </div>

                {/* 3. Main Content: 7 Boxes Grid - Optimized for 100vh */}
                <div className="hp-grid">

                    {/* --- Row 1: Primary + 2 Standard --- */}
                    {/* 1. Let's Play (Green) */}
                    <div
                        onClick={() => navigate('/wordgames/magrana/game')}
                        className="hp-tile hp-tilePrimary"
                    >
                        <div className="hp-tileIcon hp-tileIconPrimary">
                            <svg className="hp-iconLg" viewBox="0 0 24 24"><path d="M8 5v14l11-7z" /></svg>
                        </div>
                        <h3 className="hp-tileTitle">Let's Play</h3>
                        <p className="hp-tileSub hp-tileSubPrimary">Start challenge</p>
                    </div>

                    {/* 2. Leaderboards */}
                    <div
                        onClick={() => navigate('/leaderboard')}
                        className="hp-tile hp-tileStandard"
                    >
                        <div className="hp-tileIcon">
                            <svg className="hp-iconLg" viewBox="0 0 24 24"><path d="M16 11V3H8v6H2v12h20V11h-6zm-6-6h4v14h-4V5zm-6 6h4v8H4v-8zm16 8h-4v-6h4v6z" /></svg>
                        </div>
                        <h3 className="hp-tileTitle">Leaderboards</h3>
                        <p className="hp-tileSub">Top players</p>
                    </div>

                    {/* 3. Follow Buddies */}
                    <div
                        onClick={() => navigate('/buddies')}
                        className="hp-tile hp-tileStandard"
                    >
                        <div className="hp-tileIcon">
                            <svg className="hp-iconLg" viewBox="0 0 24 24"><path d="M15 12c2.21 0 4-1.79 4-4s-1.79-4-4-4-4 1.79-4 4 1.79 4 4 4zm-9-2V7H4v3H1v2h3v3h2v-3h3v-2H6zm9 4c-2.67 0-8 1.34-8 4v2h16v-2c0-2.66-5.33-4-8-4z" /></svg>
                        </div>
                        <h3 className="hp-tileTitle">Follow Buddies</h3>
                        <p className="hp-tileSub">Connect with friends</p>
                    </div>

                    {/* --- Row 2: 3 Standard --- */}
                    {/* 4. Invite */}
                    <div
                        onClick={() => navigate('/invite')}
                        className="hp-tile hp-tileInvite"
                    >
                        <div className="hp-tileIcon hp-tileIconAccent">
                            <svg className="hp-iconLg" viewBox="0 0 24 24"><path d="M20 4H4c-1.1 0-1.99.9-1.99 2L2 18c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 4l-8 5-8-5V6l8 5 8-5v2z" /></svg>
                        </div>
                        <h3 className="hp-tileTitle">Invite</h3>
                        <p className="hp-tileSub">Share with others</p>
                    </div>

                    {/* 5. Go Social */}
                    <div
                        onClick={() => navigate('/social')}
                        className="hp-tile hp-tileStandard"
                    >
                        <div className="hp-tileIcon">
                            <svg className="hp-iconLg" viewBox="0 0 24 24"><path d="M18 16.08c-.76 0-1.44.3-1.96.77L8.91 12.7c.05-.23.09-.46.09-.7s-.04-.47-.09-.7l7.05-4.11c.54.5 1.25.81 2.04.81 1.66 0 3-1.34 3-3s-1.34-3-3-3-3 1.34-3 3c0 .24.04.47.09.7L8.04 9.81C7.5 9.31 6.79 9 6 9c-1.66 0-3 1.34-3 3s1.34 3 3 3c.79 0 1.5-.31 2.04-.81l7.12 4.16c-.05.21-.08.43-.08.66 0 1.61 1.31 2.92 2.92 2.92 1.61 0 2.92-1.31 2.92-2.92s-1.31-2.92-2.92-2.92z" /></svg>
                        </div>
                        <h3 className="hp-tileTitle">Go Social</h3>
                        <p className="hp-tileSub">Community</p>
                    </div>

                    {/* 6. Star Performers */}
                    <div
                        onClick={() => navigate('/stars')}
                        className="hp-tile hp-tileStandard"
                    >
                        <div className="hp-tileIcon">
                            <svg className="hp-iconLg" viewBox="0 0 24 24"><path d="M12 17.27L18.18 21l-1.64-7.03L22 9.24l-7.19-.61L12 2 9.19 8.63 2 9.24l5.46 4.73L5.82 21z" /></svg>
                        </div>
                        <h3 className="hp-tileTitle">Star Performers</h3>
                        <p className="hp-tileSub">Weekly best</p>
                    </div>

                    {/* --- Row 3: Centered Helper --- */}
                    {/* 7. Quick Help */}
                    <div className="hp-helpRow">
                        <div
                            onClick={() => navigate('/help')}
                            className="hp-tile hp-tileHelp"
                        >
                            <div className="hp-tileIcon hp-tileIconSmall">
                                <svg className="hp-iconSm hp-iconStroke" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                            </div>
                            <h3 className="hp-helpTitle">Quick Help</h3>
                            <p className="hp-helpSub">Support</p>
                        </div>
                    </div>

                </div>
            </div>
        </div>
    );
};

export default Home;
