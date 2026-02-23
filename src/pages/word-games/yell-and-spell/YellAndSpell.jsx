import WordGameHome from '../../../components/word-games/WordGameHome'
import { wordGameThemes } from '../../../components/word-games/wordGameThemes'

const bannerImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/yell_spell.jpg"

export default function YellAndSpell() {
  return <WordGameHome title="Yell and Spell" bannerImg={bannerImg} themeColor={wordGameThemes.yellAndSpell} />
}
