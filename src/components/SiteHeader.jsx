import { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import styles from "../styles/header.module.css";

const logo = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/cykul-logo.png";
const blackLogo = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/life_black_logo.webp";

const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 10);
    };

    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth > 640) {
        setIsMobileMenuOpen(false);
      }
    };

    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  useEffect(() => {
    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
  }, [isMobileMenuOpen]);

  const handleMobileToggle = () => setIsMobileMenuOpen((v) => !v);
  const handleMobileNavClick = () => setIsMobileMenuOpen(false);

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

        <button
          type="button"
          className={`${styles.mobileToggle} ${isMobileMenuOpen ? styles.mobileToggleOpen : ""} ${isScrolled ? styles.mobileToggleScrolled : ""}`}
          aria-label={isMobileMenuOpen ? "Close menu" : "Open menu"}
          aria-expanded={isMobileMenuOpen}
          onClick={handleMobileToggle}
        >
          <span className={styles.mobileToggleBar} />
          <span className={styles.mobileToggleBar} />
          <span className={styles.mobileToggleBar} />
        </button>

        <nav className={styles.nav}>
          {/* <a href="/" className={`${styles.link} ${isScrolled ? styles.linkScrolled : ""}`}>Home</a> */}
          <a href="#" className={`${styles.link} ${isScrolled ? styles.linkScrolled : ""}`}>Request a Demo</a>
          <a href="#" className={`${styles.link} ${isScrolled ? styles.linkScrolled : ""}`}>Case Studies</a>
          <a href="#" className={`${styles.link} ${isScrolled ? styles.linkScrolled : ""}`}>Pricing</a>
          <a href="/about" className={`${styles.link} ${isScrolled ? styles.linkScrolled : ""}`}>About Us</a>
          <a href="#" className={`${styles.link} ${isScrolled ? styles.linkScrolled : ""}`}>Get Started Now</a>
          <a
            href="/login?type=admin"
            className={`${styles.link} ${styles.loginBtn} ${isScrolled ? styles.loginBtnScrolled : ""}`}
          >
            Login / Signup
          </a>
        </nav>
      </div>

      {isMobileMenuOpen && (
        <div className={styles.mobileMenuOverlay}>
          <div className={styles.mobileMenuTopBar}>
            <div className={styles.mobileMenuLogo}>
              <Link to="/" onClick={handleMobileNavClick}>
                <img src={logo} alt="LifeCykul" className={styles.logoImage} />
              </Link>
            </div>
            <button className={styles.mobileMenuCloseBtn} onClick={handleMobileToggle}>×</button>
          </div>

          <div className={styles.mobileMenuPanel}>
            <a
              href="/contact"
              onClick={handleMobileNavClick}
              className={styles.mobileMenuLink}
            >
              Contact
            </a>
            <a
              href="/login?type=admin"
              onClick={handleMobileNavClick}
              className={styles.mobileMenuPrimaryBtn}
            >
              Login / Signup
            </a>
          </div>
        </div>
      )}
    </header>
  );
};
export default Header;