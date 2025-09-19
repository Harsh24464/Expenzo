import React from "react";
import { FaRegMoneyBillAlt, FaFacebook, FaTwitter, FaInstagram, FaGithub } from "react-icons/fa";
import { Link } from "react-router-dom";
import "./footer.css";

const Footer = () => {
  return (
    <footer className="footer glass-card">
      <div className="footer-content">
        <div className="footer-section">
          <span className="footer-brand">
            <FaRegMoneyBillAlt className="footer-icon" /> Expenzo
          </span>
          <p className="footer-description">
            Your personal expense tracking companion. Manage your finances with ease.
          </p>
        </div>

        <div className="footer-section">
          <h4 className="footer-heading">Quick Links</h4>
          <div className="footer-links">
            <Link to="/" className="footer-link">Home</Link>
            <Link to="/login" className="footer-link">Login</Link>
          </div>
        </div>

        <div className="footer-section">
          <h4 className="footer-heading">Follow Us</h4>
          <div className="social-links">
            <a href="https://facebook.com" target="_blank" rel="noopener noreferrer" className="social-link">
              <FaFacebook />
            </a>
            <a href="https://twitter.com" target="_blank" rel="noopener noreferrer" className="social-link">
              <FaTwitter />
            </a>
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" className="social-link">
              <FaInstagram />
            </a>
            <a href="https://github.com" target="_blank" rel="noopener noreferrer" className="social-link">
              <FaGithub />
            </a>
          </div>
        </div>

        <div className="footer-section">
          <h4 className="footer-heading">Contact</h4>
          <p className="footer-contact">
            Email: bharsh0762@gmail.com<br />
            Phone: +91 7974810762
          </p>
        </div>
      </div>

      <div className="footer-bottom">
        <span className="footer-copy">© 2025 Expenzo. All Rights Reserved.</span>
        <div className="footer-bottom-links">
          <a href="/privacy" className="footer-bottom-link">Privacy Policy</a>
          <a href="/terms" className="footer-bottom-link">Terms of Service</a>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
