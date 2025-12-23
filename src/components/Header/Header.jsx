import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { FaUser, FaHome, FaCalendarAlt, FaMapMarkerAlt, FaTicketAlt, FaSignInAlt, FaSignOutAlt } from 'react-icons/fa';
import './Header.css';
import logo from '../../assets/logo.png';

const Header = ({ isAuthenticated, userRole, onLogout }) => {
  const location = useLocation();
  
  const isActive = (path) => {
    if (path === '/') return location.pathname === '/';
    return location.pathname.startsWith(path);
  };

  return (
    <header className="header">
      <div className="header-container">
        <Link to="/" className="logo-container">
          <img src={logo} alt="DanceStudio Pro" className="logo-image" />
          <span className="logo-text">ANCE WAVE</span>
        </Link>
        
        <nav className="nav">
          <ul className="nav-list">
            <li>
              <Link 
                to="/" 
                className={`nav-link ${isActive('/') ? 'active' : ''}`}
              >
                <span className="shine-effect"></span>
                <span>О НАС</span>
              </Link>
            </li>
            <li>
              <Link 
                to="/subscription" 
                className={`nav-link ${isActive('/subscription') ? 'active' : ''}`}
              >
                <span className="shine-effect"></span>
                <span>АБОНЕМЕНТЫ</span>
              </Link>
            </li>
            <li>
              <Link 
                to="/schedule" 
                className={`nav-link ${isActive('/schedule') ? 'active' : ''}`}
              >
                <span className="shine-effect"></span>
                <span>РАСПИСАНИЕ</span>
              </Link>
            </li>
            <li>
              <Link 
                to="/addresses" 
                className={`nav-link ${isActive('/addresses') ? 'active' : ''}`}
              >
                <span className="shine-effect"></span>
                <span>АДРЕСА</span>
              </Link>
            </li>
            
            {isAuthenticated ? (
              <>
                <li>
                  <Link 
                    to="/personal-account" 
                    className={`nav-link ${isActive('/personal-account') ? 'active' : ''}`}
                  >
                    <span className="shine-effect"></span>
                    <FaUser className="nav-icon account-icon" />
                  </Link>
                </li>
                <li>
                  <button onClick={onLogout} className="logout-btn">
                    <span className="shine-effect"></span>
                    <FaSignOutAlt className="nav-icon" />
                    <span> ВЫЙТИ</span>
                  </button>
                </li>
              </>
            ) : (
              <li>
                <Link 
                  to="/login" 
                  className={`nav-link ${isActive('/login') ? 'active' : ''}`}
                >
                  <span className="shine-effect"></span>
                  <FaSignInAlt className="nav-icon" />
                  <span> ВОЙТИ</span>
                </Link>
              </li>
            )}
          </ul>
        </nav>
      </div>
    </header>
  );
};

export default Header;