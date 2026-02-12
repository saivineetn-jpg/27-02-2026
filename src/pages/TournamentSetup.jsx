import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import styles from '../styles/tournament-setup.module.css';
import GameConfig from './GameConfig';

export default function TournamentSetup() {
    const navigate = useNavigate();
    const [currentStep, setCurrentStep] = useState(1);
    const [isConfiguringGame, setIsConfiguringGame] = useState(false);
    const [activeRound, setActiveRound] = useState(null);

    const [registrationCloseAt, setRegistrationCloseAt] = useState('');
    const [isRegistrationManuallyClosed, setIsRegistrationManuallyClosed] = useState(false);
    const [registeredParticipantIds, setRegisteredParticipantIds] = useState([]);

    // General Tournament Data
    const [tournamentName, setTournamentName] = useState('');
    const [tournamentBanner, setTournamentBanner] = useState(null);
    const [bannerPreview, setBannerPreview] = useState(null);
    const [teamFormation, setTeamFormation] = useState('individual'); // 'individual' or 'team'

    // Modal State for Deletion
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [roundToDelete, setRoundToDelete] = useState(null);
    const addReminder = () => setReminders([...reminders, { id: Date.now(), value: '30', unit: 'minutes' }]);

    const removeReminder = (id) => setReminders(reminders.filter(r => r.id !== id));

    const updateReminder = (id, field, value) => {
        setReminders(prev => prev.map(rem => rem.id === id ? { ...rem, [field]: value } : rem));
    };

    // Rounds Data
    const [rounds, setRounds] = useState([
        {
            id: Date.now(),
            name: 'Round 1',
            gameSetup: {
                mode: 'new',
                type: '',
                subType: '',
                resources: '',
                config: {}
            },
            participants: {
                source: 'list',
                selected: []
            },
            inviteTemplate: {
                type: 'suggested',
                content: ''
            },
            schedule: {
                type: 'fixed',
                startDate: '',
                startTime: '',
                endDate: '',
                endTime: '',
                autoInvite: true,
                location: ''
            },
            media: null,
            mediaPreview: null
        }
    ]);

    const [reminders, setReminders] = useState([
        { id: 1, value: '1', unit: 'hours' }
    ]);

    const [expandedRound, setExpandedRound] = useState(rounds[0].id);

    // Mock Data
    const mockParticipants = [
        { id: 1, name: 'John Doe', email: 'john@example.com' },
        { id: 2, name: 'Jane Smith', email: 'jane@example.com' },
        { id: 3, name: 'Team Alpha', email: 'alpha@team.com' },
    ];

    const closeAtDate = registrationCloseAt ? new Date(registrationCloseAt) : null;
    const isRegistrationAutoClosed = !!(closeAtDate && !Number.isNaN(closeAtDate.getTime()) && new Date() > closeAtDate);
    const isRegistrationClosed = isRegistrationManuallyClosed || isRegistrationAutoClosed;

    const totalExpected = mockParticipants.length;
    const totalRegistered = registeredParticipantIds.length;
    const unregisteredParticipants = mockParticipants.filter(p => !registeredParticipantIds.includes(p.id));
    const registeredParticipants = mockParticipants.filter(p => registeredParticipantIds.includes(p.id));

    const toggleRegistered = (participantId) => {
        setRegisteredParticipantIds(prev => (
            prev.includes(participantId)
                ? prev.filter(id => id !== participantId)
                : [...prev, participantId]
        ));
    };

    const sendReminderEmail = (participants) => {
        const list = Array.isArray(participants) ? participants : [participants];
        if (list.length === 0) {
            alert('No unregistered participants to remind');
            return;
        }

        const emails = list.map(p => p.email).filter(Boolean);
        const subject = encodeURIComponent(`${tournamentName || 'Tournament'} registration reminder`);
        const body = encodeURIComponent(
            `Hi,\n\nThis is a reminder to complete your registration for ${tournamentName || 'the tournament'}.\n\nThanks.`
        );

        const mailto = `mailto:${emails[0] || ''}?subject=${subject}&body=${body}`;
        window.location.href = mailto;
    };

    const extendRegistrationsByDays = (days) => {
        const base = closeAtDate && !Number.isNaN(closeAtDate.getTime()) ? closeAtDate : new Date();
        const next = new Date(base.getTime() + days * 24 * 60 * 60 * 1000);
        const pad = (n) => String(n).padStart(2, '0');
        const local = `${next.getFullYear()}-${pad(next.getMonth() + 1)}-${pad(next.getDate())}T${pad(next.getHours())}:${pad(next.getMinutes())}`;
        setRegistrationCloseAt(local);
        setIsRegistrationManuallyClosed(false);
    };

    // Navigation Helpers
    const handleNext = () => {
        if (currentStep < 4) setCurrentStep(currentStep + 1);
    };

    const handleBack = () => {
        if (currentStep > 1) setCurrentStep(currentStep - 1);
        else navigate('/dashboard');
    };

    // Round Management Logic
    const addRound = () => {
        const newId = Date.now();
        const roundNumber = rounds.length + 1;
        setRounds([
            ...rounds,
            {
                id: newId,
                name: `Round ${roundNumber}`,
                gameSetup: { mode: 'existing', type: '', subType: '', resources: '', config: {} },
                participants: { source: 'previous', selected: [] },
                inviteTemplate: { type: 'suggested', content: '' },
                schedule: {
                    type: 'fixed',
                    startDate: '',
                    startTime: '',
                    endDate: '',
                    endTime: '',
                    autoInvite: true,
                    location: ''
                },
                media: null,
                mediaPreview: null
            }
        ]);
        setExpandedRound(newId);
    };

    const openDeleteModal = (e, round) => {
        e.stopPropagation();
        setRoundToDelete(round);
        setShowDeleteModal(true);
    };

    const confirmDelete = () => {
        if (roundToDelete) {
            const updatedRounds = rounds.filter(r => r.id !== roundToDelete.id);
            setRounds(updatedRounds);
            setShowDeleteModal(false);
            setRoundToDelete(null);
            if (expandedRound === roundToDelete.id) {
                setExpandedRound(null);
            }
        }
    };

    // State Update Helpers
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

    const handleBannerUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            setTournamentBanner(file);
            const reader = new FileReader();
            reader.onload = (event) => setBannerPreview(event.target.result);
            reader.readAsDataURL(file);
        }
    };

    const handleRoundMediaUpload = (id, e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();
            reader.onload = (event) => {
                setRounds(prev => prev.map(r =>
                    r.id === id ? { ...r, media: file, mediaPreview: event.target.result } : r
                ));
            };
            reader.readAsDataURL(file);
        }
    };

    const updateRoundName = (id, name) => {
        setRounds(prev => prev.map(r => r.id === id ? { ...r, name } : r));
    };

    // UI Renderers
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

    // Handler for Setup Game button
    const handleSetupGame = (round) => {
        setActiveRound(round);
        setIsConfiguringGame(true);
    };

    return (
        <>
            {!isConfiguringGame ? (
                <div className={styles.container}>
                    <div className={styles.setupCard}>
                        <div className={styles.header}>
                            <h1 className={styles.title}>New Tournament Setup</h1>
                            <p className={styles.subtitle}>Configure your tournament in a few simple steps</p>
                        </div>

                        {renderStepIndicator()}

                        {/* Step 1: General Info */}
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

                                <div className={styles.formGroup}>
                                    <label className={styles.label}>Tournament Banner</label>
                                    <div className={styles.mediaUploadBox}>
                                        {bannerPreview ? (
                                            <div className={styles.previewContainer}>
                                                <img src={bannerPreview} alt="Banner Preview" className={styles.mediaPreview} />
                                                <button className={styles.removeMediaBtn} onClick={() => { setTournamentBanner(null); setBannerPreview(null); }}>
                                                    <i className="fas fa-times"></i>
                                                </button>
                                            </div>
                                        ) : (
                                            <div className={styles.uploadPlaceholder} onClick={() => document.getElementById('bannerUpload').click()}>
                                                <i className="fas fa-image"></i>
                                                <span>Upload Tournament Banner</span>
                                                <input
                                                    id="bannerUpload"
                                                    type="file"
                                                    hidden
                                                    accept="image/*"
                                                    onChange={handleBannerUpload}
                                                />
                                            </div>
                                        )}
                                    </div>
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

                        {/* Step 2: Round Configuration */}
                        {currentStep === 2 && (
                            <div className={styles.section}>
                                <div className={styles.subSectionTitle}>2.3 Rounds Configuration</div>

                                <div className={styles.roundList}>
                                    {rounds.map((round, index) => (
                                        <div key={round.id} className={styles.roundItem}>
                                            <div
                                                className={styles.roundHeader}
                                                onClick={() => setExpandedRound(expandedRound === round.id ? null : round.id)}
                                            >
                                                <span style={{ fontWeight: 'bold' }}>{round.name}</span>

                                                <div className="d-flex align-items-center gap-3">
                                                    {index !== 0 && (
                                                        <button
                                                            className={styles.btnDeleteIcon}
                                                            onClick={(e) => openDeleteModal(e, round)}
                                                            title="Remove Round"
                                                        >
                                                            <i className="fas fa-trash-alt"></i>
                                                        </button>
                                                    )}

                                                    <span>
                                                        {expandedRound === round.id ? <i className="fas fa-chevron-up"></i> : <i className="fas fa-chevron-down"></i>}
                                                    </span>
                                                </div>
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
                                                                <i className="fas fa-search me-1"></i> Edit Existing Game Setup
                                                            </button>
                                                            <button
                                                                className={`btn btn-sm ${round.gameSetup.mode === 'new' ? 'btn-primary' : 'btn-outline-secondary'}`}
                                                                onClick={() => updateRoundNested(round.id, 'gameSetup', 'mode', 'new')}
                                                            >
                                                                <i className="fas fa-plus-circle me-1"></i> Create a new game Setup
                                                            </button>
                                                        </div>

                                                        <div className={styles.formGroup}>
                                                            <label className={styles.label}>Round Name</label>
                                                            <input
                                                                type="text"
                                                                className={styles.input}
                                                                value={round.name}
                                                                onChange={(e) => updateRoundName(round.id, e.target.value)}
                                                                placeholder="e.g. Preliminary Round"
                                                            />
                                                        </div>

                                                        <div className={styles.formGroup}>
                                                            <label className={styles.label}>Round Media (Image/Video)</label>
                                                            <div className={styles.mediaUploadBox}>
                                                                {round.mediaPreview ? (
                                                                    <div className={styles.previewContainer}>
                                                                        {round.media?.type.startsWith('video') ? (
                                                                            <video src={round.mediaPreview} className={styles.mediaPreview} controls />
                                                                        ) : (
                                                                            <img src={round.mediaPreview} alt="Round Media" className={styles.mediaPreview} />
                                                                        )}
                                                                        <button className={styles.removeMediaBtn} onClick={() => {
                                                                            setRounds(prev => prev.map(r => r.id === round.id ? { ...r, media: null, mediaPreview: null } : r));
                                                                        }}>
                                                                            <i className="fas fa-times"></i>
                                                                        </button>
                                                                    </div>
                                                                ) : (
                                                                    <div className={styles.uploadPlaceholder} onClick={() => document.getElementById(`roundMedia-${round.id}`).click()}>
                                                                        <i className="fas fa-clapperboard"></i>
                                                                        <span>Upload Round Media</span>
                                                                        <input
                                                                            id={`roundMedia-${round.id}`}
                                                                            type="file"
                                                                            hidden
                                                                            accept="image/*,video/*"
                                                                            onChange={(e) => handleRoundMediaUpload(round.id, e)}
                                                                        />
                                                                    </div>
                                                                )}
                                                            </div>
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
                                                                        <label className={styles.label}><i className="fas fa-list-ul me-2"></i>Choose Game Type</label>
                                                                        <select
                                                                            className={styles.input}
                                                                            value={round.gameSetup.subType}
                                                                            onChange={(e) => updateRoundNested(round.id, 'gameSetup', 'subType', e.target.value)}
                                                                        >
                                                                            <option value="">Select Sub-type...</option>
                                                                            <option value="individual">Individual</option>
                                                                            <option value="townhall">Townhall</option>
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
                                                                <button
                                                                    className={styles.btnConfig}
                                                                    onClick={() => handleSetupGame(round)}
                                                                >
                                                                    <i className="fas fa-tools"></i> Setup Game
                                                                </button>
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
                                                            {index > 0 && <option value="previous">Choose from Previous Round</option>}
                                                            {index > 0 && <option value="auto">Auto Pick (Winners) from Previous Round</option>}
                                                        </select>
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
                                                                <div className={styles.optionTitle}>Suggested</div>
                                                            </div>
                                                            <div
                                                                className={`${styles.optionCard} ${round.inviteTemplate.type === 'custom' ? styles.optionSelected : ''}`}
                                                                onClick={() => updateRoundNested(round.id, 'inviteTemplate', 'type', 'custom')}
                                                                style={{ padding: '1rem' }}
                                                            >
                                                                <div className={styles.optionTitle}>Custom</div>
                                                            </div>
                                                        </div>

                                                        {round.inviteTemplate.type === 'custom' && (
                                                            <div className={styles.formGroup} style={{ marginTop: '1.5rem' }}>
                                                                <label className={styles.label}>Custom Invitation Message</label>
                                                                <textarea
                                                                    className={styles.input}
                                                                    rows="4"
                                                                    placeholder="Type your invitation message here..."
                                                                    value={round.inviteTemplate.content}
                                                                    onChange={(e) => updateRoundNested(round.id, 'inviteTemplate', 'content', e.target.value)}
                                                                />
                                                            </div>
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

                                {rounds.map((round) => (
                                    <div key={round.id} className={styles.roundScheduleCard}>
                                        <div className={styles.roundScheduleHeader}>
                                            <h3 style={{ margin: 0 }}>{round.name} Schedule & Invite</h3>
                                            <div className="form-check form-switch d-flex align-items-center gap-2">
                                                <input
                                                    className="form-check-input"
                                                    type="checkbox"
                                                    checked={round.schedule.autoInvite}
                                                    disabled={isRegistrationClosed}
                                                    onChange={(e) => updateRoundNested(round.id, 'schedule', 'autoInvite', e.target.checked)}
                                                />
                                                <label className="small text-light">Auto-send Invite{isRegistrationClosed ? ' (Disabled - registrations closed)' : ''}</label>
                                            </div>
                                        </div>

                                        {/* Schedule Type Selection */}
                                        <div className={styles.typeSelector}>
                                            <div
                                                className={`${styles.typeOption} ${round.schedule.type === 'fixed' ? styles.typeActive : ''}`}
                                                onClick={() => updateRoundNested(round.id, 'schedule', 'type', 'fixed')}
                                            >
                                                <i className="fas fa-stopwatch mb-1"></i>
                                                <div>Play at fixed time</div>
                                            </div>
                                            <div
                                                className={`${styles.typeOption} ${round.schedule.type === 'anytime' ? styles.typeActive : ''}`}
                                                onClick={() => updateRoundNested(round.id, 'schedule', 'type', 'anytime')}
                                            >
                                                <i className="fas fa-calendar-alt mb-1"></i>
                                                <div>Play anytime between 2 dates</div>
                                            </div>
                                        </div>

                                        {/* Date/Time Inputs */}
                                        <div className={styles.dateTimeGrid}>
                                            <div className={styles.formGroup}>
                                                <label className={styles.label}>{round.schedule.type === 'fixed' ? 'Start Date' : 'Opening Date'}</label>
                                                <input type="date" className={styles.input} value={round.schedule.startDate} onChange={(e) => updateRoundNested(round.id, 'schedule', 'startDate', e.target.value)} />
                                            </div>
                                            <div className={styles.formGroup}>
                                                <label className={styles.label}>{round.schedule.type === 'fixed' ? 'Start Time' : 'Opening Time'}</label>
                                                <input type="time" className={styles.input} value={round.schedule.startTime} onChange={(e) => updateRoundNested(round.id, 'schedule', 'startTime', e.target.value)} />
                                            </div>

                                            {round.schedule.type === 'anytime' && (
                                                <>
                                                    <div className={styles.formGroup}>
                                                        <label className={styles.label}>Closing Date</label>
                                                        <input type="date" className={styles.input} value={round.schedule.endDate} onChange={(e) => updateRoundNested(round.id, 'schedule', 'endDate', e.target.value)} />
                                                    </div>
                                                    <div className={styles.formGroup}>
                                                        <label className={styles.label}>Closing Time</label>
                                                        <input type="time" className={styles.input} value={round.schedule.endTime} onChange={(e) => updateRoundNested(round.id, 'schedule', 'endTime', e.target.value)} />
                                                    </div>
                                                </>
                                            )}

                                            <div className={styles.formGroup} style={{ gridColumn: 'span 2' }}>
                                                <label className={styles.label}>Location</label>
                                                <input
                                                    type="text"
                                                    className={styles.input}
                                                    placeholder="e.g. Conference Hall, Virtual Link, or Room 302"
                                                    value={round.schedule.location}
                                                    onChange={(e) => updateRoundNested(round.id, 'schedule', 'location', e.target.value)}
                                                />
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {/* Global Reminders Section */}
                                <div className={styles.reminderSection}>
                                    <div className="d-flex justify-content-between align-items-center mb-3">
                                        <h3 className={styles.subSectionTitle} style={{ margin: 0 }}>Reminder Schedule</h3>
                                        <button className="btn btn-sm btn-outline-primary" onClick={addReminder}>+ Add Reminder</button>
                                    </div>
                                    {reminders.map((rem) => (
                                        <div key={rem.id} className={styles.reminderItem}>
                                            <span>Send reminder</span>
                                            <input type="number" className={styles.inputSmall} value={rem.value} onChange={(e) => updateReminder(rem.id, 'value', e.target.value)} />
                                            <select className={styles.inputSmall} value={rem.unit} onChange={(e) => updateReminder(rem.id, 'unit', e.target.value)}>
                                                <option value="minutes">Minutes</option>
                                                <option value="hours">Hours</option>
                                                <option value="days">Days</option>
                                            </select>
                                            <span>before round starts</span>
                                            <button className={styles.btnDeleteIcon} style={{ marginLeft: 'auto' }} onClick={() => removeReminder(rem.id)}><i className="fas fa-times"></i></button>
                                        </div>
                                    ))}
                                </div>

                                <h2 className={styles.subSectionTitle} style={{ marginTop: '2rem' }}>2.5 Track Registrations</h2>

                                <div className={styles.subSection} style={{ marginTop: '1rem' }}>
                                    <h3 className={styles.label}><i className="fas fa-chart-bar"></i> Registration Analytics</h3>
                                    <div className={styles.optionsGrid} style={{ gridTemplateColumns: 'repeat(3, 1fr)' }}>
                                        <div className={styles.optionCard} style={{ padding: '1rem' }}>
                                            <div className={styles.optionTitle}>Total Expected</div>
                                            <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{totalExpected}</div>
                                        </div>
                                        <div className={styles.optionCard} style={{ padding: '1rem' }}>
                                            <div className={styles.optionTitle}>Total Registered</div>
                                            <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{totalRegistered}</div>
                                        </div>
                                        <div className={styles.optionCard} style={{ padding: '1rem' }}>
                                            <div className={styles.optionTitle}>Total Unregistered</div>
                                            <div style={{ fontSize: '1.75rem', fontWeight: 700 }}>{unregisteredParticipants.length}</div>
                                        </div>
                                    </div>
                                </div>

                                <div className={styles.subSection} style={{ marginTop: '1.25rem' }}>
                                    <h3 className={styles.label}><i className="fas fa-lock"></i> Registration Closure</h3>
                                    <div className={styles.optionsGrid} style={{ gridTemplateColumns: '1fr 1fr' }}>
                                        <div className={styles.formGroup}>
                                            <label className={styles.label}>Auto-close registrations at</label>
                                            <input
                                                type="datetime-local"
                                                className={styles.input}
                                                value={registrationCloseAt}
                                                onChange={(e) => setRegistrationCloseAt(e.target.value)}
                                            />
                                            <div className="small" style={{ opacity: 0.85, marginTop: '0.25rem' }}>
                                                Status: {isRegistrationClosed ? 'Closed' : 'Open'}{isRegistrationAutoClosed ? ' (Auto)' : isRegistrationManuallyClosed ? ' (Manual)' : ''}
                                            </div>
                                        </div>
                                        <div className={styles.formGroup}>
                                            <label className={styles.label}>Actions</label>
                                            <div className="d-flex flex-wrap gap-2">
                                                <button
                                                    className="btn btn-sm btn-outline-primary"
                                                    onClick={() => extendRegistrationsByDays(1)}
                                                >
                                                    Extend +1 day
                                                </button>
                                                <button
                                                    className={`btn btn-sm ${isRegistrationClosed ? 'btn-warning' : 'btn-outline-warning'}`}
                                                    onClick={() => setIsRegistrationManuallyClosed(prev => !prev)}
                                                >
                                                    {isRegistrationManuallyClosed ? 'Re-open' : 'Close Now'}
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                <div className={styles.subSection} style={{ marginTop: '1.25rem' }}>
                                    <div className="d-flex justify-content-between align-items-center">
                                        <h3 className={styles.label} style={{ margin: 0 }}><i className="fas fa-user-clock"></i> Unregistered List</h3>
                                        <button
                                            className="btn btn-sm btn-outline-primary"
                                            disabled={unregisteredParticipants.length === 0}
                                            onClick={() => sendReminderEmail(unregisteredParticipants)}
                                        >
                                            Send Reminder to All
                                        </button>
                                    </div>

                                    <div className={styles.roundList} style={{ marginTop: '0.75rem' }}>
                                        {unregisteredParticipants.length > 0 ? (
                                            unregisteredParticipants.map(p => (
                                                <div key={p.id} className={styles.roundItem} style={{ padding: '0.75rem 1rem' }}>
                                                    <div className="d-flex justify-content-between align-items-center gap-3">
                                                        <div>
                                                            <div style={{ fontWeight: 700 }}>{p.name}</div>
                                                            <div className="small" style={{ opacity: 0.85 }}>{p.email}</div>
                                                        </div>
                                                        <div className="d-flex gap-2 align-items-center">
                                                            <button className="btn btn-sm btn-outline-primary" onClick={() => sendReminderEmail(p)}>
                                                                Remind
                                                            </button>
                                                            <button className="btn btn-sm btn-outline-success" onClick={() => toggleRegistered(p.id)}>
                                                                Mark Registered
                                                            </button>
                                                        </div>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className={styles.optionCard} style={{ padding: '1rem' }}>
                                                Everyone is registered.
                                            </div>
                                        )}
                                    </div>
                                </div>

                                <div className={styles.subSection} style={{ marginTop: '1.25rem' }}>
                                    <h3 className={styles.label}><i className="fas fa-user-check"></i> Registered</h3>
                                    <div className={styles.roundList} style={{ marginTop: '0.75rem' }}>
                                        {registeredParticipants.length > 0 ? (
                                            registeredParticipants.map(p => (
                                                <div key={p.id} className={styles.roundItem} style={{ padding: '0.75rem 1rem' }}>
                                                    <div className="d-flex justify-content-between align-items-center gap-3">
                                                        <div>
                                                            <div style={{ fontWeight: 700 }}>{p.name}</div>
                                                            <div className="small" style={{ opacity: 0.85 }}>{p.email}</div>
                                                        </div>
                                                        <button className="btn btn-sm btn-outline-secondary" onClick={() => toggleRegistered(p.id)}>
                                                            Mark Unregistered
                                                        </button>
                                                    </div>
                                                </div>
                                            ))
                                        ) : (
                                            <div className={styles.optionCard} style={{ padding: '1rem' }}>
                                                No registrations yet.
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 4: Final Review */}
                        {currentStep === 4 && (
                            <div className={`${styles.section} text-center`}>
                                <h2 className={styles.title}>All Set!</h2>
                                <p className={styles.subtitle} style={{ marginBottom: '2rem' }}>
                                    Your tournament <strong>{tournamentName}</strong> has been configured with {rounds.length} rounds.
                                </p>
                                <div className="d-flex justify-content-center">
                                    <div className={styles.optionCard} style={{ width: '300px' }}>
                                        <i className="fas fa-play-circle" style={{ fontSize: '5rem', color: '#6366f1', marginBottom: '1rem' }}></i>
                                        <p>Ready to go live!</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Footer Buttons */}
                        <div className={styles.actionButtons}>
                            <button
                                className={`${styles.btn} ${styles.btnSecondary}`}
                                onClick={handleBack}
                            >
                                {currentStep === 1 ? 'Cancel' : 'Back'}
                            </button>

                            <button
                                className={`${styles.btn} ${styles.btnPrimary}`}
                                style={{ marginLeft: 'auto' }}
                                onClick={currentStep === 4 ? () => navigate('/dashboard') : handleNext}
                            >
                                {currentStep === 4 ? 'Finish' : 'Next Step'}
                            </button>
                        </div>
                    </div>

                    {/* Confirmation Modal Overlay */}
                    {showDeleteModal && (
                        <div className={styles.modalOverlay}>
                            <div className={styles.modalCard}>
                                <div className={styles.modalHeader}>
                                    <i className="fas fa-exclamation-circle" style={{ color: '#ef4444', fontSize: '2rem' }}></i>
                                    <h3>Delete {roundToDelete?.name}?</h3>
                                </div>
                                <p>Are you sure you want to remove this round? This action cannot be undone.</p>
                                <div className={styles.modalActions}>
                                    <button
                                        className={styles.btnSecondary}
                                        onClick={() => setShowDeleteModal(false)}
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        className={styles.btnDanger}
                                        onClick={confirmDelete}
                                    >
                                        Yes, Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                </div>
            ) : (
                <GameConfig
                    roundData={activeRound}
                    onBack={() => setIsConfiguringGame(false)}
                    onSave={(configData) => {
                        updateRoundNested(activeRound.id, 'gameSetup', 'config', configData);
                        setIsConfiguringGame(false);
                    }}
                />
            )}
        </>
    );
}
