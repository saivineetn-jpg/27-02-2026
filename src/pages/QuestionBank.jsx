import React, { useEffect, useState } from 'react';
import '../styles/QuestionBank.css';

export default function QuestionBank() {

    // --- State Management ---
    const [questions, setQuestions] = useState([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editId, setEditId] = useState(null);
    const [showFilters, setShowFilters] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [saveError, setSaveError] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [loadError, setLoadError] = useState(null);

    const baseUrl = (import.meta?.env?.VITE_PLATFORM_BACKEND_URL || 'http://platform-poc.zdotapps.in').replace(/\/$/, '');
    const isDev = Boolean(import.meta?.env?.DEV)
        || (typeof window !== 'undefined' && (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1'));
    const apiRoot = isDev ? '/api' : `${baseUrl}/api`;

    const MEDIA_TYPE_OPTIONS = [
        'Image - Phone',
        'Image - Web',
        'Audio',
        'Video - Phone',
        'Video - Web',
    ];

    const acceptForMediaType = (mediaType) => {
        if (mediaType === 'Audio') return 'audio/*';
        if (mediaType === 'Video - Phone' || mediaType === 'Video - Web') return 'video/*';
        if (mediaType === 'Image - Phone' || mediaType === 'Image - Web') return 'image/*';
        return 'image/*,video/*,audio/*';
    };

    const fetchQuestions = async () => {
        setIsLoading(true);
        setLoadError(null);
        try {
            const all = [];
            let page = 1;
            let totalPages = 1;

            do {
                const res = await fetch(
                    `${apiRoot}/quiz_standardization/questions/questions/?page=${page}&page_size=100`,
                    {
                        method: 'GET',
                        headers: { Accept: 'application/json' },
                    }
                );
                const resp = await res.json().catch(() => null);
                if (!res.ok) {
                    const msg = resp?.message || resp?.detail || `Request failed (${res.status})`;
                    throw new Error(msg);
                }

                const data = resp?.data || resp?.results || resp || [];
                const arr = Array.isArray(data) ? data : [];
                totalPages = resp?.pagination?.total_pages ?? 1;

                arr.forEach((raw) => {
                    const id = raw?.id_question ?? raw?.id;
                    if (id == null) return;
                    all.push({
                        id,
                        question: raw?.question_text ?? '',
                        topic: raw?.topic_name ?? raw?.topic ?? '',
                        responseType: raw?.type ?? raw?.response_type_name ?? raw?.grestype_name ?? 'Multiple Choice',
                        difficulty: raw?.difficulty ?? raw?.glevel_name ?? 'Medium',
                        ageGroup: raw?.age_group ?? raw?.respondent_age_category ?? '15 to 22',
                        options: [raw?.option1, raw?.option2, raw?.option3, raw?.option4, raw?.option5].filter(
                            (v) => v != null
                        ),
                        rightAnswerIndex: raw?.right_answer_index,
                    });
                });

                page += 1;
            } while (page <= totalPages);

            setQuestions(all);
        } catch (e) {
            setLoadError(e?.message || 'Failed to load questions');
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchQuestions();
    }, [apiRoot]);

    // --- Form State (All 13 Fields) ---
    const [formData, setFormData] = useState({
        question: "",
        qMedia: null,
        qMediaType: "",
        responseType: "Multiple Choice",
        options: ["", "", "", ""],
        optionMedia: [null, null, null, null],
        optionMediaType: ["", "", "", ""],
        rightAnswer: "",
        difficulty: "Medium",
        topic: "",
        tags: "",
        experience: "Beginner",
        ageGroup: "15 to 22",
        hintText: "",
        hintMedia: null,
        hintMediaType: "",
        isTownhall: "No"
    });

    // --- Handlers ---
    const handleOpenModal = (q = null) => {
        if (q) {
            setEditId(q.id);
            setFormData({
                question: q.question ?? '',
                qMedia: q.qMedia ?? null,
                qMediaType: q.qMediaType ?? '',
                responseType: q.responseType ?? 'Multiple Choice',
                options: (Array.isArray(q.options) ? [...q.options, "", "", "", ""] : ["", "", "", ""]).slice(0, 4),
                optionMedia: q.optionMedia ?? [null, null, null, null],
                optionMediaType: q.optionMediaType ?? ["", "", "", ""],
                rightAnswer: q.rightAnswerIndex != null ? String(q.rightAnswerIndex) : '',
                difficulty: q.difficulty ?? 'Medium',
                topic: q.topic != null && String(q.topic).trim() ? String(q.topic) : '1',
                tags: q.tags ?? '',
                experience: q.experience ?? 'Beginner',
                ageGroup: q.ageGroup ?? '15 to 22',
                hintText: q.hintText ?? '',
                hintMedia: q.hintMedia ?? null,
                hintMediaType: q.hintMediaType ?? '',
                isTownhall: q.isTownhall ?? 'No',
            });
        } else {
            setEditId(null);
            setFormData({
                question: "", qMedia: null, qMediaType: "", responseType: "Multiple Choice",
                options: ["", "", "", ""], optionMedia: [null, null, null, null], optionMediaType: ["", "", "", ""],
                rightAnswer: "", difficulty: "Medium", topic: "", tags: "",
                experience: "Beginner", ageGroup: "15 to 22",
                hintText: "", hintMedia: null, hintMediaType: "", isTownhall: "No"
            });
        }
        setIsModalOpen(true);
    };

    const handleCSVUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            const reader = new FileReader();

            reader.onload = (event) => {
                const text = event.target.result;
                const lines = text.split('\n').filter(l => l.trim());
                // Simple parser assuming CSV matching our data structure
                const newQuestions = lines.slice(1).map(line => {
                    const parts = line.split(',').map(p => p.trim());
                    return {
                        id: Date.now() + Math.random(),
                        question: parts[0] || "",
                        topic: parts[1] || "",
                        responseType: parts[2] || "Multiple Choice",
                        difficulty: parts[3] || "Medium",
                        ageGroup: parts[4] || "15 to 22",
                        tournament: parts[5] || ""
                    };
                });
                setQuestions([...questions, ...newQuestions]);
            };
            reader.readAsText(file);
        }
    };

    const handleSave = async () => {
        if (isSaving) return;
        setSaveError(null);

        const responseTypeToId = {
            'Multiple Choice': 1,
            'Binary (True/False)': 2,
            'Number Slider': 3,
            'Place a pin on diagram': 4,
            'Free text': 5,
            'Arrange in right order': 6,
            'Multi Select': 7,
        };

        const trimmedOptions = (formData.options || []).slice(0, 5).map((o) => (typeof o === 'string' ? o.trim() : o));
        const noof_option = Math.max(0, trimmedOptions.filter(Boolean).length);

        let right_answer_index = Number.parseInt(formData.rightAnswer, 10);
        if (!Number.isFinite(right_answer_index) || right_answer_index <= 0) {
            const byTextIndex = trimmedOptions.findIndex((o) => o && o === (formData.rightAnswer || '').trim());
            right_answer_index = byTextIndex >= 0 ? byTextIndex + 1 : 0;
        }

        if (!trimmedOptions[0] || !trimmedOptions[1]) {
            setSaveError('Option 1 and Option 2 are required');
            return;
        }

        if (!right_answer_index || right_answer_index < 1 || right_answer_index > 5) {
            setSaveError('Right Answer is required');
            return;
        }

        const payload = {
            id_grestype: Number.parseInt(responseTypeToId[formData.responseType] ?? 1, 10),
            id_glevel: 2,
            id_exptype: 1,
            id_respcat: 1,
            question_text: (formData.question || '').toString(),
            media_file: null,
            eligible_marks: 5,
            option1: trimmedOptions[0] || '',
            option2: trimmedOptions[1] || '',
            option3: trimmedOptions[2] || '',
            option4: trimmedOptions[3] || '',
            option5: trimmedOptions[4] || '',
            noof_option: Number.parseInt(noof_option, 10),
            right_answer_index: Number.parseInt(right_answer_index, 10),
            topic: Number.isFinite(Number.parseInt(formData.topic, 10)) ? Number.parseInt(formData.topic, 10) : 1,
            hints: formData.hintText ? String(formData.hintText) : '',
            is_applicable: '1',
            is_deleted: '0',
            is_delete: '0',
        };

        const url = editId
            ? `${apiRoot}/quiz_standardization/questions/update-question/${editId}/`
            : `${apiRoot}/quiz_standardization/questions/create-question/`;

        try {
            setIsSaving(true);
            try {
                console.log('[create-question] url:', url);
                console.log('[create-question] payload:', payload);
                console.log('[create-question] payload(json):', JSON.stringify(payload));
            } catch {
            }
            const res = await fetch(url, {
                method: editId ? 'PUT' : 'POST',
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

            try {
                console.log('[create-question] status:', res.status);
                console.log('[create-question] response:', resp);
                console.log('[create-question] response(json):', JSON.stringify(resp));
                if (!res.ok) console.log('[create-question] rawText:', rawText);
            } catch {
            }
            if (!res.ok) {
                const msg = resp?.error || resp?.message || resp?.detail || `Request failed (${res.status})`;
                throw new Error(msg);
            }

            if (editId) {
                const updatedQuestion = {
                    id: editId,
                    question: formData.question,
                    topic: formData.topic,
                    responseType: formData.responseType,
                    difficulty: formData.difficulty,
                    ageGroup: formData.ageGroup,
                    options: trimmedOptions.filter(Boolean),
                    rightAnswerIndex: right_answer_index,
                };

                setQuestions((prev) => prev.map((q) => (q.id === editId ? { ...q, ...updatedQuestion } : q)));
                setIsModalOpen(false);
                setEditId(null);
                return;
            }

            const newId = resp?.data?.id_question ?? resp?.id_question ?? Date.now();
            setQuestions((prev) => [...prev, { ...formData, id: newId }]);
            setIsModalOpen(false);
        } catch (e) {
            setSaveError(e?.message || 'Failed to save question');
        } finally {
            setIsSaving(false);
        }
    };

    const handleDelete = async (id) => {
        if (id == null) return;
        if (!window.confirm('Delete this question?')) return;

        try {
            const res = await fetch(`${apiRoot}/quiz_standardization/questions/delete-question/${id}/`, {
                method: 'DELETE',
                headers: { Accept: 'application/json' },
            });
            const resp = await res.json().catch(() => ({}));
            if (!res.ok) {
                const msg = resp?.message || resp?.detail || `Request failed (${res.status})`;
                if (!String(msg).toLowerCase().includes('already deleted')) {
                    throw new Error(msg);
                }
            }

            setQuestions((prev) => prev.filter((q) => q.id !== id));
        } catch (e) {
            setLoadError(e?.message || 'Failed to delete question');
        }
    };

    return (
        <div className="qb-wrapper">
            {/* 1. PAGE HEADER */}
            <header className="qb-page-header">
                <div className="header-text">
                    <h1>Question Bank Setup</h1>
                    <p>Manage content, media, and response types</p>
                </div>
                <div className="header-actions">
                    <div className="bulk-upload-wrapper">
                        <button className="btn-secondary-dark" onClick={() => document.getElementById('csvUpload').click()}>
                            <i className="fas fa-file-upload"></i> Bulk Upload (.csv)
                        </button>
                        <input type="file" id="csvUpload" hidden accept=".csv" onChange={handleCSVUpload} />
                    </div>
                    <button className="btn-primary-main" onClick={() => handleOpenModal()}>
                        <i className="fas fa-plus"></i> Add New Question
                    </button>
                </div>
            </header>

            {/* 2. SEARCH & ADVANCED FILTERS */}
            <div className="qb-action-bar">
                <div className="search-group">
                    <i className="fas fa-search search-icon"></i>
                    <input type="text" placeholder="Search by Question, Topic, or Tournament..." />
                </div>
                <button className={`btn-secondary-dark ${showFilters ? 'active' : ''}`} onClick={() => setShowFilters(!showFilters)}>
                    <i className="fas fa-filter"></i> Filters
                </button>
            </div>

            {showFilters && (
                <div className="advanced-filters-grid">
                    <div className="filter-item"><label>Difficulty</label><select><option>All</option><option>Easy</option><option>Medium</option><option>Hard</option></select></div>
                    <div className="filter-item"><label>Response Type</label><select><option>All</option><option>Multiple Choice</option><option>Binary</option></select></div>
                    <div className="filter-item"><label>Age Group</label><select><option>All</option><option>Less than 5</option><option>5 to 15</option><option>15 to 22</option></select></div>
                    <div className="filter-item"><label>Topic</label><input type="text" placeholder="Filter topic..." /></div>
                    <div className="filter-item"><label>Tournament</label><input type="text" placeholder="Filter tournament..." /></div>
                </div>
            )}

            {/* 3. TABLE VIEW */}
            <div className="qb-table-container">
                {loadError && (
                    <div className="qb-error" style={{ marginBottom: '12px' }}>
                        {loadError}
                    </div>
                )}
                <table className="qb-table">
                    <thead>
                        <tr>
                            <th>Question</th>
                            <th>Topic</th>
                            <th>Type</th>
                            <th>Difficulty</th>
                            <th>Age Group</th>
                            <th style={{ textAlign: 'right' }}>Actions</th>
                        </tr>
                    </thead>
                    <tbody>
                        {isLoading && (
                            <tr>
                                <td colSpan={6} style={{ padding: '16px', opacity: 0.85 }}>Loading...</td>
                            </tr>
                        )}
                        {!isLoading && questions.length === 0 && (
                            <tr>
                                <td colSpan={6} style={{ padding: '16px', opacity: 0.85 }}>No questions found.</td>
                            </tr>
                        )}
                        {questions.map(q => (
                            <tr key={q.id}>
                                <td className="truncate">{q.question}</td>
                                <td><span className="badge-topic">{q.topic || 'N/A'}</span></td>
                                <td>{q.responseType}</td>
                                <td><span className={`diff-tag ${q.difficulty.toLowerCase()}`}>{q.difficulty}</span></td>
                                <td>{q.ageGroup}</td>
                                <td style={{ textAlign: 'right' }}>
                                    <button className="table-btn edit" onClick={() => handleOpenModal(q)}><i className="fas fa-edit"></i></button>
                                    <button className="table-btn delete" onClick={() => handleDelete(q.id)}><i className="fas fa-trash"></i></button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* 4. THE FULL ADD/EDIT MODAL */}
            {isModalOpen && (
                <div className="qb-modal-overlay">
                    <div className="qb-modal">
                        <div className="modal-head">
                            <h2>{editId ? 'Edit Question' : 'Add New Question'}</h2>
                            <button className="close-btn" onClick={() => setIsModalOpen(false)}>&times;</button>
                        </div>

                        <div className="modal-body">
                            {saveError && (
                                <div className="qb-error" style={{ marginBottom: '12px' }}>
                                    {saveError}
                                </div>
                            )}
                            {/* BLOCK 1: QUESTION & MEDIA */}
                            <section className="form-section">
                                <label className="section-label">1. Question Content</label>
                                <div className="form-group">
                                    <label>Question Text</label>
                                    <textarea className="main-textarea" value={formData.question} onChange={e => setFormData({ ...formData, question: e.target.value })} placeholder="Enter question description..." />
                                </div>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label>Question Media</label>
                                        <select
                                            className="standard-input"
                                            value={formData.qMediaType}
                                            onChange={e => setFormData({ ...formData, qMediaType: e.target.value, qMedia: null })}
                                        >
                                            <option value="">Select media type...</option>
                                            {MEDIA_TYPE_OPTIONS.map(opt => (
                                                <option key={opt} value={opt}>{opt}</option>
                                            ))}
                                        </select>

                                        <div className="file-dropzone" onClick={() => document.getElementById('qb-qmedia-upload').click()}>
                                            <i className="fas fa-upload"></i> <span>Upload Media</span>
                                            <input
                                                id="qb-qmedia-upload"
                                                type="file"
                                                hidden
                                                accept={acceptForMediaType(formData.qMediaType)}
                                                onChange={(e) => {
                                                    const file = e.target.files?.[0] || null;
                                                    setFormData({ ...formData, qMedia: file });
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>Response Type</label>
                                        <select className="standard-input" value={formData.responseType} onChange={e => setFormData({ ...formData, responseType: e.target.value })}>
                                            <option>Multiple Choice</option>
                                            <option>Binary (True/False)</option>
                                            <option>Number Slider</option>
                                            <option>Place a pin on diagram</option>
                                            <option>Free text</option>
                                            <option>Arrange in right order</option>
                                            <option>Multi Select</option>
                                        </select>
                                    </div>
                                </div>
                            </section>

                            {/* BLOCK 2: DYNAMIC OPTIONS & ANSWERS */}
                            <section className="form-section highlight-box">
                                <label className="section-label">2. Response Options & Correct Answer</label>
                                <div className="options-stack">
                                    {(formData.responseType === "Multiple Choice" || formData.responseType === "Multi Select") && (
                                        <div className="mcq-options-grid">
                                            {[0, 1, 2, 3].map(i => (
                                                <div className="option-row" key={i}>
                                                    <div className="option-input-wrapper">
                                                        <input
                                                            type="text"
                                                            className="standard-input"
                                                            placeholder={`Option ${i + 1}`}
                                                            value={formData.options[i]}
                                                            onChange={(e) => {
                                                                const newOptions = [...formData.options];
                                                                newOptions[i] = e.target.value;
                                                                setFormData({ ...formData, options: newOptions });
                                                            }}
                                                        />
                                                        <button
                                                            className="icon-btn-minimal"
                                                            title="Upload Media for Option"
                                                            type="button"
                                                            onClick={() => document.getElementById(`qb-opt-media-${i}`).click()}
                                                        >
                                                            <i className="fas fa-image"></i>
                                                        </button>
                                                    </div>

                                                    <div style={{ marginTop: '8px', display: 'grid', gridTemplateColumns: '1fr auto', gap: '10px', alignItems: 'center' }}>
                                                        <select
                                                            className="standard-input"
                                                            value={formData.optionMediaType?.[i] || ''}
                                                            onChange={(e) => {
                                                                const nextTypes = [...(formData.optionMediaType || ["", "", "", ""])];
                                                                nextTypes[i] = e.target.value;
                                                                const nextMedia = [...(formData.optionMedia || [null, null, null, null])];
                                                                nextMedia[i] = null;
                                                                setFormData({ ...formData, optionMediaType: nextTypes, optionMedia: nextMedia });
                                                            }}
                                                        >
                                                            <option value="">Select media type...</option>
                                                            {MEDIA_TYPE_OPTIONS.map(opt => (
                                                                <option key={opt} value={opt}>{opt}</option>
                                                            ))}
                                                        </select>

                                                        <input
                                                            id={`qb-opt-media-${i}`}
                                                            type="file"
                                                            hidden
                                                            accept={acceptForMediaType(formData.optionMediaType?.[i])}
                                                            onChange={(e) => {
                                                                const file = e.target.files?.[0] || null;
                                                                const nextMedia = [...(formData.optionMedia || [null, null, null, null])];
                                                                nextMedia[i] = file;
                                                                setFormData({ ...formData, optionMedia: nextMedia });
                                                            }}
                                                        />
                                                    </div>
                                                </div>
                                            ))}
                                        </div>
                                    )}

                                    {formData.responseType === "Binary (True/False)" && (
                                        <div className="binary-options">
                                            <div className="form-check">
                                                <input type="radio" name="binary" checked={formData.rightAnswer === "True"} onChange={() => setFormData({ ...formData, rightAnswer: "True" })} />
                                                <label>True</label>
                                            </div>
                                            <div className="form-check">
                                                <input type="radio" name="binary" checked={formData.rightAnswer === "False"} onChange={() => setFormData({ ...formData, rightAnswer: "False" })} />
                                                <label>False</label>
                                            </div>
                                        </div>
                                    )}

                                    {formData.responseType === "Number Slider" && (
                                        <div className="form-group">
                                            <label>Correct Number Value</label>
                                            <input type="number" className="standard-input" value={formData.rightAnswer} onChange={e => setFormData({ ...formData, rightAnswer: e.target.value })} placeholder="e.g. 42" />
                                        </div>
                                    )}

                                    {formData.responseType === "Free text" && (
                                        <div className="form-group">
                                            <label>Acceptable Answer (Keyword)</label>
                                            <input type="text" className="standard-input" value={formData.rightAnswer} onChange={e => setFormData({ ...formData, rightAnswer: e.target.value })} placeholder="Keyword/phrase..." />
                                        </div>
                                    )}

                                    {formData.responseType !== "Binary (True/False)" && formData.responseType !== "Number Slider" && (
                                        <div className="form-group" style={{ marginTop: '15px', borderTop: '1px solid rgba(255,255,255,0.05)', paddingTop: '10px' }}>
                                            <label>Right Answer</label>
                                            <input type="text" className="standard-input correct-input" value={formData.rightAnswer} onChange={e => setFormData({ ...formData, rightAnswer: e.target.value })} placeholder="Confirm the correct response..." />
                                        </div>
                                    )}
                                </div>
                            </section>

                            {/* BLOCK 3: CLASSIFICATION */}
                            <section className="form-section">
                                <label className="section-label">3. Classification & Logic</label>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label>Difficulty Level</label>
                                        <select className="standard-input" value={formData.difficulty} onChange={e => setFormData({ ...formData, difficulty: e.target.value })}>
                                            <option>Easy</option><option>Medium</option><option>Hard</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Topic (Multiple Select Tags)</label>
                                        <input type="text" className="standard-input" value={formData.topic} onChange={e => setFormData({ ...formData, topic: e.target.value })} placeholder="Math, Geography, Science..." />
                                    </div>
                                    <div className="form-group">
                                        <label>TAGS</label>
                                        <input type="text" className="standard-input" value={formData.tags} onChange={e => setFormData({ ...formData, tags: e.target.value })} placeholder="tag1, tag2, tag3" />
                                    </div>
                                    <div className="form-group">
                                        <label>Experience Level</label>
                                        <select className="standard-input" value={formData.experience} onChange={e => setFormData({ ...formData, experience: e.target.value })}>
                                            <option>Beginner</option><option>Intermediate</option><option>Expert</option>
                                        </select>
                                    </div>
                                    <div className="form-group">
                                        <label>Respondent Age Category</label>
                                        <select className="standard-input" value={formData.ageGroup} onChange={e => setFormData({ ...formData, ageGroup: e.target.value })}>
                                            <option>Less than 5</option><option>5 to 15</option><option>15 to 22</option><option>22 to 35</option><option>35 and above</option>
                                        </select>
                                    </div>
                                </div>
                            </section>

                            {/* BLOCK 4: HINTS & TOWNHALL */}
                            <section className="form-section">
                                <label className="section-label">4. Hints & Special Rules</label>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label>Clue/Hint Text & Media</label>
                                        <div className="hint-input-combined">
                                            <input type="text" className="standard-input" value={formData.hintText} onChange={e => setFormData({ ...formData, hintText: e.target.value })} placeholder="Helpful hint text..." />

                                            <select
                                                className="standard-input"
                                                value={formData.hintMediaType}
                                                onChange={(e) => setFormData({ ...formData, hintMediaType: e.target.value, hintMedia: null })}
                                            >
                                                <option value="">Media type...</option>
                                                {MEDIA_TYPE_OPTIONS.map(opt => (
                                                    <option key={opt} value={opt}>{opt}</option>
                                                ))}
                                            </select>

                                            <button className="btn-hint-media" onClick={() => document.getElementById('hintMediaUpload').click()}>
                                                <i className="fas fa-paperclip"></i>
                                            </button>
                                            <input
                                                type="file"
                                                id="hintMediaUpload"
                                                hidden
                                                accept={acceptForMediaType(formData.hintMediaType)}
                                                onChange={(e) => {
                                                    const file = e.target.files[0];
                                                    if (file) {
                                                        setFormData({ ...formData, hintMedia: file });
                                                    }
                                                }}
                                            />
                                        </div>
                                    </div>
                                    <div className="form-group">
                                        <label>Townhall Quiz Applicable?</label>
                                        <select className="standard-input" value={formData.isTownhall} onChange={e => setFormData({ ...formData, isTownhall: e.target.value })}>
                                            <option>No</option><option>Yes</option>
                                        </select>
                                    </div>
                                </div>
                            </section>
                        </div>

                        <div className="modal-foot">
                            <button className="btn-link" onClick={() => setIsModalOpen(false)}>Cancel</button>
                            <button className="btn-save-main" onClick={handleSave} disabled={isSaving}>
                                {isSaving ? 'Saving...' : 'Save Question'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}