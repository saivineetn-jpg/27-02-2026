import { useState, useEffect } from 'react'
import '../styles/RoundSetup.css'

export default function RoundSetup({ roundId, organisation, onCompleteRound, onBack }) {
    const [step, setStep] = useState(1)
    const [roundConfig, setRoundConfig] = useState({
        game: null,
        type: null,
        participants: [],
        invitationTemplate: 'default'
    })
    
    // Modal states
    const [showEditModal, setShowEditModal] = useState(false)
    const [showCreateModal, setShowCreateModal] = useState(false)
    const [editingGame, setEditingGame] = useState(null)
    const [newGameForm, setNewGameForm] = useState({ id: '', name: '', description: '' })
    
    // Custom invitation state
    const [showCustomInviteModal, setShowCustomInviteModal] = useState(false)
    const [customInvitations, setCustomInvitations] = useState([])
    const [customInviteForm, setCustomInviteForm] = useState({
        id: '',
        name: '',
        icon: '✉️',
        subject: '',
        body: '',
        footer: ''
    })

    // Static demo participants (used when organisation has no participants)
    const defaultParticipants = [
        { name: 'Alice Johnson', email: 'alice@company.com' },
        { name: 'Bob Smith', email: 'bob@company.com' },
        { name: 'Carol White', email: 'carol@company.com' },
        { name: 'David Brown', email: 'david@company.com' },
        { name: 'Eve Davis', email: 'eve@company.com' }
    ]

    // Source of participants: real org data if available, otherwise static list
    const sourceParticipants =
        organisation?.participants && organisation.participants.length > 0
            ? organisation.participants.map(p => ({
                name: p.name || p.email?.split('@')[0] || 'Participant',
                email: p.email
            }))
            : defaultParticipants

    // For Round 1, auto-select all participants by default
    useEffect(() => {
        if (
            roundId === 1 &&
            sourceParticipants.length &&
            roundConfig.participants.length === 0
        ) {
            setRoundConfig(prev => ({
                ...prev,
                participants: sourceParticipants.map(p => p.email)
            }))
        }
    }, [roundId, sourceParticipants, roundConfig.participants.length])

    const [games, setGames] = useState([
        { id: 'quiz', name: 'Quiz', description: 'Traditional question-based quiz' },
        { id: 'puzzle', name: 'Puzzle', description: 'Logic and puzzle challenges' },
        { id: 'code', name: 'Code Challenge', description: 'Programming challenges' }
    ])

    const tiers = ['Easy', 'Medium', 'Hard']

    const gameTypes = {
        quiz: ['Self-Paced', 'Townhall (Live)'],
        puzzle: ['Individual', 'Team Based'],
        code: ['Timed', 'Untimed']
    }

    const handleGameSelect = (gameId) => {
        setRoundConfig(prev => ({ ...prev, game: gameId, type: null }))
    }
    
    const handleEditGame = (game) => {
        setEditingGame({ ...game })
        setShowEditModal(true)
    }
    
    const handleSaveEdit = () => {
        setGames(prevGames => prevGames.map(g => 
            g.id === editingGame.id ? editingGame : g
        ))
        setShowEditModal(false)
        setEditingGame(null)
    }
    
    const handleCreateGame = () => {
        if (!newGameForm.id || !newGameForm.name || !newGameForm.description) {
            alert('Please fill in all fields')
            return
        }
        
        const gameExists = games.some(g => g.id === newGameForm.id)
        if (gameExists) {
            alert('A game with this ID already exists')
            return
        }
        
        setGames(prev => [...prev, { ...newGameForm }])
        setShowCreateModal(false)
        setNewGameForm({ id: '', name: '', description: '' })
    }
    
    const handleCreateCustomInvite = () => {
        if (!customInviteForm.id || !customInviteForm.name || !customInviteForm.subject || !customInviteForm.body) {
            alert('Please fill in all required fields')
            return
        }
        
        const inviteExists = customInvitations.some(inv => inv.id === customInviteForm.id)
        if (inviteExists) {
            alert('A custom invitation with this ID already exists')
            return
        }
        
        setCustomInvitations(prev => [...prev, { ...customInviteForm }])
        setRoundConfig(prev => ({ ...prev, invitationTemplate: customInviteForm.id }))
        setShowCustomInviteModal(false)
        setCustomInviteForm({ id: '', name: '', icon: '✉️', subject: '', body: '', footer: '' })
    }

    const handleTierSelect = (tier) => {
        setRoundConfig(prev => ({ ...prev, tier }))
    }

    const handleTypeSelect = (type) => {
        setRoundConfig(prev => ({ ...prev, type }))
    }

    const toggleParticipant = (participant) => {
        setRoundConfig(prev => ({
            ...prev,
            participants: prev.participants.includes(participant)
                ? prev.participants.filter(p => p !== participant)
                : [...prev.participants, participant]
        }))
    }

    const handleNext = () => {
        if (step === 1 && !roundConfig.game) {
            alert('Please select a game')
            return
        }
        if (step === 2 && !roundConfig.type) {
            alert('Please select a game type')
            return
        }
        if (step === 3 && roundConfig.participants.length === 0) {
            alert('Please select at least one participant')
            return
        }

        if (step < 4) {
            setStep(step + 1)
        } else {
            // Send invitations and complete
            alert(`Round ${roundId} setup complete! Invitations will be sent to ${roundConfig.participants.length} participants.`)
            if (typeof onCompleteRound === 'function') {
                onCompleteRound(roundId)
            }
            if (typeof onBack === 'function') {
                onBack()
            }
        }
    }

    return (
        <div className="round-setup-container d-flex flex-column min-vh-100 bg-gradient-modern">
            <div className="setup-content-wrapper flex-grow-1 d-flex flex-column">
                {/* Header */}
                <header className="setup-header sticky-top bg-dark-modern border-bottom border-glass">
                    <div className="container-xl">
                        <div className="d-flex align-items-center gap-3">
                            {typeof onBack === 'function' && (
                                <button className="btn-back rounded-circle d-flex align-items-center justify-content-center" onClick={onBack}>
                                    <i className="bi bi-arrow-left"></i>
                                </button>
                            )}
                            <div>
                                <h1 className="h3 fw-bold mb-1 text-white">Round {roundId} Setup</h1>
                                <p className="text-secondary-custom small mb-0">Configure your round in simple steps</p>
                            </div>
                        </div>
                    </div>
                </header>

                {/* Progress Indicator */}
                <div className="progress-section bg-dark-modern border-bottom border-glass">
                    <div className="container-xl">
                        <div className="progress-track">
                            <div className="progress-line" style={{ width: `${((step - 1) / 3) * 100}%` }}></div>
                            <div className="progress-steps">
                                {[1, 2, 3, 4].map(s => (
                                    <div key={s} className={`progress-step ${step === s ? 'active' : step > s ? 'completed' : ''}`}>
                                        <div className="step-circle">
                                            {step > s ? <i className="bi bi-check-lg"></i> : s}
                                        </div>
                                        <span className="step-label d-none d-md-inline">{['Game', 'Type', 'Participants', 'Invitation'][s - 1]}</span>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Main Content */}
                <main className="setup-main">
                    <div className="container-xl">
                        <div className="setup-card bg-card-custom border-glass rounded-4">
                            {step === 1 && (
                                <div className="step-content animate-fade-in">
                                    <div className="mb-5">
                                        <h2 className="h3 fw-bold text-white mb-2">Step 1: Choose Game Format</h2>
                                        <p className="text-secondary-custom">Select the game format for Round {roundId}</p>
                                    </div>
                                    <div className="row g-4">
                                        {games.map(game => (
                                            <div key={game.id} className="col-md-3">
                                                <div
                                                    className={`game-card h-100 p-4 rounded-4 border-glass cursor-pointer transition position-relative ${roundConfig.game === game.id ? 'bg-primary bg-opacity-15 border-primary border-2' : 'bg-dark-custom hover-lift'}`}
                                                    onClick={() => handleGameSelect(game.id)}
                                                    style={{ borderWidth: roundConfig.game === game.id ? '2px' : '1px' }}
                                                >
                                                    {/* Edit Pencil Icon */}
                                                    <button 
                                                        className="btn btn-sm rounded-circle position-absolute top-0 end-0 m-2 d-flex align-items-center justify-content-center" 
                                                        style={{ 
                                                            width: '32px', 
                                                            height: '32px',
                                                            background: 'rgba(255,255,255,0.1)',
                                                            border: '1px solid rgba(255,255,255,0.2)',
                                                            zIndex: 10
                                                        }}
                                                        onClick={(e) => {
                                                            e.stopPropagation()
                                                            handleEditGame(game)
                                                        }}
                                                    >
                                                        <i className="bi bi-pencil text-white" style={{ fontSize: '14px' }}></i>
                                                    </button>
                                                    
                                                    <div className={`icon-container rounded-3 p-4 mb-4 d-inline-flex ${roundConfig.game === game.id ? 'bg-primary text-white' : 'bg-dark text-primary'}`}>
                                                        <i className={`bi ${game.id === 'quiz' ? 'bi-patch-question-fill' : game.id === 'puzzle' ? 'bi-puzzle-fill' : 'bi-code-square'} fs-2`}></i>
                                                    </div>
                                                    <h3 className="h5 fw-bold text-white mb-2">{game.name}</h3>
                                                    <p className="text-dim-custom small mb-0">{game.description}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    
                                    {/* Add New Game Format Button */}
                                    <div className="mt-4">
                                        <button 
                                            className="btn btn-outline-primary rounded-pill px-4 py-2 d-inline-flex align-items-center gap-2"
                                            onClick={() => setShowCreateModal(true)}
                                        >
                                            <i className="bi bi-plus-circle"></i>
                                            <span className="fw-bold">Add New Game Format</span>
                                        </button>
                                    </div>
                                </div>
                            )}

                            {step === 2 && (
                                <div className="step-content animate-fade-in">
                                    <div className="mb-5">
                                        <h2 className="h3 fw-bold text-white mb-2">Step 2: Choose Delivery Type</h2>
                                        <p className="text-secondary-custom">How should {roundConfig.game} be delivered?</p>
                                    </div>
                                    <div className="row g-4">
                                        {gameTypes[roundConfig.game]?.map(type => (
                                            <div key={type} className="col-md-6">
                                                <div
                                                    className={`type-card p-4 rounded-4 border-glass cursor-pointer transition ${roundConfig.type === type ? 'bg-primary bg-opacity-15 border-primary border-2' : 'bg-dark-custom hover-lift'}`}
                                                    onClick={() => handleTypeSelect(type)}
                                                    style={{ borderWidth: roundConfig.type === type ? '2px' : '1px' }}
                                                >
                                                    <div className="d-flex align-items-center justify-content-between">
                                                        <h3 className="h5 fw-bold text-white mb-0">{type}</h3>
                                                        {roundConfig.type === type && <i className="bi bi-check-circle-fill text-primary fs-4"></i>}
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {step === 3 && (
                                <div className="step-content animate-fade-in">
                                    <div className="mb-5">
                                        <h2 className="h3 fw-bold text-white mb-2">Step 3: Select Participants</h2>
                                        <p className="text-secondary-custom">
                                            {roundId === 1
                                                ? `All ${sourceParticipants.length} registered participants will start in Round 1`
                                                : 'Choose participants for this round'}
                                        </p>
                                    </div>
                                    <div className="participants-list bg-dark-custom rounded-4 border-glass overflow-hidden">
                                        <div className="list-header bg-darker  d-flex justify-content-between">
                                            <span className="text-white fw-bold"><i className="bi bi-people-fill me-2"></i>{sourceParticipants.length} Total</span>
                                            <span className="badge bg-primary text-white">{roundConfig.participants.length} Selected</span>
                                        </div>
                                        <div className="participants-scroll" style={{ maxHeight: '450px', overflowY: 'auto' }}>
                                            {sourceParticipants.map((participant, idx) => (
                                                <label key={idx} className={`participant-item d-flex align-items-center px-4 cursor-pointer transition-all ${roundConfig.participants.includes(participant.email) ? 'bg-primary bg-opacity-10' : ''}`}>
                                                    <input
                                                        type="checkbox"
                                                        className="form-check-input me-3 mt-0"
                                                        checked={roundConfig.participants.includes(participant.email)}
                                                        onChange={() => toggleParticipant(participant.email)}
                                                    />
                                                    <div className="flex-grow-1">
                                                        <div className="fw-bold text-white">{participant.name}</div>
                                                        <div className="small text-dim-custom">{participant.email}</div>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>
                            )}

                            {step === 4 && (
                                <div className="step-content animate-fade-in">
                                    <div className="mb-5">
                                        <h2 className="h3 fw-bold text-white mb-2">Step 4: Invitation Template</h2>
                                        <p className="text-secondary-custom">Default invitation template or create your own</p>
                                    </div>
                                    
                                    {/* Default Template Section */}
                                    <div className="mb-4">
                                        <div className="d-flex justify-content-between align-items-center mb-3">
                                            <h5 className="fw-bold text-white mb-0">
                                                {roundConfig.invitationTemplate === 'default' ? 'Default Template' : customInvitations.find(ci => ci.id === roundConfig.invitationTemplate)?.name || 'Template'}
                                            </h5>
                                            
                                            {/* Custom Templates Selector */}
                                            {customInvitations.length > 0 && (
                                                <div className="d-flex gap-2 align-items-center">
                                                    {customInvitations.map(template => (
                                                        <button
                                                            key={template.id}
                                                            type="button"
                                                            className={`btn btn-sm px-3 py-2 rounded-pill transition ${
                                                                roundConfig.invitationTemplate === template.id
                                                                    ? 'btn-success text-white'
                                                                    : 'btn-outline-secondary text-white hover-lift'
                                                            }`}
                                                            onClick={() => setRoundConfig(prev => ({ ...prev, invitationTemplate: template.id }))}
                                                        >
                                                            <span className="me-1">{template.icon}</span>
                                                            {template.name}
                                                        </button>
                                                    ))}
                                                    <button
                                                        type="button"
                                                        className={`btn btn-sm px-3 py-2 rounded-pill transition ${
                                                            roundConfig.invitationTemplate === 'default'
                                                                ? 'btn-primary text-white'
                                                                : 'btn-outline-secondary text-white hover-lift'
                                                        }`}
                                                        onClick={() => setRoundConfig(prev => ({ ...prev, invitationTemplate: 'default' }))}
                                                    >
                                                        Default
                                                    </button>
                                                </div>
                                            )}
                                            
                                            {/* Add Custom Button */}
                                            <button
                                                type="button"
                                                className="btn btn-outline-primary rounded-pill px-4 py-2 d-flex align-items-center gap-2"
                                                onClick={() => setShowCustomInviteModal(true)}
                                            >
                                                <i className="bi bi-plus-circle"></i>
                                                <span className="fw-bold">Add Custom</span>
                                            </button>
                                        </div>
                                        
                                        {/* Template Preview */}
                                        <div className="invitation-preview p-4 rounded-4 bg-dark-custom border border-glass">
                                            {(() => {
                                                const customInvite = customInvitations.find(ci => ci.id === roundConfig.invitationTemplate)
                                                
                                                if (customInvite) {
                                                    return (
                                                        <div className="text-white">
                                                            <p className="mb-2 fw-bold">{customInvite.subject}</p>
                                                            <div className="mb-3" style={{ whiteSpace: 'pre-wrap' }}>{customInvite.body}</div>
                                                            {customInvite.footer && (
                                                                <p className="mt-3" style={{ whiteSpace: 'pre-wrap' }}>{customInvite.footer}</p>
                                                            )}
                                                        </div>
                                                    )
                                                }
                                                
                                                // Default template - always show this if no custom template is selected
                                                return (
                                                    <div className="text-white">
                                                        <p className="mb-2">Hey there! 👋</p>
                                                        <p className="mb-3">We're throwing an awesome tournament and we'd love to have you join us! It's going to be fun, competitive, and a great way to test your skills.</p>
                                                        <p className="mb-3"><strong>Quick Info:</strong></p>
                                                        <ul className="mb-3">
                                                            <li>🗓️ When: Coming soon</li>
                                                            <li>🎮 What: Tournament Competition</li>
                                                            <li>⚡ Vibe: Casual & Fun</li>
                                                        </ul>
                                                        <p className="mb-0">See you there!<br/>The Team</p>
                                                    </div>
                                                )
                                            })()}
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </main>

                {/* Action Buttons */}
                <footer className="setup-footer bg-dark-modern border-top border-glass ">
                    <div className="container-xl">
                        <div className="d-flex gap-2">
                            <button
                                className="btn btn-outline-secondary btn-lg px-5 rounded-pill fw-bold flex-grow-1 flex-md-grow-0"
                                onClick={() => (step > 1 ? setStep(step - 1) : (typeof onBack === 'function' ? onBack() : null))}
                            >
                                <i className="bi bi-arrow-left me-2"></i>
                                {step === 1 ? 'Cancel' : 'Back'}
                            </button>
                            <button
                                className={`btn btn-lg px-5 rounded-pill fw-bold flex-grow-1 flex-md-grow-0 shadow-lg transition ${step === 4 ? 'btn-success' : 'btn-primary'}`}
                                onClick={handleNext}
                            >
                                {step === 4 ? '✓ Complete' : 'Next Step'}
                                {step < 4 && <i className="bi bi-arrow-right ms-2"></i>}
                            </button>
                        </div>
                    </div>
                </footer>
            </div>
            
            {/* Edit Game Modal */}
            {showEditModal && editingGame && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }} onClick={() => setShowEditModal(false)}>
                    <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-content bg-card-custom border-glass">
                            <div className="modal-header border-glass">
                                <h5 className="modal-title text-white fw-bold">
                                    <i className="bi bi-pencil-square me-2"></i>Edit Game Format
                                </h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setShowEditModal(false)}></button>
                            </div>
                            <div className="modal-body">
                                <div className="mb-3">
                                    <label className="form-label text-white fw-bold">Game ID</label>
                                    <input 
                                        type="text" 
                                        className="form-control bg-dark-custom text-white border-glass" 
                                        value={editingGame.id}
                                        disabled
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label text-white fw-bold">Game Name</label>
                                    <input 
                                        type="text" 
                                        className="form-control bg-dark-custom text-white border-glass" 
                                        value={editingGame.name}
                                        onChange={(e) => setEditingGame({...editingGame, name: e.target.value})}
                                        placeholder="Enter game name"
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label text-white fw-bold">Description</label>
                                    <textarea 
                                        className="form-control bg-dark-custom text-white border-glass" 
                                        rows="3"
                                        value={editingGame.description}
                                        onChange={(e) => setEditingGame({...editingGame, description: e.target.value})}
                                        placeholder="Enter game description"
                                    ></textarea>
                                </div>
                            </div>
                            <div className="modal-footer border-glass">
                                <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={() => setShowEditModal(false)}>Cancel</button>
                                <button type="button" className="btn btn-primary rounded-pill px-4" onClick={handleSaveEdit}>
                                    <i className="bi bi-check-lg me-2"></i>Save Changes
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Create New Game Modal */}
            {showCreateModal && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }} onClick={() => setShowCreateModal(false)}>
                    <div className="modal-dialog modal-dialog-centered" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-content bg-card-custom border-glass">
                            <div className="modal-header border-glass">
                                <h5 className="modal-title text-white fw-bold">
                                    <i className="bi bi-plus-circle me-2"></i>Create New Game Format
                                </h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setShowCreateModal(false)}></button>
                            </div>
                            <div className="modal-body">
                                <div className="mb-3">
                                    <label className="form-label text-white fw-bold">Game ID <span className="text-danger">*</span></label>
                                    <input 
                                        type="text" 
                                        className="form-control bg-dark-custom text-white border-glass" 
                                        value={newGameForm.id}
                                        onChange={(e) => setNewGameForm({...newGameForm, id: e.target.value})}
                                        placeholder="e.g., trivia, riddle, etc."
                                    />
                                    <small className="text-secondary-custom">Unique identifier (lowercase, no spaces)</small>
                                </div>
                                <div className="mb-3">
                                    <label className="form-label text-white fw-bold">Game Name <span className="text-danger">*</span></label>
                                    <input 
                                        type="text" 
                                        className="form-control bg-dark-custom text-white border-glass" 
                                        value={newGameForm.name}
                                        onChange={(e) => setNewGameForm({...newGameForm, name: e.target.value})}
                                        placeholder="Enter game name"
                                    />
                                </div>
                                <div className="mb-3">
                                    <label className="form-label text-white fw-bold">Description <span className="text-danger">*</span></label>
                                    <textarea 
                                        className="form-control bg-dark-custom text-white border-glass" 
                                        rows="3"
                                        value={newGameForm.description}
                                        onChange={(e) => setNewGameForm({...newGameForm, description: e.target.value})}
                                        placeholder="Describe what this game format is about"
                                    ></textarea>
                                </div>
                            </div>
                            <div className="modal-footer border-glass">
                                <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={() => {
                                    setShowCreateModal(false)
                                    setNewGameForm({ id: '', name: '', description: '' })
                                }}>Cancel</button>
                                <button type="button" className="btn btn-success rounded-pill px-4" onClick={handleCreateGame}>
                                    <i className="bi bi-plus-lg me-2"></i>Create Game
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
            
            {/* Create Custom Invitation Modal */}
            {showCustomInviteModal && (
                <div className="modal show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.7)' }} onClick={() => setShowCustomInviteModal(false)}>
                    <div className="modal-dialog modal-dialog-centered modal-lg" onClick={(e) => e.stopPropagation()}>
                        <div className="modal-content bg-card-custom border-glass">
                            <div className="modal-header border-glass">
                                <h5 className="modal-title text-white fw-bold">
                                    <i className="bi bi-envelope-plus me-2"></i>Create Custom Invitation
                                </h5>
                                <button type="button" className="btn-close btn-close-white" onClick={() => setShowCustomInviteModal(false)}></button>
                            </div>
                            <div className="modal-body">
                                <div className="row">
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label text-white fw-bold">Template ID <span className="text-danger">*</span></label>
                                        <input 
                                            type="text" 
                                            className="form-control bg-dark-custom text-white border-glass" 
                                            value={customInviteForm.id}
                                            onChange={(e) => setCustomInviteForm({...customInviteForm, id: e.target.value})}
                                            placeholder="e.g., corporate, friendly, etc."
                                        />
                                        <small className="text-secondary-custom">Unique identifier (lowercase, no spaces)</small>
                                    </div>
                                    <div className="col-md-6 mb-3">
                                        <label className="form-label text-white fw-bold">Template Name <span className="text-danger">*</span></label>
                                        <input 
                                            type="text" 
                                            className="form-control bg-dark-custom text-white border-glass" 
                                            value={customInviteForm.name}
                                            onChange={(e) => setCustomInviteForm({...customInviteForm, name: e.target.value})}
                                            placeholder="Display name for this template"
                                        />
                                    </div>
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label text-white fw-bold">Icon (Emoji)</label>
                                    <input 
                                        type="text" 
                                        className="form-control bg-dark-custom text-white border-glass" 
                                        value={customInviteForm.icon}
                                        onChange={(e) => setCustomInviteForm({...customInviteForm, icon: e.target.value})}
                                        placeholder="📧 ✉️ 🎯 etc."
                                        maxLength="2"
                                    />
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label text-white fw-bold">Email Subject <span className="text-danger">*</span></label>
                                    <input 
                                        type="text" 
                                        className="form-control bg-dark-custom text-white border-glass" 
                                        value={customInviteForm.subject}
                                        onChange={(e) => setCustomInviteForm({...customInviteForm, subject: e.target.value})}
                                        placeholder="Invitation subject line"
                                    />
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label text-white fw-bold">Invitation Body <span className="text-danger">*</span></label>
                                    <textarea 
                                        className="form-control bg-dark-custom text-white border-glass" 
                                        rows="6"
                                        value={customInviteForm.body}
                                        onChange={(e) => setCustomInviteForm({...customInviteForm, body: e.target.value})}
                                        placeholder="Main invitation message..."
                                    ></textarea>
                                    <small className="text-secondary-custom">This is the main content of your invitation</small>
                                </div>
                                
                                <div className="mb-3">
                                    <label className="form-label text-white fw-bold">Footer/Signature</label>
                                    <textarea 
                                        className="form-control bg-dark-custom text-white border-glass" 
                                        rows="3"
                                        value={customInviteForm.footer}
                                        onChange={(e) => setCustomInviteForm({...customInviteForm, footer: e.target.value})}
                                        placeholder="Best regards,\nYour Team"
                                    ></textarea>
                                </div>
                                
                                {/* Live Preview */}
                                <div className="mt-4 pt-3 border-top border-secondary">
                                    <h6 className="text-white fw-bold mb-2">Live Preview</h6>
                                    <div className="p-3 rounded-3 bg-dark-custom border border-glass text-white">
                                        {customInviteForm.subject && <p className="fw-bold mb-2">{customInviteForm.subject}</p>}
                                        {customInviteForm.body && <div className="mb-2" style={{ whiteSpace: 'pre-wrap' }}>{customInviteForm.body}</div>}
                                        {customInviteForm.footer && <div className="mt-3 text-secondary-custom" style={{ whiteSpace: 'pre-wrap' }}>{customInviteForm.footer}</div>}
                                        {!customInviteForm.subject && !customInviteForm.body && (
                                            <p className="text-secondary-custom mb-0">Preview will appear as you type...</p>
                                        )}
                                    </div>
                                </div>
                            </div>
                            <div className="modal-footer border-glass">
                                <button type="button" className="btn btn-secondary rounded-pill px-4" onClick={() => {
                                    setShowCustomInviteModal(false)
                                    setCustomInviteForm({ id: '', name: '', icon: '✉️', subject: '', body: '', footer: '' })
                                }}>Cancel</button>
                                <button type="button" className="btn btn-success rounded-pill px-4" onClick={handleCreateCustomInvite}>
                                    <i className="bi bi-check-lg me-2"></i>Create Template
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    )
}
