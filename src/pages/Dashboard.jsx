import { useState } from 'react'
import '../styles/Dashboard.css'

export default function Dashboard({ user, onLogout, onStartTournament }) {
    const [activeStep, setActiveStep] = useState(null)

    const workflows = [
        {
            id: 1,
            title: 'Organisation Setup',
            description: 'Organisation Details and Participant List',
            icon: '🏢',
            details: [
                'Organisation Details (name, logo, admin email)',
                'Participant List (manual add or CSV upload)'
            ]
        },
        {
            id: 2,
            title: 'Tournament Setup',
            description: 'Teams & Groups, Rounds/Levels, Tournament Scoring Rules',
            icon: '⚙️',
            details: [
                'Teams and Groups configuration',
                'Rounds / Levels (define game type per round)',
                'Tournament scoring rules and progression'
            ]
        },
        {
            id: 3,
            title: 'Game Setup',
            description: 'Game types, scoring rules and question bank',
            icon: '🎮',
            details: [
                'Game and game sub-types',
                'Game scoring rules',
                'Game resources (question bank)'
            ]
        },
        {
            id: 4,
            title: 'Tournament Schedule',
            description: 'Define dates, rounds and timeline',
            icon: '📅',
            details: [
                'Set tournament start date and timezone',
                'Define round durations and breaks',
                'Publish schedule to participants'
            ]
        },
        {
            id: 5,
            title: 'Invite Participants & Play',
            description: 'Send invites and start games',
            icon: '📧',
            details: [
                'Send invitations and track RSVPs',
                'Provide join links and instructions',
                'Manage pre-game confirmations'
            ]
        },
        {
            id: 6,
            title: 'Monitor Game (Game Administration)',
            description: 'Manage live games and handle admin tasks',
            icon: '🛠️',
            details: [
                'Monitor live participant performance',
                'Resolve technical issues',
                'Control rounds (pause/resume)'
            ]
        },
        {
            id: 7,
            title: 'Tournament Results / Statistics',
            description: 'Real-time and post-tournament analytics',
            icon: '📈',
            details: [
                'Real-time leaderboards and stats',
                'Generate post-tournament reports',
                'Export results and analytics'
            ]
        }
    ]

    return (
        <div className="tournament-dashboard-v2 d-flex min-vh-100 bg-dark-custom overflow-hidden">
            {/* Sidebar */}
            <aside className="dashboard-sidebar d-none d-lg-flex flex-column border-end border-glass">
                <div className="sidebar-header p-4 border-bottom border-glass">
                    <div className="sidebar-brand d-flex align-items-center gap-3">
                        <div className="brand-logo bg-primary rounded-3 p-2">
                            <i className="bi bi-shield-shaded text-white fs-4"></i>
                        </div>
                        <span className="fw-bold text-white fs-5">ZdotApps Quiz</span>
                    </div>
                </div>

                <nav className="sidebar-nav p-3 flex-grow-1">
                    <div className="nav-group mb-4">
                        <div className="nav-label small text-dim-custom fw-bold text-uppercase mb-2 px-3">Main</div>
                        <a href="#dashboard" onClick={(e) => { e.preventDefault(); }} className="nav-item active d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-decoration-none transition">
                            <i className="bi bi-grid-fill"></i>
                            <span>Dashboard</span>
                        </a>
                        <a href="#participants" onClick={(e) => { e.preventDefault(); }} className="nav-item d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-decoration-none transition">
                            <i className="bi bi-people-fill"></i>
                            <span>Participants</span>
                        </a>
                        <a href="#schedules" onClick={(e) => { e.preventDefault(); }} className="nav-item d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-decoration-none transition">
                            <i className="bi bi-calendar-event"></i>
                            <span>Schedules</span>
                        </a>
                    </div>

                    <div className="nav-group mb-4">
                        <div className="nav-label small text-dim-custom fw-bold text-uppercase mb-2 px-3">Tournament</div>
                        <a href="#leaderboards" onClick={(e) => { e.preventDefault(); }} className="nav-item d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-decoration-none transition">
                            <i className="bi bi-trophy"></i>
                            <span>Leaderboards</span>
                        </a>
                        <a href="#settings" onClick={(e) => { e.preventDefault(); }} className="nav-item d-flex align-items-center gap-3 px-3 py-2 rounded-3 text-decoration-none transition">
                            <i className="bi bi-gear-fill"></i>
                            <span>Settings</span>
                        </a>
                    </div>
                </nav>

                <div className="sidebar-footer p-4 border-top border-glass mt-auto">
                    <button onClick={onLogout} className="btn btn-outline-danger btn-sm w-100 rounded-pill py-2 fw-bold">
                        <i className="bi bi-box-arrow-left me-2"></i> Log Out
                    </button>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-grow-1 bg-dark-custom position-relative d-flex flex-column">
                {/* Topbar */}
                <header className="dashboard-topbar d-flex justify-content-between align-items-center p-3 px-4 border-bottom border-glass bg-dark-custom sticky-top backdrop-blur">
                    <div className="d-flex align-items-center gap-3 d-lg-none">
                        <button className="btn text-white p-0 border-0 fs-3"><i className="bi bi-list"></i></button>
                        <span className="fw-bold text-white mb-0">ZdotApps Area</span>
                    </div>

                    <div className="topbar-search d-none d-md-flex position-relative align-items-center" style={{ width: '300px' }}>
                        <i className="bi bi-search position-absolute text-dim-custom ms-3"></i>
                        <input type="text" className="form-control bg-dark-custom border-glass ps-5 text-white rounded-pill" placeholder="Search workflow..." />
                    </div>

                    <div className="topbar-actions d-flex align-items-center gap-3">
                        <div className="notification-bell position-relative text-white fs-5 cursor-pointer">
                            <i className="bi bi-bell"></i>
                            <span className="position-absolute translate-middle p-1 bg-danger border border-light rounded-circle" style={{ top: '5px', right: '-5px' }}></span>
                        </div>
                        <div className="user-profile d-flex align-items-center gap-2 border-start border-glass ps-3 ms-2">
                            <div className="avatar bg-primary text-white rounded-circle d-flex align-items-center justify-content-center fw-bold" style={{ width: '35px', height: '35px' }}>
                                {user.email.charAt(0).toUpperCase()}
                            </div>
                            <div className="d-none d-sm-block">
                                <p className="small text-white fw-bold mb-0">{user.email}</p>
                                <p className="text-dim-custom mb-0" style={{ fontSize: '10px' }}>{user.role}</p>
                            </div>
                        </div>
                    </div>
                </header>

                <div className="dashboard-body p-4 p-md-5">
                    {/* Welcome Row */}
                    <div className="welcome-banner p-4 p-md-5 rounded-4 bg-primary bg-opacity-10 border border-primary border-opacity-20 mb-5 position-relative overflow-hidden">
                        <div className="position-absolute top-0 end-0 p-4 opacity-10 d-none d-lg-block">
                            <i className="bi bi-trophy display-1"></i>
                        </div>
                        <div className="position-relative">
                            <h1 className="display-6 fw-bold mb-2">Welcome, {user.name}! 👋</h1>
                            <p className="text-secondary-custom h5 mb-4 opacity-75">Ready to launch your next flagship tournament?</p>
                            <button className="btn btn-primary btn-lg px-5 rounded-pill fw-bold shadow-lg transition" onClick={onStartTournament}>
                                <i className="bi bi-plus-circle-fill me-2"></i> Create New Tournament
                            </button>
                        </div>
                    </div>

                    <div className="row g-5">
                        {/* Left Column - Workflow */}
                        <div className="col-xl-8">
                            <section className="flow-section">
                                <div className="section-header mb-4">
                                    <h2 className="h4 fw-bold text-white mb-2">Tournament Setup Flow</h2>
                                    <p className="text-secondary-custom small">A step-by-step roadmap to go live</p>
                                </div>

                                <div className="flow-vertical-path">
                                    {workflows.map((step, index) => (
                                        <div key={step.id} className="flow-item-modern mb-4 position-relative">
                                            <div
                                                className={`workflow-card p-4 rounded-4 border-glass transition cursor-pointer ${activeStep === step.id ? 'bg-primary bg-opacity-10 border-primary' : 'bg-card-custom shadow-hover'}`}
                                                onClick={() => setActiveStep(activeStep === step.id ? null : step.id)}
                                            >
                                                <div className="d-flex align-items-center gap-4">
                                                    <div className={`step-index rounded-circle d-flex align-items-center justify-content-center fw-bold ${activeStep === step.id ? 'bg-primary text-white' : 'bg-dark-custom text-dim-custom border-glass'}`} style={{ width: '40px', height: '40px', minWidth: '40px' }}>
                                                        {step.id}
                                                    </div>
                                                    <div className="flex-grow-1">
                                                        <div className="d-flex justify-content-between align-items-center">
                                                            <h3 className="h6 fw-bold mb-1 text-white">{step.title}</h3>
                                                            <i className={`bi bi-chevron-${activeStep === step.id ? 'up' : 'down'} text-dim-custom small`}></i>
                                                        </div>
                                                        <p className="small text-secondary-custom mb-0">{step.description}</p>
                                                    </div>
                                                </div>

                                                {activeStep === step.id && (
                                                    <div className="step-details-expand mt-4 pt-4 border-top border-glass animate-fade-in">
                                                        <ul className="list-unstyled mb-4 d-flex flex-column gap-2">
                                                            {step.details.map((detail, idx) => (
                                                                <li key={idx} className="small text-secondary-custom d-flex gap-2">
                                                                    <i className="bi bi-check2 text-primary"></i>
                                                                    {detail}
                                                                </li>
                                                            ))}
                                                        </ul>
                                                        <button className="btn btn-sm btn-primary rounded-pill px-4" onClick={(e) => { e.stopPropagation(); onStartTournament(step.id) }}>
                                                            Go to Step {step.id}
                                                        </button>
                                                    </div>
                                                )}
                                            </div>
                                            {index < workflows.length - 1 && (
                                                <div className="flow-connector position-absolute start-0 ms-3 mt-2 border-start border-glass" style={{ height: '30px', left: '16px', zIndex: -1 }}></div>
                                            )}
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>

                        {/* Right Column - Stats & Features */}
                        <div className="col-xl-4">
                            <section className="stats-section mb-5">
                                <h3 className="h6 fw-bold text-uppercase text-dim-custom ls-wide mb-4">Quick Stats</h3>
                                <div className="row g-3">
                                    {[
                                        { icon: '🎯', label: 'Types', val: '2', sub: 'Paced & Live' },
                                        { icon: '📚', label: 'Topics', val: '6+', sub: 'Customizable' },
                                        { icon: '⭐', label: 'Levels', val: '3', sub: 'E, M, H' },
                                        { icon: '🤖', label: 'AI', val: 'Active', sub: 'Gen Engine' }
                                    ].map((stat, i) => (
                                        <div key={i} className="col-6">
                                            <div className="stat-card-mini p-3 rounded-4 bg-card-custom border-glass text-center shadow-sm h-100">
                                                <div className="fs-3 mb-2">{stat.icon}</div>
                                                <h4 className="h5 fw-bold text-white mb-0">{stat.val}</h4>
                                                <p className="small text-dim-custom mb-0" style={{ fontSize: '10px' }}>{stat.label}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>

                            <section className="features-section">
                                <h3 className="h6 fw-bold text-uppercase text-dim-custom ls-wide mb-4">Core Engine Features</h3>
                                <div className="features-compact p-4 rounded-4 bg-dark-custom border-glass">
                                    {[
                                        { icon: '👥', title: 'Multi-Participant', desc: 'CSV & Bulk Imports' },
                                        { icon: '🎮', title: 'Smart Quiz', desc: 'Sync & Async Modes' },
                                        { icon: '🏆', title: 'Tournament Logic', desc: 'Auto Bracket Gen' }
                                    ].map((feat, i) => (
                                        <div key={i} className={`d-flex gap-3 ${i < 2 ? 'mb-4 pb-4 border-bottom border-glass' : ''}`}>
                                            <span className="fs-4">{feat.icon}</span>
                                            <div>
                                                <h4 className="small fw-bold text-white mb-1">{feat.title}</h4>
                                                <p className="small text-secondary-custom mb-0" style={{ fontSize: '11px' }}>{feat.desc}</p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </section>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    )
}
