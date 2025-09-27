import React, { useState, useEffect } from "react";
import { FaHome, FaChartPie, FaWallet, FaSignOutAlt, FaUser, FaBars, FaTimes } from "react-icons/fa";
import { motion } from "framer-motion";
import { Link, useNavigate } from "react-router-dom";
import ThemeToggle from "../ThemeToggle";
import { useTheme } from "../ThemeContext";
import "./header.css";

const Header = () => {
  const [loginUser, setLoginUser] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { themeColors, isDark } = useTheme();

  useEffect(() => {
    const userData = localStorage.getItem("user");
    if (userData) {
      try {
        const user = JSON.parse(userData);
        if (user) {
          setLoginUser(user.name); // store only the name string
        }
      } catch (parseError) {
        console.error("Error parsing user data:", parseError);
        localStorage.removeItem("user");
        setLoginUser("");
      }
    }
  }, []);

  const logoutHandler = () => {
    localStorage.removeItem("user");
    localStorage.removeItem("token");
    navigate("/login");
  };

  return (
    <nav className="modern-navbar" style={{
      background: themeColors.surface,
      boxShadow: themeColors.shadow,
      padding: '0 24px',
      position: 'sticky',
      top: 0,
      zIndex: 100,
      transition: 'background 0.3s ease'
    }}>
      <div className="navbar-content" style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', height: 64 }}>
        <Link to="/" style={{
          display: 'flex',
          alignItems: 'center',
          fontWeight: 'bold',
          fontSize: 24,
          color: themeColors.primary,
          textDecoration: 'none'
        }}>
          <FaWallet style={{ marginRight: 10 }} /> Expenzo
        </Link>
        <button className="hamburger" onClick={() => setMenuOpen(!menuOpen)} style={{
          display: 'none',
          background: 'none',
          border: 'none',
          color: themeColors.primary,
          fontSize: 24,
          cursor: 'pointer',
          marginLeft: 'auto'
        }}>
          {menuOpen ? <FaTimes /> : <FaBars />}
        </button>
        <ul className={`navbar-menu ${menuOpen ? 'open' : ''}`} style={{ display: 'flex', alignItems: 'center', listStyle: 'none', margin: 0, padding: 0 }}>
          <motion.li whileHover={{ scale: 1.1, backgroundColor: isDark ? 'rgba(168, 85, 247, 0.1)' : 'rgba(224, 234, 252, 0.5)' }} style={{ margin: '0 12px', borderRadius: 8 }}>
            <Link to="/" style={{
              display: 'flex',
              alignItems: 'center',
              color: themeColors.primary,
              fontWeight: 'bold',
              textDecoration: 'none',
              padding: '8px 16px'
            }}>
              <FaHome style={{ marginRight: 8 }} /> Home
            </Link>
          </motion.li>

          {loginUser && (
            <motion.li whileHover={{ scale: 1.1, backgroundColor: isDark ? 'rgba(168, 85, 247, 0.1)' : 'rgba(224, 234, 252, 0.5)' }} style={{ margin: '0 12px', borderRadius: 8 }}>
              <span style={{
                color: themeColors.primary,
                fontWeight: 'bold',
                padding: '8px 16px'
              }}>
                {loginUser}
              </span>
            </motion.li>
          )}
          <motion.li whileHover={{ scale: 1.1, backgroundColor: isDark ? 'rgba(168, 85, 247, 0.1)' : 'rgba(224, 234, 252, 0.5)' }} style={{ margin: '0 12px', borderRadius: 8 }}>
            <ThemeToggle />
          </motion.li>
          <motion.li whileHover={{ scale: 1.1, backgroundColor: isDark ? 'rgba(168, 85, 247, 0.1)' : 'rgba(224, 234, 252, 0.5)' }} style={{ margin: '0 12px', borderRadius: 8 }}>
            <button className="btn btn-primary" onClick={logoutHandler} style={{
              display: 'flex',
              alignItems: 'center',
              fontWeight: 'bold',
              borderRadius: 8,
              background: themeColors.primary,
              border: 'none',
              color: '#fff',
              padding: '8px 16px',
              cursor: 'pointer'
            }}>
              <FaSignOutAlt style={{ marginRight: 8 }} /> Logout
            </button>
          </motion.li>
        </ul>
      </div>
    </nav>
  );
};

export default Header;
