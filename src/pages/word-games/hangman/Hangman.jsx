import WordGameHome from '../../../components/word-games/WordGameHome'
import hangmanBanner from '../../../assets/wordgames/hangman-0.png'
import { wordGameThemes } from '../../../components/word-games/wordGameThemes'

export default function Hangman() {
    return (
        <WordGameHome
            title="Hangman"
            bannerImg={hangmanBanner}
            themeColor={wordGameThemes.hangman}
        />
    )
}
