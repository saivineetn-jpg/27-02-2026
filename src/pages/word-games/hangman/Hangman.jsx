import WordGameHome from '../../../components/word-games/WordGameHome'
import hangmanBanner from '../../../assets/wordgames/hangman-0.png'

export default function Hangman() {
    return (
        <WordGameHome
            title="Hangman"
            bannerImg={hangmanBanner}
            themeColor="#915447"
        />
    )
}
