import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import styles from './Sidebar.module.css';

export default function Sidebar({
    isOrgSetupComplete,
    isTournamentSetupComplete,
    onSignOut,
    userName = "Admin User",
    userRole = "Tournament Director",
    userInitials = "AU"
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
        <aside className={styles['dashboard-sidebar']}>
            <div className={styles['sidebar-header']}>
                <div className={styles['sidebar-brand']}>
                    <div className={styles['brand-icon']}>
                        <i className="fas fa-trophy"></i>
                    </div>
                    <div className={styles['brand-text']}>
                        <h2>TourneyPro</h2>
                        <p>Tournament System</p>
                    </div>
                </div>
            </div>

            <nav className={styles['sidebar-nav']}>
                <div className={styles['nav-group']}>
                    {menuItems.map((item) => (
                        <button
                            key={item.id}
                            onClick={item.status === 'disabled' ? undefined : item.action}
                            disabled={item.status === 'disabled'}
                            className={`${styles['nav-item']} ${activeMenu === item.id ? styles.active : ''} ${item.status === 'disabled' ? 'opacity-50' : ''}`}
                            style={item.status === 'disabled' ? { cursor: 'not-allowed', opacity: 0.5 } : {}}
                        >
                            <div className={styles['nav-icon']}>
                                <i className={item.icon}></i>
                            </div>
                            <span className={styles['nav-text']}>{item.label}</span>
                            {item.status === 'completed' && (
                                <span className={styles['nav-status']}>
                                    <i className="fas fa-check"></i>
                                </span>
                            )}
                        </button>
                    ))}
                </div>
            </nav>

            <div className={styles['sidebar-footer']}>
                <div className={styles['user-profile']}>
                    <div className={styles['user-avatar']}>
                        <span>{userInitials}</span>
                        <div className={`${styles['status-indicator']} ${styles.online}`}></div>
                    </div>
                    <div className={styles['user-info']}>
                        <p className={styles['user-name']}>{userName}</p>
                        <p className={styles['user-role']}>{userRole}</p>
                    </div>
                </div>
                <button
                    onClick={onSignOut}
                    className={styles['btn-signout']}
                >
                    <i className="fas fa-sign-out-alt"></i>
                    Sign Out
                </button>
            </div>
        </aside>
    );
}
