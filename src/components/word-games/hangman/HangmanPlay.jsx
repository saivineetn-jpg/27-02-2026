import '../../../styles/word-games/hangman/HangmanPlay.css'

export default function HangmanPlay({ onBack }) {
  return (
    <div className="wg-root">
      <div className="wg-header">
        <button type="button" className="wg-back" onClick={() => onBack?.()}>Back</button>
        <div className="wg-title">Hangman</div>
      </div>

      <div className="wg-body">Coming soon.</div>
    </div>
  )
}
