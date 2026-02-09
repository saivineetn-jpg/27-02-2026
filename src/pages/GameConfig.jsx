import React, { useState } from 'react';
import styles from '../styles/game-config.module.css';

export default function GameConfig({ roundData, onBack, onSave }) {
    const isTownhall = roundData?.gameSetup?.subType === 'townhall';
    
    const [config, setConfig] = useState({
        source: 'fresh',
        totalQuestions: 10,
        contentTypes: { text: true, video: false, audio: false },
        difficulty: { easy: '', medium: '', hard: '' },
        responses: { mcq: '', trueFalse: '' },
        topics: [],
        diffQuestions: 'no',
        totalTime: '',
        timePerQuestion: '',
        diffOrder: 'no',
        scoring: { right: '', partial: '', wrong: '' },
        pauseTime: '',
        bonusPoints: 'no',
        triggerMode: 'manual'
    });

    return (
        <div className={styles.container}>
            <div className={styles.formCard}>
                {/* Header Section */}
                <div className={styles.header}>
                    <button className={styles.backLink} onClick={onBack}>
                        <i className="fas fa-arrow-left"></i> Back to Tournament Setup
                    </button>
                    <h1 className={styles.title}>Game Resource Setup</h1>
                    <p className={styles.subtitle}>Configure {roundData?.gameSetup?.subType} parameters for {roundData?.name}</p>
                </div>

                <div className={styles.formSection}>
                    {/* 0. Options Selection */}
                    <div className={styles.field}>
                        <label className={styles.label}>Options Source</label>
                        <div className={styles.radioGroup}>
                            <label className={styles.radioLabel}>
                                <input type="radio" name="source" value="previous" checked={config.source === 'previous'} onChange={(e) => setConfig({...config, source: e.target.value})} />
                                <span>Pick Questions from previous Event</span>
                            </label>
                            <label className={styles.radioLabel}>
                                <input type="radio" name="source" value="fresh" checked={config.source === 'fresh'} onChange={(e) => setConfig({...config, source: e.target.value})} />
                                <span>Create fresh set</span>
                            </label>
                        </div>
                    </div>

                    <div className={styles.grid2}>
                        {/* 1. Total Questions */}
                        <div className={styles.field}>
                            <label className={styles.label}>1. Total Questions</label>
                            <input type="number" className={styles.input} placeholder="e.g. 20" />
                        </div>
                        {/* 2. Content Types */}
                        <div className={styles.field}>
                            <label className={styles.label}>2. Questions can have</label>
                            <div className={styles.checkboxGroup}>
                                <label className={styles.checkboxLabel}>
                                    <input type="checkbox" checked={config.contentTypes.text} readOnly />
                                    <span className={styles.checkboxBox}></span> Text
                                </label>
                                <label className={styles.checkboxLabel}>
                                    <input type="checkbox" />
                                    <span className={styles.checkboxBox}></span> Video
                                </label>
                                <label className={styles.checkboxLabel}>
                                    <input type="checkbox" />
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
                                <input type="number" className={styles.input} />
                            </div>
                            <div className={styles.inputGroup}>
                                <label className={styles.subLabel}>Medium</label>
                                <input type="number" className={styles.input} />
                            </div>
                            <div className={styles.inputGroup}>
                                <label className={styles.subLabel}>Hard</label>
                                <input type="number" className={styles.input} />
                            </div>
                        </div>
                    </div>

                    {/* 4. Type of responses */}
                    <div className={styles.field}>
                        <label className={styles.label}>4. Type of Responses (Number of Q's)</label>
                        <div className={styles.grid2}>
                            <div className={styles.inputGroup}>
                                <label className={styles.subLabel}>MCQ</label>
                                <input type="number" className={styles.input} />
                            </div>
                            <div className={styles.inputGroup}>
                                <label className={styles.subLabel}>True / False</label>
                                <input type="number" className={styles.input} />
                            </div>
                        </div>
                    </div>

                    <div className={styles.grid2}>
                        {/* 5. Topics */}
                        <div className={styles.field}>
                            <label className={styles.label}>5. Topics (Multi Select)</label>
                            <select className={styles.input}>
                                <option>Select Topics...</option>
                                <option>Technology</option>
                                <option>General Knowledge</option>
                            </select>
                        </div>
                        {/* 6. Diff Qs */}
                        <div className={styles.field}>
                            <label className={styles.label}>6. Set different questions for each participant?</label>
                            <div className={styles.radioGroup}>
                                <label className={styles.radioLabel}><input type="radio" name="diffQ" /><span>Yes</span></label>
                                <label className={styles.radioLabel}><input type="radio" name="diffQ" defaultChecked /><span>No</span></label>
                            </div>
                        </div>
                    </div>

                    <div className={styles.grid2}>
                        {/* 7. Total Time */}
                        <div className={styles.field}>
                            <label className={styles.label}>7. Total Time to complete Quiz (Mins)</label>
                            <input type="number" className={styles.input} />
                        </div>
                        {/* 8. Time per Q */}
                        <div className={styles.field}>
                            <label className={styles.label}>8. Time for each Question (Optional Secs)</label>
                            <input type="number" className={styles.input} />
                        </div>
                    </div>

                    <div className={styles.grid2}>
                        {/* 9. Order */}
                        <div className={styles.field}>
                            <label className={styles.label}>9. Set different order for each participant?</label>
                            <div className={styles.radioGroup}>
                                <label className={styles.radioLabel}><input type="radio" name="order" /><span>Yes</span></label>
                                <label className={styles.radioLabel}><input type="radio" name="order" defaultChecked /><span>No</span></label>
                            </div>
                        </div>
                    </div>

                    {/* 10. Scoring Logic - IMPROVED DESIGN */}
                    <div className={styles.field}>
                        <label className={styles.label}>10. Scoring Logic (Marks)</label>
                        <div className={styles.scoringGrid}>
                            <div className={styles.inputGroup}>
                                <label className={styles.scoreLabel} style={{color: '#10b981'}}>
                                    <i className="fas fa-check-circle"></i> Fully Right
                                </label>
                                <input type="number" className={styles.input} placeholder="0" />
                            </div>
                            <div className={styles.inputGroup}>
                                <label className={styles.scoreLabel} style={{color: '#f59e0b'}}>
                                    <i className="fas fa-dot-circle"></i> Partial Right
                                </label>
                                <input type="number" className={styles.input} placeholder="0" />
                            </div>
                            <div className={styles.inputGroup}>
                                <label className={styles.scoreLabel} style={{color: '#ef4444'}}>
                                    <i className="fas fa-times-circle"></i> Wrong Ans
                                </label>
                                <input type="number" className={styles.input} placeholder="0" />
                            </div>
                        </div>
                    </div>
                </div>

                {/* Townhall Specifics (11-13) */}
                {isTownhall && (
                    <div className={styles.formSection} style={{borderTop: '1px solid #334155', paddingTop: '3rem'}}>
                        <div className={styles.field}>
                            <label className={styles.label}>Townhall Specific Parameters</label>
                            <div className={styles.grid2}>
                                <div className={styles.field}>
                                    <label className={styles.labelSmall}>11. Time for pause between questions (Secs)</label>
                                    <input type="number" className={styles.input} />
                                </div>
                                <div className={styles.field}>
                                    <label className={styles.labelSmall}>12. Bonus Points</label>
                                    <div className={styles.radioGroup}>
                                        <label className={styles.radioLabel}><input type="radio" name="bonus" /><span>Allowed</span></label>
                                        <label className={styles.radioLabel}><input type="radio" name="bonus" defaultChecked /><span>Not Allowed</span></label>
                                    </div>
                                </div>
                                <div className={styles.field}>
                                    <label className={styles.labelSmall}>13. Trigger next question</label>
                                    <div className={styles.radioGroup}>
                                        <label className={styles.radioLabel}><input type="radio" name="trigger" /><span>Automatic</span></label>
                                        <label className={styles.radioLabel}><input type="radio" name="trigger" defaultChecked /><span>Manual</span></label>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                {/* Question Bank Info */}
                <div className={styles.infoFooter}>
                    <i className="fas fa-database"></i>
                    Questions will be displayed from the Question Bank matching the <strong>{roundData?.gameSetup?.type}</strong> category and the current configuration.
                </div>

                <div className={styles.actions}>
                    <button className={styles.btnGhost} onClick={onBack}>Cancel</button>
                    <button className={styles.btnPrimary} onClick={() => onSave(config)}>Save Configuration</button>
                </div>
            </div>
        </div>
    );
}