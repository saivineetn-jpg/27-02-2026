import React from 'react';
import '../../styles/quiz/QuestionPreview.css'; 

export default function QuestionPreviewTable({ questions, onBack, onConfirm, isConfirming = false, confirmError = null }) {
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
                <button className="btn-primary-main" onClick={onConfirm} disabled={isConfirming}>
                    {isConfirming ? 'Saving...' : 'Save to Round'}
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
                                    {(() => {
                                        const difficultyLabel = typeof q?.difficulty === 'string' ? q.difficulty : (q?.difficulty == null ? '' : String(q.difficulty));
                                        const difficultyClass = (difficultyLabel || 'unknown').toLowerCase();
                                        return (
                                            <span className={`diff-tag ${difficultyClass}`}>
                                                {difficultyLabel || 'UNKNOWN'}
                                            </span>
                                        );
                                    })()}
                                </td>
                                <td>{q.experience}</td>
                                <td>{q.ageGroup}</td>
                                <td>{q.isTownhall}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {confirmError && (
                <div style={{ marginTop: '12px', color: '#fca5a5', fontSize: '0.9rem' }}>
                    {confirmError}
                </div>
            )}

            <div className="preview-footer-actions">
                <button className="btn-secondary-dark" onClick={onBack}>Back to Config</button>
                <button className="btn-primary-main" onClick={onConfirm} disabled={isConfirming}>
                    {isConfirming ? 'Saving...' : 'Confirm Selection'}
                </button>
            </div>
        </div>
    );
}