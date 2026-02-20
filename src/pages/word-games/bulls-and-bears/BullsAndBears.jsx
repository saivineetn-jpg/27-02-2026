import WordGameHome from '../../../components/wordGames/WordGameHome'

const bannerImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/bulls_bears.jpg"

export default function BullsAndBears() {
  return <WordGameHome title="Bulls and Bears" bannerImg={bannerImg} themeColor="#EE1B24" />
}
