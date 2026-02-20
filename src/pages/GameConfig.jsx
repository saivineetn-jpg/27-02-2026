import React, { useState, useEffect, useMemo, useCallback } from 'react';
import styles from '../styles/game-config.module.css';
import QuestionPreviewTable from './QuestionPreviewTable';

export default function GameConfig({ roundData, onBack, onSave }) {
    const isTownhall = roundData?.gameSetup?.subType === 'townhall';
    const [questionsList, setQuestionsList] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false);
    const [fetchError, setFetchError] = useState(null);
    const [confirmError, setConfirmError] = useState(null);
    const [isConfirming, setIsConfirming] = useState(false);
    const [totalItemsFromApi, setTotalItemsFromApi] = useState(0);
    const [lastAppliedFilters, setLastAppliedFilters] = useState(null);
    const [selectedQuestionIds, setSelectedQuestionIds] = useState(() => new Set());

    const [pageSize, setPageSize] = useState(10);
    const [pageIndex, setPageIndex] = useState(0);

    const [config, setConfig] = useState({
        source: 'fresh', totalQuestions: 10, topics: [], age_group: '',
        contentTypes: { text: true, video: false, audio: false },
        diff: { easy: '', med: '', hard: '' },
        resp: { mcq: '', tf: '' },
        diffQuestions: 'no', diffOrder: 'no',
        scoring: { right: '', partial: '', wrong: '' },
        totalTime: '', timePerQ: '',
        townhall: { pause: '', bonus: 'no', trigger: 'manual' }
    });

    const baseUrl = useMemo(
        () => (import.meta?.env?.VITE_PLATFORM_BACKEND_URL || 'http://platform-poc.zdotapps.in').replace(/\/$/, ''),
        []
    );
    const isDev = useMemo(
        () => Boolean(import.meta?.env?.DEV)
            || (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1')),
        []
    );
    const apiRoot = useMemo(() => (isDev ? '/api' : `${baseUrl}/api`), [baseUrl, isDev]);

    const normalizePreviewQuestions = useCallback((raw) => {
        const list = Array.isArray(raw)
            ? raw
            : (Array.isArray(raw?.data?.questions) ? raw.data.questions
                : (Array.isArray(raw?.data) ? raw.data
                    : (Array.isArray(raw?.results) ? raw.results
                        : (Array.isArray(raw?.questions) ? raw.questions : []))));

        return (list || []).map((q, idx) => {
            const id = q?.id ?? q?.question_id ?? q?.id_question ?? idx;
            const question = q?.question ?? q?.question_text ?? q?.questionText ?? '';
            const topic = q?.topic ?? q?.topic_name ?? q?.topicName ?? '';
            const responseType = q?.responseType ?? q?.question_type ?? q?.question_type_name ?? q?.type ?? '';
            const rightAnswer = q?.rightAnswer ?? q?.right_answer ?? q?.answer ?? '';
            const difficulty = q?.difficulty_name ?? q?.difficulty ?? q?.difficulty_level ?? q?.diff ?? '';
            const experience = q?.experience ?? q?.exp ?? '';
            const ageGroup = q?.ageGroup ?? q?.age_group ?? '';
            const isTownhallValue = q?.isTownhall ?? q?.is_townhall ?? (isTownhall ? 'Yes' : 'No');

            return {
                id,
                question,
                topic,
                responseType,
                rightAnswer,
                difficulty,
                experience,
                ageGroup,
                isTownhall: isTownhallValue,
            };
        });
    }, [isTownhall]);

    const buildFiltersPayload = useCallback(() => {
        const payload = {};

        // topics: backend expects array of ids, eg [1,3]
        if (Array.isArray(config.topics)) {
            const t = config.topics
                .map((v) => Number.parseInt(v, 10))
                .filter((v) => Number.isFinite(v));
            if (t.length > 0) payload.topics = t;
        }

        // age_group: backend expects numeric (based on sample)
        if (config.age_group !== '' && config.age_group != null) {
            const ag = Number.parseInt(config.age_group, 10);
            if (Number.isFinite(ag)) payload.age_group = ag;
        }

        // difficulty_levels: backend expects object with counts, eg { easy: 1, medium: 1 }
        const easy = Number.parseInt(config?.diff?.easy, 10);
        const medium = Number.parseInt(config?.diff?.med, 10);
        const hard = Number.parseInt(config?.diff?.hard, 10);
        const difficulty_levels = {
            ...(Number.isFinite(easy) && easy > 0 ? { easy } : {}),
            ...(Number.isFinite(medium) && medium > 0 ? { medium } : {}),
            ...(Number.isFinite(hard) && hard > 0 ? { hard } : {}),
        };
        if (Object.keys(difficulty_levels).length > 0) payload.difficulty_levels = difficulty_levels;

        // question_types: backend expects array, eg ["MCQ"]
        const types = [];
        const mcq = Number.parseInt(config?.resp?.mcq, 10);
        const tf = Number.parseInt(config?.resp?.tf, 10);
        if (Number.isFinite(mcq) && mcq > 0) types.push('MCQ');
        if (Number.isFinite(tf) && tf > 0) types.push('TF');
        if (types.length > 0) payload.question_types = types;

        return payload;
    }, [config]);

    const fetchQuestionsPage = useCallback(async ({ filters, page, pageSize: size }) => {
        const url = `${apiRoot}/quiz_standardization/league/setup-game-round/`;
        setIsProcessing(true);
        setFetchError(null);

        const normalizedTotalQuestions = Number.parseInt(config?.totalQuestions, 10);

        const payload = {
            ...(filters || {}),
            page,
            page_size: size,
            ...(Number.isFinite(normalizedTotalQuestions) && normalizedTotalQuestions > 0
                ? { total_questions: normalizedTotalQuestions, totalQuestions: normalizedTotalQuestions }
                : {}),
        };

        try {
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
                const msg = resp?.error || resp?.message || resp?.detail || (rawText ? rawText : `Request failed (${res.status})`);
                throw new Error(msg);
            }

            const normalized = normalizePreviewQuestions(resp);
            const total = Number.parseInt(
                resp?.pagination?.total_count ?? resp?.total_count ?? resp?.count ?? resp?.total ?? normalized.length,
                10
            );
            setQuestionsList(normalized);
            setTotalItemsFromApi(Number.isFinite(total) && total >= 0 ? total : normalized.length);
            setSelectedQuestionIds(new Set());
        } catch (e) {
            setQuestionsList([]);
            setTotalItemsFromApi(0);
            setFetchError(e?.message || 'Failed to fetch questions');
        } finally {
            setIsProcessing(false);
        }
    }, [apiRoot, config?.totalQuestions, normalizePreviewQuestions]);

    const handleApplyFilters = async () => {
        const filters = buildFiltersPayload();
        setLastAppliedFilters(filters);
        setPageIndex(0);

        const requestedTotal = Number.parseInt(config?.totalQuestions, 10);
        const nextPageSize = (Number.isFinite(requestedTotal) && requestedTotal > 0)
            ? Math.max(1, requestedTotal)
            : pageSize;

        if (nextPageSize !== pageSize) setPageSize(nextPageSize);

        await fetchQuestionsPage({
            filters,
            page: 1,
            pageSize: nextPageSize,
        });
    };

    useEffect(() => {
        setPageIndex(0);
    }, [pageSize]);

    const totalItems = Number.isFinite(totalItemsFromApi) && totalItemsFromApi > 0
        ? totalItemsFromApi
        : questionsList.length;

    const totalPages = useMemo(() => {
        if (!totalItems) return 1;
        return Math.max(1, Math.ceil(totalItems / pageSize));
    }, [pageSize, totalItems]);

    useEffect(() => {
        if (pageIndex > totalPages - 1) setPageIndex(totalPages - 1);
    }, [pageIndex, totalPages]);

    const pagedQuestions = useMemo(() => questionsList, [questionsList]);

    const startRow = totalItems === 0 ? 0 : (pageIndex * pageSize) + 1;
    const endRow = totalItems === 0 ? 0 : Math.min(totalItems, (pageIndex + 1) * pageSize);

    useEffect(() => {
        if (!lastAppliedFilters) return;
        fetchQuestionsPage({
            filters: lastAppliedFilters,
            page: pageIndex + 1,
            pageSize,
        });
    }, [fetchQuestionsPage, lastAppliedFilters, pageIndex, pageSize]);

    const handleToggleSelect = useCallback((id) => {
        setSelectedQuestionIds((prev) => {
            const next = new Set(prev);
            if (next.has(id)) next.delete(id);
            else next.add(id);
            return next;
        });
    }, []);

    const handleSelectAll = useCallback((checked, ids) => {
        setSelectedQuestionIds((prev) => {
            const next = new Set(prev);
            ids.forEach((id) => (checked ? next.add(id) : next.delete(id)));
            return next;
        });
    }, []);

    const handleConfirmSelection = async () => {
        const selected = questionsList.filter((q) => selectedQuestionIds.has(q.id));
        if (selected.length === 0) {
            setConfirmError('Select at least one question to save to the round.');
            return;
        }
        setConfirmError(null);
        try {
            setIsConfirming(true);
            onSave?.({
                config,
                filters: lastAppliedFilters,
                totalItems,
                filteredCount: questionsList.length,
                selectedQuestions: selected,
                selectedCount: selected.length,
            });
        } catch (e) {
            setConfirmError(e?.message || 'Failed to save selection');
        } finally {
            setIsConfirming(false);
        }
    };

    const handlePreviewBack = () => {
        // Stay on this page but allow parent to go back if needed.
        if (onBack) onBack();
    };

    return (
        <div className={styles.assessment_wrapper}>
            <div className={styles.page_title}>
                <i className="fas fa-cog"></i> Game Configuration & Setup
            </div>

            {/* SECTION 1: ALL FILTERS (White Card) */}
            <section className={styles.filter_card}>
                <div className={styles.filter_card_header}>Filters</div>

                <div className={styles.filter_grid}>
                    {/* Row 1 */}
                   
                    <div className={styles.field_group}>
                        <label>1. Total Questions</label>
                        <input type="number" value={config.totalQuestions} onChange={e => setConfig({ ...config, totalQuestions: e.target.value })} />
                    </div>
                    <div className={styles.field_group}>
                        <label>2. Content Types</label>
                        <div className={styles.checkbox_row}>
                            <label><input type="checkbox" defaultChecked /> Text</label>
                            <label><input type="checkbox" /> Video</label>
                        </div>
                    </div>
                    <div className={styles.field_group}>
                        <label>5. Topics (Multi)</label>
                        <input
                            type="text"
                            value={Array.isArray(config.topics) ? config.topics.join(',') : ''}
                            placeholder="e.g. 1,3"
                            onChange={(e) => {
                                const raw = (e.target.value || '').trim();
                                if (!raw) {
                                    setConfig({ ...config, topics: [] });
                                    return;
                                }
                                const parts = raw
                                    .split(',')
                                    .map((s) => s.trim())
                                    .filter(Boolean);
                                setConfig({ ...config, topics: parts });
                            }}
                        />
                    </div>
                    <div className={styles.field_group}>
                        <label>Age Group</label>
                        <input
                            type="number"
                            value={config.age_group}
                            placeholder="e.g. 2"
                            onChange={(e) => setConfig({ ...config, age_group: e.target.value })}
                        />
                    </div>

                    {/* Row 2: Difficulty Proportions */}
                    <div className={styles.field_group}>
                        <label>3. Difficulty (E / M / H %)</label>
                        <div className={styles.triple_input}>
                            <input
                                type="number"
                                placeholder="E"
                                value={config.diff.easy}
                                onChange={(e) => setConfig({ ...config, diff: { ...config.diff, easy: e.target.value } })}
                            />
                            <input
                                type="number"
                                placeholder="M"
                                value={config.diff.med}
                                onChange={(e) => setConfig({ ...config, diff: { ...config.diff, med: e.target.value } })}
                            />
                            <input
                                type="number"
                                placeholder="H"
                                value={config.diff.hard}
                                onChange={(e) => setConfig({ ...config, diff: { ...config.diff, hard: e.target.value } })}
                            />
                        </div>
                    </div>
                    <div className={styles.field_group}>
                        <label>4. Resp Types (MCQ / TF)</label>
                        <div className={styles.double_input}>
                            <input
                                type="number"
                                placeholder="MCQ"
                                value={config.resp.mcq}
                                onChange={(e) => setConfig({ ...config, resp: { ...config.resp, mcq: e.target.value } })}
                            />
                            <input
                                type="number"
                                placeholder="TF"
                                value={config.resp.tf}
                                onChange={(e) => setConfig({ ...config, resp: { ...config.resp, tf: e.target.value } })}
                            />
                        </div>
                    </div>
                    <div className={styles.field_group}>
                        <label>6. Different Qs per User</label>
                        <select><option>No</option><option>Yes</option></select>
                    </div>
                    <div className={styles.field_group}>
                        <label>9. Different Order per User</label>
                        <select><option>No</option><option>Yes</option></select>
                    </div>

                    {/* Row 3: Scoring & Timing */}
                    <div className={styles.field_group}>
                        <label>10. Scoring (R / P / W)</label>
                        <div className={styles.triple_input}>
                            <input type="number" placeholder="R" />
                            <input type="number" placeholder="P" />
                            <input type="number" placeholder="W" />
                        </div>
                    </div>
                    <div className={styles.field_group}>
                        <label>11. Total Time (Mins)</label>
                        <input type="number" placeholder="e.g. 30" />
                    </div>
                    <div className={styles.field_group}>
                        <label>12. Time per Question (Secs)</label>
                        <input type="number" placeholder="e.g. 60" />
                    </div>

                    {/* Townhall specific if needed */}
                    {isTownhall && (
                        <div className={styles.field_group}>
                            <label>15. Trigger Mode</label>
                            <select><option>Manual</option><option>Automatic</option></select>
                        </div>
                    )}
                </div>

                <div className={styles.filter_actions}>
                    <button
                        className={styles.btn_clear}
                        onClick={() => {
                            setQuestionsList([]);
                            setTotalItemsFromApi(0);
                            setFetchError(null);
                            setLastAppliedFilters(null);
                            setPageIndex(0);
                            setSelectedQuestionIds(new Set());
                        }}
                    >
                        Clear Filters
                    </button>
                    <button className={styles.btn_apply} onClick={handleApplyFilters} disabled={isProcessing}>
                        {isProcessing ? 'Loading…' : 'Apply Filters'}
                    </button>
                </div>
                {lastAppliedFilters != null && (
                    <div className={styles.filter_result_summary}>
                        <strong>{totalItems}</strong> question{totalItems !== 1 ? 's' : ''} match your filters.
                        {selectedQuestionIds.size > 0 && (
                            <span className={styles.selected_count}> — <strong>{selectedQuestionIds.size}</strong> selected for round</span>
                        )}
                    </div>
                )}
            </section>

            {/* SECTION 2: TABLE (Blue Header Card) */}
            <section className={styles.table_card}>
                <div className={styles.blue_header_bar}>
                    <span>Question Preview Mapping</span>
                    {questionsList.length > 0 && (
                        <span className={styles.selected_badge}>
                            {selectedQuestionIds.size} of {totalItems} selected
                        </span>
                    )}
                </div>

                <div className={styles.table_toolbar}>
                    <div className={styles.row_selector}>
                        <span>Rows:</span>
                        <select
                            value={pageSize}
                            onChange={(e) => {
                                const next = Number.parseInt(e.target.value, 10);
                                setPageSize(Number.isFinite(next) && next > 0 ? next : 10);
                            }}
                        >
                            <option value={10}>10</option>
                            <option value={20}>20</option>
                            <option value={50}>50</option>
                            <option value={100}>100</option>
                        </select>
                    </div>
                    <div className={styles.pagination_right}>
                        <span className={styles.pagination_meta}>Showing {startRow}-{endRow} of {totalItems}</span>
                        <button
                            className={styles.pagination_btn}
                            type="button"
                            onClick={() => setPageIndex((p) => Math.max(0, p - 1))}
                            disabled={pageIndex === 0}
                        >
                            Prev
                        </button>
                        <span className={styles.pagination_meta}>Page {pageIndex + 1} / {totalPages}</span>
                        <button
                            className={styles.pagination_btn}
                            type="button"
                            onClick={() => setPageIndex((p) => Math.min(totalPages - 1, p + 1))}
                            disabled={pageIndex >= totalPages - 1}
                        >
                            Next
                        </button>
                    </div>
                </div>

                <div className={styles.table_viewport}>
                    {questionsList.length > 0 ? (
                        <QuestionPreviewTable
                            questions={pagedQuestions}
                            selectedIds={selectedQuestionIds}
                            onToggleSelect={handleToggleSelect}
                            onSelectAll={handleSelectAll}
                            onBack={handlePreviewBack}
                            onConfirm={handleConfirmSelection}
                            isConfirming={isConfirming}
                            confirmError={confirmError}
                        />
                    ) : (
                        <div className={styles.empty_state}>
                            <i className="fas fa-database"></i>
                            <p>
                                {fetchError
                                    ? fetchError
                                    : 'No data selected. Adjust the configuration filters above and click Apply.'}
                            </p>
                        </div>
                    )}
                </div>
            </section>
        </div>
    );
}