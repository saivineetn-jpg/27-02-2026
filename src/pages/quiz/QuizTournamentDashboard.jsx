import { useEffect, useMemo } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
import QuizSidebar from '../../components/quiz/QuizSidebar/QuizSidebar';
import QuizHeader from '../../components/quiz/QuizHeader/QuizHeader';
import '../../styles/quiz/TournamentDashboard.css';

export default function TournamentDashboard({
    isOrgSetupComplete,
    isTournamentSetupComplete,
    onBack,
    userRole
}) {
    const navigate = useNavigate();
    const location = useLocation();

    const basePath = userRole === 'player' ? '/player' : '/admin'

    const activeMenu = useMemo(() => {
        const path = location.pathname || '';
        const seg = path.split(`${basePath}/`)[1] || '';
        const child = seg.split('/')[0] || '';

        if (child === 'resources') return 'resources'
        if (child === 'organisation') return 'organisation'
        if (child === 'archive') return 'archive'
        if (child === 'round-overview' || child === 'round-setup' || child === 'tournament-setup' || child === 'tournament-draft') return 'tournament'
        if (child === 'analytics') return 'analytics'
        if (child === 'notifications') return 'notifications'
        if (child === 'play' || child === 'play-admin') return 'play'
        if (child === 'settings' || child === 'settings-admin' || child === 'settings-player') return 'App Settings'

        return userRole === 'player' ? 'play' : 'organisation'
    }, [basePath, location.pathname, userRole])

    useEffect(() => {
        if (userRole !== 'player') return;
        const path = location.pathname || '';
        const seg = path.split(`${basePath}/`)[1] || '';
        const child = seg.split('/')[0] || '';

        if (child && child !== 'play') {
            navigate(`${basePath}/play`, { replace: true });
        }
    }, [basePath, location.pathname, navigate, userRole]);

    const menuItems = [
        {
            id: 'analytics',
            label: 'Dashboard',
            icon: 'fas fa-chart-line',
            action: () => navigate(`${basePath}/analytics`),
            status: 'active'
        },
        {
            id: 'organisation',
            label: 'Organization',
            icon: 'fas fa-building',
            action: () => navigate(`${basePath}/organisation`),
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
                    action: () => navigate(`${basePath}/tournament-setup`),
                    status: 'active',
                },
                {
                    id: 'tournament-draft',
                    label: 'Tournament Draft',
                    icon: 'fas fa-clipboard-list',
                    action: () => navigate(`${basePath}/tournament-draft`),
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
                    action: () => navigate(`${basePath}/resources/word-bank`),
                    status: 'disabled'
                },
                {
                    id: 'question-bank',
                    label: 'Question Bank',
                    icon: 'fas fa-question-circle',
                    action: () => navigate(`${basePath}/resources/question-bank`),
                    status: 'active' 
                }
            ]
        }, 
        {
            id: 'play',
            label: 'Play',
            icon: 'fas fa-play-circle',
            action: () => navigate(userRole === 'player' ? `${basePath}/play` : `${basePath}/play-admin`),
            status: 'active'
        },
        {
            id: 'Dashboard',
            label: 'Results & Analytics',
            icon: 'fas fa-chart-line',
            action: () => navigate(`${basePath}/analytics`),
            status: 'disabled'
        },
        {
            id: 'notifications',
            label: 'Notifications',
            icon: 'fas fa-bell',
            action: () => {},
            status: 'disabled'
        }, 
        {
            id: 'App Settings',
            label: 'App Settings',
            icon: 'fas fa-cog',
            status: 'active',
            children: [
                {
                    id: 'general-settings',
                    label: 'Main Tile Setup',
                    icon: 'fas fa-square',
                    action: () => navigate(`${basePath}/settings`),
                    status: 'active'
                },
                {
                    id: 'role-settings',
                    label: 'Sub Tile Details',
                    icon: 'fas fa-square',
                    action: () => navigate(
                        userRole === 'admin'
                            ? `${basePath}/settings-admin`
                            : `${basePath}/settings-player`
                    ),
                    status: 'active'
                }
            ]
        }
    ];

    const effectiveMenuItems = userRole === 'player' ? [] : menuItems;

    return (
        <div className="dashboard-container">
            <QuizSidebar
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
                <QuizHeader
                    title={userRole === 'player' ? 'Player Arena' : 'Tournament Dashboard'}
                    onNewTournament={() => navigate(`${basePath}/organisation`)}
                    onSearch={() => {}}
                    showNewButton={userRole !== 'player'}
                    showSearch={userRole !== 'player'}
                />

                <div className="dashboard-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}