import { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import '../styles/Login.css'

export default function Login({ onLoginSuccess, onBackToHome, onGoToSignup }) {
    const [mobile, setMobile] = useState('')
    const [isLoading, setIsLoading] = useState(false)
    const [error, setError] = useState('')
    const location = useLocation()

    useEffect(() => {
        const params = new URLSearchParams(location.search || '')
        const type = (params.get('type') || '').toLowerCase()
        if (type === 'admin') setMobile('9999999991')
        if (type === 'player') setMobile('8888888881')
    }, [location.search])

    const handleSubmit = async (e) => {
        e.preventDefault()
        setError('')
        setIsLoading(true)

        try {
            // const resp = await fetch('http://platform-poc.zdotapps.in/quiz_standardization/api/accounts/login/', {
            //     method: 'POST',
            //     headers: {
            //         'Content-Type': 'application/json',
            //     },
            //     body: JSON.stringify({
            //         mobile: (mobile || '').trim(),
            //         whichapp: '1',
            //     }),
            // })

            // const data = await resp.json().catch(() => null)

            // if (!resp.ok) {
            //     const message = (data && (data.message || data.detail)) || 'Login failed'
            //     throw new Error(message)
            // }

            // if (!data || data.status !== 'success') {
            //     const message = (data && data.message) || 'Login failed'
            //     throw new Error(message)
            // }

            const trimmedMobile = (mobile || '').trim()
            const isPlayerLogin = trimmedMobile === '8888888881'
            const data = {
                status: 'success',
                role_id: isPlayerLogin ? 2 : 1,
                role_name: isPlayerLogin ? 'player' : 'admin',
                token: { access: 'mock-access-token', refresh: 'mock-refresh-token' },
                phone: trimmedMobile,
            }

            const access = data?.token?.access
            const refresh = data?.token?.refresh
            const roleIdRaw = data?.role_id
            const roleId = Number(roleIdRaw)
            const roleName = (data?.role_name || '').toString().trim().toLowerCase()
            const role = roleId === 2 || roleName === 'player' ? 'player' : 'admin'

            try {
                if (access) localStorage.setItem('accessToken', access)
                if (refresh) localStorage.setItem('refreshToken', refresh)
                localStorage.setItem('userRole', role)
                if (roleIdRaw !== undefined && roleIdRaw !== null) localStorage.setItem('roleId', String(roleIdRaw))
                if (data?.email) localStorage.setItem('userEmail', String(data.email))
                if (data?.phone) localStorage.setItem('userPhone', String(data.phone))
                localStorage.setItem('user', JSON.stringify(data))
            } catch {
            }

            onLoginSuccess({
                role,
                access,
                refresh,
                user: data
            })
        } catch (err) {
            setError(err?.message || 'Login failed')
        } finally {
            setIsLoading(false)
        }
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
                                        type="tel"
                                        className="form-control"
                                        id="mobile"
                                        value={mobile}
                                        onChange={(e) => setMobile(e.target.value)}
                                        placeholder="Mobile"

                                    />
                                    <label htmlFor="mobile">Mobile Number</label>
                                </div>

                                {error ? <div className="text-danger mb-2">{error}</div> : null}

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