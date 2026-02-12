import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import '../styles/Login.css'

export default function Login({ onLoginSuccess, onBackToHome, onGoToSignup }) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const location = useLocation()

    useEffect(() => {
        const params = new URLSearchParams(location.search || '')
        const type = (params.get('type') || '').toLowerCase()
        if (type === 'admin') setEmail('jay@gmail.com')
        if (type === 'player') setEmail('hasini@gmail.com')
    }, [location.search])

    const resolveRoleFromEmail = (rawEmail) => {
        const normalized = (rawEmail || '').trim().toLowerCase()
        if (normalized === 'jay@gmail.com') return 'admin'
        if (normalized === 'hasini@gmail.com') return 'player'
        return 'admin'
    }

    const handleSubmit = (e) => {
        e.preventDefault()
        setIsLoading(true)
        setTimeout(() => {
            setIsLoading(false)
            const role = resolveRoleFromEmail(email)
            try {
                localStorage.setItem('userRole', role)
                localStorage.setItem('userEmail', (email || '').trim())
            } catch {
            }
            onLoginSuccess({ email, role })
        }, 800)
    }

    return (
        <div className="login-page-wrapper">
            <div className="login-card-container">
                <div className="row g-0 h-100">
                    {/* Left Side - Branding */}
                    <div className="col-lg-5 login-branding-side p-4 d-none d-lg-flex flex-column justify-content-end text-white">
                        <div className="brand-content">
                            <h2 className="brand-name">ZdotApps</h2>
                            <p className="brand-subtext">Quiz Tournament</p>
                            <div className="mt-3">
                                <h3 className="welcome-title">Welcome to the Arena</h3>
                                <p className="welcome-desc">Manage, organize, and host engaging quiz tournaments for your organization with ease.</p>
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Form Section */}
                    <div className="col-lg-7 login-form-side p-4">
                        {/* Top Navigation */}
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <button onClick={onBackToHome} className="nav-link-btn">
                                <i className="fa-solid fa-chevron-left me-1"></i> Home
                            </button>
                            <button onClick={onGoToSignup} className="signup-pill-btn">
                                <i className="fa-solid fa-user-plus me-1"></i> Signup
                            </button>
                        </div>

                        <div className="form-content-wrapper">
                            <div className="form-header mb-3">
                                <h2 className="form-title">Sign In</h2>
                                <p className="form-subtitle">Access your Super Administrator account</p>
                            </div>

                            <form onSubmit={handleSubmit} className="custom-dark-form">
                                <div className="form-floating mb-2">
                                    <input
                                        type="email"
                                        className="form-control"
                                        id="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="Email"

                                    />
                                    <label htmlFor="email">Email Address</label>
                                </div>

                                <div className="form-floating mb-2">
                                    <input
                                        type="password"
                                        className="form-control"
                                        id="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Password"

                                    />
                                    <label htmlFor="password">Password</label>
                                </div>

                                <div className="text-end mb-3">
                                    <a href="#" className="forgot-link">Forgot Access?</a>
                                </div>

                                <button type="submit" className="signin-submit-btn" disabled={isLoading}>
                                    {isLoading ? (
                                        <span className="spinner-border spinner-border-sm" role="status"></span>
                                    ) : (
                                        <><i className="fa-solid fa-sign-in-alt me-2"></i> Sign In to Dashboard</>
                                    )}
                                </button>
                            </form>

                            <div className="form-footer mt-4">
                                <p className="copyright"> 2026 ZdotApps. Tournament Platform</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}