import { useState } from 'react'
import '../styles/OrganisationSetupModal.css'

export default function OrganisationSetupModal({ organisation, onClose, onSave, embedded = false }) {
    const [activeTab, setActiveTab] = useState('details')
    const [orgDetails, setOrgDetails] = useState({
        name: organisation?.organisationName || '',
        logo: organisation?.organisationLogo || null,
        logoPreview: organisation?.logoPreview || null,
        template: organisation?.template || 'Professional'
    })
    const [participants, setParticipants] = useState(organisation?.participants || [])
    const [newParticipant, setNewParticipant] = useState({
        email: '',
        organisation: '',
        department: '',
        designation: '',
        expertiseSubjects: '',
        location: '',
    })

    const handleOrgDetailsChange = (e) => {
        const { name, value } = e.target
        setOrgDetails(prev => ({ ...prev, [name]: value }))
    }

    const handleLogoUpload = (e) => {
        const file = e.target.files[0]
        if (file) {
            const reader = new FileReader()
            reader.onload = (event) => {
                setOrgDetails(prev => ({
                    ...prev,
                    logo: file,
                    logoPreview: event.target.result
                }))
            }
            reader.readAsDataURL(file)
        }
    }

    const handleParticipantChange = (e) => {
        const { name, value } = e.target
        setNewParticipant(prev => ({ ...prev, [name]: value }))
    }

    const handleCSVUpload = (e) => {
        const file = e.target.files[0]
        if (file) {
            const reader = new FileReader()
            reader.onload = (event) => {
                const lines = event.target.result.split('\n').filter(line => line.trim())
                const uploadedParticipants = lines.map(line => {
                    const parts = line.split(',').map(v => v.trim())
                    const [email, orgOrDept, deptOrDesig, desigOrLoc, maybeExpertise, maybeLocation] = parts

                    if (parts.length >= 6) {
                        return {
                            email: email || '',
                            organisation: orgOrDept || '',
                            department: deptOrDesig || '',
                            designation: desigOrLoc || '',
                            expertiseSubjects: maybeExpertise || '',
                            location: maybeLocation || ''
                        }
                    }

                    return {
                        email: email || '',
                        organisation: '',
                        department: orgOrDept || '',
                        designation: deptOrDesig || '',
                        expertiseSubjects: '',
                        location: desigOrLoc || ''
                    }
                })
                setParticipants(prev => [...prev, ...uploadedParticipants])
            }
            reader.readAsText(file)
        }
    }

    const addParticipant = () => {
        if (newParticipant.email) {
            setParticipants(prev => [...prev, newParticipant])
            setNewParticipant({
                email: '',
                organisation: '',
                department: '',
                designation: '',
                expertiseSubjects: '',
                location: '',
            })
        }
    }

    const removeParticipant = (index) => {
        setParticipants(prev => prev.filter((_, i) => i !== index))
    }

    const handleSave = () => {
        if (!orgDetails.name) {
            alert('Please enter organisation name')
            return
        }

        if (participants.length === 0) {
            alert('Please add at least one participant')
            return
        }

        const savedData = {
            organisationName: orgDetails.name,
            organisationLogo: orgDetails.logo,
            logoPreview: orgDetails.logoPreview,
            template: orgDetails.template,
            participants: participants
        }

        onSave(savedData)
    }

    return (
        <div className={embedded ? 'org-modal-embedded' : 'org-modal-overlay'}>
            <div className={embedded ? 'org-modal-content-embedded' : 'org-modal-content'}>
                {/* Modal Header */}
                <div className="modal-header">
                    <div className="header-content">
                        <div className="header-icon">
                            <i className="fa-thin fa-building"></i>
                        </div>
                        <div className="header-text">
                            <h2>Organisation Setup</h2>
                            <p>Configure your teams and branding</p>
                        </div>
                    </div>
                    {!embedded && (
                        <button className="close-btn" onClick={onClose}>
                            <i className="fa-thin fa-xmark"></i>
                        </button>
                    )}
                </div>

                {/* Tabs */}
                <div className="modal-tabs">
                    <button
                        className={`tab-btn ${activeTab === 'details' ? 'active' : ''}`}
                        onClick={() => setActiveTab('details')}
                    >
                        <i className="fa-thin fa-circle-info"></i>
                        <span>Details</span>
                    </button>
                    <button
                        className={`tab-btn ${activeTab === 'participants' ? 'active' : ''}`}
                        onClick={() => setActiveTab('participants')}
                    >
                        <i className="fa-thin fa-users"></i>
                        <span>Participants</span>
                        <span className="tab-badge">{participants.length}</span>
                    </button>
                </div>

                {/* Modal Body */}
                <div className="modal-body">
                    {activeTab === 'details' ? (
                        <div className="org-details">
                            <h3>Organisation Information</h3>

                            <div className="form-row">
                                <div className="form-group">
                                    <label>Organisation Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={orgDetails.name}
                                        onChange={handleOrgDetailsChange}
                                        placeholder="e.g., Tech Division"
                                    />
                                </div>

                                <div className="form-group">
                                    <label>Branding Theme</label>
                                    <select
                                        name="template"
                                        value={orgDetails.template}
                                        onChange={handleOrgDetailsChange}
                                    >
                                        <option value="Professional">Professional</option>
                                        <option value="Modern">Modern</option>
                                        <option value="Creative">Creative</option>
                                        <option value="Corporate">Corporate</option>
                                    </select>
                                </div>
                            </div>

                            <div className="form-group">
                                <label>Organisation Logo</label>
                                <div className="logo-upload">
                                    {orgDetails.logoPreview ? (
                                        <div className="logo-preview">
                                            <img src={orgDetails.logoPreview} alt="Logo" />
                                            <button
                                                className="remove-logo"
                                                onClick={() => setOrgDetails(prev => ({ ...prev, logo: null, logoPreview: null }))}
                                            >
                                                <i className="fa-thin fa-trash"></i>
                                            </button>
                                        </div>
                                    ) : (
                                        <div className="logo-upload-placeholder">
                                            <i className="fa-thin fa-cloud-arrow-up"></i>
                                            <p>Drag and drop or click to upload</p>
                                            <input
                                                type="file"
                                                id="orgLogo"
                                                accept="image/*"
                                                onChange={handleLogoUpload}
                                            />
                                            <label htmlFor="orgLogo" className="upload-btn">
                                                Browse Files
                                            </label>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    ) : (
                        <div className="participants-section">
                            <div className="participants-layout">
                                {/* Side Panel */}
                                <div className="side-panel">
                                    <h4>Quick Import</h4>
                                    <p>Upload CSV or add manually</p>
                                    
                                    <div className="csv-upload">
                                        <i className="fa-thin fa-file-spreadsheet"></i>
                                        <p>CSV: Email, Organisation, Department, Designation, Expertise, Location</p>
                                        <input
                                            type="file"
                                            id="csvFile"
                                            accept=".csv,.txt"
                                            onChange={handleCSVUpload}
                                        />
                                        <label htmlFor="csvFile" className="csv-upload-btn">
                                            Upload CSV
                                        </label>
                                    </div>

                                    <div className="divider">
                                        <span>OR ADD MANUALLY</span>
                                    </div>

                                    <div className="manual-form">
                                        <div className="form-group">
                                            <label>Email Address *</label>
                                            <input
                                                type="email"
                                                name="email"
                                                value={newParticipant.email}
                                                onChange={handleParticipantChange}
                                                placeholder="user@company.com"
                                            />
                                        </div>
                                        
                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Organisation</label>
                                                <input
                                                    type="text"
                                                    name="organisation"
                                                    value={newParticipant.organisation}
                                                    onChange={handleParticipantChange}
                                                    placeholder="e.g., ZdotApps"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Department</label>
                                                <input
                                                    type="text"
                                                    name="department"
                                                    value={newParticipant.department}
                                                    onChange={handleParticipantChange}
                                                    placeholder="e.g., Engineering"
                                                />
                                            </div>
                                        </div>

                                        <div className="form-row">
                                            <div className="form-group">
                                                <label>Designation</label>
                                                <input
                                                    type="text"
                                                    name="designation"
                                                    value={newParticipant.designation}
                                                    onChange={handleParticipantChange}
                                                    placeholder="e.g., Coach"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Expertise Subjects</label>
                                                <input
                                                    type="text"
                                                    name="expertiseSubjects"
                                                    value={newParticipant.expertiseSubjects}
                                                    onChange={handleParticipantChange}
                                                    placeholder="e.g., Math, Physics"
                                                />
                                            </div>
                                        </div>

                                        <div className="form-group">
                                            <label>Location</label>
                                            <input
                                                type="text"
                                                name="location"
                                                value={newParticipant.location}
                                                onChange={handleParticipantChange}
                                                placeholder="e.g., Hyderabad"
                                            />
                                        </div>

                                        <button className="add-btn" onClick={addParticipant}>
                                            <i className="fa-thin fa-user-plus"></i>
                                            Add Participant
                                        </button>
                                    </div>
                                </div>

                                {/* Registry Panel */}
                                <div className="registry-panel">
                                    <div className="registry-header">
                                        <h4>Registry</h4>
                                        <span className="participant-count">{participants.length} total</span>
                                    </div>
                                    
                                    <div className="participants-table">
                                        {participants.length > 0 ? (
                                            <div className="table-container">
                                                <table>
                                                    <thead>
                                                        <tr>
                                                            <th>Email</th>
                                                            <th>Org</th>
                                                            <th>Dept</th>
                                                            <th>Desig</th>
                                                            <th>Expertise</th>
                                                            <th>Location</th>
                                                            <th>Action</th>
                                                        </tr>
                                                    </thead>
                                                    <tbody>
                                                        {participants.map((participant, index) => (
                                                            <tr key={index}>
                                                                <td>{participant.email}</td>
                                                                <td>{participant.organisation || '-'}</td>
                                                                <td>{participant.department || '-'}</td>
                                                                <td>{participant.designation || '-'}</td>
                                                                <td>{participant.expertiseSubjects || '-'}</td>
                                                                <td>{participant.location || '-'}</td>
                                                                <td>
                                                                    <button
                                                                        className="delete-btn"
                                                                        onClick={() => removeParticipant(index)}
                                                                    >
                                                                        <i className="fa-thin fa-trash"></i>
                                                                    </button>
                                                                </td>
                                                            </tr>
                                                        ))}
                                                    </tbody>
                                                </table>
                                            </div>
                                        ) : (
                                            <div className="empty-state">
                                                <i className="fa-thin fa-users"></i>
                                                <p>No participants added yet</p>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}
                </div>

                {/* Modal Footer */}
                <div className="modal-footer">
                    <button className="cancel-btn" onClick={onClose}>
                        Cancel
                    </button>
                    <button className="save-btn" onClick={handleSave}>
                        <i className="fa-thin fa-check-circle"></i>
                        Save Changes
                    </button>
                </div>
            </div>
        </div>
    )
}