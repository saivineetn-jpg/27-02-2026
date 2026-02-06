import { useState } from 'react'
import '../styles/Home.css'
import headerLogo from '../assets/image.png'

export default function Home({ onGetStarted, onLogin, onSignup }) {
    const [hoveredFeature, setHoveredFeature] = useState(null)
    const [activeView, setActiveView] = useState('home')

    const features = [
        { id: 1, icon: 'fas fa-sitemap', title: 'Brackets', description: 'Single & double elimination formats.' },
        { id: 2, icon: 'fas fa-users-cog', title: 'Teams', description: 'Assign captains and manage rosters.' },
        { id: 3, icon: 'fas fa-chart-area', title: 'Analytics', description: 'Real-time leaderboards and stats.' },
        { id: 4, icon: 'fas fa-clock', title: 'Schedules', description: 'Automated time slot management.' },
        { id: 5, icon: 'fas fa-bolt', title: 'Live Scores', description: 'Instant match updates for viewers.' },
        { id: 6, icon: 'fas fa-medal', title: 'Awards', description: 'Automated badges for the winners.' }
    ]

    return (
        <div className="home-container min-vh-100">
            {/* Nav */}
            <nav className="home-navbar sticky-top backdrop-blur z-3">
                <div className="container d-flex justify-content-between align-items-center px-4">
                    <div className="navbar-brand d-flex align-items-center" onClick={() => setActiveView('home')} style={{ cursor: 'pointer' }}>
                        <img src={headerLogo} alt="Logo" className="home-logo me-2" />
                    </div>

                    <div className="d-none d-md-flex gap-4">
                        {['features', 'stats',].map(view => (
                            <span
                                key={view}
                                className={`nav-link small text-uppercase ls-wide ${activeView === view ? 'text-primary' : 'text-dim'}`}
                                onClick={() => setActiveView(view)}
                            >
                                {view.replace('-', ' ')}
                            </span>
                        ))}
                    </div>

                    <div className="d-flex gap-2">
                        <button className="btn btn-link text-white text-decoration-none fw-bold" onClick={onLogin}>
                            <i className="fas fa-sign-in-alt me-1"></i> Login
                        </button>
                        <button className="btn btn-primary rounded-pill px-4" onClick={onSignup || onGetStarted}>
                            <i className="fas fa-user-plus me-1"></i> Join Now
                        </button>
                    </div>
                </div>
            </nav>

            <main className="container">
                {/* Hero Section */}
                {activeView === 'home' && (
                    <section className="py-5 mt-lg-5 text-center animate-fade-in">
                        <div className="row justify-content-center">
                            <div className="col-lg-8">
                                <span className="badge rounded-pill bg-primary bg-opacity-10 text-primary px-3 py-2 mb-4 ls-wide text-uppercase">v2.0 is live</span>
                                <h2 className="display-3 text-white mb-4">
                                    Organize Quiz <span className="text-primary">Tournaments</span> with ease.
                                </h2>
                                <p className="lead text-dim mb-5 px-md-5">
                                    The professional platform for high-stakes quiz competitions.
                                    Everything from brackets to live scoring, handled automatically.
                                </p>
                                <div className="d-flex flex-column flex-sm-row gap-3 justify-content-center">
                                    <button className="btn btn-primary btn-lg rounded-pill" onClick={onGetStarted}>
                                        Get Started Free <i className="fas fa-arrow-right ms-2"></i>
                                    </button>
                                    <button className="btn btn-outline-light btn-lg rounded-pill" onClick={() => setActiveView('features')}>
                                        <i className="fas fa-list-ul me-2"></i> View Features
                                    </button>
                                </div>
                            </div>
                        </div>
                    </section>
                )}

                {/* Features Grid */}
                {activeView === 'features' && (
                    <section className="py-5 animate-fade-in">
                        <div className="text-center mb-5">
                            <h2 className="display-5 text-white">Platform Features</h2>
                            <p className="text-dim">Everything you need to run a professional event.</p>
                        </div>
                        <div className="row g-4">
                            {features.map((f) => (
                                <div key={f.id} className="col-md-4">
                                    <div className="feature-card p-4 h-100">
                                        <i className={`${f.icon} fs-2 text-primary mb-4 d-block`}></i>
                                        <h3 className="h5 text-white mb-2">{f.title}</h3>
                                        <p className="text-dim small mb-0">{f.description}</p>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}

                {/* Stats View */}
                {activeView === 'stats' && (
                    <section className="py-5 animate-fade-in">
                        <div className="row g-4 text-center">
                            {[
                                { l: 'Tournaments', v: '120+' },
                                { l: 'Teams', v: '1.5k' },
                                { l: 'Matches', v: '3k+' },
                                { l: 'Users', v: '25k' }
                            ].map((s, i) => (
                                <div key={i} className="col-6 col-md-3">
                                    <div className="stat-box p-4">
                                        <div className="h2 fw-bold text-primary mb-1">{s.v}</div>
                                        <div className="small text-uppercase ls-wide text-dim">{s.l}</div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </section>
                )}
            </main>

            {/* Simple Footer */}

        </div>
    )
}