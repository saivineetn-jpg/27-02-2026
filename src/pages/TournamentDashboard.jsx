import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import Sidebar from '../components/Sidebar/Sidebar';
import Header from '../components/Header/Header';
import '../styles/TournamentDashboard.css';

export default function TournamentDashboard({
    organisation,
    configuredRounds,
    hasAnyScheduledRound,
    isOrgSetupComplete,
    isTournamentSetupComplete,
    onBack
}) {
    const [activeMenu, setActiveMenu] = useState('analytics');
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const path = location.pathname || '';
        const seg = path.split('/dashboard/')[1] || '';
        const child = seg.split('/')[0] || '';

        if (child === 'organisation') {
            setActiveMenu('organisation');
        } else if (child === 'archive') {
            setActiveMenu('archive');
        } else if (child === 'resources') {
            setActiveMenu('resources');
        } else if (child === 'tournament-setup') {
            setActiveMenu('tournament');
        } else if (child === 'analytics') {
            setActiveMenu('analytics');
        } else if (child === 'play') {
            setActiveMenu('play');
        } else {
            setActiveMenu('analytics');
        }
    }, [location.pathname]);

    const getHeaderTitle = () => {
        switch (activeMenu) {
            case 'organisation': return 'Organisation Profile';
            case 'tournament': return 'Tournament Configurations';
            case 'play': return 'Live Game Arena';
            case 'analytics': return 'Tournament Analytics';
            case 'archive': return 'Tournament Archive';
            case 'resources': return 'Asset Management';
            default: return 'Tournament Dashboard';
        }
    };

    const menuItems = [
        {
            id: 'organisation',
            label: 'Organisation',
            icon: 'fas fa-building',
            action: () => {
                navigate('/dashboard/organisation');
            },
            status: isOrgSetupComplete ? 'completed' : 'active'
        },
        {
            id: 'tournament',
            label: 'Tournament Setup',
            icon: 'fas fa-trophy',
            action: () => navigate('/dashboard/tournament-setup'),
            status: isTournamentSetupComplete ? 'completed' : 'active'
        },
        {
            id: 'archive',
            label: 'Tournament Archive',
            icon: 'fas fa-archive',
            action: () => { },
            status: 'disabled'
        },
        {
            id: 'resources',
            label: 'Game Resource',
            icon: 'fas fa-book',
            action: () => { },
            status: 'disabled'
        },
        {
            id: 'play',
            label: 'Play',
            icon: 'fas fa-play-circle',
            action: () => { },
            status: 'disabled'
        },
        {
            id: 'analytics',
            label: 'Results & Analytics',
            icon: 'fas fa-chart-bar',
            action: () => navigate('/dashboard/analytics'),
            status: 'active'
        },
    ];

    return (
        <div className="dashboard-container">
            <Sidebar
                activeMenu={activeMenu}
                menuItems={menuItems}
                onMenuClick={(item) => item.action()}
                onSignOut={onBack}
            />

            <main className="dashboard-main">
                <Header
                    title={getHeaderTitle()}
                    onNewTournament={() => navigate('/dashboard/tournament-setup')}
                    onSearch={(val) => console.log('Searching:', val)}
                />

                <div className="dashboard-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
