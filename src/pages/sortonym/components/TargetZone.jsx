import React from 'react';

const TargetZone = ({
    title,
    words,
    onDragOver,
    onDragEnter,
    onDrop,
    dragOverBox,
    boxKey,
    draggedWord,
    handleDragStart,
    handleDragEnd,
    isTimeExpired,
    handleTouchStart,
    handleTouchMove,
    handleTouchEnd,
    total,
    isError = false
}) => {
    const isOver = dragOverBox === boxKey;
    const isSynonym = boxKey === 'synonyms';

    // CSS Classes logic
    // Base class: drop-zone
    // Type class: synonyms or antonyms
    // Error class: error (if isError is true)
    // Drag Over class: drag-over

    const zoneTypeClass = isSynonym ? 'synonyms' : 'antonyms';
    const errorClass = isError ? 'error' : '';
    const dragOverClass = isOver ? 'drag-over' : '';

    const chipClass = isSynonym ? 'synonym-chip' : 'antonym-chip';
    const iconClass = isSynonym ? 'bi-check-circle-fill' : 'bi-x-circle-fill';

    // Icon colors can remain inline or be moved to CSS, but keeping inline for specific matches is fine if consistent
    // However, user asked for "Green theme" vs "Orange theme". Let's use the CSS variables or hexes consistent with CSS.
    // CSS: .synonyms uses #22c55e (green), .antonyms uses #f59e0b (orange)
    const iconColor = isSynonym ? '#22c55e' : '#f59e0b';

    const placeholderLine1 = isSynonym ? 'Drop synonyms here' : 'Drop antonyms here';
    const placeholderLine2 = isSynonym ? 'Words with similar meanings' : 'Words with opposite meanings';

    return (
        <div
            className={`drop-zone ${zoneTypeClass} ${errorClass} ${dragOverClass}`}
            onDragOver={onDragOver}
            onDragEnter={(e) => onDragEnter(e, boxKey)}
            onDrop={(e) => onDrop(e, boxKey)}
            data-zone={boxKey}
        >
            <div className="zone-header">
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <i className={`bi ${iconClass}`} style={{
                        fontSize: '16px',
                        color: iconColor
                    }}></i>
                    <span className="zone-title">{title}</span>
                </div>
                <span className="zone-count">{words.length}/{total || 4}</span>
            </div>
            <div className="zone-content">
                {words.map((word) => (
                    <div
                        key={word.id}
                        className={`word-chip ${chipClass} ${draggedWord?.id === word.id ? 'dragging' : ''}`}
                        draggable={!isTimeExpired}
                        onDragStart={(e) => handleDragStart(e, word)}
                        onDragEnd={handleDragEnd}
                        onTouchStart={(e) => handleTouchStart && handleTouchStart(e, word)}
                        onTouchMove={(e) => handleTouchMove && handleTouchMove(e)}
                        onTouchEnd={(e) => handleTouchEnd && handleTouchEnd(e)}
                    >
                        {word.word}
                    </div>
                ))}
                {words.length === 0 && (
                    <div className="zone-placeholder">
                        <div style={{
                            fontSize: '13px',
                            fontWeight: '600',
                            color: '#9CA3AF',
                            marginBottom: '4px'
                        }}>{placeholderLine1}</div>
                        <div style={{
                            fontSize: '11px',
                            fontWeight: '500',
                            color: '#CBD5E1'
                        }}>{placeholderLine2}</div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TargetZone;
