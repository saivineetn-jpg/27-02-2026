import { useEffect, useState } from 'react';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';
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
            id: 'analytics',
            label: 'Results & Analytics',
            icon: 'fas fa-chart-bar',
            action: () => navigate('/dashboard/analytics'),
            status: 'active'
        }
    ];

    const getStatusLabel = (item) => {
        switch (item.id) {
            case 'organisation':
                return isOrgSetupComplete ? 'Completed' : 'Setup Required';
            case 'tournament':
                return isTournamentSetupComplete ? 'Completed' : 'Configure';
            case 'archive':
                return 'View';
            case 'resources':
                return 'Manage';
            default:
                return 'Ready';
        }
    };

    const getDescription = (item) => {
        switch (item.id) {
            case 'organisation':
                return 'Setup organisation details and branding';
            case 'tournament':
                return 'Configure rounds, teams and tournament settings';
            case 'archive':
                return 'View past tournaments and results';
            case 'resources':
                return 'Manage question banks and game assets';
            case 'analytics':
                return 'View results, leaderboards and analytics';
            default:
                return '';
        }
    };

    return (
        <div className="dashboard-container">
            {/* Minimal Sidebar */}
            <aside className="dashboard-sidebar">
                <div className="sidebar-header">
                    <div className="sidebar-brand">
                        <div className="brand-icon">
                            <i className="fas fa-trophy"></i>
                        </div>
                        <div className="brand-text">
                            <h2>TourneyPro</h2>
                            <p>Tournament System</p>
                        </div>
                    </div>
                </div>

                <nav className="sidebar-nav">
                    <div className="nav-group">
                        {menuItems.map((item) => (
                            <button
                                key={item.id}
                                onClick={item.status === 'disabled' ? undefined : item.action}
                                disabled={item.status === 'disabled'}
                                className={`nav-item ${activeMenu === item.id ? 'active' : ''} ${item.status === 'disabled' ? 'opacity-50' : ''}`}
                                style={item.status === 'disabled' ? { cursor: 'not-allowed', opacity: 0.5 } : {}}
                            >
                                <div className="nav-icon">
                                    <i className={item.icon}></i>
                                </div>
                                <span className="nav-text">{item.label}</span>
                                {item.status === 'completed' && (
                                    <span className="nav-status">
                                        <i className="fas fa-check"></i>
                                    </span>
                                )}
                            </button>
                        ))}
                    </div>
                </nav>

                <div className="sidebar-footer">
                    <div className="user-profile">
                        <div className="user-avatar">
                            <span>AU</span>
                            <div className="status-indicator online"></div>
                        </div>
                        <div className="user-info">
                            <p className="user-name">Admin User</p>
                            <p className="user-role">Tournament Director</p>
                        </div>
                    </div>
                    <button
                        onClick={onBack}
                        className="btn-signout"
                    >
                        <i className="fas fa-sign-out-alt"></i>
                        Sign Out
                    </button>
                </div>
            </aside>

            {/* Main Content */}
            <main className="dashboard-main">
                {/* Clean Header */}
                <header className="dashboard-header">
                    <div className="header-content">
                        <div className="header-left">
                            <div className="page-title">
                                <h1>Tournament Dashboard</h1>
                            </div>
                        </div>
                        <div className="header-right">
                            <div className="search-container">
                                <i className="fas fa-search search-icon"></i>
                                <input
                                    type="text"
                                    className="search-input"
                                    placeholder="Search tournaments..."
                                />
                            </div>
                            <button
                                onClick={() => navigate('/dashboard/organisation')}
                                className="btn-new-tournament"
                            >
                                <i className="fas fa-plus"></i>
                                New Tournament
                            </button>
                            <button className="btn-user">
                                <div className="user-avatar-small">
                                    <span>AU</span>
                                </div>
                            </button>
                        </div>
                    </div>
                </header>

                {/* Dashboard Content */}
                <div className="dashboard-content">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}