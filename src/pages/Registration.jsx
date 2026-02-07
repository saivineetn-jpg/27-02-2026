import { useState } from 'react'
import styles from '../styles/Registration.module.css'

export default function Registration({ onRegistrationComplete, onBack }) {
    const [adminData, setAdminData] = useState({
        adminName: '',
        adminEmail: '',
        adminPassword: '',
        adminConfirmPassword: ''
    })
    const [errors, setErrors] = useState({})

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setAdminData(prev => ({ ...prev, [name]: value }))
        if (errors[name]) {
            setErrors(prev => ({ ...prev, [name]: '' }))
        }
    }

    const validateForm = () => {
        const newErrors = {}

        if (!adminData.adminName.trim()) {
            newErrors.adminName = 'Name is required'
        }

        if (!adminData.adminEmail.trim()) {
            newErrors.adminEmail = 'Email is required'
        } else if (!adminData.adminEmail.includes('@')) {
            newErrors.adminEmail = 'Please enter a valid email'
        }

        if (!adminData.adminPassword) {
            newErrors.adminPassword = 'Password is required'
        } else if (adminData.adminPassword.length < 8) {
            newErrors.adminPassword = 'Password must be at least 8 characters'
        }

        if (adminData.adminPassword !== adminData.adminConfirmPassword) {
            newErrors.adminConfirmPassword = 'Passwords do not match'
        }

        return newErrors
    }

    const handleRegister = (e) => {
        e.preventDefault()
        const newErrors = validateForm()

        if (Object.keys(newErrors).length > 0) {
            setErrors(newErrors)
            return
        }

        // Registration successful - pass admin data and empty organisation object
        const registrationData = {
            admin: {
                name: adminData.adminName,
                email: adminData.adminEmail
            },
            organisationName: '',
            organisationLogo: null,
            logoPreview: null,
            participants: []
        }

        onRegistrationComplete(registrationData)
    }

    return (
        <div className={`${styles['registration-container']} container-fluid d-flex flex-column align-items-center justify-content-center py-4 py-md-5 ${styles['bg-dark-custom']} min-vh-100`}>
            {/* Back Button */}
            <div className="container mb-4">
                <button className={`btn btn-link ${styles['text-secondary-custom']} text-decoration-none d-inline-flex align-items-center fw-bold transition`} onClick={onBack}>
                    <i className="fas fa-arrow-left me-2"></i> Back to Home
                </button>
            </div>

            <div className={`${styles['registration-box']} card ${styles['bg-card-custom']} ${styles['border-glass']} shadow-lg p-4 p-md-5 rounded-4 animate-fade-in mx-auto`} style={{ maxWidth: '600px', width: '90%' }}>
                {/* Header */}
                <div className={`${styles['registration-header']} text-center mb-5`}>
                    <div className="bg-primary bg-opacity-10 p-3 rounded-circle d-inline-block mb-3">
                        <i className="fas fa-user-shield fs-1 text-primary"></i>
                    </div>
                    <h1 className="h3 fw-bold mb-2 text-white">Host Registration</h1>
                    <p className={`${styles['text-secondary-custom']} small`}>Create your account to start hosting professional tournaments</p>
                </div>

                {/* Registration Form */}
                <form className={styles['registration-form']} onSubmit={handleRegister}>
                    <div className="row g-3 g-md-4">
                        {/* Admin Name */}
                        <div className="col-12">
                            <div className="form-group mb-1">
                                <label htmlFor="adminName" className={`${styles['text-dim-custom']} small fw-bold text-uppercase mb-2`} style={{ fontSize: '10px' }}>Full Name</label>
                                <input
                                    type="text"
                                    id="adminName"
                                    name="adminName"
                                    value={adminData.adminName}
                                    onChange={handleInputChange}
                                    className={`form-control ${styles['bg-dark-custom']} ${styles['border-glass']} text-white py-3 px-4 rounded-3 ${errors.adminName ? 'is-invalid' : ''}`}
                                    placeholder="Enter your full name"
                                />
                                {errors.adminName && <div className="invalid-feedback small ms-1">{errors.adminName}</div>}
                            </div>
                        </div>

                        {/* Admin Email */}
                        <div className="col-12">
                            <div className="form-group mb-1">
                                <label htmlFor="adminEmail" className={`${styles['text-dim-custom']} small fw-bold text-uppercase mb-2`} style={{ fontSize: '10px' }}>Email Address</label>
                                <input
                                    type="email"
                                    id="adminEmail"
                                    name="adminEmail"
                                    value={adminData.adminEmail}
                                    onChange={handleInputChange}
                                    className={`form-control ${styles['bg-dark-custom']} ${styles['border-glass']} text-white py-3 px-4 rounded-3 ${errors.adminEmail ? 'is-invalid' : ''}`}
                                    placeholder="admin@company.com"
                                />
                                {errors.adminEmail && <div className="invalid-feedback small ms-1">{errors.adminEmail}</div>}
                            </div>
                        </div>

                        {/* Password */}
                        <div className="col-md-6">
                            <div className="form-group mb-1">
                                <label htmlFor="adminPassword" className={`${styles['text-dim-custom']} small fw-bold text-uppercase mb-2`} style={{ fontSize: '10px' }}>Password</label>
                                <input
                                    type="password"
                                    id="adminPassword"
                                    name="adminPassword"
                                    value={adminData.adminPassword}
                                    onChange={handleInputChange}
                                    className={`form-control ${styles['bg-dark-custom']} ${styles['border-glass']} text-white py-3 px-4 rounded-3 ${errors.adminPassword ? 'is-invalid' : ''}`}
                                    placeholder="••••••••"
                                />
                                {errors.adminPassword && <div className="invalid-feedback small ms-1">{errors.adminPassword}</div>}
                            </div>
                        </div>

                        {/* Confirm Password */}
                        <div className="col-md-6">
                            <div className="form-group mb-1">
                                <label htmlFor="adminConfirmPassword" className={`${styles['text-dim-custom']} small fw-bold text-uppercase mb-2`} style={{ fontSize: '10px' }}>Confirm</label>
                                <input
                                    type="password"
                                    id="adminConfirmPassword"
                                    name="adminConfirmPassword"
                                    value={adminData.adminConfirmPassword}
                                    onChange={handleInputChange}
                                    className={`form-control ${styles['bg-dark-custom']} ${styles['border-glass']} text-white py-3 px-4 rounded-3 ${errors.adminConfirmPassword ? 'is-invalid' : ''}`}
                                    placeholder="••••••••"
                                />
                                {errors.adminConfirmPassword && <div className="invalid-feedback small ms-1">{errors.adminConfirmPassword}</div>}
                            </div>
                        </div>

                        {/* Submit Button */}
                        <div className="col-12 mt-4">
                            <button type="submit" className="btn btn-primary btn-lg w-100 py-3 rounded-pill shadow-lg fw-bold transition">
                                <i className="fas fa-user-plus me-2"></i> Create Account
                            </button>
                        </div>
                    </div>
                </form>

                {/* Info Text */}
                <div className={`${styles['registration-info']} mt-4 p-3 rounded-4 ${styles['bg-dark-custom']} border ${styles['border-glass']} text-center transition`}>
                    <p className={`small ${styles['text-secondary-custom']} mb-0`}>
                        <i className="fas fa-info-circle text-primary me-2"></i> Finalize tournament setup after registration.
                    </p>
                </div>
            </div>
        </div>
    )
}
