import WordGameHome from '../../../components/word-games/WordGameHome'
import { wordGameThemes } from '../../../components/word-games/wordGameThemes'

const bannerImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/magrana.jpg"

export default function Magrana() {
  return <WordGameHome title="Magrana" bannerImg={bannerImg} themeColor={wordGameThemes.magrana} />
}
