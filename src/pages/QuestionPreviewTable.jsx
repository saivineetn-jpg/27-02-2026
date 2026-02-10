import React from 'react';
import '../styles/QuestionPreview.css'; 

export default function QuestionPreviewTable({ questions, onBack, onConfirm }) {
    return (
        <div className="qb-wrapper">
            <header className="qb-page-header">
                <div className="header-text">
                    <button className="preview-back-link" onClick={onBack}>
                        <i className="fas fa-chevron-left"></i> Modify Filters
                    </button>
                    <h1>Full Question Preview</h1>
                    <p>Reviewing all 13 fields from Question Bank</p>
                </div>
                <button className="btn-primary-main" onClick={onConfirm}>
                    Save to Round
                </button>
            </header>

            <div className="qb-table-container">
                <table className="qb-table">
                    <thead>
                        <tr>
                            <th>Question Text</th>
                            <th>Topic</th>
                            <th>Type</th>
                            <th>Right Ans</th>
                            <th>Diff</th>
                            <th>Exp</th>
                            <th>Age</th>
                            <th>Townhall</th>
                        </tr>
                    </thead>
                    <tbody>
                        {questions.map((q) => (
                            <tr key={q.id}>
                                <td className="truncate">{q.question}</td>
                                <td><span className="badge-topic">{q.topic}</span></td>
                                <td>{q.responseType}</td>
                                <td style={{color: '#10b981', fontWeight: 'bold'}}>{q.rightAnswer}</td>
                                <td>
                                    <span className={`diff-tag ${q.difficulty.toLowerCase()}`}>
                                        {q.difficulty}
                                    </span>
                                </td>
                                <td>{q.experience}</td>
                                <td>{q.ageGroup}</td>
                                <td>{q.isTownhall}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            <div className="preview-footer-actions">
                <button className="btn-secondary-dark" onClick={onBack}>Back to Config</button>
                <button className="btn-primary-main" onClick={onConfirm}>Confirm Selection</button>
            </div>
        </div>
    );
}