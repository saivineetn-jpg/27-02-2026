import React, { useState } from 'react';
import '../../../styles/quiz/QuizSidebar.css';
const logo = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/cykul-logo.png";
import { useNavigate } from "react-router-dom";

export default function Sidebar({
    activeMenu,
    menuItems,
    onMenuClick,
    onSignOut,
    appRole,
    userName = "Admin User",
    userRole = "Tournament Director",
    userInitials = "AU"
}) {

    const [openDropdown, setOpenDropdown] = useState(null);
    const navigate = useNavigate();


    return (
        <aside className="dashboard-sidebar">
        <div className="sidebar-header">
    <div
        className="sidebar-brand"
        onClick={() => navigate(appRole === 'player' ? "/player/play" : "/admin/analytics")}
        style={{ cursor: "pointer" }}
    >
        <img src={logo} alt="Logo" className="logo-img" />
    </div>
</div>



            <nav className="sidebar-nav">
                <div className="nav-group">
                    {menuItems.map((item) => {
                        const isDisabled = item.status === 'disabled';
                        
                        return (
                            <div key={item.id}>
                                <button
                                    className={`nav-item ${activeMenu === item.id ? 'active' : ''}`}
                                    disabled={isDisabled}
                                    onClick={() => {
                                        if (isDisabled) return;
                                        if (item.children) {
                                            setOpenDropdown(openDropdown === item.id ? null : item.id);
                                        } else {
                                            onMenuClick(item);
                                        }
                                    }}
                                    type="button"
                                >
                                    <i className={item.icon}></i>
                                    <span className="nav-text">{item.label}</span>

                                    {item.children && (
                                        <i className={`fas fa-chevron-down dropdown-icon ${openDropdown === item.id ? 'rotate' : ''}`} />
                                    )}
                                </button>

                                {/* Dropdown Submenu */}
                                {item.children && openDropdown === item.id && (
                                    <div className="submenu">
                                        {item.children.map((child) => {
                                            const isChildDisabled = child.status === 'disabled';
                                            return (
                                                <button
                                                    key={child.id}
                                                    className={`submenu-item ${isChildDisabled ? 'disabled' : ''}`}
                                                    disabled={isChildDisabled}
                                                    onClick={() => !isChildDisabled && child.action()}
                                                    type="button"
                                                >
                                                    <i className={child.icon}></i>
                                                    <span>{child.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>
                                )}
                            </div>
                        );
                    })}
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
                <button onClick={onSignOut} className="btn-signout">
                    <i className="fas fa-sign-out-alt"></i>
                    Sign Out
                </button>
            </div>
        </aside>
    );
}