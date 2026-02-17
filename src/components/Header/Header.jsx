import React, { useEffect } from 'react';

export default function Header({
    title = "Tournament Dashboard",
    subtitle,
    onNewTournament,
    onSearch,
    searchPlaceholder = "Search tournaments...",
    showNewButton = true,
    showSearch = true,
    useHeaderStyles = true,
    userInitials = "AU"
}) {
    useEffect(() => {
        if (!useHeaderStyles) return;
        import('./Header.css');
    }, [useHeaderStyles]);

    return (
        <header className="dashboard-header">
            <div className="header-content">
                <div className="header-left">
                    <div className="page-title">
                        <h1>{title}</h1>
                        {subtitle && <p className="subtitle">{subtitle}</p>}
                    </div>
                </div>
                <div className="header-right">
                    {showSearch && (
                        <div className="search-container">
                            <i className="fas fa-search search-icon"></i>
                            <input
                                type="text"
                                className="search-input"
                                placeholder={searchPlaceholder}
                                onChange={(e) => onSearch && onSearch(e.target.value)}
                            />
                        </div>
                    )}
                    {showNewButton && (
                        <button
                            onClick={onNewTournament}
                            className="btn-new-tournament"
                        >
                            <i className="fas fa-plus"></i>
                            New Tournament
                        </button>
                    )}
                    <button className="btn-user">
                        <div className="user-avatar-small">
                            <span>{userInitials}</span>
                        </div>
                    </button>
                </div>
            </div>
        </header>
    );
}
