import { useState, useMemo, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styles from '../styles/team.module.css';

export default function Team() {
    const navigate = useNavigate();
    const location = useLocation();
    const roundId = location.state?.roundId;

    const baseUrl = useMemo(() => (import.meta?.env?.VITE_PLATFORM_BACKEND_URL || 'http://platform-poc.zdotapps.in').replace(/\/$/, ''), []);
    const isDev = Boolean(import.meta?.env?.DEV)
        || (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'));
    const apiRoot = isDev ? '/api' : `${baseUrl}/api`;
    const [participants, setParticipants] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [loadError, setLoadError] = useState(null);

    const [filters, setFilters] = useState({
        organization: '',
        department: '',
        designation: '',
        location: '',
        expertiseSubjects: ''
    });

    const [teamConfig, setTeamConfig] = useState({
        numTeams: 0,
        membersPerTeam: 0,
        teamNames: []
    });

    const [teams, setTeams] = useState([]);
    const [draggedParticipant, setDraggedParticipant] = useState(null);

    useEffect(() => {
        let cancelled = false;
        const load = async () => {
            setIsLoading(true);
            setLoadError(null);
            try {
                const url = `${apiRoot}/quiz_standardization/participate/all/`;
                const res = await fetch(url, {
                    method: 'GET',
                    headers: { Accept: 'application/json' },
                });

                const resp = await res.json().catch(() => null);
                if (!res.ok) {
                    const msg = resp?.message || resp?.detail || `Request failed (${res.status})`;
                    throw new Error(msg);
                }

                const rawList = Array.isArray(resp) ? resp : (Array.isArray(resp?.data) ? resp.data : []);
                const normalized = rawList.map((p) => {
                    const id = p?.id_participant ?? p?.participant_id ?? p?.id;
                    const fname = (p?.fname || '').trim();
                    const lname = (p?.lname || '').trim();
                    const name = (p?.name || `${fname}${fname && lname ? ' ' : ''}${lname}` || '').trim();
                    return {
                        id,
                        name: name || `Participant ${id}`,
                        email: p?.email || '',
                        organization: p?.organization_name || p?.organization || '',
                        department: p?.department || '',
                        designation: p?.designation || '',
                        location: p?.location || '',
                        expertiseSubjects: p?.expertise_sub || p?.expertiseSubjects || '',
                    };
                }).filter(p => p?.id != null);

                if (!cancelled) setParticipants(normalized);
            } catch (e) {
                if (!cancelled) setLoadError(e?.message || 'Failed to load participants');
            } finally {
                if (!cancelled) setIsLoading(false);
            }
        };

        load();
        return () => { cancelled = true; };
    }, [apiRoot]);

    // Get unique values for dropdowns
    const organizations = useMemo(() => [...new Set(participants.map(p => p.organization).filter(Boolean))], [participants]);
    const departments = useMemo(() => [...new Set(participants.map(p => p.department).filter(Boolean))], [participants]);
    const designations = useMemo(() => [...new Set(participants.map(p => p.designation).filter(Boolean))], [participants]);
    const locations = useMemo(() => [...new Set(participants.map(p => p.location).filter(Boolean))], [participants]);
    const expertiseSubjectsList = useMemo(() => [...new Set(participants.map(p => p.expertiseSubjects).filter(Boolean))], [participants]);

    const filteredParticipants = useMemo(() => {
        return participants.filter(p => {
            const matchOrg = !filters.organization || p.organization === filters.organization;
            const matchDept = !filters.department || p.department === filters.department;
            const matchDesig = !filters.designation || p.designation === filters.designation;
            const matchLoc = !filters.location || p.location === filters.location;
            const matchExp = !filters.expertiseSubjects || p.expertiseSubjects === filters.expertiseSubjects;
            return matchOrg && matchDept && matchDesig && matchLoc && matchExp;
        });
    }, [filters, participants]);

    const handleFilterChange = (field, value) => {
        setFilters(prev => ({ ...prev, [field]: value }));
        setTeams([]); // Reset teams when filters change to maintain consistency
    };

    // THIS IS THE NEW "ADD TEAM +" LOGIC
    const handleInitializeTeams = () => {
        const numTeams = Number.parseInt(teamConfig.numTeams, 10) || 0;
        const membersPerTeam = Number.parseInt(teamConfig.membersPerTeam, 10) || 0;

        if (numTeams <= 0 || membersPerTeam <= 0) {
            alert('Please enter Number of Teams and Max Members Per Team greater than 0.');
            return;
        }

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
            if (field === 'numTeams') {
                const num = Number.parseInt(value, 10) || 0;
                if (num <= 0) {
                    updated.teamNames = [];
                } else {
                    const names = [];
                    for (let i = 0; i < num; i++) {
                        names.push(prev.teamNames[i] || `Team ${String.fromCharCode(65 + i)}`);
                    }
                    updated.teamNames = names;
                }
            }
            return updated;
        });
    };

    const handleTeamNameChange = (idx, name) => {
        setTeamConfig(prev => ({
            ...prev,
            teamNames: prev.teamNames.map((n, i) => i === idx ? name : n)
        }));
        // If teams are already generated, update the name live
        if (teams.length > 0) {
            setTeams(prev => prev.map((t, i) => i === idx ? { ...t, name } : t));
        }
    };

    // Drag and drop handlers
    const handleDragStart = (participant) => setDraggedParticipant(participant);
    const handleDragOver = (e) => e.preventDefault();

    const handleDrop = (e, teamId) => {
        e.preventDefault();
        if (!draggedParticipant) return;

        const isAlreadyAssigned = teams.some(t => t.members.some(m => m.id === draggedParticipant.id));
        
        if (isAlreadyAssigned) {
            setTeams(prev => prev.map(t => ({
                ...t,
                members: t.members.filter(m => m.id !== draggedParticipant.id)
            })));
        }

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
        const numTeams = Number.parseInt(teamConfig.numTeams, 10) || 0;
        const membersPerTeam = Number.parseInt(teamConfig.membersPerTeam, 10) || 0;

        if (numTeams <= 0 || membersPerTeam <= 0) {
            alert('Please enter Number of Teams and Max Members Per Team greater than 0.');
            return;
        }

        if (teams.length === 0) handleInitializeTeams();
        
        const shuffled = [...filteredParticipants].sort(() => Math.random() - 0.5);
        const newTeams = teamConfig.teamNames.map((name, idx) => ({
            id: idx,
            name: name,
            members: []
        }));

        let teamIdx = 0;
        shuffled.forEach(p => {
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
        const teamsData = teams.map(t => ({ name: t.name, members: t.members.map(m => m.id) }));
        localStorage.setItem(`round_${roundId}_teams`, JSON.stringify(teamsData));
        navigate('/dashboard/tournament-setup', { state: { roundId, teams: teamsData, step: 2, expandRound: true } });
    };

    return (
        <div className={styles.container}>
            <div className={`${styles.header} ${styles.headerRow}`}>
                <div>
                    <h1 className={styles.title}>Team Formation</h1>
                    <p className={styles.subtitle}>Configure settings and organize your teams</p>
                </div>
            </div>

            {loadError && (
                <div className={styles.dropHint} style={{ marginBottom: '1rem' }}>
                    {loadError}
                </div>
            )}

            {/* 2. Team Configuration Section (DIRECTLY VISIBLE) */}
            <div className={styles.teamConfigSection}>
                <h3 className={styles.sectionTitle}>Team Settings</h3>
                <div className={styles.configGrid}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Number of Teams</label>
                        <input type="number" className={styles.input} min="0" value={teamConfig.numTeams} onChange={(e) => handleTeamConfigChange('numTeams', e.target.value)} />
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Max Members Per Team</label>
                        <input type="number" className={styles.input} min="0" value={teamConfig.membersPerTeam} onChange={(e) => handleTeamConfigChange('membersPerTeam', e.target.value)} />
                    </div>
                </div>

                <div className={styles.teamNamesSection}>
                    <label className={styles.label}>Customize Names</label>
                    <div className={styles.teamNamesGrid}>
                        {teamConfig.teamNames.map((name, idx) => (
                            <input key={idx} type="text" className={styles.input} value={name} onChange={(e) => handleTeamNameChange(idx, e.target.value)} placeholder={`Team ${idx + 1}`} />
                        ))}
                    </div>
                </div>

                <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
                    <button className={styles.btnPrimary} onClick={handleInitializeTeams}>
                        <i className="fas fa-plus"></i> Generate Team
                    </button>
                    <button className={styles.btnSecondary} onClick={handleAutoAssign}>
                        <i className="fas fa-magic"></i> Auto Assign All
                    </button>
                </div>
            </div>
            {/* 1. Filters Section */}
            <div className={styles.filtersSection}>
                <h3 className={styles.sectionTitle}><i className="fas fa-filter"></i> Filters</h3>
                <div className={styles.filtersGrid}>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Organization</label>
                        <select className={styles.input} value={filters.organization} onChange={(e) => handleFilterChange('organization', e.target.value)}>
                            <option value="">All Organizations</option>
                            {organizations.map(org => <option key={org} value={org}>{org}</option>)}
                        </select>
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Department</label>
                        <select className={styles.input} value={filters.department} onChange={(e) => handleFilterChange('department', e.target.value)}>
                            <option value="">All Departments</option>
                            {departments.map(dept => <option key={dept} value={dept}>{dept}</option>)}
                        </select>
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Designation</label>
                        <select className={styles.input} value={filters.designation} onChange={(e) => handleFilterChange('designation', e.target.value)}>
                            <option value="">All Designations</option>
                            {designations.map(desig => <option key={desig} value={desig}>{desig}</option>)}
                        </select>
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Location</label>
                        <select className={styles.input} value={filters.location} onChange={(e) => handleFilterChange('location', e.target.value)}>
                            <option value="">All Locations</option>
                            {locations.map(loc => <option key={loc} value={loc}>{loc}</option>)}
                        </select>
                    </div>
                    <div className={styles.formGroup}>
                        <label className={styles.label}>Expertise Subjects</label>
                        <select className={styles.input} value={filters.expertiseSubjects} onChange={(e) => handleFilterChange('expertiseSubjects', e.target.value)}>
                            <option value="">All Expertise</option>
                            {expertiseSubjectsList.map(exp => <option key={exp} value={exp}>{exp}</option>)}
                        </select>
                    </div>
                </div>
            </div>

            {/* 3. Available Participants */}
            <div className={styles.participantsSection}>
                <h3 className={styles.sectionTitle}>
                    Available Participants 
                    <span className={styles.countBadge}>{filteredParticipants.length}</span>
                </h3>
                <div className={styles.participantsList}>
                    {filteredParticipants.map(p => (
                        <div key={p.id} className={styles.participantChip} draggable onDragStart={() => handleDragStart(p)}>
                            <span className={styles.participantName}>{p.name}</span>
                            <span className={styles.participantInfo}>{p.department}</span>
                            <i className="fas fa-grip-lines" style={{ marginLeft: 'auto', color: '#666' }}></i>
                        </div>
                    ))}
                </div>
            </div>

            {/* 4. Teams Display (Forms when clicking Add Team +) */}
            {teams.length > 0 && (
                <div className={styles.teamsSection}>
                    <h3 className={styles.sectionTitle}>Generated Teams</h3>
                    <div className={styles.teamsGrid}>
                        {teams.map(team => (
                            <div key={team.id} className={styles.teamCard} onDragOver={handleDragOver} onDrop={(e) => handleDrop(e, team.id)}>
                                <div className={styles.teamHeader}>
                                    <h4 className={styles.teamName}>{team.name}</h4>
                                    <span className={styles.teamCount}>{team.members.length} / {teamConfig.membersPerTeam}</span>
                                </div>
                                <div className={styles.teamMembers}>
                                    {team.members.length === 0 ? (
                                        <p className={styles.dropHint}>Drag participants here</p>
                                    ) : (
                                        team.members.map(member => (
                                            <div key={member.id} className={styles.teamMember}>
                                                <span>{member.name}</span>
                                                <button className={styles.removeBtn} onClick={() => removeFromTeam(team.id, member.id)}>
                                                    <i className="fas fa-times"></i>
                                                </button>
                                            </div>
                                        ))
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            )}

            <div className={styles.actionButtons}>
                <button className={styles.btnSecondary} onClick={() => navigate(-1)}>Back</button>
                {teams.length > 0 && (
                    <button className={styles.btnPrimary} onClick={handleDone}>
                        Save Teams <i className="fas fa-check"></i>
                    </button>
                )}
            </div>
        </div>
    );
}