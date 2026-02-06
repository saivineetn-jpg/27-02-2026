import { useState } from 'react'
import '../styles/OrganisationSetup.css'

export default function OrganisationSetup({ data, onUpdate }) {
    const [localData, setLocalData] = useState(data)
    const [logoPreview, setLogoPreview] = useState(null)

    const handleInputChange = (e) => {
        const { name, value } = e.target
        setLocalData(prev => ({
            ...prev,
            [name]: value
        }))
    }

    const handleLogoUpload = (e) => {
        const file = e.target.files[0]
        if (file) {
            setLocalData(prev => ({
                ...prev,
                organisationLogo: file
            }))
            const reader = new FileReader()
            reader.onload = (e) => setLogoPreview(e.target.result)
            reader.readAsDataURL(file)
        }
    }

    const handleParticipantUpload = (e) => {
        const file = e.target.files[0]
        if (file) {
            const reader = new FileReader()
            reader.onload = (e) => {
                const emails = e.target.result.split('\n').filter(email => email.trim())
                setLocalData(prev => ({
                    ...prev,
                    participants: emails
                }))
            }
            reader.readAsText(file)
        }
    }

    const handleAddParticipant = (email) => {
        if (email && !localData.participants.includes(email)) {
            setLocalData(prev => ({
                ...prev,
                participants: [...prev.participants, email]
            }))
        }
    }

    const handleRemoveParticipant = (index) => {
        setLocalData(prev => ({
            ...prev,
            participants: prev.participants.filter((_, i) => i !== index)
        }))
    }

    const handleSave = () => {
        if (!localData.organisationName || !localData.adminEmail) {
            alert('Please fill in all required fields')
            return
        }
        onUpdate({
            organisationName: localData.organisationName,
            organisationLogo: localData.organisationLogo,
            adminEmail: localData.adminEmail,
            participants: localData.participants
        })
        alert('Organisation details saved!')
    }

    return (
        <div className="organisation-setup animate-fade-in">
            <h2 className="fw-bold mb-4 text-primary h4">1. Organisation Details</h2>

            <div className="row g-4">
                <div className="col-lg-8">
                    <div className="setup-section p-4 rounded-4 bg-dark-custom border-glass mb-4 shadow-sm">
                        <h3 className="h6 fw-bold text-uppercase text-dim-custom ls-wide mb-4">Identity & Admin</h3>
                        <div className="row g-3">
                            <div className="col-md-6">
                                <div className="form-group mb-0">
                                    <label htmlFor="organisationName" className="small fw-bold text-secondary-custom mb-2">Organisation Name *</label>
                                    <input
                                        type="text"
                                        id="organisationName"
                                        name="organisationName"
                                        value={localData.organisationName}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        placeholder="Enter organisation name"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="col-md-6">
                                <div className="form-group mb-0">
                                    <label htmlFor="adminEmail" className="small fw-bold text-secondary-custom mb-2">Super Admin Email *</label>
                                    <input
                                        type="email"
                                        id="adminEmail"
                                        name="adminEmail"
                                        value={localData.adminEmail}
                                        onChange={handleInputChange}
                                        className="form-control"
                                        placeholder="admin@organisation.com"
                                        required
                                    />
                                </div>
                            </div>
                            <div className="col-12 mt-4">
                                <label className="small fw-bold text-secondary-custom mb-2">Organisation Logo</label>
                                <div className="logo-upload-container d-flex align-items-center gap-4 p-3 rounded-3 border-glass bg-opacity-10 bg-white">
                                    <div className="logo-preview-box rounded-circle bg-dark-custom border-glass d-flex align-items-center justify-content-center overflow-hidden" style={{ width: '80px', height: '80px', minWidth: '80px' }}>
                                        {logoPreview ? (
                                            <img src={logoPreview} alt="Preview" className="w-100 h-100 object-fit-cover" />
                                        ) : (
                                            <i className="bi bi-image text-dim-custom fs-2"></i>
                                        )}
                                    </div>
                                    <div className="flex-grow-1">
                                        <p className="small text-secondary-custom mb-2">Upload your brand logo (Max 2MB)</p>
                                        <input
                                            type="file"
                                            id="organisationLogo"
                                            onChange={handleLogoUpload}
                                            accept="image/*"
                                            className="d-none"
                                        />
                                        <label htmlFor="organisationLogo" className="btn btn-sm btn-outline-primary rounded-pill px-3">
                                            {logoPreview ? 'Change Logo' : 'Choose File'}
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <div className="setup-section p-4 rounded-4 bg-dark-custom border-glass shadow-sm">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h3 className="h6 fw-bold text-uppercase text-dim-custom ls-wide mb-0">Participants</h3>
                            <button className="btn btn-sm btn-outline-light rounded-pill border-glass px-3 small">
                                <i className="bi bi-download me-2"></i> Template
                            </button>
                        </div>

                        <div className="file-upload-box p-4 rounded-4 border-dashed border-glass bg-opacity-5 bg-white text-center mb-4 transition shadow-hover">
                            <i className="bi bi-cloud-arrow-up fs-2 text-primary mb-2"></i>
                            <h4 className="h6 mb-2">Import Emails</h4>
                            <p className="small text-secondary-custom mb-3">Drag & drop your CSV or TXT file here</p>
                            <input
                                type="file"
                                id="participantFile"
                                onChange={handleParticipantUpload}
                                accept=".csv,.txt"
                                className="d-none"
                            />
                            <label htmlFor="participantFile" className="btn btn-primary btn-sm px-4 rounded-pill fw-bold">
                                Browse Files
                            </label>
                        </div>

                        <div className="participants-list">
                            <div className="d-flex justify-content-between align-items-center mb-3">
                                <span className="small fw-bold text-secondary-custom">Registered Participants</span>
                                <span className="badge bg-primary rounded-pill">{localData.participants.length}</span>
                            </div>

                            <div className="participants-scroll bg-dark-custom rounded-3 border-glass p-2" style={{ maxHeight: '200px', overflowY: 'auto' }}>
                                {localData.participants.length > 0 ? (
                                    <div className="participants-grid d-flex flex-wrap gap-2">
                                        {localData.participants.map((participant, index) => (
                                            <div key={index} className="participant-chip d-flex align-items-center gap-2 bg-card-custom border-glass py-1 px-3 rounded-pill">
                                                <span className="small text-white" style={{ fontSize: '11px' }}>{participant}</span>
                                                <button
                                                    className="btn btn-link p-0 text-danger"
                                                    onClick={() => handleRemoveParticipant(index)}
                                                >
                                                    <i className="bi bi-x-circle-fill"></i>
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                ) : (
                                    <div className="text-center py-4 text-dim-custom small italic">
                                        <i className="bi bi-people mb-2 d-block fs-4 opacity-50"></i>
                                        No participants added yet
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    <div className="setup-info-card p-4 rounded-4 bg-primary bg-opacity-10 border border-primary border-opacity-20 h-100">
                        <h4 className="h6 fw-bold text-primary mb-3">Quick Guide</h4>
                        <ul className="list-unstyled mb-0 d-flex flex-column gap-3">
                            <li className="d-flex gap-2">
                                <i className="bi bi-check2-circle text-primary"></i>
                                <p className="small text-secondary-custom mb-0">Use your legal organization name for the tournament.</p>
                            </li>
                            <li className="d-flex gap-2">
                                <i className="bi bi-check2-circle text-primary"></i>
                                <p className="small text-secondary-custom mb-0">Admin email will be used for all critical notifications.</p>
                            </li>
                            <li className="d-flex gap-2">
                                <i className="bi bi-check2-circle text-primary"></i>
                                <p className="small text-secondary-custom mb-0">Logo should be transparent PNG for best results.</p>
                            </li>
                            <li className="d-flex gap-2">
                                <i className="bi bi-check2-circle text-primary"></i>
                                <p className="small text-secondary-custom mb-0">Bulk import supports CSV and plain TXT files.</p>
                            </li>
                        </ul>
                        <div className="mt-5 pt-4 border-top border-primary border-opacity-20">
                            <button className="btn btn-primary w-100 py-3 rounded-pill fw-bold shadow-lg transition" onClick={handleSave}>
                                <i className="bi bi-save me-2"></i> Save Details
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
