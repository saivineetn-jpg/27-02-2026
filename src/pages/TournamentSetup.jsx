import { useState, useEffect, useLayoutEffect, useMemo, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import styles from '../styles/tournament-setup.module.css';
import GameConfig from './GameConfig';

export default function TournamentSetup({ draftMode = false }) {
    const navigate = useNavigate();
    const location = useLocation();
    const [currentStep, setCurrentStep] = useState(1);
    const [isConfiguringGame, setIsConfiguringGame] = useState(false);
    const [activeRound, setActiveRound] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [submitError, setSubmitError] = useState(null);

    const [gamesByRound, setGamesByRound] = useState({});
    const [gamesLoadingByRound, setGamesLoadingByRound] = useState({});
    const [gamesErrorByRound, setGamesErrorByRound] = useState({});

    const DRAFT_STORAGE_KEY = useMemo(() => 'tournament_draft_state_v1', []);
    const SETUP_STORAGE_KEY = useMemo(() => 'tournament_setup_state_v1', []);
    const hasRestoredDraftRef = useRef(false);
    const hasRestoredSetupRef = useRef(false);
    const setupAutosaveSkippedFirstRef = useRef(false);

    const baseUrl = useMemo(() => (import.meta?.env?.VITE_PLATFORM_BACKEND_URL || 'http://platform-poc.zdotapps.in').replace(/\/$/, ''), []);
    const isDev = Boolean(import.meta?.env?.DEV)
        || (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'));
    const apiRoot = isDev ? '/api' : `${baseUrl}/api`;

    const fetchGamesForRound = async (roundId) => {
        if (!roundId) return;

        const url = `${apiRoot}/quiz_standardization/game_master/games/`;
        setGamesLoadingByRound(prev => ({ ...prev, [roundId]: true }));
        setGamesErrorByRound(prev => ({ ...prev, [roundId]: null }));

        try {
            const res = await fetch(url, {
                method: 'GET',
                headers: {
                    Accept: 'application/json',
                },
            });

            const resp = await res.json().catch(() => null);
            if (!res.ok) {
                const msg = resp?.message || resp?.detail || `Request failed (${res.status})`;
                throw new Error(msg);
            }

            setGamesByRound(prev => ({ ...prev, [roundId]: resp }));
            try {
                localStorage.setItem(`round_${roundId}_games`, JSON.stringify(resp));
            } catch {
                // ignore storage failures
            }
        } catch (e) {
            setGamesErrorByRound(prev => ({ ...prev, [roundId]: e?.message || 'Failed to fetch games' }));
        } finally {
            setGamesLoadingByRound(prev => ({ ...prev, [roundId]: false }));
        }
    };

    const getGamesListForRound = (roundId) => {
        const direct = gamesByRound?.[roundId];
        if (Array.isArray(direct)) return direct;
        if (direct && Array.isArray(direct?.data)) return direct.data;
        if (direct && Array.isArray(direct?.results)) return direct.results;

        try {
            const raw = localStorage.getItem(`round_${roundId}_games`);
            const parsed = raw ? JSON.parse(raw) : null;
            if (Array.isArray(parsed)) return parsed;
            if (parsed && Array.isArray(parsed?.data)) return parsed.data;
            if (parsed && Array.isArray(parsed?.results)) return parsed.results;
        } catch {
            // ignore parse failures
        }

        return [];
    };

    const getRoundParticipantsForApi = (round) => {
        const roundId = round?.id;

        const storedParticipants = (() => {
            try {
                const raw = localStorage.getItem(`round_${roundId}_participants`);
                return raw ? JSON.parse(raw) : null;
            } catch {
                return null;
            }
        })();

        const selectedParticipants = Array.isArray(round?.participants?.selected) ? round.participants.selected : [];

        const list = (Array.isArray(storedParticipants) && storedParticipants.length > 0)
            ? storedParticipants
            : selectedParticipants;

        return (list || [])
            .map((p) => Number.parseInt(p?.id ?? p?.participant_id ?? p?.id_participant, 10))
            .filter((id) => Number.isFinite(id));
    };

    // Handle navigation state from individual/team pages - useLayoutEffect for synchronous update
    useLayoutEffect(() => {
        const navState = location.state;
        if (navState?.step) {
            setCurrentStep(navState.step);
        }
        if (navState?.roundId && navState?.expandRound) {
            setExpandedRound(navState.roundId);
        }
    }, [location.state]);

    // General Tournament Data
    const [tournamentName, setTournamentName] = useState('');
    const [tournamentBanner, setTournamentBanner] = useState(null);
    const [bannerPreview, setBannerPreview] = useState(null);
    const [teamFormation, setTeamFormation] = useState('individual'); // 'individual' or 'team'
    const [orgId, setOrgId] = useState(1);

    // Modal State for Deletion
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [roundToDelete, setRoundToDelete] = useState(null);
    const addReminder = () => setReminders([...reminders, { id: Date.now(), value: '30', unit: 'minutes' }]);

    const removeReminder = (id) => setReminders(reminders.filter(r => r.id !== id));

    const updateReminder = (id, field, value) => {
        setReminders(prev => prev.map(rem => rem.id === id ? { ...rem, [field]: value } : rem));
    };

    // Rounds Data — initial round has type '' so first selection (Individual/Team) triggers redirect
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
                type: '',
                source: 'previous',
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

    const [expandedRound, setExpandedRound] = useState(() => {
        // Check if we have navigation state to expand a specific round
        const navState = location.state;
        if (navState?.roundId && navState?.expandRound) {
            return navState.roundId;
        }
        return rounds[0].id;
    });

    const safeJsonParse = (raw, fallback) => {
        try {
            return raw ? JSON.parse(raw) : fallback;
        } catch {
            return fallback;
        }
    };

    const persistSetupNow = () => {
        const serializableRounds = (rounds || []).map((r) => ({
            ...r,
            media: null,
            mediaPreview: r?.mediaPreview || null,
        }));

        const payload = {
            currentStep,
            tournamentName,
            teamFormation,
            orgId,
            reminders,
            rounds: serializableRounds,
            expandedRound,
            bannerPreview: bannerPreview || null,
            updatedAt: Date.now(),
        };

        try {
            localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(payload));
        } catch {
            // ignore storage failures
        }

        if (draftMode) {
            try {
                localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
            } catch {
                // ignore storage failures
            }
        }
    };

    // Draft restore (Tournament Draft only)
    useEffect(() => {
        if (!draftMode) return;
        if (hasRestoredDraftRef.current) return;

        const savedDraft = safeJsonParse(localStorage.getItem(DRAFT_STORAGE_KEY), null);
        const savedSetup = safeJsonParse(localStorage.getItem(SETUP_STORAGE_KEY), null);
        const saved = savedDraft || savedSetup;
        if (!saved) {
            hasRestoredDraftRef.current = true;
            return;
        }

        if (Number.isFinite(saved?.currentStep)) setCurrentStep(saved.currentStep);
        if (typeof saved?.tournamentName === 'string') setTournamentName(saved.tournamentName);
        if (typeof saved?.teamFormation === 'string') setTeamFormation(saved.teamFormation);
        if (Number.isFinite(saved?.orgId) && Number(saved.orgId) > 0) setOrgId(saved.orgId);
        if (Array.isArray(saved?.reminders)) setReminders(saved.reminders);
        if (Array.isArray(saved?.rounds)) setRounds(saved.rounds);
        if (saved?.expandedRound != null) setExpandedRound(saved.expandedRound);

        // Note: banner file cannot be restored; keep preview if present.
        if (typeof saved?.bannerPreview === 'string') setBannerPreview(saved.bannerPreview);

        // If we restored from setup (no existing draft), initialize draft storage too.
        if (!savedDraft && savedSetup) {
            try {
                localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(saved));
            } catch {
                // ignore storage failures
            }
        }

        hasRestoredDraftRef.current = true;
    }, [DRAFT_STORAGE_KEY, SETUP_STORAGE_KEY, draftMode]);

    // Setup restore (New Tournament only)
    useEffect(() => {
        if (draftMode) return;
        if (hasRestoredSetupRef.current) return;

        const savedSetup = safeJsonParse(localStorage.getItem(SETUP_STORAGE_KEY), null);
        if (!savedSetup) {
            hasRestoredSetupRef.current = true;
            return;
        }

        if (Number.isFinite(savedSetup?.currentStep)) setCurrentStep(savedSetup.currentStep);
        if (typeof savedSetup?.tournamentName === 'string') setTournamentName(savedSetup.tournamentName);
        if (typeof savedSetup?.teamFormation === 'string') setTeamFormation(savedSetup.teamFormation);
        if (Number.isFinite(savedSetup?.orgId) && Number(savedSetup.orgId) > 0) setOrgId(savedSetup.orgId);
        if (Array.isArray(savedSetup?.reminders)) setReminders(savedSetup.reminders);
        if (Array.isArray(savedSetup?.rounds)) setRounds(savedSetup.rounds);
        if (savedSetup?.expandedRound != null) setExpandedRound(savedSetup.expandedRound);
        if (typeof savedSetup?.bannerPreview === 'string') setBannerPreview(savedSetup.bannerPreview);

        hasRestoredSetupRef.current = true;
    }, [SETUP_STORAGE_KEY, draftMode]);

    // Draft autosave (Tournament Draft only)
    useEffect(() => {
        if (!draftMode) return;
        // avoid writing initial empty state before restore attempt
        if (!hasRestoredDraftRef.current) return;

        const serializableRounds = (rounds || []).map((r) => ({
            ...r,
            media: null,
            mediaPreview: r?.mediaPreview || null,
        }));

        const payload = {
            currentStep,
            tournamentName,
            teamFormation,
            orgId,
            reminders,
            rounds: serializableRounds,
            expandedRound,
            bannerPreview: bannerPreview || null,
            updatedAt: Date.now(),
        };

        try {
            localStorage.setItem(DRAFT_STORAGE_KEY, JSON.stringify(payload));
        } catch {
            // ignore storage failures
        }
    }, [DRAFT_STORAGE_KEY, draftMode, currentStep, tournamentName, teamFormation, orgId, reminders, rounds, expandedRound, bannerPreview]);

    // Setup autosave (New Tournament only) — skip first run so restore can apply without being overwritten
    useEffect(() => {
        if (draftMode) return;
        if (!setupAutosaveSkippedFirstRef.current) {
            setupAutosaveSkippedFirstRef.current = true;
            return;
        }

        const serializableRounds = (rounds || []).map((r) => ({
            ...r,
            media: null,
            mediaPreview: r?.mediaPreview || null,
        }));

        const payload = {
            currentStep,
            tournamentName,
            teamFormation,
            orgId,
            reminders,
            rounds: serializableRounds,
            expandedRound,
            bannerPreview: bannerPreview || null,
            updatedAt: Date.now(),
        };

        try {
            localStorage.setItem(SETUP_STORAGE_KEY, JSON.stringify(payload));
        } catch {
            // ignore storage failures
        }
    }, [SETUP_STORAGE_KEY, draftMode, currentStep, tournamentName, teamFormation, orgId, reminders, rounds, expandedRound, bannerPreview]);

    useEffect(() => {
        const navState = location.state;
        if (!navState?.roundId) return;

        setRounds(prev => prev.map(r => {
            if (r.id !== navState.roundId) return r;

            const selectedTeams = navState?.teams;
            const selectedParticipants = navState?.selectedParticipants;

            if (Array.isArray(selectedTeams) && selectedTeams.length > 0) {
                return {
                    ...r,
                    participants: {
                        ...r.participants,
                        type: 'team',
                        selected: selectedTeams,
                    },
                };
            }

            if (Array.isArray(selectedParticipants) && selectedParticipants.length > 0) {
                return {
                    ...r,
                    participants: {
                        ...r.participants,
                        type: 'individual',
                        selected: selectedParticipants,
                    },
                };
            }

            return r;
        }));

        if ((Array.isArray(navState?.teams) && navState.teams.length > 0) || (Array.isArray(navState?.selectedParticipants) && navState.selectedParticipants.length > 0)) {
            fetchGamesForRound(navState.roundId);
            setTimeout(() => {
                persistSetupNow();
            }, 0);
        }
    }, [location.state]);

    const unitToBackendUnit = {
        minutes: 1,
        hours: 2,
        days: 3,
    };

    const saveRoundParticipantsToStorage = (roundId, participants) => {
        try {
            localStorage.setItem(`round_${roundId}_participants`, JSON.stringify(participants || []));
        } catch {
            // ignore storage failures
        }
    };

    const saveRoundTeamsToStorage = (roundId, teams) => {
        try {
            localStorage.setItem(`round_${roundId}_teams`, JSON.stringify(teams || []));
        } catch {
            // ignore storage failures
        }
    };

    const readRoundParticipantsFromStorage = (roundId) => {
        try {
            const raw = localStorage.getItem(`round_${roundId}_participants`);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    };

    const readRoundTeamsFromStorage = (roundId) => {
        try {
            const raw = localStorage.getItem(`round_${roundId}_teams`);
            return raw ? JSON.parse(raw) : [];
        } catch {
            return [];
        }
    };

    const deriveParticipantsFromTeams = (teams) => {
        const idToParticipant = new Map();
        (teams || []).forEach(t => {
            (t?.members || []).forEach(memberId => {
                if (!idToParticipant.has(memberId)) {
                    idToParticipant.set(memberId, { id: memberId, name: `Participant ${memberId}` });
                }
            });
        });
        return Array.from(idToParticipant.values());
    };

    const pickWinnersSubset = (items) => {
        if (!Array.isArray(items) || items.length === 0) return [];
        const half = Math.max(1, Math.ceil(items.length / 2));
        return items.slice(0, half);
    };

    const scheduleTypeToMode = {
        fixed: 1,
        anytime: 2,
    };

    const buildDatetime = (date, time) => {
        if (!date) return null;
        const t = time || '00:00';
        return `${date}T${t}:00`;
    };

    const getRoundTeamsForApi = (round) => {
        const roundId = round?.id;

        const storedParticipants = (() => {
            try {
                const raw = localStorage.getItem(`round_${roundId}_participants`);
                return raw ? JSON.parse(raw) : null;
            } catch {
                return null;
            }
        })();

        const storedTeams = (() => {
            try {
                const raw = localStorage.getItem(`round_${roundId}_teams`);
                return raw ? JSON.parse(raw) : null;
            } catch {
                return null;
            }
        })();

        if (Array.isArray(storedTeams) && storedTeams.length > 0) {
            return storedTeams.map((t, idx) => ({
                team_name: t?.name || `Team ${idx + 1}`,
                no_of_teammates: Array.isArray(t?.members) ? t.members.length : 0,
                participant_ids: Array.isArray(t?.members) ? t.members : [],
            }));
        }

        if (Array.isArray(storedParticipants) && storedParticipants.length > 0) {
            return storedParticipants.map((p, idx) => ({
                team_name: p?.name || `Participant ${idx + 1}`,
                no_of_teammates: 1,
                participant_ids: [p?.id].filter(Boolean),
            }));
        }

        if (round?.participants?.type === 'team' && Array.isArray(round?.participants?.selected) && round.participants.selected.length > 0) {
            return round.participants.selected.map((t, idx) => ({
                team_name: t?.name || `Team ${idx + 1}`,
                no_of_teammates: Array.isArray(t?.members) ? t.members.length : 0,
                participant_ids: Array.isArray(t?.members) ? t.members : [],
            }));
        }

        if (round?.participants?.type === 'individual' && Array.isArray(round?.participants?.selected) && round.participants.selected.length > 0) {
            return round.participants.selected.map((p, idx) => ({
                team_name: p?.name || `Participant ${idx + 1}`,
                no_of_teammates: 1,
                participant_ids: [p?.id].filter(Boolean),
            }));
        }

        return [];
    };

    const handleParticipantSourceChange = (roundIndex, roundId, source) => {
        setRounds(prev => prev.map((r, idx) => {
            if (idx !== roundIndex) return r;
            return {
                ...r,
                participants: {
                    ...r.participants,
                    source,
                    selected: [],
                }
            };
        }));

        if (roundIndex === 0) return;
        const prevRoundId = rounds?.[roundIndex - 1]?.id;
        if (!prevRoundId) return;

        if (source === 'prev_round') {
            const prevParticipants = readRoundParticipantsFromStorage(prevRoundId);
            const prevTeams = readRoundTeamsFromStorage(prevRoundId);
            const list = (prevParticipants && prevParticipants.length > 0) ? prevParticipants : deriveParticipantsFromTeams(prevTeams);
            setRounds(prev => prev.map((r, idx) => idx !== roundIndex ? r : ({
                ...r,
                participants: { ...r.participants, type: 'individual', source, selected: list },
            })));
            saveRoundParticipantsToStorage(roundId, list);
            fetchGamesForRound(roundId);
            return;
        }

        if (source === 'prev_round_winners') {
            const prevParticipants = readRoundParticipantsFromStorage(prevRoundId);
            const prevTeams = readRoundTeamsFromStorage(prevRoundId);
            const list = (prevParticipants && prevParticipants.length > 0) ? prevParticipants : deriveParticipantsFromTeams(prevTeams);
            const winners = pickWinnersSubset(list);
            setRounds(prev => prev.map((r, idx) => idx !== roundIndex ? r : ({
                ...r,
                participants: { ...r.participants, type: 'individual', source, selected: winners },
            })));
            saveRoundParticipantsToStorage(roundId, winners);
            fetchGamesForRound(roundId);
            return;
        }

        if (source === 'prev_round_teams') {
            const teams = readRoundTeamsFromStorage(prevRoundId);
            setRounds(prev => prev.map((r, idx) => idx !== roundIndex ? r : ({
                ...r,
                participants: { ...r.participants, type: 'team', source, selected: teams },
            })));
            saveRoundTeamsToStorage(roundId, teams);
            fetchGamesForRound(roundId);
            return;
        }

        if (source === 'prev_round_winning_teams') {
            const teams = readRoundTeamsFromStorage(prevRoundId);
            const winners = pickWinnersSubset(teams);
            setRounds(prev => prev.map((r, idx) => idx !== roundIndex ? r : ({
                ...r,
                participants: { ...r.participants, type: 'team', source, selected: winners },
            })));
            saveRoundTeamsToStorage(roundId, winners);
            fetchGamesForRound(roundId);
            return;
        }
    };

    const toggleIndividualSelection = (roundId, participant) => {
        setRounds(prev => prev.map(r => {
            if (r.id !== roundId) return r;
            const exists = (r.participants.selected || []).some(p => p?.id === participant?.id);
            const selected = exists
                ? (r.participants.selected || []).filter(p => p?.id !== participant?.id)
                : [...(r.participants.selected || []), participant];
            saveRoundParticipantsToStorage(roundId, selected);
            return { ...r, participants: { ...r.participants, selected } };
        }));

        fetchGamesForRound(roundId);
    };

    const toggleTeamSelection = (roundId, team, idxKey) => {
        setRounds(prev => prev.map(r => {
            if (r.id !== roundId) return r;
            const key = team?.id ?? idxKey;
            const exists = (r.participants.selected || []).some((t, idx) => (t?.id ?? idx) === key);
            const selected = exists
                ? (r.participants.selected || []).filter((t, idx) => (t?.id ?? idx) !== key)
                : [...(r.participants.selected || []), team];
            saveRoundTeamsToStorage(roundId, selected);
            return { ...r, participants: { ...r.participants, selected } };
        }));

        fetchGamesForRound(roundId);
    };

    const handleCreateTournament = async () => {
        if (isSubmitting) return;
        setSubmitError(null);

        // Validate participants selection for individual rounds
        for (let i = 0; i < rounds.length; i += 1) {
            const r = rounds[i];
            const roundNumber = i + 1;
            if (r?.participants?.type === 'individual') {
                const pIds = getRoundParticipantsForApi(r);
                if (!Array.isArray(pIds) || pIds.length === 0) {
                    setSubmitError(`For Individual round ${roundNumber}, participants list is required (from Done)`);
                    return;
                }
            }
        }

        // Validate schedule requirements
        for (let i = 0; i < rounds.length; i += 1) {
            const r = rounds[i];
            const roundNumber = i + 1;
            const schedule_mode = scheduleTypeToMode[r?.schedule?.type] ?? 1;
            const start_datetime = buildDatetime(r?.schedule?.startDate, r?.schedule?.startTime);
            const end_datetime = schedule_mode === 2
                ? buildDatetime(r?.schedule?.endDate, r?.schedule?.endTime)
                : null;

            if (!start_datetime) {
                setSubmitError(`Round ${roundNumber} schedule requires start date/time`);
                return;
            }

            // Backend expects end_datetime for range schedules
            if (schedule_mode === 2 && !end_datetime) {
                setSubmitError(`Range schedule requires end_datetime (Round ${roundNumber})`);
                return;
            }
        }

        const normalizedOrgId = Number.parseInt(orgId, 10);
        const normalizedTournamentName = (tournamentName || '').trim();
        const normalizedFormationType = teamFormation === 'team' ? 2 : 1;

        const payload = {
            id_org: Number.isFinite(normalizedOrgId) && normalizedOrgId > 0 ? normalizedOrgId : 1,
            tournament_name: normalizedTournamentName,
            formation_type: normalizedFormationType,
            is_active: 1,
            rounds: rounds.map((r, idx) => {
                const start_datetime = buildDatetime(r?.schedule?.startDate, r?.schedule?.startTime);
                const schedule_mode = scheduleTypeToMode[r?.schedule?.type] ?? 1;
                const end_datetime = schedule_mode === 2
                    ? buildDatetime(r?.schedule?.endDate, r?.schedule?.endTime)
                    : null;

                const schedule = {
                    schedule_mode,
                    start_datetime,
                    ...(end_datetime ? { end_datetime } : {}),
                    location: r?.schedule?.location || null,
                    auto_send_invite: !!r?.schedule?.autoInvite,
                };

                const reminderPayload = reminders.map(rem => ({
                    remind_before_value: Number.parseInt(rem?.value, 10) || 0,
                    remind_before_unit: unitToBackendUnit[rem?.unit] ?? 2,
                }));

                const id_game = r?.gameSetup?.config?.id_game;
                const participants = r?.participants?.type === 'individual' ? getRoundParticipantsForApi(r) : [];
                const teams = r?.participants?.type === 'team' ? getRoundTeamsForApi(r) : [];

                const savedConfig = r?.gameSetup?.config || {};
                const savedPreviewQuestions = Array.isArray(savedConfig?.previewQuestions) ? savedConfig.previewQuestions : [];
                const question_ids = savedPreviewQuestions
                    .map((q) => Number.parseInt(q?.id, 10))
                    .filter((id) => Number.isFinite(id));

                const total_quiz_time = Number.parseInt(savedConfig?.totalTime, 10);
                const ques_time = Number.parseInt(savedConfig?.timePerQuestion, 10);
                const diff_order = (savedConfig?.diffOrder || '').toString().toLowerCase() === 'yes' ? 1 : 0;

                return {
                    round_number: idx + 1,
                    round_name: r?.name,
                    is_active: 1,
                    ...(Number.isFinite(Number.parseInt(id_game, 10)) ? { id_game: Number.parseInt(id_game, 10) } : { custom_game_name: r?.gameSetup?.type ? `${r.gameSetup.type}${r.gameSetup.subType ? ` - ${r.gameSetup.subType}` : ''}` : r?.name }),
                    ...(Array.isArray(participants) && participants.length > 0 ? { participants } : {}),
                    ...(Array.isArray(teams) && teams.length > 0 ? { teams } : {}),
                    schedule,
                    reminders: reminderPayload,
                    ...(Array.isArray(question_ids) && question_ids.length > 0
                        ? {
                            questions: {
                                question_ids,
                                ...(Number.isFinite(total_quiz_time) ? { total_quiz_time } : {}),
                                ...(Number.isFinite(ques_time) ? { ques_time } : {}),
                                diff_order,
                            },
                        }
                        : {}),
                };
            }),
        };

        const url = `${apiRoot}/quiz_standardization/league/create-full-tournament/`;

        try {
            setIsSubmitting(true);
            // Helpful for debugging backend 500s
            try {
                console.log('[create-full-tournament] url:', url);
                console.log('[create-full-tournament] payload:', payload);
            } catch {
                // ignore logging failures
            }

            const res = await fetch(url, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Accept: 'application/json',
                },
                body: JSON.stringify(payload),
            });

            const rawText = await res.text().catch(() => '');
            const resp = (() => {
                if (!rawText) return null;
                try {
                    return JSON.parse(rawText);
                } catch {
                    return null;
                }
            })();
            if (!res.ok) {
                const msg =
                    resp?.error ||
                    resp?.message ||
                    resp?.detail ||
                    (rawText ? rawText : `Request failed (${res.status})`);
                throw new Error(`Request failed (${res.status}): ${msg}`);
            }

            try {
                localStorage.setItem('last_created_tournament_response', JSON.stringify(resp));
            } catch {
                // ignore storage failures
            }

            try {
                const createdRounds =
                    (Array.isArray(resp?.rounds) && resp.rounds) ||
                    (Array.isArray(resp?.data?.rounds) && resp.data.rounds) ||
                    (Array.isArray(resp?.tournament?.rounds) && resp.tournament.rounds) ||
                    [];

                if (Array.isArray(createdRounds) && createdRounds.length > 0) {
                    setRounds((prev) => {
                        const next = Array.isArray(prev) ? [...prev] : [];
                        return next.map((r, idx) => {
                            const roundNumber = idx + 1;
                            const match = createdRounds.find((cr) => Number(cr?.round_number) === roundNumber) || createdRounds[idx];
                            const id_tround = match?.id_tround ?? match?.round_id ?? match?.id_round ?? null;
                            if (!id_tround) return r;
                            return {
                                ...r,
                                id_tround,
                                round_number: match?.round_number ?? roundNumber,
                            };
                        });
                    });
                }
            } catch {
                // ignore mapping failures
            }

            try {
                localStorage.removeItem(SETUP_STORAGE_KEY);
            } catch {
                // ignore storage failures
            }

            try {
                localStorage.removeItem(DRAFT_STORAGE_KEY);
            } catch {
                // ignore storage failures
            }

            // Navigate to dashboard without full page reload so app state is preserved
            navigate('/dashboard', { state: { tournamentCreated: true } });
        } catch (e) {
            setSubmitError(e?.message || 'Failed to create tournament');
        } finally {
            setIsSubmitting(false);
        }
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
                participants: { type: '', source: 'previous', selected: [] },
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
        // Scroll to top of dashboard content
        const dashboardContent = document.querySelector('.dashboard-content');
        if (dashboardContent) {
            dashboardContent.scrollTop = 0;
        }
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
                            </div>
                        )}

                        {/* Step 2: Round Configuration */}
                        {currentStep === 2 && (
                            <div className={styles.section}>
                                <div className={styles.subSectionTitle}>2.2 Rounds Configuration</div>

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
                                                                onClick={() => {
                                                                    updateRoundNested(round.id, 'gameSetup', 'mode', 'existing');
                                                                    fetchGamesForRound(round.id);
                                                                }}
                                                            >
                                                                <i className="fas fa-search me-1"></i> Edit Existing Game Setup
                                                            </button>
                                                            <button
                                                                className={`btn btn-sm ${round.gameSetup.mode === 'new' ? 'btn-primary' : 'btn-outline-secondary'}`}
                                                                onClick={() => {
                                                                    updateRoundNested(round.id, 'gameSetup', 'mode', 'new');
                                                                    fetchGamesForRound(round.id);
                                                                }}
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

                                                        {round.gameSetup.mode === 'existing' && (
                                                            <div className="p-3 bg-dark bg-opacity-25 rounded mb-3">
                                                                <div className={styles.formGroup}>
                                                                    <label className={styles.label}><i className="fas fa-gamepad me-2"></i>Select Existing Game</label>
                                                                    <select
                                                                        className={styles.input}
                                                                        value={round?.gameSetup?.config?.id_game ?? ''}
                                                                        onChange={(e) => updateRoundNested(round.id, 'gameSetup', 'config', { ...(round?.gameSetup?.config || {}), id_game: e.target.value })}
                                                                    >
                                                                        <option value="">Select Game...</option>
                                                                        {getGamesListForRound(round.id).map((g, idx) => {
                                                                            const gid = g?.id_game ?? g?.id ?? g?.game_id;
                                                                            const label = g?.game_name ?? g?.name ?? g?.title ?? (gid != null ? `Game ${gid}` : `Game ${idx + 1}`);
                                                                            if (gid == null) return null;
                                                                            return (
                                                                                <option key={gid} value={gid}>
                                                                                    {label}
                                                                                </option>
                                                                            );
                                                                        })}
                                                                    </select>

                                                                    {(round?.gameSetup?.config?.id_game ?? '') !== '' && (
                                                                        <div style={{ marginTop: '12px' }}>
                                                                            <label className={styles.label}><i className="fas fa-users me-2"></i>Choose Type</label>
                                                                            <select
                                                                                className={styles.input}
                                                                                value={teamFormation}
                                                                                onChange={(e) => setTeamFormation(e.target.value)}
                                                                            >
                                                                                <option value="individual">Individual</option>
                                                                                <option value="team">Team</option>
                                                                            </select>
                                                                        </div>
                                                                    )}

                                                                    {gamesErrorByRound?.[round.id] && (
                                                                        <div className="text-danger small" style={{ marginTop: '6px' }}>
                                                                            {gamesErrorByRound[round.id]}
                                                                        </div>
                                                                    )}

                                                                    <div className="d-flex align-items-center gap-2" style={{ marginTop: '10px' }}>
                                                                        <button
                                                                            type="button"
                                                                            className="btn btn-sm btn-outline-light"
                                                                            onClick={() => fetchGamesForRound(round.id)}
                                                                            disabled={!!gamesLoadingByRound?.[round.id]}
                                                                        >
                                                                            {gamesLoadingByRound?.[round.id] ? 'Loading...' : 'Refresh Games'}
                                                                        </button>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        )}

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

                                                        {/* Choose Participants */}
                                                        <div className={styles.subSection}>
                                                            <h3 className={styles.label}><i className="fas fa-users"></i> Choose Participants / Teams</h3>

                                                            {index > 0 && (
                                                                <div className="p-3 bg-dark bg-opacity-25 rounded mb-3">
                                                                    <div className={styles.formGroup}>
                                                                        <label className={styles.label}>Participant Selection Options</label>
                                                                        {round.participants.type === 'team' ? (
                                                                            <select
                                                                                className={styles.input}
                                                                                value={round.participants.source || ''}
                                                                                onChange={(e) => handleParticipantSourceChange(index, round.id, e.target.value)}
                                                                            >
                                                                                <option value="" disabled>Select...</option>
                                                                                <option value="prev_round_teams">Pick Team from Previous Round</option>
                                                                                <option value="prev_round_winning_teams">Auto pick winning Teams from previous Round</option>
                                                                                <option value="generate_new_teams">Generate New Teams</option>
                                                                            </select>
                                                                        ) : (
                                                                            <select
                                                                                className={styles.input}
                                                                                value={round.participants.source || ''}
                                                                                onChange={(e) => handleParticipantSourceChange(index, round.id, e.target.value)}
                                                                            >
                                                                                <option value="" disabled>Select...</option>
                                                                                <option value="prev_round">Pick from Previous Round</option>
                                                                                <option value="prev_round_winners">Auto pick winners from previous Round</option>
                                                                                <option value="pool">Pick from Player Pool</option>
                                                                            </select>
                                                                        )}
                                                                    </div>

                                                                    {round.participants.type === 'individual' && (round.participants.source === 'prev_round' || round.participants.source === 'prev_round_winners') && (
                                                                        <div style={{ marginTop: '10px' }}>
                                                                            {(round.participants.selected || []).length === 0 ? (
                                                                                <div className="text-light small">No participants found from previous round.</div>
                                                                            ) : (
                                                                                <div className="d-flex flex-column gap-2">
                                                                                    {(round.participants.selected || []).map((p) => (
                                                                                        <label key={p?.id} className="d-flex align-items-center gap-2 text-light" style={{ cursor: 'pointer' }}>
                                                                                            <input
                                                                                                type="checkbox"
                                                                                                checked={(round.participants.selected || []).some(x => x?.id === p?.id)}
                                                                                                onChange={() => toggleIndividualSelection(round.id, p)}
                                                                                            />
                                                                                            <span>{p?.name || `Participant ${p?.id}`}</span>
                                                                                        </label>
                                                                                    ))}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    )}

                                                                    {round.participants.type === 'team' && (round.participants.source === 'prev_round_teams' || round.participants.source === 'prev_round_winning_teams') && (
                                                                        <div style={{ marginTop: '10px' }}>
                                                                            {(round.participants.selected || []).length === 0 ? (
                                                                                <div className="text-light small">No teams found from previous round.</div>
                                                                            ) : (
                                                                                <div className="d-flex flex-column gap-2">
                                                                                    {(round.participants.selected || []).map((t, tIdx) => (
                                                                                        <label key={t?.id ?? tIdx} className="d-flex align-items-center gap-2 text-light" style={{ cursor: 'pointer' }}>
                                                                                            <input
                                                                                                type="checkbox"
                                                                                                checked={(round.participants.selected || []).some((x, idx) => (x?.id ?? idx) === (t?.id ?? tIdx))}
                                                                                                onChange={() => toggleTeamSelection(round.id, t, tIdx)}
                                                                                            />
                                                                                            <span>{t?.name || t?.team_name || `Team ${tIdx + 1}`}</span>
                                                                                            <span className="text-muted small">({Array.isArray(t?.members) ? t.members.length : Array.isArray(t?.participant_ids) ? t.participant_ids.length : 0})</span>
                                                                                        </label>
                                                                                    ))}
                                                                                </div>
                                                                            )}
                                                                        </div>
                                                                    )}
                                                                </div>
                                                            )}

                                                            <div className={styles.formGroup}>
                                                                <label className={styles.label}>Choose Type</label>
                                                                <select
                                                                    className={styles.input}
                                                                    value={round?.participants?.type ?? ''}
                                                                    onChange={(e) => {
                                                                        const type = e.target.value;
                                                                        if (type === 'individual') {
                                                                            updateRoundNested(round.id, 'participants', 'type', 'individual');
                                                                            const dashboardContent = document.querySelector('.dashboard-content');
                                                                            if (dashboardContent) dashboardContent.scrollTop = 0;
                                                                            persistSetupNow();
                                                                            navigate('/dashboard/individual', { state: { roundId: round.id } });
                                                                        } else if (type === 'team') {
                                                                            updateRoundNested(round.id, 'participants', 'type', 'team');
                                                                            const dashboardContent = document.querySelector('.dashboard-content');
                                                                            if (dashboardContent) dashboardContent.scrollTop = 0;
                                                                            persistSetupNow();
                                                                            navigate('/dashboard/team', { state: { roundId: round.id } });
                                                                        }
                                                                    }}
                                                                >
                                                                    <option value="">Choose type...</option>
                                                                    <option value="individual">Individual</option>
                                                                    <option value="team">Team</option>
                                                                </select>
                                                            </div>
                                                        </div>

                                                        {round.gameSetup.mode === 'new' && (
                                                            <div className="p-3 bg-dark bg-opacity-25 rounded mb-3">
                                                                <div className={styles.formGroup}>
                                                                    <label className={styles.label}><i className="fas fa-layer-group me-2"></i>Choose Game</label>
                                                                    <select
                                                                        className={styles.input}
                                                                        value={round?.gameSetup?.config?.id_game ?? ''}
                                                                        onChange={(e) => updateRoundNested(round.id, 'gameSetup', 'config', { ...(round?.gameSetup?.config || {}), id_game: e.target.value })}
                                                                    >
                                                                        <option value="">Select Game...</option>
                                                                        {getGamesListForRound(round.id).map((g, idx) => {
                                                                            const gid = g?.id_game ?? g?.id ?? g?.game_id;
                                                                            const label = g?.game_name ?? g?.name ?? g?.title ?? (gid != null ? `Game ${gid}` : `Game ${idx + 1}`);
                                                                            if (gid == null) return null;
                                                                            return (
                                                                                <option key={gid} value={gid}>
                                                                                    {label}
                                                                                </option>
                                                                            );
                                                                        })}
                                                                    </select>

                                                                    {(round?.gameSetup?.config?.id_game ?? '') !== '' && (
                                                                        <div style={{ marginTop: '12px' }}>
                                                                            <label className={styles.label}><i className="fas fa-users me-2"></i>Choose Type</label>
                                                                            <select
                                                                                className={styles.input}
                                                                                value={teamFormation}
                                                                                onChange={(e) => setTeamFormation(e.target.value)}
                                                                            >
                                                                                <option value="individual">Individual</option>
                                                                                <option value="team">Townhall</option>
                                                                            </select>
                                                                        </div>
                                                                    )}

                                                                    {gamesErrorByRound?.[round.id] && (
                                                                        <div className="text-danger small" style={{ marginTop: '6px' }}>
                                                                            {gamesErrorByRound[round.id]}
                                                                        </div>
                                                                    )}

                                                                    <div className="d-flex align-items-center gap-2" style={{ marginTop: '10px' }}>
                                                                        <button
                                                                            type="button"
                                                                            className="btn btn-sm btn-outline-light"
                                                                            onClick={() => fetchGamesForRound(round.id)}
                                                                            disabled={!!gamesLoadingByRound?.[round.id]}
                                                                        >
                                                                            {gamesLoadingByRound?.[round.id] ? 'Loading...' : 'Refresh Games'}
                                                                        </button>
                                                                    </div>
                                                                </div>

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
                                <h2 className={styles.subSectionTitle}>2.3 Schedule Rounds & Send Invite</h2>

                                {rounds.map((round) => (
                                    <div key={round.id} className={styles.roundScheduleCard}>
                                        <div className={styles.roundScheduleHeader}>
                                            <h3 style={{ margin: 0 }}>{round.name} Schedule & Invite</h3>
                                            <div className="form-check form-switch d-flex align-items-center gap-2">
                                                <input
                                                    className="form-check-input"
                                                    type="checkbox"
                                                    checked={round.schedule.autoInvite}
                                                    onChange={(e) => updateRoundNested(round.id, 'schedule', 'autoInvite', e.target.checked)}
                                                />
                                                <label className="small text-light">Auto-send Invite</label>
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
                            </div>
                        )}

                        {/* Step 4: Final Review */}
                        {currentStep === 4 && (
                            <div className={`${styles.section} text-center`}>
                                {submitError && (
                                    <div style={{ marginBottom: '12px', color: '#ef4444' }}>
                                        {submitError}
                                    </div>
                                )}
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
                                onClick={currentStep === 4 ? handleCreateTournament : handleNext}
                                disabled={currentStep === 4 ? isSubmitting : false}
                            >
                                {currentStep === 4 ? (isSubmitting ? 'Creating...' : 'Finish') : 'Next Step'}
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
                    orgId={orgId}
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
