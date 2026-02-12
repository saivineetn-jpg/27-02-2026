import React, { useState } from 'react';
import '../styles/QuestionBank.css';

export default function QuestionBank() {
    // --- State Management ---
    const [questions, setQuestions] = useState([
        { id: 1, question: "Sample: What is 2+2?", topic: "Math", type: "Multiple Choice", difficulty: "Easy", age: "5 to 15", eventTag: "Beta-Test" }
    ]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editId, setEditId] = useState(null);
    const [showFilters, setShowFilters] = useState(false);

    // --- Form State (All 13 Fields) ---
    const [formData, setFormData] = useState({
        question: "",
        qMedia: null,
        responseType: "Multiple Choice",
        options: ["", "", "", ""],
        optionMedia: [null, null, null, null],
        rightAnswer: "",
        difficulty: "Medium",
        topic: "",
        experience: "Beginner",
        ageGroup: "15 to 22",
        hintText: "",
        hintMedia: null,
        isTownhall: "No"
    });

    // --- Handlers ---
    const handleOpenModal = (q = null) => {
        if (q) {
            setEditId(q.id);
            setFormData(q); // Load existing data for Edit
        } else {
            setEditId(null);
            setFormData({
                question: "", qMedia: null, responseType: "Multiple Choice",
                options: ["", "", "", ""], optionMedia: [null, null, null, null],
                rightAnswer: "", difficulty: "Medium", topic: "",
                experience: "Beginner", ageGroup: "15 to 22",
                hintText: "", hintMedia: null, isTownhall: "No"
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

    const handleSave = () => {
        if (editId) {
            setQuestions(questions.map(q => q.id === editId ? { ...formData, id: editId } : q));
        } else {
            setQuestions([...questions, { ...formData, id: Date.now() }]);
        }
        setIsModalOpen(false);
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
                        {questions.map(q => (
                            <tr key={q.id}>
                                <td className="truncate">{q.question}</td>
                                <td><span className="badge-topic">{q.topic || 'N/A'}</span></td>
                                <td>{q.responseType}</td>
                                <td><span className={`diff-tag ${q.difficulty.toLowerCase()}`}>{q.difficulty}</span></td>
                                <td>{q.ageGroup}</td>
                                <td style={{ textAlign: 'right' }}>
                                    <button className="table-btn edit" onClick={() => handleOpenModal(q)}><i className="fas fa-edit"></i></button>
                                    <button className="table-btn delete"><i className="fas fa-trash"></i></button>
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
                            {/* BLOCK 1: QUESTION & MEDIA */}
                            <section className="form-section">
                                <label className="section-label">1. Question Content</label>
                                <div className="form-group">
                                    <label>Question Text</label>
                                    <textarea className="main-textarea" value={formData.question} onChange={e => setFormData({ ...formData, question: e.target.value })} placeholder="Enter question description..." />
                                </div>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label>Question Media (Image/Video)</label>
                                        <div className="file-dropzone">
                                            <i className="fas fa-upload"></i> <span>Upload Media</span>
                                            <input type="file" hidden />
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
                                                        <button className="icon-btn-minimal" title="Add Image to Option">
                                                            <i className="fas fa-image"></i>
                                                        </button>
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
                                            <button className="btn-hint-media" onClick={() => document.getElementById('hintMediaUpload').click()}>
                                                <i className="fas fa-paperclip"></i>
                                            </button>
                                            <input
                                                type="file"
                                                id="hintMediaUpload"
                                                hidden
                                                onChange={(e) => {
                                                    const file = e.target.files[0];
                                                    if (file) {
                                                        const reader = new FileReader();
                                                        reader.onload = (event) => setFormData({ ...formData, hintMedia: event.target.result });
                                                        reader.readAsDataURL(file);
                                                    }
                                                }}
                                            />
                                        </div>
                                        {formData.hintMedia && (
                                            <div className="media-preview-mini">
                                                <img src={formData.hintMedia} alt="Hint Preview" />
                                                <button className="remove-preview" onClick={() => setFormData({ ...formData, hintMedia: null })}>&times;</button>
                                            </div>
                                        )}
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
                            <button className="btn-save-main" onClick={handleSave}>Save Question</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}