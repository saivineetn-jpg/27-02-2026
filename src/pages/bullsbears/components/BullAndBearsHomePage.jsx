import React from 'react';
import '../../bullsbears/assets/style/style.css';
const BullAndBearsHomePage = ({ onPlay }) => {
    const cards = [
        { id: 'play', title: "Let's Play", subtitle: 'Start challenge', primary: true },
        { id: 'leaderboards', title: 'Leaderboards', subtitle: 'Top players' },
        { id: 'buddies', title: 'Follow Buddies', subtitle: 'Connect with friends' },
        { id: 'invite', title: 'Invite', subtitle: 'Share with others' },
        { id: 'social', title: 'Go Social', subtitle: 'Community' },
        { id: 'performers', title: 'Star Performers', subtitle: 'Weekly best' },
        { id: 'help', title: 'Quick Help', subtitle: 'Support', bottom: true },
    ];

    return (
        <div className="container fade-up">
            <header className="header">
                <h1 className="logo">Bulls and Bears</h1>
            </header>

            <div className="home-grid">
                {cards.map((card, index) => (
                    <div
                        key={card.id}
                        className={`card ${card.primary ? 'primary' : ''} ${card.bottom ? 'full-width-center' : ''}`}
                        onClick={() => card.id === 'play' && onPlay()}
                    >
                        <div className="cardicon" />
                        <div>
                            <div className="card-title">{card.title}</div>
                            <div className="cardsubtitle">{card.subtitle}</div>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default BullAndBearsHomePage;