import { useState } from 'react'
import styles from '../styles/Login.module.css'

export default function Login({ onLoginSuccess, onBackToHome, onGoToSignup }) {
    const [email, setEmail] = useState('')
    const [password, setPassword] = useState('')
    const [isLoading, setIsLoading] = useState(false)

    const handleSubmit = (e) => {
        e.preventDefault()
        setIsLoading(true)
        setTimeout(() => {
            setIsLoading(false)
            onLoginSuccess({ email, role: 'superadmin' })
        }, 800)
    }

    return (
        <div className={styles['login-page-wrapper']}>
            <div className={styles['login-card-container']}>
                <div className="row g-0 h-100">
                    {/* Left Side - Branding */}
                    <div className={`col-lg-5 ${styles['login-branding-side']} p-4 d-none d-lg-flex flex-column justify-content-end text-white`}>
                        <div className={styles['brand-content']}>
                            <h2 className={styles['brand-name']}>ZdotApps</h2>
                            <p className={styles['brand-subtext']}>Quiz Tournament</p>
                            <div className="mt-3">
                                <h3 className={styles['welcome-title']}>Welcome to the Arena</h3>
                                <p className={styles['welcome-desc']}>Manage, organize, and host engaging quiz tournaments for your organization with ease.</p>
                            </div>
                        </div>
                    </div>

                    {/* Right Side - Form Section */}
                    <div className={`col-lg-7 ${styles['login-form-side']} p-4`}>
                        {/* Top Navigation */}
                        <div className="d-flex justify-content-between align-items-center mb-3">
                            <button onClick={onBackToHome} className={styles['nav-link-btn']}>
                                <i className="fa-solid fa-chevron-left me-1"></i> Home
                            </button>
                            <button onClick={onGoToSignup} className={styles['signup-pill-btn']}>
                                <i className="fa-solid fa-user-plus me-1"></i> Signup
                            </button>
                        </div>

                        <div className={styles['form-content-wrapper']}>
                            <div className={`${styles['form-header']} mb-3`}>
                                <h2 className={styles['form-title']}>Sign In</h2>
                                <p className={styles['form-subtitle']}>Access your Super Administrator account</p>
                            </div>

                            <form onSubmit={handleSubmit} className={styles['custom-dark-form']}>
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
                                    <a href="#" className={styles['forgot-link']}>Forgot Access?</a>
                                </div>

                                <button type="submit" className={styles['signin-submit-btn']} disabled={isLoading}>
                                    {isLoading ? (
                                        <span className="spinner-border spinner-border-sm" role="status"></span>
                                    ) : (
                                        <><i className="fa-solid fa-sign-in-alt me-2"></i> Sign In to Dashboard</>
                                    )}
                                </button>
                            </form>

                            <div className={`${styles['form-footer']} mt-4`}>
                                <p className={styles.copyright}>© 2026 ZdotApps. Tournament Platform</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
