import WordGameHome from '../../../components/word-games/WordGameHome'

const bannerImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/crossword.jpg"

export default function Crossword() {
  return <WordGameHome title="Crossword" bannerImg={bannerImg} themeColor="#8338EC" />
}
