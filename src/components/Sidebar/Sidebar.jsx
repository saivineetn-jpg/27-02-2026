import React from 'react';
import './Sidebar.css';

export default function Sidebar({
    activeMenu,
    menuItems,
    onMenuClick,
    onSignOut,
    userName = "Admin User",
    userRole = "Tournament Director",
    userInitials = "AU"
}) {
    return (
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
                            onClick={item.status === 'disabled' ? undefined : () => onMenuClick(item)}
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
                        <span>{userInitials}</span>
                        <div className="status-indicator online"></div>
                    </div>
                    <div className="user-info">
                        <p className="user-name">{userName}</p>
                        <p className="user-role">{userRole}</p>
                    </div>
                </div>
                <button
                    onClick={onSignOut}
                    className="btn-signout"
                >
                    <i className="fas fa-sign-out-alt"></i>
                    Sign Out
                </button>
            </div>
        </aside>
    );
}
