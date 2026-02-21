import WordGameHome from '../../../components/word-games/WordGameHome'

const bannerImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/hangman.jpg"

export default function Hangman() {
  return <WordGameHome title="Hangman" bannerImg={bannerImg} themeColor="#118AB2" />
}
