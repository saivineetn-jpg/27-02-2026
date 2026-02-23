import WordGameHome from '../../../components/word-games/WordGameHome'
import { wordGameThemes } from '../../../components/word-games/wordGameThemes'

const bannerImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/sortonym.jpg"

export default function Sortonym() {
  return <WordGameHome title="Sortonym" bannerImg={bannerImg} themeColor={wordGameThemes.sortonym} />
}
