import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../styles/tournament-setup.module.css';

export default function TournamentSetup() {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);

    // 2.1 & 2.2 Data
    const [tournamentName, setTournamentName] = useState('');
    const [teamFormation, setTeamFormation] = useState('individual'); // 'individual' or 'team'

    // 2.3 Data - Rounds
    const [rounds, setRounds] = useState([
        {
            id: 1,
            name: 'Round 1',
            gameSetup: {
                mode: 'new', // 'existing' or 'new'
                type: '', // e.g., 'quiz', 'puzzle'
                subType: '', // e.g., '1', 'a'
                resources: '',
                config: {}
            },
            participants: {
                source: 'list', // 'list', 'previous', 'auto'
                selected: []
            },
            inviteTemplate: {
                type: 'suggested', // 'suggested', 'custom'
                content: ''
            },
            schedule: {
                startDate: '',
                startTime: ''
            }
        }
    ]);

    const [expandedRound, setExpandedRound] = useState(1); // ID of currently expanded round config

    // Participants Mock Data
    const mockParticipants = [
        { id: 1, name: 'John Doe', email: 'john@example.com' },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
        { id: 3, name: 'Team Alpha', email: 'alpha@team.com' },
    ];

    // Helper Functions
    const handleNext = () => {
        if (currentStep < 4) setCurrentStep(currentStep + 1);
    };

    const handleBack = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
        else navigate('/dashboard');
    };

    const addRound = () => {
        const newId = rounds.length + 1;
        setRounds([
            ...rounds,
            {
                id: newId,
                name: `Round ${newId}`,
                gameSetup: { mode: 'existing', type: '', subType: '', resources: '', config: {} },
                participants: { source: 'previous', selected: [] },
                inviteTemplate: { type: 'suggested', content: '' },
                schedule: { startDate: '', startTime: '' }
            }
        ]);
        setExpandedRound(newId);
    };

    const updateRound = (id, field, value) => {
        setRounds(prev => prev.map(r => r.id === id ? { ...r, [field]: value } : r));
    };

    const updateRoundNested = (id, parentField, field, value) => {
        setRounds(prev => prev.map(r =>
            r.id === id
                ? { ...r, [parentField]: { ...r[parentField], [field]: value } }
                : r
        ));
    };

    const updateRoundGameType = (id, type) => {
        setRounds(prev => prev.map(r =>
            r.id === id
                ? { ...r, gameSetup: { ...r.gameSetup, type: type, subType: '' } }
                : r
        ));
    };

    // Render Steps
    const renderStepIndicator = () => (
        <div className={styles.stepper}>
            {[
                { num: 1, label: 'General Info' },
                { num: 2, label: 'Round Setup' },
                { num: 3, label: 'Schedule' },
                { num: 4, label: 'Review' }
            ].map((step) => (
                <div
                    key={step.num}
                    className={`${styles.step} ${currentStep === step.num ? styles.stepActive : currentStep > step.num ? styles.stepCompleted : ''}`}
                    onClick={() => setCurrentStep(step.num)}
                >
                    {currentStep > step.num ? <i className="fas fa-check"></i> : step.num}
                    <span className={styles.stepLabel}>{step.label}</span>
                </div>
            ))}
        </div>
    );

    return (
        <div className={styles.container}>
            <div className={styles.setupCard}>
                <div className={styles.header}>
                    <h1 className={styles.title}>New Tournament Setup</h1>
                    <p className={styles.subtitle}>Configure your tournament in a few simple steps</p>
                </div>

                {renderStepIndicator()}

                {/* Step 1: Name & Team Formation */}
                {currentStep === 1 && (
                    <div className={styles.section}>
                        <h2 className={styles.subSectionTitle}>2.1 Tournament Details</h2>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Name of Tournament</label>
                            <input
                                type="text"
                                className={styles.input}
                                placeholder="e.g. Annual Tech Championship 2025"
                                value={tournamentName}
                                onChange={(e) => setTournamentName(e.target.value)}
                            />
                        </div>

                        <div className={styles.subSection} style={{ marginTop: '2rem' }}>
                            <h2 className={styles.subSectionTitle}>2.2 Team Formation</h2>
                            <div className={styles.optionsGrid}>
                                <div
                                    className={`${styles.optionCard} ${teamFormation === 'individual' ? styles.optionSelected : ''}`}
                                    onClick={() => setTeamFormation('individual')}
                                >
                                    <i className={`fas fa-user ${styles.optionIcon}`}></i>
                                    <div className={styles.optionTitle}>Individual</div>
                                    <div className={styles.optionDesc}>Participants compete as individuals</div>
                                </div>
                                <div
                                    className={`${styles.optionCard} ${teamFormation === 'teams' ? styles.optionSelected : ''}`}
                                    onClick={() => setTeamFormation('teams')}
                                >
                                    <i className={`fas fa-users ${styles.optionIcon}`}></i>
                                    <div className={styles.optionTitle}>Team Based</div>
                                    <div className={styles.optionDesc}>Participants form teams to compete</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Step 2: Round Setup */}
                {currentStep === 2 && (
                    <div className={styles.section}>
                        <div className={styles.subSectionTitle}>2.3 Rounds Configuration</div>

                        <div className={styles.roundList}>
                            {rounds.map((round) => (
                                <div key={round.id} className={styles.roundItem}>
                                    <div
                                        className={styles.roundHeader}
                                        onClick={() => setExpandedRound(expandedRound === round.id ? null : round.id)}
                                    >
                                        <span style={{ fontWeight: 'bold' }}>{round.name}</span>
                                        <span>
                                            {expandedRound === round.id ? <i className="fas fa-chevron-up"></i> : <i className="fas fa-chevron-down"></i>}
                                        </span>
                                    </div>

                                    {expandedRound === round.id && (
                                        <div className={styles.roundContent}>

                                            {/* Game Setup */}
                                            <div className={styles.subSection}>
                                                <h3 className={styles.label}><i className="fas fa-gamepad"></i> Game Setup</h3>
                                                <div className="d-flex gap-3 mb-3">
                                                    <button
                                                        className={`btn btn-sm ${round.gameSetup.mode === 'existing' ? 'btn-primary' : 'btn-outline-secondary'}`}
                                                        onClick={() => updateRoundNested(round.id, 'gameSetup', 'mode', 'existing')}
                                                    >
                                                        <i className="fas fa-search me-1"></i> Edit Existing Game
                                                    </button>
                                                    <button
                                                        className={`btn btn-sm ${round.gameSetup.mode === 'new' ? 'btn-primary' : 'btn-outline-secondary'}`}
                                                        onClick={() => updateRoundNested(round.id, 'gameSetup', 'mode', 'new')}
                                                    >
                                                        <i className="fas fa-plus-circle me-1"></i> Choose Game
                                                    </button>
                                                </div>

                                                {round.gameSetup.mode === 'new' && (
                                                    <div className="p-3 bg-dark bg-opacity-25 rounded mb-3">
                                                        <div className={styles.formGroup}>
                                                            <label className={styles.label}><i className="fas fa-layer-group me-2"></i>Choose Game</label>
                                                            <select
                                                                className={styles.input}
                                                                value={round.gameSetup.type}
                                                                onChange={(e) => updateRoundGameType(round.id, e.target.value)}
                                                            >
                                                                <option value="">Select Category...</option>
                                                                <option value="quiz">Quiz</option>
                                                                <option value="puzzle">Puzzle</option>
                                                                <option value="coding">Coding Challenge</option>
                                                            </select>
                                                        </div>

                                                        {round.gameSetup.type && (
                                                            <div className={styles.formGroup}>
                                                                <label className={styles.label}><i className="fas fa-list-ul me-2"></i>Choose Type</label>
                                                                <select
                                                                    className={styles.input}
                                                                    value={round.gameSetup.subType}
                                                                    onChange={(e) => updateRoundNested(round.id, 'gameSetup', 'subType', e.target.value)}
                                                                >
                                                                    <option value="">Select Sub-type...</option>
                                                                    {round.gameSetup.type === 'quiz' && (
                                                                        <>
                                                                            <option value="1">1</option>
                                                                            <option value="2">2</option>
                                                                            <option value="3">3</option>
                                                                            <option value="4">4</option>
                                                                        </>
                                                                    )}
                                                                    {round.gameSetup.type === 'puzzle' && (
                                                                        <>
                                                                            <option value="a">a</option>
                                                                            <option value="b">b</option>
                                                                            <option value="c">c</option>
                                                                            <option value="d">d</option>
                                                                        </>
                                                                    )}
                                                                    {round.gameSetup.type === 'coding' && (
                                                                        <>
                                                                            <option value="algo">Algorithms</option>
                                                                            <option value="frontend">Frontend</option>
                                                                            <option value="backend">Backend</option>
                                                                            <option value="fullstack">Fullstack</option>
                                                                        </>
                                                                    )}
                                                                </select>
                                                            </div>
                                                        )}

                                                        <div className={styles.formGroup}>
                                                            <label className={styles.label}><i className="fas fa-link me-2"></i>Setup Game Resources</label>
                                                            <input
                                                                type="text"
                                                                className={styles.input}
                                                                placeholder="Link to assets or resource ID"
                                                                value={round.gameSetup.resources}
                                                                onChange={(e) => updateRoundNested(round.id, 'gameSetup', 'resources', e.target.value)}
                                                            />
                                                        </div>
                                                        <button className={styles.btnConfig}>
                                                            <i className="fas fa-tools"></i> Setup Game
                                                        </button>
                                                    </div>
                                                )}
                                                {round.gameSetup.mode === 'existing' && (
                                                    <div className={styles.formGroup}>
                                                        <select className={styles.input}>
                                                            <option>Select from Library...</option>
                                                            <option>General Knowledge Quiz V1</option>
                                                            <option>Logic Puzzle Set A</option>
                                                        </select>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Participants */}
                                            <div className={styles.subSection}>
                                                <h3 className={styles.label}><i className="fas fa-users"></i> Choose Participants / Teams</h3>
                                                <select
                                                    className={styles.input}
                                                    value={round.participants.source}
                                                    onChange={(e) => updateRoundNested(round.id, 'participants', 'source', e.target.value)}
                                                >
                                                    <option value="list">Choose from Participant List</option>
                                                    {round.id > 1 && <option value="previous">Choose from Previous Round</option>}
                                                    {round.id > 1 && <option value="auto">Auto Pick (Winners) from Previous Round</option>}
                                                </select>

                                                {round.participants.source === 'list' && (
                                                    <div className="mt-2 p-2 bg-dark bg-opacity-25 rounded text-muted small">
                                                        {mockParticipants.length} participants available. (Multi-select UI placeholder)
                                                    </div>
                                                )}
                                            </div>

                                            {/* Invite Template */}
                                            <div className={styles.subSection}>
                                                <h3 className={styles.label}><i className="fas fa-envelope"></i> Create Invite Template</h3>
                                                <div className={styles.optionsGrid} style={{ gridTemplateColumns: '1fr 1fr' }}>
                                                    <div
                                                        className={`${styles.optionCard} ${round.inviteTemplate.type === 'suggested' ? styles.optionSelected : ''}`}
                                                        onClick={() => updateRoundNested(round.id, 'inviteTemplate', 'type', 'suggested')}
                                                        style={{ padding: '1rem' }}
                                                    >
                                                        <div className={styles.optionTitle}>Suggested Template</div>
                                                        <small>Use our standard invitation format</small>
                                                    </div>
                                                    <div
                                                        className={`${styles.optionCard} ${round.inviteTemplate.type === 'custom' ? styles.optionSelected : ''}`}
                                                        onClick={() => updateRoundNested(round.id, 'inviteTemplate', 'type', 'custom')}
                                                        style={{ padding: '1rem' }}
                                                    >
                                                        <div className={styles.optionTitle}>Custom Template</div>
                                                        <small>Write your own message</small>
                                                    </div>
                                                </div>
                                                {round.inviteTemplate.type === 'custom' && (
                                                    <textarea
                                                        className={`${styles.input} mt-3`}
                                                        rows="3"
                                                        placeholder="Enter your custom invitation message here..."
                                                        value={round.inviteTemplate.content}
                                                        onChange={(e) => updateRoundNested(round.id, 'inviteTemplate', 'content', e.target.value)}
                                                    />
                                                )}
                                            </div>

                                        </div>
                                    )}
                                </div>
                            ))}
                        </div>

                        <button className={styles.btnAdd} onClick={addRound}>
                            <i className="fas fa-plus"></i> Add Another Round
                        </button>
                    </div>
                )}

                {/* Step 3: Schedule */}
                {currentStep === 3 && (
                    <div className={styles.section}>
                        <h2 className={styles.subSectionTitle}>2.4 Schedule Rounds & Send Invite</h2>
                        <div className={styles.scheduleGrid}>
                            {rounds.map((round) => (
                                <div key={round.id} className={styles.scheduleCard}>
                                    <h4 style={{ marginBottom: '1rem' }}>{round.name}</h4>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Start Date</label>
                                        <input
                                            type="date"
                                            className={styles.input}
                                            value={round.schedule.startDate}
                                            onChange={(e) => updateRoundNested(round.id, 'schedule', 'startDate', e.target.value)}
                                        />
                                    </div>
                                    <div className={styles.formGroup}>
                                        <label className={styles.label}>Start Time</label>
                                        <input
                                            type="time"
                                            className={styles.input}
                                            value={round.schedule.startTime}
                                            onChange={(e) => updateRoundNested(round.id, 'schedule', 'startTime', e.target.value)}
                                        />
                                    </div>
                                    <div className="form-check mt-3">
                                        <input className="form-check-input" type="checkbox" id={`invite-${round.id}`} defaultChecked />
                                        <label className="form-check-label text-light" htmlFor={`invite-${round.id}`}>
                                            Send Invites Automatically
                                        </label>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                )}

                {/* Step 4: Final Review / Results */}
                {currentStep === 4 && (
                    <div className={`${styles.section} text-center`}>
                        <h2 className={styles.title}>All Set!</h2>
                        <p className={styles.subtitle} style={{ marginBottom: '2rem' }}>
                            Your tournament <strong>{tournamentName}</strong> has been configured with {rounds.length} rounds.
                        </p>


                        <div className="d-flex justify-content-center gap-4">
                            <div className={styles.optionCard} style={{ width: '300px' }}>
                                <i className="fas fa-play-circle" style={{ fontSize: '3rem', color: '#6366f1', marginBottom: '1rem' }}></i>
                                <h3>2.5 Play Game</h3>
                                <p>Go to the administration panel to manage the live game.</p>
                            </div>

                            <div className={styles.optionCard} style={{ width: '300px' }}>
                                <i className="fas fa-chart-line" style={{ fontSize: '3rem', color: '#8b5cf6', marginBottom: '1rem' }}></i>
                                <h3>2.6 Results</h3>
                                <p>Live Dashboard of current events happening & Results of previous events.</p>
                            </div>
                        </div>
                    </div>
                )}

                <div className={styles.actionButtons}>
                    <button
                        className={`${styles.btn} ${styles.btnSecondary}`}
                        onClick={handleBack}
                    >
                        {currentStep === 1 ? (
                            <><i className="fas fa-times me-2"></i> Cancel</>
                        ) : (
                            <><i className="fas fa-arrow-left me-2"></i> Back</>
                        )}
                    </button>

                    <button
                        className={`${styles.btn} ${styles.btnPrimary}`}
                        style={{ marginLeft: 'auto' }}
                        onClick={() => {
                            if (currentStep === 4) {
                                navigate('/dashboard');
                            } else {
                                handleNext();
                            }
                        }}
                    >
                        {currentStep === 4 ? (
                            <><i className="fas fa-home me-2"></i> Finish & Go to Dashboard</>
                        ) : (
                            <>Next Step <i className="fas fa-arrow-right ms-2"></i></>
                        )}
                    </button>
                </div>

            </div>
        </div>
    );
}
