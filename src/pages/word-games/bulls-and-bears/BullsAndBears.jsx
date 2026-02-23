import WordGameHome from '../../../components/word-games/WordGameHome'
import { wordGameThemes } from '../../../components/word-games/wordGameThemes'

const bannerImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/bulls_bears.jpg"

export default function BullsAndBears() {
  return <WordGameHome title="Bulls and Bears" bannerImg={bannerImg} themeColor={wordGameThemes.bullsAndBears} />
}
