import styles from "../styles/header.module.css";
const logo = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/cykul-logo.png";
const blackLogo = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/life_black_logo.webp";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";


const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 0) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <header className={`${styles.header} ${isScrolled ? styles.headerScrolled : ""}`}>
      <div className={styles.container}>
        <div className={styles.logo}>
          <Link to="/">
            <img
              src={isScrolled ? blackLogo : logo}
              alt="LifeCykul"
              className={styles.logoImage}
              style={{ cursor: "pointer" }}
            />
          </Link>
        </div>

        <nav className={styles.nav}>
          {/* <a href="/" className={`${styles.link} ${isScrolled ? styles.linkScrolled : ""}`}>Home</a> */}
          {/* <a href="/careers" className={styles.link}>Careers</a> */}
          <a href="/contact" className={`${styles.link} ${isScrolled ? styles.linkScrolled : ""}`}>Contact</a>
        <a
          href="/login?type=admin"
          className={`${styles.link} ${styles.loginBtn} ${isScrolled ? styles.loginBtnScrolled : ""}`}
        >
          Login / Signup
        </a>

            {/* <a href="/login?type=player" className={`${styles.link} ${isScrolled ? styles.linkScrolled : ""}`}>Player Login</a> */}
        </nav>
      </div>
    </header>
  );
};
export default Header;