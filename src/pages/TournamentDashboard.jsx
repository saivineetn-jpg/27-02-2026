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
            return;
        }

        if (child === 'archive') {
            setActiveMenu('archive');
            return;
        }

        if (child === 'resources') {
            setActiveMenu('resources');
            return;
        }

        if (child === 'round-overview' || child === 'round-setup' || child === 'tournament-setup') {
            setActiveMenu('tournament');
            return;
        }

        if (child === 'analytics') {
            setActiveMenu('analytics');
            return;
        }

        setActiveMenu('organisation');
    }, [location.pathname]);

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
        {
            id: 'notifications',
            label: 'Notifications',
            icon: 'fas fa-bell',
            action: () => navigate('/dashboard/notifications'),
            status: 'disabled'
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
                    title="Tournament Dashboard"
                    onNewTournament={() => navigate('/dashboard/organisation')}
                    onSearch={(val) => console.log('Searching:', val)}
                />

                <div className="dashboard-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
