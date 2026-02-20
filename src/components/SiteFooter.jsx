import styles from "../styles/Footer.module.css";
import { FaFacebookF, FaTwitter, FaLinkedinIn, FaInstagram } from "react-icons/fa";
const logo = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/cykul-logo.png";

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={styles.container}>
        <div className={styles.brandCol}>
          <img src={logo} alt="LifeCykul Logo" className={styles.logo} />
          <p className={styles.description}>
            Building the world's most engaging 360° platform for employees and families.
          </p>
          <div className={styles.socials}>
            <a href="#"><FaFacebookF /></a>
            <a href="#"><FaTwitter /></a>
            <a href="#"><FaLinkedinIn /></a>
            <a href="#"><FaInstagram /></a>
          </div>
        </div>

        {/* <div className={styles.linksCol}>
          <h4>Solutions</h4>
          <a href="#">Enterprise</a>
          <a href="#">Education</a>
          <a href="#">Individuals</a>
        </div> */}

        <div className={styles.linksCol}>
          <h4></h4>
          {/* <a href="/">Home</a> */}
           <a href="#">Request a Demo</a>
            <a href="#">Case Studies</a>
            <a href="#">Pricing</a>
            <a href="#">About Us</a>
          <a href="/contact">Contact</a>
        </div>
      </div>
      <div className={styles.bottomBar}>
        <div className={styles.bottomContainer}>
          <span>© {new Date().getFullYear()} LifeCykul. Premium Engagement.</span>
          <div className={styles.legal}>
            <a href="#">Privacy Policy</a>
            <a href="#">Terms & Conditions</a>
          </div>
        </div>
      </div>
    </footer>
  );
}