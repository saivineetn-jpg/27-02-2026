import WordGameHome from '../../../components/word-games/WordGameHome'

const bannerImg = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/oddoneout.jpg"

export default function OddOneOut() {
  return <WordGameHome title="Odd One Out" bannerImg={bannerImg} themeColor="#06D6A0" />
}
