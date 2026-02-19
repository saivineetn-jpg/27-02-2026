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

        if (child === 'round-overview' || child === 'round-setup' || child === 'tournament-setup' || child === 'tournamentdraft') {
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
        if (child === 'app-settings' || child === 'app-settings-admin' || child === 'app-settings-player') {
            setActiveMenu('App Settings');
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
            label: 'Tournament',
            icon: 'fas fa-trophy',
            status: isTournamentSetupComplete ? 'completed' : 'active',
            children: [
                {
                    id: 'new-tournament',
                    label: 'New Tournament',
                    icon: 'fas fa-plus-circle',
                    action: () => navigate('/dashboard/tournament-setup'),
                    status: 'active',
                },
                {
                    id: 'tournament-draft',
                    label: 'Tournament Draft',
                    icon: 'fas fa-clipboard-list',
                    action: () => navigate('/dashboard/tournamentdraft'),
                    status: 'active',
                },
            ]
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
                },  {
                    id: 'App Settings',
                    label: 'App Settings',
                    icon: 'fas fa-cog',
                    status: 'active',
                    children: [
        {
            id: 'general-settings',
            label: 'Main Tile Setup',
            icon: 'fas fa-square',
            action: () => navigate('/dashboard/app-settings'),
            status: 'active'
        },
        {
            id: 'role-settings',
            label: 'Sub Tile Details',
            icon: 'fas fa-square',
            action: () => navigate(
                userRole === 'admin'
                    ? '/dashboard/app-settings-admin'
                    : '/dashboard/app-settings-player'
            ),
            status: 'active'
        }
    ]
}

                  
            ];

    const effectiveMenuItems = userRole === 'player' ? [] : menuItems;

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
                    title={userRole === 'player' ? 'Player Arena' : 'Tournament Dashboard'}
                    onNewTournament={() => navigate('/dashboard/organisation')}
                    onSearch={(val) => console.log('Searching:', val)}
                    showNewButton={userRole !== 'player'}
                    showSearch={userRole !== 'player'}
                    useHeaderStyles={userRole !== 'player'}
                />

                <div className="dashboard-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}