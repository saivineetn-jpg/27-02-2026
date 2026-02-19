import styles from "../styles/header.module.css";
const logo = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/cykul-logo.png";
const blackLogo = "https://web-studio-apps-bucket.s3.ap-south-1.amazonaws.com/lifecykul/images/life_black_logo.webp";
import { useState, useEffect } from "react";
import { Link } from "react-router-dom";


const Header = () => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);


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
    const prevBodyOverflow = document.body.style.overflow;

    if (isMobileMenuOpen) {
      document.body.style.overflow = "hidden";
    }

    return () => {
      document.body.style.overflow = prevBodyOverflow;
    };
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
           <a href="#" className={styles.link}>Request a Demo</a>
          <a href="#" className={styles.link}>Case Studies</a>
          <a href="#" className={styles.link}>Pricing</a>
          <a href="/about" className={styles.link}>About Us</a>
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

      {isMobileMenuOpen && (
        <div className={styles.mobileMenuOverlay} role="dialog" aria-modal="true">
          <div className={styles.mobileMenuTopBar}>
            <div className={styles.mobileMenuLogo}>
              <Link to="/" onClick={handleMobileNavClick}>
                <img src={logo} alt="LifeCykul" className={styles.logoImage} />
              </Link>
            </div>
            <button
              type="button"
              className={styles.mobileMenuCloseBtn}
              aria-label="Close menu"
              onClick={handleMobileToggle}
            >
              ×
            </button>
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