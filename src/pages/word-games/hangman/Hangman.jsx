import WordGameHome from '../../../components/wordGames/WordGameHome'

const bannerImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/hangman.jpg"

export default function Hangman() {
  return <WordGameHome title="Hangman" bannerImg={bannerImg} themeColor="#915447" />
}
