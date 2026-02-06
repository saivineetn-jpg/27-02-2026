import { useState } from 'react'
import '../styles/RoundSetup.css'

export default function RoundOverview({ organisation, onBack, onOpenRound }) {
    const [rounds, setRounds] = useState([
        { id: 1, name: 'Round 1', title: 'Round 1 – Initial Phase', description: 'Choose game, tier, and type. All registered participants are included. Ideal for the opening of the tournament.' }
    ])
    const [tournamentName, setTournamentName] = useState('Uroki Quiz Tournament')
    const [numberOfRounds, setNumberOfRounds] = useState(1)
    const [showNameModal, setShowNameModal] = useState(false)
    const [showRoundsModal, setShowRoundsModal] = useState(false)
    const [tempTournamentName, setTempTournamentName] = useState('')
    const [tempNumberOfRounds, setTempNumberOfRounds] = useState(1)

    const handleAddRound = () => {
        const newRoundId = Math.max(...rounds.map(r => r.id), 0) + 1
        const newRound = {
            id: newRoundId,
            name: `Round ${newRoundId}`,
            title: `Round ${newRoundId}`,
            description: 'Configure this round with game settings and participant selection.'
        }
        setRounds([...rounds, newRound])
        setNumberOfRounds(numberOfRounds + 1)
    }

    const handleConfigureName = () => {
        setTempTournamentName(tournamentName)
        setShowNameModal(true)
    }

    const handleSaveTournamentName = () => {
        setTournamentName(tempTournamentName)
        setShowNameModal(false)
    }

    const handleSetRounds = () => {
        setTempNumberOfRounds(numberOfRounds)
        setShowRoundsModal(true)
    }

    const handleSaveNumberOfRounds = () => {
        if (!tempNumberOfRounds || tempNumberOfRounds === '') {
            // Note: toast.error removed as per request
            alert('Please enter a valid number of rounds')
            return
        }
        
        const numRounds = parseInt(tempNumberOfRounds)
        if (numRounds < 1 || numRounds > 10) {
            // Note: toast.error removed as per request
            alert('Number of rounds must be between 1 and 10')
            return
        }

        const newRounds = []
        for (let i = 1; i <= numRounds; i++) {
            newRounds.push({
                id: i,
                name: `Round ${i}`,
                title: `${tournamentName} - Round ${i} – ${i === 1 ? 'Initial Phase' : i === numRounds ? 'Final Round' : 'Elimination Round'}`,
                description: i === 1 
                    ? 'Choose game, tier, and type. All registered participants are included. Ideal for the opening of the tournament.'
                    : i === numRounds 
                        ? 'Final showdown between top performers. Winner takes all!'
                        : 'Competitive round for advancing participants. Top performers move forward.'
            })
        }
        setRounds(newRounds)
        setNumberOfRounds(numRounds)
        setShowRoundsModal(false)
        // Note: toast.success removed as per request
        alert(`${numRounds} round${numRounds > 1 ? 's' : ''} created successfully!`)
    }

    return (
        <>
            <div className="round-setup-container container-fluid py-4 py-md-5">
                <div className="setup-wrapper container">
                {/* Header */}
                <div className="setup-header mb-4 mb-md-5 p-3 p-md-4 rounded-4 shadow-sm bg-card-custom">
                    <div className="d-flex align-items-center">
                        {typeof onBack === 'function' && (
                            <button className="btn btn-outline-primary rounded-circle me-3 me-md-4 shadow-sm d-flex align-items-center justify-content-center" style={{ width: '40px', height: '40px', minWidth: '40px' }} onClick={onBack}>
                                <i className="bi bi-arrow-left fs-5"></i>
                            </button>
                        )}
                        <div>
                            <h1 className="fw-bold mb-1 h3 h1-md">{tournamentName}</h1>
                            <p className="text-secondary-custom mb-0 small">
                                Configure rounds for <strong>{organisation?.organisationName || 'your tournament'}</strong>
                            </p>
                        </div>
                    </div>
                </div>

                {/* Tournament Configuration Boxes */}
                <div className="setup-content p-3 p-md-5 rounded-4 shadow-lg border-glass bg-card-custom">
                    <div className="mb-4 mb-md-5">
                        <h2 className="fw-bold mb-3 h4 h2-md text-primary">Choose a round to configure</h2>
                        <p className="text-secondary-custom lead fs-6 fs-md-5">
                            Each round is a step in your tournament journey. Start with Round 1 for all
                            participants, then add more rounds for winners or selected participants.
                        </p>
                    </div>

                 
                    {/* Round cards */}
                    <div className="row g-3 g-md-4 mb-4 mb-md-5">
                        {rounds.map((round, index) => (
                            <div key={round.id} className="col-md-6">
                                <div
                                    className="option-card h-100 p-4 border-glass rounded-4 shadow-hover cursor-pointer bg-dark-custom transition"
                                    onClick={() => onOpenRound(round.id)}
                                >
                                    <div className="d-flex align-items-center mb-3">
                                        <div className="step-badge rounded-circle bg-info text-white d-flex align-items-center justify-content-center fw-bold me-3" style={{ width: '40px', height: '40px', minWidth: '40px' }}>
                                            {index + 1}
                                        </div>
                                        <div>
                                            <h3 className="h5 fw-bold mb-0">{round.title}</h3>
                                            <small className="text-primary fw-semibold">{tournamentName}</small>
                                        </div>
                                    </div>
                                    <p className="text-dim-custom small mb-0">
                                        {round.description}
                                    </p>
                                </div>
                            </div>
                        ))}

                        <div className="col-md-6">
                            <button
                                type="button"
                                className="add-round-btn h-100 p-4 border-glass rounded-4 shadow-hover cursor-pointer bg-dark-custom transition border-2 border-dashed d-flex flex-column align-items-center justify-content-center"
                                onClick={handleAddRound}
                                style={{ borderColor: 'rgba(100, 150, 255, 0.5)' }}
                            >
                                <i className="bi bi-plus-lg text-primary fs-3 mb-3"></i>
                                <h3 className="h5 fw-bold mb-2 text-white">Add More Rounds</h3>
                                <p className="text-dim-custom small mb-0 text-center">
                                    Create additional rounds for your tournament progression
                                </p>
                            </button>
                        </div>
                    </div>

                    <div className="alert alert-info border-glass bg-primary bg-opacity-10 text-info shadow-sm rounded-3 d-flex align-items-center mb-0" role="alert">
                        <i className="bi bi-info-circle-fill me-3 fs-4"></i>
                        <span className="small">You can revisit and adjust the configuration for each round at any time before matches are scheduled.</span>
                    </div>
                </div>
            </div>
        </div>

        {/* Tournament Name Modal */}
        {showNameModal && (
            <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content bg-dark-modern border-glass rounded-4">
                        <div className="modal-header border-bottom border-glass p-4">
                            <h5 className="modal-title text-white fw-bold">
                                Configure Tournament Name
                            </h5>
                            <button 
                                type="button" 
                                className="btn-close btn-close-white" 
                                onClick={() => setShowNameModal(false)}
                            ></button>
                        </div>
                        <div className="modal-body p-4">
                            <div className="mb-4">
                                <label className="form-label text-white fw-bold mb-2">Tournament Name</label>
                                <input
                                    type="text"
                                    className="form-control bg-dark-custom border-glass text-white"
                                    value={tempTournamentName}
                                    onChange={(e) => setTempTournamentName(e.target.value)}
                                    placeholder="Enter tournament name"
                                />
                            </div>
                        </div>
                        <div className="modal-footer border-top border-glass p-4">
                            <button 
                                type="button" 
                                className="btn btn-outline-secondary px-4 rounded-pill"
                                onClick={() => setShowNameModal(false)}
                            >
                                Cancel
                            </button>
                            <button 
                                type="button" 
                                className="btn btn-primary px-4 rounded-pill"
                                onClick={handleSaveTournamentName}
                            >
                                Save Name
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}

        {/* Number of Rounds Modal */}
        {showRoundsModal && (
            <div className="modal fade show d-block" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <div className="modal-dialog modal-dialog-centered">
                    <div className="modal-content bg-dark-modern border-glass rounded-4">
                        <div className="modal-header border-bottom border-glass p-4">
                            <h5 className="modal-title text-white fw-bold">
                                Set Number of Rounds
                            </h5>
                            <button 
                                type="button" 
                                className="btn-close btn-close-white" 
                                onClick={() => setShowRoundsModal(false)}
                            ></button>
                        </div>
                        <div className="modal-body p-4">
                            <div className="mb-4">
                                <label className="form-label text-white fw-bold mb-2">How many rounds do you want to play?</label>
                                <div className="input-group">
                                    <button 
                                        className="btn btn-outline-secondary" 
                                        type="button"
                                        onClick={() => setTempNumberOfRounds(Math.max(1, tempNumberOfRounds - 1))}
                                    >
                                        <i className="bi bi-dash"></i>
                                    </button>
                                    <input
                                        type="number"
                                        className="form-control bg-dark-custom border-glass text-white text-center"
                                        value={tempNumberOfRounds}
                                        onChange={(e) => {
                                            const value = e.target.value
                                            if (value === '' || value === '0') {
                                                setTempNumberOfRounds('')
                                            } else {
                                                setTempNumberOfRounds(Math.min(10, Math.max(1, parseInt(value) || 1)))
                                            }
                                        }}
                                        min="1"
                                        max="10"
                                        placeholder="Enter number"
                                    />
                                    <button 
                                        className="btn btn-outline-secondary" 
                                        type="button"
                                        onClick={() => setTempNumberOfRounds(Math.min(10, tempNumberOfRounds + 1))}
                                    >
                                        <i className="bi bi-plus"></i>
                                    </button>
                                </div>
                                <div className="d-flex justify-content-between align-items-center mt-3">
                                    <small className="text-dim-custom">
                                        This will create {tempNumberOfRounds || 0} round{(tempNumberOfRounds || 0) > 1 ? 's' : ''} with appropriate configurations.
                                    </small>
                                    <button 
                                        className="btn btn-sm btn-outline-danger"
                                        onClick={() => setTempNumberOfRounds('')}
                                    >
                                        <i className="bi bi-trash me-1"></i>
                                        Clear
                                    </button>
                                </div>
                            </div>
                        </div>
                        <div className="modal-footer border-top border-glass p-4">
                            <button 
                                type="button" 
                                className="btn btn-outline-secondary px-4 rounded-pill"
                                onClick={() => setShowRoundsModal(false)}
                            >
                                Cancel
                            </button>
                            <button 
                                type="button" 
                                className="btn btn-success px-4 rounded-pill"
                                onClick={handleSaveNumberOfRounds}
                            >
                                Create Rounds
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        )}
        </>
    )
}