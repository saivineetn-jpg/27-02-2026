import React, { useState } from 'react';
import styles from '../styles/game-config.module.css';
import QuestionPreviewTable from './QuestionPreviewTable'; // Import the table

export default function GameConfig({ roundData, onBack, onSave }) {
    const isTownhall = roundData?.gameSetup?.subType === 'townhall';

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

    // Mock data for the table - in a real app, this would be your filtered results
    const mockQuestions = [
        { id: 1, question: "Sample Question?", responseType: "MCQ", difficulty: "Medium", topic: "General", rightAnswer: "Ans" }
    ];

    // Final save handler called from the Preview Table
    const handleFinalSave = () => {
        onSave(config);
    };

    // REDIRECT LOGIC: If viewMode is preview, show the table
    if (viewMode === 'preview') {
        return (
            <QuestionPreviewTable
                questions={mockQuestions}
                onBack={() => setViewMode('form')}
                onConfirm={handleFinalSave}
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
                    <button className={styles.btnPrimary} onClick={() => setViewMode('preview')}>
                        Save & Preview Configuration
                    </button>
                </div>
            </div>
        </div>
    );
}