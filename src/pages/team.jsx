import { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styles from '../styles/team.module.css';

// Mock participants data
const mockParticipants = [
    { id: 1, name: 'John Doe', email: 'john@company.com', organization: 'Org A', department: 'Engineering', designation: 'Developer' },
    { id: 2, name: 'Jane Smith', email: 'jane@company.com', organization: 'Org A', department: 'Engineering', designation: 'Senior Developer' },
    { id: 3, name: 'Bob Wilson', email: 'bob@company.com', organization: 'Org A', department: 'Marketing', designation: 'Manager' },
    { id: 4, name: 'Alice Brown', email: 'alice@company.com', organization: 'Org B', department: 'Sales', designation: 'Executive' },
    { id: 5, name: 'Charlie Davis', email: 'charlie@company.com', organization: 'Org B', department: 'Engineering', designation: 'Junior Developer' },
    { id: 6, name: 'Diana Evans', email: 'diana@company.com', organization: 'Org C', department: 'HR', designation: 'Director' },
    { id: 7, name: 'Frank Green', email: 'frank@company.com', organization: 'Org C', department: 'Marketing', designation: 'Specialist' },
    { id: 8, name: 'Grace Hall', email: 'grace@company.com', organization: 'Org A', department: 'Sales', designation: 'Manager' },
    { id: 9, name: 'Henry King', email: 'henry@company.com', organization: 'Org B', department: 'Engineering', designation: 'Developer' },
    { id: 10, name: 'Ivy Lee', email: 'ivy@company.com', organization: 'Org C', department: 'Sales', designation: 'Executive' },
];

export default function Team() {
    const navigate = useNavigate();
    const location = useLocation();
    const roundId = location.state?.roundId;

    const [filters, setFilters] = useState({
        organization: '',
        department: '',
        designation: ''
    });

    const [showTeamForm, setShowTeamForm] = useState(false);
    const [teamConfig, setTeamConfig] = useState({
        numTeams: 2,
        membersPerTeam: 3,
        teamNames: ['Team A', 'Team B']
    });

    const [teams, setTeams] = useState([]);
    const [availableParticipants, setAvailableParticipants] = useState([]);
    const [draggedParticipant, setDraggedParticipant] = useState(null);

    // Get unique values for dropdowns
    const organizations = useMemo(() => [...new Set(mockParticipants.map(p => p.organization))], []);
    const departments = useMemo(() => [...new Set(mockParticipants.map(p => p.department))], []);
    const designations = useMemo(() => [...new Set(mockParticipants.map(p => p.designation))], []);

    // Filter participants
    const filteredParticipants = useMemo(() => {
        return mockParticipants.filter(p => {
            const matchOrg = !filters.organization || p.organization === filters.organization;
            const matchDept = !filters.department || p.department === filters.department;
            const matchDesig = !filters.designation || p.designation === filters.designation;
            return matchOrg && matchDept && matchDesig;
        });
    }, [filters]);

    const handleFilterChange = (field, value) => {
        setFilters(prev => ({ ...prev, [field]: value }));
        // Reset teams when filters change
        setTeams([]);
        setShowTeamForm(false);
    };

    const handleFormTeamClick = () => {
        setAvailableParticipants([...filteredParticipants]);
        setShowTeamForm(true);
        // Initialize empty teams
        const initialTeams = teamConfig.teamNames.map((name, idx) => ({
            id: idx,
            name: name,
            members: []
        }));
        setTeams(initialTeams);
    };

    const handleTeamConfigChange = (field, value) => {
        setTeamConfig(prev => {
            const updated = { ...prev, [field]: value };
            // Update team names array when numTeams changes
            if (field === 'numTeams') {
                const num = parseInt(value) || 1;
                const names = [];
                for (let i = 0; i < num; i++) {
                    names.push(prev.teamNames[i] || `Team ${String.fromCharCode(65 + i)}`);
                }
                updated.teamNames = names;
            }
            return updated;
        });
    };

    const handleTeamNameChange = (idx, name) => {
        setTeamConfig(prev => ({
            ...prev,
            teamNames: prev.teamNames.map((n, i) => i === idx ? name : n)
        }));
        setTeams(prev => prev.map((t, i) => i === idx ? { ...t, name } : t));
    };

    // Drag and drop handlers
    const handleDragStart = (participant) => {
        setDraggedParticipant(participant);
    };

    const handleDragOver = (e) => {
        e.preventDefault();
    };

    const handleDrop = (e, teamId) => {
        e.preventDefault();
        if (!draggedParticipant) return;

        // Check if participant is already in any team
        const isAlreadyAssigned = teams.some(t => t.members.some(m => m.id === draggedParticipant.id));
        
        if (isAlreadyAssigned) {
            // Remove from current team first
            setTeams(prev => prev.map(t => ({
                ...t,
                members: t.members.filter(m => m.id !== draggedParticipant.id)
            })));
        }

        // Add to new team if not full
        setTeams(prev => prev.map(t => {
            if (t.id === teamId) {
                if (t.members.length >= teamConfig.membersPerTeam) {
                    alert(`Team ${t.name} is full!`);
                    return t;
                }
                return { ...t, members: [...t.members, draggedParticipant] };
            }
            return t;
        }));

        setDraggedParticipant(null);
    };

    const removeFromTeam = (teamId, participantId) => {
        setTeams(prev => prev.map(t => 
            t.id === teamId 
                ? { ...t, members: t.members.filter(m => m.id !== participantId) }
                : t
        ));
    };

    const handleAutoAssign = () => {
        // Auto assign participants to teams evenly
        const shuffled = [...availableParticipants].sort(() => Math.random() - 0.5);
        const newTeams = teamConfig.teamNames.map((name, idx) => ({
            id: idx,
            name: name,
            members: []
        }));

        let teamIdx = 0;
        shuffled.forEach(p => {
            // Find team with space
            let attempts = 0;
            while (newTeams[teamIdx].members.length >= teamConfig.membersPerTeam && attempts < newTeams.length) {
                teamIdx = (teamIdx + 1) % newTeams.length;
                attempts++;
            }
            if (newTeams[teamIdx].members.length < teamConfig.membersPerTeam) {
                newTeams[teamIdx].members.push(p);
                teamIdx = (teamIdx + 1) % newTeams.length;
            }
        });

        setTeams(newTeams);
    };

    const handleDone = () => {
        const teamsData = teams.map(t => ({
            name: t.name,
            members: t.members.map(m => m.id)
        }));
        localStorage.setItem(`round_${roundId}_teams`, JSON.stringify(teamsData));
        navigate('/dashboard/tournament-setup', { state: { roundId, teams: teamsData, step: 2, expandRound: true } });
    };

    const handleBack = () => {
        navigate('/dashboard/tournament-setup', { state: { roundId, step: 2, expandRound: true } });
    };

    return (
        <div className={styles.container}>
            <div className={`${styles.header} ${styles.headerRow}`}>
                <div>
                    <h1 className={styles.title}>Form Teams</h1>
                    <p className={styles.subtitle}>Filter participants and create teams</p>
                </div>
                {!showTeamForm && filteredParticipants.length > 0 && (
                    <button className={styles.btnPrimary} onClick={handleFormTeamClick}>
                        <i className="fas fa-users"></i> Form a Team
                    </button>
                )}
            </div>

            {/* Filters */}
            <div className={styles.filtersSection}>
                <h3 className={styles.sectionTitle}>Filters</h3>
                <div className={styles.filtersGrid}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Organization</label>
                        <select 
                            className={styles.input}
                            value={filters.organization}
                            onChange={(e) => handleFilterChange('organization', e.target.value)}
                        >
                            <option value="">All Organizations</option>
                            {organizations.map(org => (
                                <option key={org} value={org}>{org}</option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Department</label>
                        <select 
                            className={styles.input}
                            value={filters.department}
                            onChange={(e) => handleFilterChange('department', e.target.value)}
                        >
                            <option value="">All Departments</option>
                            {departments.map(dept => (
                                <option key={dept} value={dept}>{dept}</option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Designation</label>
                        <select 
                            className={styles.input}
                            value={filters.designation}
                            onChange={(e) => handleFilterChange('designation', e.target.value)}
                        >
                            <option value="">All Designations</option>
                            {designations.map(desig => (
                                <option key={desig} value={desig}>{desig}</option>
                            ))}
                        </select>
                    </div>
                </div>
            </div>

            {/* Available Participants */}
            <div className={styles.participantsSection}>
                <h3 className={styles.sectionTitle}>
                    Available Participants 
                    <span className={styles.countBadge}>{filteredParticipants.length}</span>
                </h3>
                
                {filteredParticipants.length === 0 ? (
                    <p className={styles.emptyMessage}>No participants match the selected filters</p>
                ) : (
                    <div className={styles.participantsList}>
                        {filteredParticipants.map(p => (
                            <div 
                                key={p.id}
                                className={styles.participantChip}
                                draggable
                                onDragStart={() => handleDragStart(p)}
                            >
                                <span className={styles.participantName}>{p.name}</span>
                                <span className={styles.participantInfo}>{p.department} • {p.designation}</span>
                                <i className="fas fa-grip-lines" style={{ marginLeft: 'auto', color: '#666' }}></i>
                            </div>
                        ))}
                    </div>
                )}
            </div>

            {/* Team Configuration */}
            {showTeamForm && (
                <div className={styles.teamConfigSection}>
                    <h3 className={styles.sectionTitle}>Team Configuration</h3>
                    
                    <div className={styles.configGrid}>
                        <div className={styles.formGroup}>
                            <label className={styles.label}>Number of Teams</label>
                            <input 
                                type="number"
                                className={styles.input}
                                min="1"
                                max="10"
                                value={teamConfig.numTeams}
                                onChange={(e) => handleTeamConfigChange('numTeams', e.target.value)}
                            />
                        </div>

                        <div className={styles.formGroup}>
                            <label className={styles.label}>Members per Team</label>
                            <input 
                                type="number"
                                className={styles.input}
                                min="1"
                                max="20"
                                value={teamConfig.membersPerTeam}
                                onChange={(e) => handleTeamConfigChange('membersPerTeam', e.target.value)}
                            />
                        </div>
                    </div>

                    <div className={styles.teamNamesSection}>
                        <label className={styles.label}>Team Names</label>
                        <div className={styles.teamNamesGrid}>
                            {teamConfig.teamNames.map((name, idx) => (
                                <input
                                    key={idx}
                                    type="text"
                                    className={styles.input}
                                    value={name}
                                    onChange={(e) => handleTeamNameChange(idx, e.target.value)}
                                    placeholder={`Team ${idx + 1}`}
                                />
                            ))}
                        </div>
                    </div>

                    <button className={styles.btnSecondary} onClick={handleAutoAssign}>
                        <i className="fas fa-magic"></i> Auto Assign All
                    </button>
                </div>
            )}

            {/* Teams Display */}
            {teams.length > 0 && (
                <div className={styles.teamsSection}>
                    <h3 className={styles.sectionTitle}>
                        Teams
                        <span className={styles.countBadge}>
                            {teams.reduce((acc, t) => acc + t.members.length, 0)} / {filteredParticipants.length} assigned
                        </span>
                    </h3>

                    <div className={styles.teamsGrid}>
                        {teams.map(team => (
                            <div 
                                key={team.id}
                                className={styles.teamCard}
                                onDragOver={handleDragOver}
                                onDrop={(e) => handleDrop(e, team.id)}
                            >
                                <div className={styles.teamHeader}>
                                    <h4 className={styles.teamName}>{team.name}</h4>
                                    <span className={styles.teamCount}>
                                        {team.members.length} / {teamConfig.membersPerTeam}
                                    </span>
                                </div>

                                <div className={styles.teamMembers}>
                                    {team.members.length === 0 ? (
                                        <p className={styles.dropHint}>
                                            <i className="fas fa-hand-pointer"></i> Drag participants here
                                        </p>
                                    ) : (
                                        team.members.map(member => (
                                            <div key={member.id} className={styles.teamMember}>
                                                <span>{member.name}</span>
                                                <button 
                                                    className={styles.removeBtn}
                                                    onClick={() => removeFromTeam(team.id, member.id)}
                                                >
                                                    <i className="fas fa-times"></i>
                                                </button>
                                            </div>
                                        ))
                                    )}
                                </div>

                                <div className={styles.progressBar}>
                                    <div 
                                        className={styles.progressFill}
                                        style={{ 
                                            width: `${(team.members.length / teamConfig.membersPerTeam) * 100}%`,
                                            backgroundColor: team.members.length === teamConfig.membersPerTeam ? '#22c55e' : '#6366f1'
                                        }}
                                    ></div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            {/* Action Buttons */}
            <div className={styles.actionButtons}>
                <button className={styles.btnSecondary} onClick={handleBack}>
                    <i className="fas fa-arrow-left"></i> Back
                </button>
                {teams.length > 0 && (
                    <button 
                        className={styles.btnPrimary} 
                        onClick={handleDone}
                        disabled={teams.every(t => t.members.length === 0)}
                    >
                        Done ({teams.reduce((acc, t) => acc + t.members.length, 0)} assigned) 
                        <i className="fas fa-check"></i>
                    </button>
                )}
            </div>
        </div>
    );
}
