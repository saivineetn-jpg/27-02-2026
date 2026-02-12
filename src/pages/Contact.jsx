import { useState } from "react";
import { FiPaperclip, FiUser, FiMail } from "react-icons/fi";
import styles from "../styles/contact.module.css";

const Contact = () => {
  const [fileName, setFileName] = useState("");

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) setFileName(file.name);
  };

  return (
    <section className={styles.contactSection}>
      <div className={styles.container}>
        <div className={styles.contactGrid}>

          <div className={styles.contactLeft}>
            <span className={styles.badge}>Get In Touch</span>
            <h2>
              Let’s create a <span className={styles.highlight}>healthier</span> workplace.
            </h2>
            <p>
              Ready to boost engagement? Our team is standing by to help you design the perfect experience.
            </p>

            <div className={styles.logoRow}>
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={i} className={styles.logoBox}>
                  <span className={styles.logoText}>LifeCykul</span>
                </div>
              ))}
            </div>
          </div>

          <div className={styles.contactRight}>
            <h3>Start Your Project With Us</h3>

            <form className={styles.form}>

              {/* Name with icon */}
              <div className={styles.inputWithIcon}>
                <FiUser className={styles.inputIcon} />
                <input
                  type="text"
                  placeholder="Full Name"
                  required
                  className={styles.inputField}
                />
              </div>


              {/* Email with icon */}
              <div className={styles.inputWithIcon}>
                <FiMail className={styles.inputIcon} />
                <input
                  type="email"
                  placeholder="Work Email"
                  required
                  className={styles.inputField}
                />
              </div>


              <textarea
                placeholder="Your Message (Optional)"
                rows="4"
              ></textarea>

              {/* Attachment with icon */}
              <label className={styles.attachmentBox}>
                <FiPaperclip className={styles.attachmentIcon} />
                <span>
                  {fileName || "Add Attachment (Optional)"}
                </span>
                <input
                  type="file"
                  hidden
                  onChange={handleFileChange}
                />
              </label>

              <button type="submit" className={styles.submitBtnYellow}>
                Submit
              </button>
            </form>
          </div>

        </div>
      </div>
    </section>
  );
};

export default Contact;
