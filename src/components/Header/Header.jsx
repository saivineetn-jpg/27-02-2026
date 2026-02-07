import React from 'react';
import styles from './Header.module.css';

export default function Header({
    title = "Tournament Dashboard",
    subtitle,
    onNewTournament,
    onSearch,
    searchPlaceholder = "Search tournaments...",
    showNewButton = true,
    showSearch = true,
    userInitials = "AU"
}) {
    return (
        <header className={styles['dashboard-header']}>
            <div className={styles['header-content']}>
                <div className={styles['header-left']}>
                    <div className={styles['page-title']}>
                        <h1>{title}</h1>
                        {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
                    </div>
                </div>
                <div className={styles['header-right']}>
                    {showSearch && (
                        <div className={styles['search-container']}>
                            <i className={`fas fa-search ${styles['search-icon']}`}></i>
                            <input
                                type="text"
                                className={styles['search-input']}
                                placeholder={searchPlaceholder}
                                onChange={(e) => onSearch && onSearch(e.target.value)}
                            />
                        </div>
                    )}
                    {showNewButton && (
                        <button
                            onClick={onNewTournament}
                            className={styles['btn-new-tournament']}
                        >
                            <i className="fas fa-plus"></i>
                            New Tournament
                        </button>
                    )}
                    <button className={styles['btn-user']}>
                        <div className={styles['user-avatar-small']}>
                            <span>{userInitials}</span>
                        </div>
                    </button>
                </div>
            </div>
        </header>
    );
}
