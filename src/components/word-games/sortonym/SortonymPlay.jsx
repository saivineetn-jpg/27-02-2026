import '../../../styles/word-games/sortonym/SortonymPlay.css'

export default function SortonymPlay({ onBack }) {
  return (
    <div className="wg-root">
      <div className="wg-header">
        <button type="button" className="wg-back" onClick={() => onBack?.()}>Back</button>
        <div className="wg-title">Sortonym</div>
      </div>

      <div className="wg-body">Coming soon.</div>
    </div>
  )
}
