import '../../../styles/word-games/crossword/CrosswordPlay.css'

export default function CrosswordPlay({ onBack }) {
  return (
    <div className="wg-root">
      <div className="wg-header">
        <button type="button" className="wg-back" onClick={() => onBack?.()}>Back</button>
        <div className="wg-title">Crossword</div>
      </div>

      <div className="wg-body">Coming soon.</div>
    </div>
  )
}
