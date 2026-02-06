import { useState } from 'react'
import '../styles/Signup.css'

export default function Signup({ onSignupComplete, onBackToHome, onGoToLogin }) {
    const [form, setForm] = useState({
        name: '',
        email: '',
        password: '',
        confirmPassword: ''
    })

    const [errors, setErrors] = useState({})

    const onChange = (e) => {
        const { name, value } = e.target
        setForm(prev => ({ ...prev, [name]: value }))
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }))
        }
    }

    const validate = () => {
        const next = {}

        if (!form.name.trim()) next.name = 'Name is required'
        if (!form.email.trim()) next.email = 'Email is required'
        else if (!form.email.includes('@')) next.email = 'Please enter a valid email'

        if (!form.password) next.password = 'Password is required'
        else if (form.password.length < 8) next.password = 'Password must be at least 8 characters'

        if (form.password !== form.confirmPassword) next.confirmPassword = 'Passwords do not match'

        return next
    }

    const onSubmit = (e) => {
        e.preventDefault()
        const next = validate()

        if (Object.keys(next).length) {
            setErrors(next)
            return
        }

        onSignupComplete({
            admin: {
                name: form.name,
                email: form.email
            },
            organisationName: '',
            organisationLogo: null,
            logoPreview: null,
            participants: []
        })
    }

    return (
        <div className="signup-container container-fluid d-flex flex-column align-items-center justify-content-center py-4 py-md-5 bg-dark-custom min-vh-100">
            <div className="container mb-4 d-flex justify-content-between align-items-center">
                <button className="btn btn-link text-secondary-custom text-decoration-none d-inline-flex align-items-center fw-bold transition" onClick={onBackToHome}>
                    <i className="fa-solid fa-chevron-left me-2"></i> Back to Home
                </button>
                <button className="btn btn-outline-light btn-sm rounded-pill fw-bold" onClick={onGoToLogin}>
                    <i className="fa-solid fa-right-to-bracket me-2"></i> Login
                </button>
            </div>

            <div className="signup-box card bg-card-custom border-glass shadow-lg p-4 p-md-5 rounded-4 animate-fade-in mx-auto" style={{ maxWidth: '620px', width: '90%' }}>
                <div className="text-center mb-5">
                    <div className="bg-primary bg-opacity-10 p-3 rounded-circle d-inline-block mb-3">
                        <i className="fa-solid fa-user-plus fs-2 text-primary"></i>
                    </div>
                    <h1 className="h3 fw-bold mb-2 text-white">Create Admin Account</h1>
                    <p className="text-secondary-custom small mb-0">Register once, then complete organisation setup inside the dashboard</p>
                </div>

                <form onSubmit={onSubmit}>
                    <div className="row g-3 g-md-4">
                        <div className="col-12">
                            <label htmlFor="name" className="text-dim-custom small fw-bold text-uppercase mb-2" style={{ fontSize: '10px' }}>Full Name</label>
                            <input
                                id="name"
                                name="name"
                                value={form.name}
                                onChange={onChange}
                                className={`form-control bg-dark-custom border-glass text-white py-3 px-4 rounded-3 ${errors.name ? 'is-invalid' : ''}`}
                                placeholder="Enter your full name"
                            />
                            {errors.name && <div className="invalid-feedback small ms-1">{errors.name}</div>}
                        </div>

                        <div className="col-12">
                            <label htmlFor="email" className="text-dim-custom small fw-bold text-uppercase mb-2" style={{ fontSize: '10px' }}>Email Address</label>
                            <input
                                id="email"
                                name="email"
                                value={form.email}
                                onChange={onChange}
                                className={`form-control bg-dark-custom border-glass text-white py-3 px-4 rounded-3 ${errors.email ? 'is-invalid' : ''}`}
                                placeholder="admin@company.com"
                            />
                            {errors.email && <div className="invalid-feedback small ms-1">{errors.email}</div>}
                        </div>

                        <div className="col-md-6">
                            <label htmlFor="password" className="text-dim-custom small fw-bold text-uppercase mb-2" style={{ fontSize: '10px' }}>Password</label>
                            <input
                                id="password"
                                name="password"
                                type="password"
                                value={form.password}
                                onChange={onChange}
                                className={`form-control bg-dark-custom border-glass text-white py-3 px-4 rounded-3 ${errors.password ? 'is-invalid' : ''}`}
                                placeholder="••••••••"
                            />
                            {errors.password && <div className="invalid-feedback small ms-1">{errors.password}</div>}
                        </div>

                        <div className="col-md-6">
                            <label htmlFor="confirmPassword" className="text-dim-custom small fw-bold text-uppercase mb-2" style={{ fontSize: '10px' }}>Confirm</label>
                            <input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                value={form.confirmPassword}
                                onChange={onChange}
                                className={`form-control bg-dark-custom border-glass text-white py-3 px-4 rounded-3 ${errors.confirmPassword ? 'is-invalid' : ''}`}
                                placeholder="••••••••"
                            />
                            {errors.confirmPassword && <div className="invalid-feedback small ms-1">{errors.confirmPassword}</div>}
                        </div>

                        <div className="col-12 mt-4">
                            <button type="submit" className="btn btn-primary btn-lg w-100 py-3 rounded-pill shadow-lg fw-bold transition">
                                <i className="fa-solid fa-circle-check me-2"></i> Create Account
                            </button>
                        </div>
                    </div>
                </form>

                <div className="signup-info mt-4 p-3 rounded-4 bg-dark-custom border border-glass text-center transition">
                    <p className="small text-secondary-custom mb-0">
                        <i className="fa-solid fa-building text-primary me-2"></i> Organisation setup happens inside the dashboard as a card.
                    </p>
                </div>
            </div>
        </div>
    )
}
