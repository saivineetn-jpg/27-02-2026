import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styles from '../styles/individual.module.css';

export default function Individual() {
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

    const [selectedParticipants, setSelectedParticipants] = useState([]);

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

    // Filter participants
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
    };

    const toggleParticipant = (id) => {
        setSelectedParticipants(prev =>
            prev.includes(id)
                ? prev.filter(pid => pid !== id)
                : [...prev, id]
        );
    };

    const selectAll = () => {
        const allIds = filteredParticipants.map(p => p.id);
        setSelectedParticipants(allIds);
    };

    const deselectAll = () => {
        setSelectedParticipants([]);
    };

    const handleDone = () => {
        // Store selected participants in localStorage or state management
        const selectedData = participants.filter(p => selectedParticipants.includes(p.id));
        localStorage.setItem(`round_${roundId}_participants`, JSON.stringify(selectedData));
        navigate('/dashboard/tournament-setup', { state: { roundId, selectedParticipants: selectedData, step: 2, expandRound: true } });
    };

    const handleBack = () => {
        navigate('/dashboard/tournament-setup', { state: { roundId, step: 2, expandRound: true } });
    };

    return (
        <div className={styles.container}>
            <div className={styles.header}>
                <h1 className={styles.title}>Select Individual Participants</h1>
                <p className={styles.subtitle}>Filter and select participants for the round</p>
            </div>

            {isLoading && (
                <div className={styles.emptyMessage} style={{ marginBottom: '1rem' }}>
                    Loading participants...
                </div>
            )}

            {loadError && (
                <div className={styles.emptyMessage} style={{ marginBottom: '1rem' }}>
                    {loadError}
                </div>
            )}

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

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Location</label>
                        <select
                            className={styles.input}
                            value={filters.location}
                            onChange={(e) => handleFilterChange('location', e.target.value)}
                        >
                            <option value="">All Locations</option>
                            {locations.map(loc => (
                                <option key={loc} value={loc}>{loc}</option>
                            ))}
                        </select>
                    </div>

                    <div className={styles.formGroup}>
                        <label className={styles.label}>Expertise Subjects</label>
                        <select
                            className={styles.input}
                            value={filters.expertiseSubjects}
                            onChange={(e) => handleFilterChange('expertiseSubjects', e.target.value)}
                        >
                            <option value="">All Expertise</option>
                            {expertiseSubjectsList.map(exp => (
                                <option key={exp} value={exp}>{exp}</option>
                            ))}
                        </select>
                    </div>
                </div>

                <div className={styles.filterActions}>
                    <button className={styles.btnSecondary} onClick={deselectAll}>
                        Clear Selection
                    </button>
                    <button className={styles.btnPrimary} onClick={selectAll}>
                        Select All Filtered
                    </button>
                </div>
            </div>

            {/* Participants Table */}
            <div className={styles.tableSection}>
                <h3 className={styles.sectionTitle}>
                    Participants
                    <span className={styles.countBadge}>
                        {selectedParticipants.length} selected
                    </span>
                </h3>

                <div className={styles.tableContainer}>
                    <table className={styles.table}>
                        <thead>
                            <tr>
                                <th className={styles.checkboxCell}>
                                    <input
                                        type="checkbox"
                                        checked={filteredParticipants.length > 0 && filteredParticipants.every(p => selectedParticipants.includes(p.id))}
                                        onChange={(e) => e.target.checked ? selectAll() : deselectAll()}
                                    />
                                </th>
                                <th>Name</th>
                                <th>Email</th>
                                <th>Organization</th>
                                <th>Department</th>
                                <th>Designation</th>
                                <th>Location</th>
                                <th>Expertise Subjects</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredParticipants.length === 0 ? (
                                <tr>
                                    <td colSpan="8" className={styles.emptyMessage}>
                                        No participants match the selected filters
                                    </td>
                                </tr>
                            ) : (
                                filteredParticipants.map(participant => (
                                    <tr
                                        key={participant.id}
                                        className={selectedParticipants.includes(participant.id) ? styles.selectedRow : ''}
                                        onClick={() => toggleParticipant(participant.id)}
                                    >
                                        <td className={styles.checkboxCell}>
                                            <input
                                                type="checkbox"
                                                checked={selectedParticipants.includes(participant.id)}
                                                onChange={() => toggleParticipant(participant.id)}
                                                onClick={(e) => e.stopPropagation()}
                                            />
                                        </td>
                                        <td>{participant.name}</td>
                                        <td>{participant.email}</td>
                                        <td>{participant.organization}</td>
                                        <td>{participant.department}</td>
                                        <td>{participant.designation}</td>
                                        <td>{participant.location}</td>
                                        <td>{participant.expertiseSubjects}</td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </div>

            {/* Action Buttons */}
            <div className={styles.actionButtons}>
                <button className={styles.btnSecondary} onClick={handleBack}>
                    <i className="fas fa-arrow-left"></i> Back
                </button>
                <button
                    className={styles.btnPrimary}
                    onClick={handleDone}
                    disabled={isLoading || selectedParticipants.length === 0}
                >
                    Done ({selectedParticipants.length} selected) <i className="fas fa-check"></i>
                </button>
            </div>
        </div>
    );
}
