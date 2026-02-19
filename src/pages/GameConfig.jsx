import React, { useMemo, useState } from 'react';
import styles from '../styles/game-config.module.css';
import QuestionPreviewTable from './QuestionPreviewTable'; // Import the table

export default function GameConfig({ roundData, orgId, onBack, onSave }) {
    const isTownhall = roundData?.gameSetup?.subType === 'townhall';

    const baseUrl = useMemo(() => (import.meta?.env?.VITE_PLATFORM_BACKEND_URL || 'http://platform-poc.zdotapps.in').replace(/\/$/, ''), []);
    const isDev = Boolean(import.meta?.env?.DEV)
        || (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'));
    const apiRoot = isDev ? '/api' : `${baseUrl}/api`;

    const [isGenerating, setIsGenerating] = useState(false);
    const [generateError, setGenerateError] = useState(null);
    const [isConfirming, setIsConfirming] = useState(false);
    const [confirmError, setConfirmError] = useState(null);
    const [previewQuestions, setPreviewQuestions] = useState([]);
    const [setupResponse, setSetupResponse] = useState(null);

    // State to toggle between Form and Preview
    const [viewMode, setViewMode] = useState('form');

    const [config, setConfig] = useState({
        source: 'fresh',
        totalQuestions: 10,

        totalTime: '',
        timePerQuestion: '',
        contentTypes: { text: true, video: false, audio: false },
        difficulty: { easy: '', medium: '', hard: '' },
        responses: { mcq: '', trueFalse: '' },
        topics: [],
        diffQuestions: 'no',
        diffOrder: 'no',
        scoring: { right: '', partial: '', wrong: '' },
        pauseTime: '',
        bonusPoints: 'no',
        triggerMode: 'manual'
    });

    const normalizePreviewQuestions = (resp) => {
        const list =
            resp?.questions ||
            resp?.data?.questions ||
            resp?.data ||
            resp?.results ||
            [];

        if (!Array.isArray(list)) return [];

        return list.map((q, idx) => ({
            id: q?.id ?? q?.id_question ?? q?.question_id ?? idx,
            question: q?.question ?? q?.question_text ?? q?.text ?? '',
            topic: q?.topic ?? q?.topic_name ?? q?.subject ?? '',
            responseType: q?.responseType ?? q?.response_type ?? q?.type ?? '',
            rightAnswer: q?.rightAnswer ?? q?.right_answer ?? q?.answer ?? '',
            difficulty: q?.difficulty ?? q?.difficulty_level ?? q?.diff ?? '',
            experience: q?.experience ?? q?.exp ?? '',
            ageGroup: q?.ageGroup ?? q?.age_group ?? q?.age ?? '',
            isTownhall: q?.isTownhall ?? q?.is_townhall ?? q?.townhall ?? '',
            _raw: q,
        }));
    };

    const handleGenerateQuestions = async () => {
        if (isGenerating) return;
        setGenerateError(null);
        setConfirmError(null);

        const url = `${apiRoot}/quiz_standardization/league/setup-game-round/`;
        const roundId = roundData?.id_tround ?? roundData?.round_id ?? roundData?.id_round ?? roundData?.id;

        const payload = {
            id_org: Number.isFinite(Number.parseInt(orgId, 10)) ? Number.parseInt(orgId, 10) : 1,
            round_id: roundId,
            round_number: roundData?.round_number,
            round_name: roundData?.name,
            id_game: roundData?.gameSetup?.config?.id_game ?? null,
            game_setup: {
                ...(roundData?.gameSetup || {}),
                config,
            },
        };

        try {
            setIsGenerating(true);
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
                    return { message: rawText };
                }
            })();

            if (!res.ok) {
                const msg = resp?.error || resp?.message || resp?.detail || `Request failed (${res.status})`;
                throw new Error(msg);
            }

            setSetupResponse(resp);
            const normalized = normalizePreviewQuestions(resp);
            setPreviewQuestions(normalized);

            try {
                localStorage.setItem(`round_${roundId}_setup_game_round_response`, JSON.stringify(resp));
                localStorage.setItem(`round_${roundId}_preview_questions`, JSON.stringify(normalized));
            } catch {
                // ignore storage failures
            }

            setViewMode('preview');
        } catch (e) {
            setGenerateError(e?.message || 'Failed to generate questions');
        } finally {
            setIsGenerating(false);
        }
    };

    const handleConfirmSelection = async () => {
        if (isConfirming) return;
        setConfirmError(null);

        const url = `${apiRoot}/quiz_standardization/league/confirm-selection/`;
        const roundId = roundData?.id_tround ?? roundData?.round_id ?? roundData?.id_round ?? roundData?.id;
        const questionIds = (previewQuestions || [])
            .map((q) => Number.parseInt(q?.id, 10))
            .filter((id) => Number.isFinite(id));

        const payload = {
            id_org: Number.isFinite(Number.parseInt(orgId, 10)) ? Number.parseInt(orgId, 10) : 1,
            round_id: roundId,
            round_number: roundData?.round_number,
            round_name: roundData?.name,
            id_game: roundData?.gameSetup?.config?.id_game ?? null,
            setup_ref: setupResponse?.setup_ref || setupResponse?.setup_id || setupResponse?.id || null,
            question_ids: questionIds,
        };

        try {
            setIsConfirming(true);
            try {
                console.log('[confirm-selection] url:', url);
                console.log('[confirm-selection] payload:', payload);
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
                    return { message: rawText };
                }
            })();

            if (!res.ok) {
                const msg =
                    resp?.error ||
                    resp?.message ||
                    resp?.detail ||
                    (rawText ? rawText : null) ||
                    (resp ? JSON.stringify(resp) : null) ||
                    `Request failed (${res.status})`;
                throw new Error(`Request failed (${res.status}): ${msg}`);
            }

            try {
                localStorage.setItem(`round_${roundId}_confirm_selection_response`, JSON.stringify(resp));
                localStorage.setItem(`round_${roundId}_confirmed_question_ids`, JSON.stringify(questionIds));
            } catch {
                // ignore storage failures
            }

            onSave({
                ...config,
                previewQuestions: previewQuestions,
                setupResponse: setupResponse,
                confirmResponse: resp,
                isConfirmed: true,
            });
        } catch (e) {
            setConfirmError(e?.message || 'Failed to confirm selection');
        } finally {
            setIsConfirming(false);
        }
    };

    // REDIRECT LOGIC: If viewMode is preview, show the table
    if (viewMode === 'preview') {
        return (
            <QuestionPreviewTable
                questions={previewQuestions}
                onBack={() => setViewMode('form')}
                onConfirm={handleConfirmSelection}
                isConfirming={isConfirming}
                confirmError={confirmError}
            />
        );
    }

    return (
        <div className={styles.container}>
            <div className={styles.formCard}>
                {/* Header Section */}
                <div className={styles.header}>
                    <button className={styles.backLink} onClick={onBack}>
                        <i className="fas fa-arrow-left"></i> Back to Tournament Setup
                    </button>
                    <h1 className={styles.title}>
                        {roundData?.gameSetup?.type?.charAt(0).toUpperCase() + roundData?.gameSetup?.type?.slice(1)} {roundData?.gameSetup?.subType?.charAt(0).toUpperCase() + roundData?.gameSetup?.subType?.slice(1)} Setup
                    </h1>
                    <p className={styles.subtitle}>Configure {roundData?.gameSetup?.subType} parameters for {roundData?.name}</p>
                </div>

                <div className={styles.formSection}>
                    {/* 0. Options Selection */}
                    <div className={styles.field}>
                        <label className={styles.label}>Options Source</label>
                        <div className={styles.radioGroup}>
                            <label className={styles.radioLabel}>
                                <input type="radio" name="source" value="previous" checked={config.source === 'previous'} onChange={(e) => setConfig({ ...config, source: e.target.value })} />
                                <span>Pick Questions from previous Event</span>
                            </label>
                            <label className={styles.radioLabel}>
                                <input type="radio" name="source" value="fresh" checked={config.source === 'fresh'} onChange={(e) => setConfig({ ...config, source: e.target.value })} />
                                <span>Create fresh set</span>
                            </label>
                        </div>
                    </div>

                    <div className={styles.grid2}>
                        {/* 1. Total Questions */}
                        <div className={styles.field}>
                            <label className={styles.label}>1. Total Questions</label>
                            <input
                                type="number"
                                className={styles.input}
                                value={config.totalQuestions}
                                onChange={(e) => setConfig({ ...config, totalQuestions: e.target.value })}
                                placeholder="e.g. 20"
                            />
                        </div>
                        {/* 2. Content Types */}
                        <div className={styles.field}>
                            <label className={styles.label}>2. Questions can have</label>
                            <div className={styles.checkboxGroup}>
                                <label className={styles.checkboxLabel}>
                                    <input type="checkbox" checked={config.contentTypes.text} onChange={(e) => setConfig({ ...config, contentTypes: { ...config.contentTypes, text: e.target.checked } })} />
                                    <span className={styles.checkboxBox}></span> Text
                                </label>
                                <label className={styles.checkboxLabel}>
                                    <input type="checkbox" checked={config.contentTypes.video} onChange={(e) => setConfig({ ...config, contentTypes: { ...config.contentTypes, video: e.target.checked } })} />
                                    <span className={styles.checkboxBox}></span> Video
                                </label>
                                <label className={styles.checkboxLabel}>
                                    <input type="checkbox" checked={config.contentTypes.audio} onChange={(e) => setConfig({ ...config, contentTypes: { ...config.contentTypes, audio: e.target.checked } })} />
                                    <span className={styles.checkboxBox}></span> Audio
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* 3. Difficulty proportions */}
                    <div className={styles.field}>
                        <label className={styles.label}>3. Difficulty Level Proportions</label>
                        <div className={styles.grid3}>
                            <div className={styles.inputGroup}>
                                <label className={styles.subLabel}>Easy</label>
                                <input type="number" className={styles.input} value={config.difficulty.easy} onChange={(e) => setConfig({ ...config, difficulty: { ...config.difficulty, easy: e.target.value } })} />
                            </div>
                            <div className={styles.inputGroup}>
                                <label className={styles.subLabel}>Medium</label>
                                <input type="number" className={styles.input} value={config.difficulty.medium} onChange={(e) => setConfig({ ...config, difficulty: { ...config.difficulty, medium: e.target.value } })} />
                            </div>
                            <div className={styles.inputGroup}>
                                <label className={styles.subLabel}>Hard</label>
                                <input type="number" className={styles.input} value={config.difficulty.hard} onChange={(e) => setConfig({ ...config, difficulty: { ...config.difficulty, hard: e.target.value } })} />
                            </div>
                        </div>
                    </div>

                    {/* 4. Type of responses */}
                    <div className={styles.field}>
                        <label className={styles.label}>4. Type of Responses (Number of Q's)</label>
                        <div className={styles.grid2}>
                            <div className={styles.inputGroup}>
                                <label className={styles.subLabel}>MCQ</label>
                                <input type="number" className={styles.input} value={config.responses.mcq} onChange={(e) => setConfig({ ...config, responses: { ...config.responses, mcq: e.target.value } })} />
                            </div>
                            <div className={styles.inputGroup}>
                                <label className={styles.subLabel}>True / False</label>
                                <input type="number" className={styles.input} value={config.responses.trueFalse} onChange={(e) => setConfig({ ...config, responses: { ...config.responses, trueFalse: e.target.value } })} />
                            </div>
                        </div>
                    </div>

                    <div className={styles.grid2}>
                        {/* 5. Topics */}
                        <div className={styles.field}>
                            <label className={styles.label}>5. Topics (Multi Select)</label>
                            <select className={styles.input} onChange={(e) => setConfig({ ...config, topics: [e.target.value] })}>
                                <option>Select Topics...</option>
                                <option>Technology</option>
                                <option>General Knowledge</option>
                            </select>
                        </div>
                        {/* 6. Diff Qs */}
                        <div className={styles.field}>
                            <label className={styles.label}>6. Set different questions for each participant?</label>
                            <div className={styles.radioGroup}>
                                <label className={styles.radioLabel}>
                                    <input type="radio" name="diffQ" checked={config.diffQuestions === 'yes'} onChange={() => setConfig({ ...config, diffQuestions: 'yes' })} />
                                    <span>Yes</span>
                                </label>
                                <label className={styles.radioLabel}>
                                    <input type="radio" name="diffQ" checked={config.diffQuestions === 'no'} onChange={() => setConfig({ ...config, diffQuestions: 'no' })} />
                                    <span>No</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    <div className={styles.grid2}>
                        {/* 9. Order */}
                        <div className={styles.field}>
                            <label className={styles.label}>9. Set different order for each participant?</label>
                            <div className={styles.radioGroup}>
                                <label className={styles.radioLabel}>
                                    <input type="radio" name="order" checked={config.diffOrder === 'yes'} onChange={() => setConfig({ ...config, diffOrder: 'yes' })} />
                                    <span>Yes</span>
                                </label>
                                <label className={styles.radioLabel}>
                                    <input type="radio" name="order" checked={config.diffOrder === 'no'} onChange={() => setConfig({ ...config, diffOrder: 'no' })} />
                                    <span>No</span>
                                </label>
                            </div>
                        </div>
                    </div>

                    {/* 10. Scoring Logic */}
                    <div className={styles.field}>
                        <label className={styles.label}>10. Scoring Logic (Marks)</label>
                        <div className={styles.scoringGrid}>
                            <div className={styles.inputGroup}>
                                <label className={styles.scoreLabel} style={{ color: '#10b981' }}>
                                    <i className="fas fa-check-circle"></i> Fully Right
                                </label>
                                <input type="number" className={styles.input} placeholder="0" value={config.scoring.right} onChange={(e) => setConfig({ ...config, scoring: { ...config.scoring, right: e.target.value } })} />
                            </div>
                            <div className={styles.inputGroup}>
                                <label className={styles.scoreLabel} style={{ color: '#f59e0b' }}>
                                    <i className="fas fa-dot-circle"></i> Partial Right
                                </label>
                                <input type="number" className={styles.input} placeholder="0" value={config.scoring.partial} onChange={(e) => setConfig({ ...config, scoring: { ...config.scoring, partial: e.target.value } })} />
                            </div>
                            <div className={styles.inputGroup}>
                                <label className={styles.scoreLabel} style={{ color: '#ef4444' }}>
                                    <i className="fas fa-times-circle"></i> Wrong Ans
                                </label>
                                <input type="number" className={styles.input} placeholder="0" value={config.scoring.wrong} onChange={(e) => setConfig({ ...config, scoring: { ...config.scoring, wrong: e.target.value } })} />
                            </div>
                        </div>
                    </div>

                    {/* Timing Fields - Last */}
                    <div className={styles.grid2}>
                        <div className={styles.field}>
                            <label className={styles.label}>11. Total Time to complete Quiz (Mins)</label>
                            <input
                                type="number"
                                className={styles.input}
                                value={config.totalTime}
                                onChange={(e) => setConfig({ ...config, totalTime: e.target.value })}
                                placeholder="e.g. 30"
                            />
                        </div>
                        <div className={styles.field}>
                            <label className={styles.label}>12. Time for each Question (Optional Secs)</label>
                            <input
                                type="number"
                                className={styles.input}
                                value={config.timePerQuestion}
                                onChange={(e) => setConfig({ ...config, timePerQuestion: e.target.value })}
                                placeholder="e.g. 60"
                            />
                        </div>
                    </div>
                </div>

                {/* Townhall Specifics (13-15) */}
                {isTownhall && (
                    <div className={styles.formSection} style={{ borderTop: '1px solid #334155', paddingTop: '3rem' }}>
                        <div className={styles.field}>
                            <label className={styles.label}>Townhall Specific Parameters</label>
                            <div className={styles.grid2}>
                                <div className={styles.field}>
                                    <label className={styles.labelSmall}>13. Time for pause between questions (Secs)</label>
                                    <input type="number" className={styles.input} value={config.pauseTime} onChange={(e) => setConfig({ ...config, pauseTime: e.target.value })} />
                                </div>
                                <div className={styles.field}>
                                    <label className={styles.labelSmall}>14. Bonus Points</label>
                                    <div className={styles.radioGroup}>
                                        <label className={styles.radioLabel}>
                                            <input type="radio" name="bonus" checked={config.bonusPoints === 'yes'} onChange={() => setConfig({ ...config, bonusPoints: 'yes' })} />
                                            <span>Allowed</span>
                                        </label>
                                        <label className={styles.radioLabel}>
                                            <input type="radio" name="bonus" checked={config.bonusPoints === 'no'} onChange={() => setConfig({ ...config, bonusPoints: 'no' })} />
                                            <span>Not Allowed</span>
                                        </label>
                                    </div>
                                </div>
                                <div className={styles.field}>
                                    <label className={styles.labelSmall}>15. Trigger next question</label>
                                    <div className={styles.radioGroup}>
                                        <label className={styles.radioLabel}>
                                            <input type="radio" name="trigger" checked={config.triggerMode === 'automatic'} onChange={() => setConfig({ ...config, triggerMode: 'automatic' })} />
                                            <span>Automatic</span>
                                        </label>
                                        <label className={styles.radioLabel}>
                                            <input type="radio" name="trigger" checked={config.triggerMode === 'manual'} onChange={() => setConfig({ ...config, triggerMode: 'manual' })} />
                                            <span>Manual</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <div className={styles.infoFooter}>
                    <i className="fas fa-database"></i>
                    Questions will be displayed from the Question Bank matching the <strong>{roundData?.gameSetup?.type}</strong> category.
                </div>

                <div className={styles.actions}>
                    <button className={styles.btnGhost} onClick={onBack}>Cancel</button>
                    {/* REDIRECT TRIGGER: This button now switches the view mode */}
                    <button className={styles.btnPrimary} onClick={handleGenerateQuestions} disabled={isGenerating}>
                        {isGenerating ? 'Generating...' : 'Generate Questions'}
                    </button>
                </div>

                {generateError && (
                    <div style={{ marginTop: '12px', color: '#fca5a5', fontSize: '0.9rem' }}>
                        {generateError}
                    </div>
                )}

                {confirmError && (
                    <div style={{ marginTop: '12px', color: '#fca5a5', fontSize: '0.9rem' }}>
                        {confirmError}
                    </div>
                )}

                {isConfirming && (
                    <div style={{ marginTop: '12px', color: '#cbd5e1', fontSize: '0.9rem' }}>
                        Saving selection...
                    </div>
                )}
            </div>
        </div>
    );
}