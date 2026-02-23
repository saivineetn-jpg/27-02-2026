import WordGameHome from '../../../components/word-games/WordGameHome'
import { wordGameThemes } from '../../../components/word-games/wordGameThemes'

const bannerImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/Word_Grid.jpg"

export default function WordGrid() {
  return <WordGameHome title="Word Grid" bannerImg={bannerImg} themeColor={wordGameThemes.wordGrid} />
}
