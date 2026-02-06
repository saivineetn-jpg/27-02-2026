import { useState } from 'react'
import OrganisationSetup from '../components/OrganisationSetup'
import GameSetup from '../components/GameSetup'
import TournamentSetupStep from '../components/TournamentSetupStep'
import '../styles/TournamentSetup.css'

export default function TournamentSetup({ initialStep = 1, onBack }) {
    const [currentStep, setCurrentStep] = useState(initialStep)
    const [formData, setFormData] = useState({
        // Organisation Setup
        organisationName: '',
        organisationLogo: null,
        adminEmail: '',
        participants: [],

        // Game Setup
        gameType: 'Quiz',
        quizTypes: [],
        topicSelection: [],
        difficultyLevel: [],
        aiGenerated: false,
        scoringRules: '',

        // Tournament Setup
        roundConfigs: []
    })

    const handleStepChange = (step) => {
        if (step >= 1 && step <= 3) {
            setCurrentStep(step)
        }
    }

    const handleFormUpdate = (stepData) => {
        setFormData(prev => ({
            ...prev,
            ...stepData
        }))
    }

    const handleSubmit = () => {
        console.log('Tournament Setup Data:', formData)
        // Add API call here to save tournament setup
        alert('Tournament Setup Submitted Successfully!')
    }

    return (
        <div className="tournament-setup-container container-fluid py-4 py-md-5">
            <div className="setup-wrapper container">
                {/* Header */}
                <header className="setup-header mb-5 p-4 rounded-4 bg-dark-custom border-glass shadow-lg glass-panel">
                    <div className="d-flex align-items-center justify-content-between">
                        <div className="d-flex align-items-center">
                            {onBack && (
                                <button className="btn btn-outline-primary rounded-circle me-4 shadow-sm d-flex align-items-center justify-content-center transition" style={{ width: '45px', height: '45px', minWidth: '45px' }} onClick={onBack}>
                                    <i className="bi bi-chevron-left fs-5"></i>
                                </button>
                            )}
                            <div>
                                <h1 className="fw-bold mb-1 h3 text-white">Round 1 Setup</h1>
                                <p className="text-secondary-custom mb-0 small opacity-75">Complete the configuration in 4 guided steps</p>
                            </div>
                        </div>
                        <div className="d-none d-md-flex align-items-center gap-2 text-primary fw-bold small bg-primary bg-opacity-10 px-3 py-2 rounded-pill border border-primary border-opacity-25">
                            <i className="bi bi-info-circle"></i>
                            <span>Draft Saved</span>
                        </div>
                    </div>
                </header>

                {/* Progress Indicator */}
                <div className="setup-steps-nav mb-5">
                    <div className="position-relative d-flex justify-content-between align-items-center" style={{ maxWidth: '600px', margin: '0 auto' }}>
                        <div className="progress-line position-absolute start-0 end-0 bg-white bg-opacity-10" style={{ height: '2px', top: '20px', zIndex: 0 }}>
                            <div className="progress-fill bg-primary shadow-glow-primary" style={{ width: `${((currentStep - 1) / 2) * 100}%`, height: '100%', transition: 'width 0.4s cubic-bezier(0.4, 0, 0.2, 1)' }}></div>
                        </div>
                        {[1, 2, 3].map((step) => (
                            <div key={step} className="step-indicator-wrapper d-flex flex-column align-items-center" style={{ zIndex: 1 }}>
                                <div
                                    className={`step-dot rounded-circle d-flex align-items-center justify-content-center fw-bold transition ${currentStep === step ? 'bg-primary text-white scale-110 shadow-glow-primary' : currentStep > step ? 'bg-success text-white' : 'bg-dark-custom text-dim-custom border-glass'}`}
                                    style={{ width: '40px', height: '40px', cursor: step < currentStep ? 'pointer' : 'default', fontSize: '14px' }}
                                    onClick={() => step < currentStep && handleStepChange(step)}
                                >
                                    {currentStep > step ? <i className="bi bi-check-lg fw-bold"></i> : step}
                                </div>
                                <span className={`small mt-3 fw-bold text-uppercase ls-wide ${currentStep === step ? 'text-primary' : 'text-dim-custom'}`} style={{ fontSize: '10px' }}>
                                    {['Game', 'Config', 'Invites'][step - 1]}
                                </span>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Content Area */}
                <div className="setup-content p-3 p-md-5 rounded-4 shadow-lg border-glass bg-card-custom min-vh-50">
                    {currentStep === 1 && (
                        <OrganisationSetup
                            data={formData}
                            onUpdate={handleFormUpdate}
                        />
                    )}
                    {currentStep === 2 && (
                        <GameSetup
                            data={formData}
                            onUpdate={handleFormUpdate}
                        />
                    )}
                    {currentStep === 3 && (
                        <TournamentSetupStep
                            data={formData}
                            onUpdate={handleFormUpdate}
                        />
                    )}
                </div>

                {/* Actions */}
                <div className="setup-actions d-flex flex-column flex-md-row justify-content-between align-items-center mt-5 gap-3">
                    <button
                        className="btn btn-outline-secondary btn-lg px-5 rounded-pill fw-bold w-100 w-md-auto transition"
                        onClick={() => handleStepChange(currentStep - 1)}
                        disabled={currentStep === 1}
                    >
                        <i className="bi bi-arrow-left me-2"></i> Previous
                    </button>

                    {currentStep < 3 ? (
                        <button
                            className="btn btn-primary btn-lg px-5 rounded-pill fw-bold shadow-lg w-100 w-md-auto transition"
                            onClick={() => handleStepChange(currentStep + 1)}
                        >
                            Next Step <i className="bi bi-arrow-right ms-2"></i>
                        </button>
                    ) : (
                        <button
                            className="btn btn-success btn-lg px-5 rounded-pill fw-bold shadow-lg w-100 w-md-auto transition"
                            onClick={handleSubmit}
                        >
                            🚀 Launch Tournament
                        </button>
                    )}
                </div>
            </div>
        </div>
    )
}
