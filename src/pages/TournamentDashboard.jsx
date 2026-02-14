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
    onBack,
    userRole
}) {
    const [activeMenu, setActiveMenu] = useState('organisation');
    const navigate = useNavigate();
    const location = useLocation();

    useEffect(() => {
        const path = location.pathname || '';
        
        // Extract the sub-path after /dashboard/
        const seg = path.split('/dashboard/')[1] || '';
        const child = seg.split('/')[0] || '';

        // Logic to set active state based on URL
        if (child === 'resources') {
            setActiveMenu('resources');
            return;
        }

        if (child === 'organisation') {
            setActiveMenu('organisation');
            return;
        }

        if (child === 'archive') {
            setActiveMenu('archive');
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

        if (child === 'notifications') {
            setActiveMenu('notifications');
            return;
        }

        if (child === 'play' || child === 'play-admin') {
            setActiveMenu('play');
            return;
        }

        // Default fallback
        setActiveMenu(userRole === 'player' ? 'play' : 'organisation');
    }, [location.pathname]);

    useEffect(() => {
        if (userRole !== 'player') return;
        const path = location.pathname || '';
        const seg = path.split('/dashboard/')[1] || '';
        const child = seg.split('/')[0] || '';

        if (child && child !== 'play') {
            navigate('/dashboard/play', { replace: true });
        }
    }, [location.pathname, navigate, userRole]);

    const menuItems = [
            {
                    id: 'analytics',
                    label: 'Dashboard',
                    icon: 'fas fa-chart-line',
                    action: () => navigate('/dashboard/analytics'),
                    status: 'active'
         },
        {
            id: 'organisation',
            label: 'Organization',
            icon: 'fas fa-building',
            action: () => navigate('/dashboard/organisation'),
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
            action: () => {},
            status: 'disabled' 
        },
        {
            id: 'resources',
            label: 'Game Resource',
            icon: 'fas fa-book',
            status: 'active',
            children: [
                {
                    id: 'word-bank',
                    label: 'Word Bank',
                    icon: 'fas fa-font',
                    action: () => navigate('/dashboard/resources/word-bank'),
                    status: 'disabled'
                },
                {
                    id: 'question-bank',
                  label: 'Question Bank',
                    icon: 'fas fa-question-circle',
                    action: () => navigate('/dashboard/resources/question-bank'),
                    status: 'active' 
                }
            ]
                }, 
                {
                    id: 'play',
                    label: 'Play',
                    icon: 'fas fa-play-circle',
                    action: () => navigate(userRole === 'player' ? '/dashboard/play' : '/dashboard/play-admin'),
                    status: 'active'
                },
            
                 {
                    id: 'Dashboard',
                    label: 'Results & Analytics',
                    icon: 'fas fa-chart-line',
                    action: () => navigate('/dashboard/analytics'),
                    status: 'disabled'
                },
                {
                    id: 'notifications',
                    label: 'Notifications',
                    icon: 'fas fa-bell',
                    action: () => {},
                    status: 'disabled'
                }
            ];

    const effectiveMenuItems = userRole === 'player'
        ? menuItems.filter((i) => i.id === 'play')
        : menuItems;

    return (
        <div className="dashboard-container">
            <Sidebar
                activeMenu={activeMenu}
                menuItems={effectiveMenuItems}
                onMenuClick={(item) => {
                    if (item.status !== 'disabled') {
                        item.action();
                    }
                }}
                onSignOut={onBack}
                appRole={userRole}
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