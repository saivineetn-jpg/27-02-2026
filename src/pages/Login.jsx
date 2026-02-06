import { useState } from 'react'
import '../styles/Login.css'

export default function Login({ onLoginSuccess, onBackToHome, onGoToSignup }) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [error, setError] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = (e) => {
        e.preventDefault()
        setError('')

        // Validation
        if (!email || !password) {
            setError('Please enter both email and password')
            return
        }

        if (!email.includes('@')) {
            setError('Please enter a valid email address')
            return
        }

        if (password.length < 6) {
            setError('Password must be at least 6 characters')
            return
        }

        // Simulate API call
        setIsLoading(true)
        setTimeout(() => {
            setIsLoading(false)
            // For demo purposes, accept any valid email/password combination
            // In production, this would authenticate against a backend
            onLoginSuccess({
                email,
                name: email.split('@')[0],
                role: 'superadmin'
            })
        }, 800)
    }

    return (
        <div className="login-container container-fluid d-flex align-items-center justify-content-center py-4 py-md-5 bg-dark-custom min-vh-100">
            <div className="login-wrapper container">
                <div className="login-card card border-0 shadow-lg overflow-hidden rounded-4 mx-auto bg-card-custom border-glass" style={{ maxWidth: '1000px' }}>
                    <div className="row g-0">
                        {/* Left Side - Branding */}
                        <div className="col-lg-6 login-branding p-5 d-none d-lg-flex flex-column justify-content-center text-white position-relative overflow-hidden">
                            <div className="position-absolute top-0 start-0 w-100 h-100 glass-shine opacity-10"></div>
                            <div className="mb-4 position-relative">
                                <h1 className="display-5 fw-bold mb-0 text-primary">ZdotApps</h1>
                                <p className="h5 opacity-75 ls-wide">Quiz Tournament</p>
                            </div>
                            <h2 className="h4 fw-bold mb-3 position-relative">Welcome to the Arena</h2>
                            <p className="opacity-75 mb-5 position-relative">Manage, organize, and host engaging quiz tournaments for your organization with ease.</p>

                            <div className="features-list row g-4 position-relative">
                                {[
                                    { icon: 'fa-bolt', text: 'Easy Setup', color: 'text-warning' },
                                    { icon: 'fa-users', text: 'Teams', color: 'text-info' },
                                    { icon: 'fa-chart-column', text: 'Analytics', color: 'text-success' },
                                    { icon: 'fa-gamepad', text: 'Live Games', color: 'text-primary' }
                                ].map((f, i) => (
                                    <div key={i} className="col-6">
                                        <div className="d-flex align-items-center gap-3 p-3 rounded-4 bg-white bg-opacity-5 border-glass shadow-hover transition">
                                            <i className={`fa-solid ${f.icon} ${f.color} fs-5`}></i>
                                            <span className="small fw-bold">{f.text}</span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Right Side - Login Form */}
                        <div className="col-lg-6 login-form-section p-4 p-md-5 bg-dark-custom bg-opacity-25 backdrop-blur">
                            {(onBackToHome || onGoToSignup) && (
                                <div className="d-flex justify-content-between align-items-center mb-4">
                                    <button
                                        type="button"
                                        className="btn btn-link text-secondary-custom text-decoration-none d-inline-flex align-items-center fw-bold transition p-0"
                                        onClick={onBackToHome}
                                        disabled={!onBackToHome}
                                    >
                                        <i className="fa-solid fa-chevron-left me-2"></i>
                                        Home
                                    </button>
                                    <button
                                        type="button"
                                        className="btn btn-outline-light btn-sm rounded-pill fw-bold"
                                        onClick={onGoToSignup}
                                        disabled={!onGoToSignup}
                                    >
                                        <i className="fa-solid fa-user-plus me-2"></i>
                                        Signup
                                    </button>
                                </div>
                            )}

                            <div className="text-center mb-5 d-lg-none">
                                <h1 className="h3 fw-bold text-primary mb-1">ZdotApps</h1>
                                <p className="small text-secondary-custom">Tournament Center</p>
                            </div>

                            <div className="form-header mb-4">
                                <h2 className="h3 fw-bold mb-1 text-white">Sign In</h2>
                                <p className="text-secondary-custom small">Access your Super Administrator account</p>
                            </div>

                            <form onSubmit={handleSubmit} className="login-form">
                                {/* Email Field */}
                                <div className="form-floating mb-3">
                                    <input
                                        type="email"
                                        className="form-control bg-dark-custom border-glass text-white"
                                        id="email"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        placeholder="name@example.com"
                                        disabled={isLoading}
                                    />
                                    <label htmlFor="email" className="text-dim-custom">Email Address</label>
                                </div>

                                {/* Password Field */}
                                <div className="form-floating mb-4">
                                    <input
                                        type="password"
                                        className="form-control bg-dark-custom border-glass text-white"
                                        id="password"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        placeholder="Password"
                                        disabled={isLoading}
                                    />
                                    <label htmlFor="password" className="text-dim-custom">Password</label>
                                </div>

                                {/* Error Message */}
                                {error && (
                                    <div className="alert alert-danger d-flex align-items-center mb-4 py-2 border-0 bg-danger bg-opacity-10 text-danger rounded-3" role="alert">
                                        <i className="fa-solid fa-triangle-exclamation me-2"></i>
                                        <span className="small fw-bold">{error}</span>
                                    </div>
                                )}

                                {/* Remember & Forgot */}
                                <div className="d-flex justify-content-between align-items-center mb-4 px-2">
                                    <div className="form-check">
                                        <input className="form-check-input bg-dark-custom border-glass" type="checkbox" id="remember" disabled={isLoading} />
                                        <label className="form-check-label text-secondary-custom small cursor-pointer" htmlFor="remember">
                                            Stay signed in
                                        </label>
                                    </div>
                                    <a href="#" className="text-primary text-decoration-none small fw-bold">Forgot Access?</a>
                                </div>

                                {/* Submit Button */}
                                <button
                                    type="submit"
                                    className="btn btn-primary btn-lg w-100 py-3 rounded-pill shadow-lg mb-4 fw-bold transition"
                                    disabled={isLoading}
                                >
                                    {isLoading ? (
                                        <span className="d-flex align-items-center justify-content-center">
                                            <span className="spinner-border spinner-border-sm me-3" role="status" aria-hidden="true"></span>
                                            Authenticating...
                                        </span>
                                    ) : (
                                        'Sign In to Dashboard'
                                    )}
                                </button>
                            </form>

                            {/* Demo Info */}
                            <div className="demo-info p-3 rounded-4 bg-primary bg-opacity-10 border border-primary border-opacity-20 mb-4 animate-fade-in" style={{ animationDelay: '0.2s' }}>
                                <div className="d-flex gap-2 mb-2 align-items-center">
                                    <i className="fa-solid fa-circle-info text-primary"></i>
                                    <span className="small text-primary fw-bold">Sandbox Credentials:</span>
                                </div>
                                <div className="ps-4">
                                    <p className="mb-0 small text-secondary-custom">Email: <strong className="text-white">admin@zdotapps.com</strong></p>
                                    <p className="mb-0 small text-secondary-custom">Password: <strong className="text-white">Admin123</strong></p>
                                </div>
                            </div>

                            {/* Footer */}
                            <div className="text-center">
                                <p className="text-dim-custom small mb-0 opacity-50 ls-wide">© 2026 ZdotApps. Tournament Platform</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
