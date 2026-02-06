import { useState } from 'react'
import '../styles/GameSetup.css'

export default function GameSetup({ data, onUpdate }) {
    const [localData, setLocalData] = useState(data)
    const [selectedTopics, setSelectedTopics] = useState(data.topicSelection || [])

    const formatOptions = [
        { id: 'quiz', label: 'Quiz', icon: 'bi-patch-question-fill', color: 'primary', description: 'Traditional question-based quiz' },
        { id: 'puzzle', label: 'Puzzle', icon: 'bi-puzzle-fill', color: 'info', description: 'Logic and puzzle challenges' },
        { id: 'code', label: 'Code Challenge', icon: 'bi-code-square', color: 'success', description: 'Programming challenges' }
    ]

    const quizTypeOptions = [
        { id: 'self-paced', label: 'Self Paced', icon: 'bi-clock-history', description: 'Participants take quiz at their own time' },
        { id: 'townhall', label: 'Townhall', icon: 'bi-broadcast-pin', description: 'Live session with all participants' }
    ]

    const difficultyOptions = ['Easy', 'Medium', 'Hard']
    const topicOptions = ['General Knowledge', 'Technical', 'Business', 'Science', 'History', 'Sports']

    const handleFormatSelect = (formatId) => {
        setLocalData(prev => ({
            ...prev,
            gameType: formatId
        }))
    }

    const handleQuizTypeChange = (typeId) => {
        const updated = localData.quizTypes.includes(typeId)
            ? localData.quizTypes.filter(t => t !== typeId)
            : [...localData.quizTypes, typeId]

        setLocalData(prev => ({
            ...prev,
            quizTypes: updated
        }))
    }

    const handleTopicChange = (topic) => {
        const updated = selectedTopics.includes(topic)
            ? selectedTopics.filter(t => t !== topic)
            : [...selectedTopics, topic]

        setSelectedTopics(updated)
        setLocalData(prev => ({
            ...prev,
            topicSelection: updated
        }))
    }

    const handleDifficultyChange = (difficulty) => {
        const updated = localData.difficultyLevel.includes(difficulty)
            ? localData.difficultyLevel.filter(d => d !== difficulty)
            : [...localData.difficultyLevel, difficulty]

        setLocalData(prev => ({
            ...prev,
            difficultyLevel: updated
        }))
    }

    const handleAIToggle = (e) => {
        setLocalData(prev => ({
            ...prev,
            aiGenerated: e.target.checked
        }))
    }

    const handleSave = () => {
        if (localData.quizTypes.length === 0) {
            alert('Please select at least one participation model')
            return
        }
        if (selectedTopics.length === 0) {
            alert('Please select at least one topic')
            return
        }
        if (localData.difficultyLevel.length === 0) {
            alert('Please select at least one difficulty level')
            return
        }

        onUpdate({
            gameType: localData.gameType,
            quizTypes: localData.quizTypes,
            topicSelection: selectedTopics,
            difficultyLevel: localData.difficultyLevel,
            aiGenerated: localData.aiGenerated
        })
        alert('Game setup saved!')
    }

    return (
        <div className="game-setup animate-fade-in p-2">
            <div className="text-center mb-5">
                <h2 className="fw-bold text-white mb-2">Step 2: Choose Game Format</h2>
                <p className="text-secondary-custom opacity-75">Click a card below to select your competition style</p>
            </div>

            {/* Game Format Cards */}
            <div className="row g-4 mb-5">
                {formatOptions.map(option => (
                    <div key={option.id} className="col-md-4">
                        <div
                            className={`format-card p-4 rounded-4 border-glass text-center transition cursor-pointer h-100 ${localData.gameType === option.id ? `active bg-${option.color} bg-opacity-10 border-${option.color} border-opacity-50` : 'bg-card-custom shadow-hover'}`}
                            onClick={() => handleFormatSelect(option.id)}
                            style={{ position: 'relative', overflow: 'hidden' }}
                        >
                            <div className={`format-icon-box mx-auto mb-4 bg-${option.color} bg-opacity-20 text-${option.color} rounded-4 d-flex align-items-center justify-content-center shadow-sm`} style={{ width: '70px', height: '70px' }}>
                                <i className={`bi ${option.icon} fs-1`}></i>
                            </div>
                            <h3 className="h5 fw-bold text-white mb-3">{option.label}</h3>
                            <p className="small text-secondary-custom mb-0 opacity-75">{option.description}</p>

                            {localData.gameType === option.id && (
                                <div className="position-absolute top-0 end-0 p-3">
                                    <i className={`bi bi-check-circle-fill text-${option.color}`}></i>
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            <div className="row g-4">
                <div className="col-lg-8">
                    {/* Participation Model */}
                    <div className="setup-section p-4 rounded-4 bg-dark-custom border-glass mb-4 shadow-sm">
                        <h3 className="h6 fw-bold text-uppercase text-dim-custom ls-wide mb-4">Participation Model</h3>
                        <div className="row g-3">
                            {quizTypeOptions.map(option => (
                                <div key={option.id} className="col-md-6">
                                    <div
                                        className={`participation-card p-3 rounded-4 border-glass transition cursor-pointer h-100 d-flex gap-3 align-items-center ${localData.quizTypes.includes(option.id) ? 'bg-primary bg-opacity-10 border-primary' : 'bg-card-custom opacity-75 shadow-hover'}`}
                                        onClick={() => handleQuizTypeChange(option.id)}
                                    >
                                        <div className="icon-box-sm rounded-3 bg-primary bg-opacity-20 p-2 text-primary">
                                            <i className={`bi ${option.icon} fs-5`}></i>
                                        </div>
                                        <div className="flex-grow-1">
                                            <h4 className="small fw-bold text-white mb-0">{option.label}</h4>
                                            <p className="text-dim-custom mb-0" style={{ fontSize: '10px' }}>{option.description}</p>
                                        </div>
                                        <div className="form-check form-check-inline m-0">
                                            <input
                                                type="checkbox"
                                                className="form-check-input"
                                                checked={localData.quizTypes.includes(option.id)}
                                                readOnly
                                            />
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Question Customization */}
                    <div className="setup-section p-4 rounded-4 bg-dark-custom border-glass shadow-sm mb-4">
                        <div className="d-flex justify-content-between align-items-center mb-4">
                            <h3 className="h6 fw-bold text-uppercase text-dim-custom ls-wide mb-0">Topic Selection</h3>
                            <div className="ai-badge d-flex align-items-center gap-2 px-3 py-1 rounded-pill bg-info bg-opacity-10 border border-info border-opacity-25">
                                <i className="bi bi-robot text-info"></i>
                                <span className="small text-info fw-bold">AI Support Enabled</span>
                            </div>
                        </div>

                        <div className="topic-grid mb-4">
                            <div className="d-flex flex-wrap gap-2">
                                {topicOptions.map(topic => (
                                    <div
                                        key={topic}
                                        className={`topic-chip px-4 py-2 rounded-pill border transition cursor-pointer ${selectedTopics.includes(topic) ? 'bg-primary border-primary text-white shadow-lg' : 'bg-card-custom border-glass text-secondary-custom'}`}
                                        onClick={() => handleTopicChange(topic)}
                                    >
                                        <span className="small fw-bold">{topic}</span>
                                    </div>
                                ))}
                            </div>
                        </div>

                        <div className="row g-4">
                            <div className="col-md-7">
                                <label className="small fw-bold text-dim-custom text-uppercase ls-wide mb-3 d-block">Complexity Level</label>
                                <div className="d-flex gap-2">
                                    {difficultyOptions.map(difficulty => (
                                        <button
                                            key={difficulty}
                                            className={`difficulty-btn flex-grow-1 py-1 px-2 rounded-3 border transition ${localData.difficultyLevel.includes(difficulty) ? 'bg-white bg-opacity-10 border-white border-opacity-50 text-white fw-bold' : 'bg-card-custom border-glass text-dim-custom opacity-75'}`}
                                            onClick={() => handleDifficultyChange(difficulty)}
                                        >
                                            <span style={{ fontSize: '11px' }}>{difficulty}</span>
                                        </button>
                                    ))}
                                </div>
                            </div>
                            <div className="col-md-5">
                                <label className="small fw-bold text-dim-custom text-uppercase ls-wide mb-3 d-block">Automation</label>
                                <div className="automation-switch p-2 px-3 rounded-4 bg-white bg-opacity-5 border border-glass d-flex justify-content-between align-items-center">
                                    <span className="small text-white fw-bold">Auto-Gen Questions</span>
                                    <div className="form-check form-switch p-0 m-0 d-flex align-items-center">
                                        <input
                                            className="form-check-input ms-0 mt-0 fs-5"
                                            type="checkbox"
                                            role="switch"
                                            checked={localData.aiGenerated}
                                            onChange={handleAIToggle}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                <div className="col-lg-4">
                    <div className="summary-card p-4 rounded-4 bg-primary bg-opacity-10 border border-primary border-opacity-20 h-100 shadow-sm d-flex flex-column">
                        <h4 className="h6 fw-bold text-primary mb-4 text-uppercase ls-wide">Configuration Recap</h4>

                        <div className="recap-list d-flex flex-column gap-3 mb-auto">
                            <div className="recap-item d-flex justify-content-between align-items-center p-3 rounded-4 bg-dark-custom border-glass">
                                <span className="small text-secondary-custom">Format</span>
                                <span className="badge bg-primary rounded-pill text-uppercase" style={{ fontSize: '10px' }}>{localData.gameType}</span>
                            </div>
                            <div className="recap-item d-flex justify-content-between align-items-center p-3 rounded-4 bg-dark-custom border-glass">
                                <span className="small text-secondary-custom">Topics</span>
                                <span className="badge bg-white bg-opacity-10 text-white rounded-pill">{selectedTopics.length} selected</span>
                            </div>
                            <div className="recap-item d-flex justify-content-between align-items-center p-3 rounded-4 bg-dark-custom border-glass">
                                <span className="small text-secondary-custom">AI Generation</span>
                                <span className={`badge rounded-pill ${localData.aiGenerated ? 'bg-success' : 'bg-secondary'}`}>{localData.aiGenerated ? 'On' : 'Off'}</span>
                            </div>
                        </div>

                        <div className="mt-5">
                            <div className="p-3 rounded-4 bg-warning bg-opacity-10 border border-warning border-opacity-20 mb-4">
                                <p className="small text-warning mb-0" style={{ fontSize: '12px' }}>
                                    <i className="bi bi-info-circle-fill me-2"></i>
                                    Format specific rules can be detailed in Step 3.
                                </p>
                            </div>
                            <button className="btn btn-primary w-100 py-3 rounded-pill fw-bold shadow-lg transition" onClick={handleSave}>
                                <i className="bi bi-check-circle-fill me-2"></i> Confirm Configuration
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}
