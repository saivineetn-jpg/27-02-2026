import '../../../styles/word-games/odd-one-out/OddOneOutPlay.css'

export default function OddOneOutPlay({ onBack }) {
  return (
    <div className="wg-root">
      <div className="wg-header">
        <button type="button" className="wg-back" onClick={() => onBack?.()}>Back</button>
        <div className="wg-title">Odd One Out</div>
      </div>

      <div className="wg-body">Coming soon.</div>
    </div>
  )
}
