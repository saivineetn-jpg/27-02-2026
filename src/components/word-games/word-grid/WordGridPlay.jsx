import '../../../styles/word-games/word-grid/WordGridPlay.css'

export default function WordGridPlay({ onBack }) {
  return (
    <div className="wg-root">
      <div className="wg-header">
        <button type="button" className="wg-back" onClick={() => onBack?.()}>Back</button>
        <div className="wg-title">Word Grid</div>
      </div>

      <div className="wg-body">Coming soon.</div>
    </div>
  )
}
