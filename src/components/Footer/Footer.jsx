import React from 'react';
import { FaPhone, FaEnvelope, FaMapMarkerAlt } from 'react-icons/fa';
import './Footer.css';

const Footer = () => {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer-container">
        <div className="footer-columns">
          <div className="footer-column">
            <h3 className="footer-title">DANCE WAVE</h3>
            <p className="footer-description">
              Современная танцевальная студия, где каждый найдет свое направление
            </p>
            <div className="footer-contacts">
              <div className="contact-item">
                <FaPhone className="contact-icon" />
                <span>+7 (912) 922-31-57</span>
              </div>
              <div className="contact-item">
                <FaEnvelope className="contact-icon" />
                <span>dancewave@gmail.com</span>
              </div>
              <div className="contact-item">
                <FaMapMarkerAlt className="contact-icon" />
                <span>г. Киров, ул. Воровского, д. 112</span>
              </div>
            </div>
          </div>

          <div className="footer-column">
            <h4 className="footer-subtitle">НАВИГАЦИЯ</h4>
            <ul className="footer-links">
              <li><a href="/">Главная</a></li>
              <li><a href="/subscription">Абонементы</a></li>
              <li><a href="/schedule">Расписание</a></li>
              <li><a href="/addresses">Адреса</a></li>
            </ul>
          </div>
        </div>
      </div>

      <div className="footer-bottom">
        <div className="footer-bottom-content">
          <p className="copyright">
            © {currentYear} DANCE WAVE.
          </p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;