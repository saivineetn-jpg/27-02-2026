import '../../../styles/word-games/yell-and-spell/YellAndSpellPlay.css'

export default function YellAndSpellPlay({ onBack }) {
  return (
    <div className="wg-root">
      <div className="wg-header">
        <button type="button" className="wg-back" onClick={() => onBack?.()}>Back</button>
        <div className="wg-title">Yell and Spell</div>
      </div>

      <div className="wg-body">Coming soon.</div>
    </div>
  )
}
