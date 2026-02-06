import { useEffect, useState } from 'react'
import '../styles/ScheduleRounds.css'

export default function ScheduleRounds({ organisation, onBack, onAnyRoundScheduled }) {
    const [schedules, setSchedules] = useState([
        {
            id: 1,
            round: 'Round 1',
            startDate: '2026-02-10',
            startTime: '10:00',
            endDate: '2026-02-10',
            endTime: '12:00',
            status: 'scheduled'
        },
        {
            id: 2,
            round: 'Round 2',
            startDate: '2026-02-15',
            startTime: '14:00',
            endDate: '2026-02-15',
            endTime: '16:00',
            status: 'scheduled'
        }
    ])

    const [newSchedule, setNewSchedule] = useState({
        round: '',
        startDate: '',
        startTime: '',
        endDate: '',
        endTime: ''
    })

    const handleScheduleChange = (e) => {
        const { name, value } = e.target
        setNewSchedule(prev => ({ ...prev, [name]: value }))
    }

    const addSchedule = () => {
        if (newSchedule.round && newSchedule.startDate && newSchedule.startTime) {
            setSchedules([...schedules, {
                id: Date.now(),
                ...newSchedule,
                status: 'scheduled'
            }])
            setNewSchedule({ round: '', startDate: '', startTime: '', endDate: '', endTime: '' })
            if (typeof onAnyRoundScheduled === 'function') {
                onAnyRoundScheduled()
            }
        }
    }

    const deleteSchedule = (id) => {
        setSchedules(schedules.filter(schedule => schedule.id !== id))
    }

    useEffect(() => {
        if (schedules.length > 0 && typeof onAnyRoundScheduled === 'function') {
            onAnyRoundScheduled()
        }
    }, [schedules.length, onAnyRoundScheduled])

    return (
        <div className="schedule-rounds container-fluid py-4 py-md-5">
            <div className="schedule-wrapper container-fluid px-3 px-lg-5">
                {/* Header */}
                <div className="header-section mb-5">
                    <div className="d-flex align-items-center justify-content-between mb-4">
                        <div className="d-flex align-items-center">
                            {typeof onBack === 'function' && (
                                <button 
                                    className="btn btn-icon-back me-3" 
                                    onClick={onBack}
                                >
                                    <i className="bi bi-chevron-left"></i>
                                </button>
                            )}
                            <div>
                                <h1 className="display-6 fw-bold gradient-text mb-2">Tournament Schedule</h1>
                                <p className="text-muted mb-0">Plan and manage match schedules efficiently</p>
                            </div>
                        </div>
                        <div className="d-flex align-items-center">
                            <span className="badge bg-primary-soft text-primary px-3 py-2 me-3">
                                <i className="bi bi-people-fill me-2"></i>
                                {organisation?.participants?.length || 0} Participants
                            </span>
                            <button className="btn btn-primary btn-lg px-4 shadow-primary">
                                <i className="bi bi-calendar-week me-2"></i>
                                Calendar View
                            </button>
                        </div>
                    </div>
                </div>

                <div className="row g-4">
                    {/* Scheduled Matches - Left Column */}
                    <div className="col-lg-8">
                        <div className="card border-0 shadow-lg card-glass mb-4">
                            <div className="card-header bg-transparent border-0 py-4 px-4">
                                <div className="d-flex align-items-center justify-content-between">
                                    <div>
                                        <h2 className="h4 fw-bold mb-1">
                                            <i className="bi bi-calendar2-check text-primary me-2"></i>
                                            Scheduled Matches
                                        </h2>
                                        <p className="text-muted mb-0">All upcoming tournament rounds</p>
                                    </div>
                                    <span className="badge bg-success bg-opacity-20 text-success px-3 py-2">
                                        {schedules.length} Active
                                    </span>
                                </div>
                            </div>
                            <div className="card-body p-4">
                                <div className="schedules-grid">
                                    {schedules.map(schedule => (
                                        <div key={schedule.id} className="schedule-item card border-0 shadow-sm mb-4 bg-dark-soft">
                                            <div className="card-body p-4">
                                                <div className="d-flex align-items-start justify-content-between mb-3">
                                                    <div>
                                                        <div className="d-flex align-items-center mb-2">
                                                            <span className="badge bg-primary bg-opacity-20 text-primary px-3 py-1 me-3">
                                                                {schedule.round}
                                                            </span>
                                                            <span className="badge bg-success bg-opacity-20 text-success px-3 py-1">
                                                                <i className="bi bi-check-circle-fill me-1"></i>
                                                                {schedule.status}
                                                            </span>
                                                        </div>
                                                        <h4 className="h5 fw-bold mb-0">{schedule.round}</h4>
                                                    </div>
                                                    <button 
                                                        className="btn btn-link text-danger p-0"
                                                        onClick={() => deleteSchedule(schedule.id)}
                                                    >
                                                        <i className="bi bi-trash fs-5"></i>
                                                    </button>
                                                </div>

                                                <div className="row g-4 mb-4">
                                                    <div className="col-md-6">
                                                        <div className="timeline-card bg-dark p-4 rounded-3">
                                                            <div className="d-flex align-items-center mb-2">
                                                                <div className="icon-circle bg-primary bg-opacity-20 me-3">
                                                                    <i className="bi bi-play-circle text-primary"></i>
                                                                </div>
                                                                <div>
                                                                    <p className="text-muted small mb-0">START</p>
                                                                    <h6 className="fw-bold mb-0">{schedule.startDate}</h6>
                                                                    <p className="text-primary mb-0">
                                                                        <i className="bi bi-clock me-1"></i>
                                                                        {schedule.startTime}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <div className="col-md-6">
                                                        <div className="timeline-card bg-dark p-4 rounded-3">
                                                            <div className="d-flex align-items-center mb-2">
                                                                <div className="icon-circle bg-warning bg-opacity-20 me-3">
                                                                    <i className="bi bi-flag text-warning"></i>
                                                                </div>
                                                                <div>
                                                                    <p className="text-muted small mb-0">END</p>
                                                                    <h6 className="fw-bold mb-0">{schedule.endDate}</h6>
                                                                    <p className="text-warning mb-0">
                                                                        <i className="bi bi-clock me-1"></i>
                                                                        {schedule.endTime}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>

                                                <div className="d-flex align-items-center justify-content-between border-top border-secondary pt-3">
                                                    <div className="d-flex align-items-center">
                                                        <div className="avatar-group me-3">
                                                            <i className="bi bi-people-fill text-muted fs-5"></i>
                                                        </div>
                                                        <div>
                                                            <p className="text-muted small mb-0">Participants</p>
                                                            <p className="fw-bold mb-0">{organisation?.participants?.length || 0} Players</p>
                                                        </div>
                                                    </div>
                                                    <div className="d-flex gap-2">
                                                        <button className="btn btn-outline-primary btn-sm px-3">
                                                            <i className="bi bi-pencil-square me-2"></i>
                                                            Edit
                                                        </button>
                                                        <button className="btn btn-primary btn-sm px-4 shadow-sm">
                                                            <i className="bi bi-envelope me-2"></i>
                                                            Invite
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Add New Schedule - Right Column */}
                    <div className="col-lg-4">
                        <div className="card border-0 shadow-lg card-glass sticky-top" style={{ top: '20px' }}>
                            <div className="card-header bg-transparent border-0 py-4 px-4">
                                <h2 className="h4 fw-bold mb-1">
                                    <i className="bi bi-plus-circle-fill text-success me-2"></i>
                                    Schedule New Match
                                </h2>
                                <p className="text-muted mb-0">Add upcoming tournament rounds</p>
                            </div>
                            <div className="card-body p-4">
                                <div className="form-section">
                                    <div className="mb-4">
                                        <label className="form-label fw-bold mb-2 d-flex align-items-center">
                                            <i className="bi bi-trophy text-warning me-2"></i>
                                            Match Round
                                        </label>
                                        <select
                                            name="round"
                                            value={newSchedule.round}
                                            onChange={handleScheduleChange}
                                            className="form-select form-select-lg bg-dark border-secondary text-white"
                                        >
                                            <option value="">Select Round</option>
                                            <option value="Round 1">Round 1</option>
                                            <option value="Round 2">Round 2</option>
                                            <option value="Quarter Finals">Quarter Finals</option>
                                            <option value="Semi Finals">Semi Finals</option>
                                            <option value="Finals">Finals</option>
                                            <option value="Tie-Breaker">Tie-Breaker</option>
                                        </select>
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label fw-bold mb-2 d-flex align-items-center">
                                            <i className="bi bi-calendar2-date text-primary me-2"></i>
                                            Start Date & Time
                                        </label>
                                        <div className="row g-3">
                                            <div className="col-12">
                                                <input
                                                    type="date"
                                                    name="startDate"
                                                    value={newSchedule.startDate}
                                                    onChange={handleScheduleChange}
                                                    className="form-control bg-dark border-secondary text-white"
                                                />
                                            </div>
                                            <div className="col-12">
                                                <input
                                                    type="time"
                                                    name="startTime"
                                                    value={newSchedule.startTime}
                                                    onChange={handleScheduleChange}
                                                    className="form-control bg-dark border-secondary text-white"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <div className="mb-4">
                                        <label className="form-label fw-bold mb-2 d-flex align-items-center">
                                            <i className="bi bi-calendar2-check text-warning me-2"></i>
                                            End Date & Time
                                        </label>
                                        <div className="row g-3">
                                            <div className="col-12">
                                                <input
                                                    type="date"
                                                    name="endDate"
                                                    value={newSchedule.endDate}
                                                    onChange={handleScheduleChange}
                                                    className="form-control bg-dark border-secondary text-white"
                                                />
                                            </div>
                                            <div className="col-12">
                                                <input
                                                    type="time"
                                                    name="endTime"
                                                    value={newSchedule.endTime}
                                                    onChange={handleScheduleChange}
                                                    className="form-control bg-dark border-secondary text-white"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    <button 
                                        className="btn btn-success btn-lg w-100 py-3 shadow-success"
                                        onClick={addSchedule}
                                        disabled={!newSchedule.round || !newSchedule.startDate}
                                    >
                                        <i className="bi bi-calendar-plus me-2"></i>
                                        Schedule Match
                                    </button>

                                    <div className="text-center mt-4">
                                        <p className="text-muted small mb-0">
                                            <i className="bi bi-info-circle me-2"></i>
                                            All scheduled matches will be visible to participants
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

            </div>
        </div>
    )
}