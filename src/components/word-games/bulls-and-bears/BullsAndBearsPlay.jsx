import '../../../styles/word-games/bulls-and-bears/BullsAndBearsPlay.css'

export default function BullsAndBearsPlay({ onBack }) {
  return (
    <div className="wg-root">
      <div className="wg-header">
        <button type="button" className="wg-back" onClick={() => onBack?.()}>Back</button>
        <div className="wg-title">Bulls and Bears</div>
      </div>

      <div className="wg-body">Coming soon.</div>
    </div>
  )
}
