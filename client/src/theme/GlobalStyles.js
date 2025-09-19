import { createGlobalStyle } from 'styled-components';
import { font } from './designSystem';

const GlobalStyles = createGlobalStyle`
  body {
    background: var(--background);
    color: var(--text);
    font-family: ${font.family};
    margin: 0;
    padding: 0;
    min-height: 100vh;
    height: 100%;
    width: 100%;
    -webkit-font-smoothing: antialiased;
    -moz-osx-font-smoothing: grayscale;
    font-size: 16px;
    line-height: 1.6;
    letter-spacing: 0.01em;
    transition: background 0.3s ease, color 0.3s ease;
  }

  :root {
    --background: #FDF6E3;
    --surface: #FFFFFF;
    --text: #1E293B;
    --text-muted: #64748B;
    --primary: #7C3AED;
    --secondary: #06B6D4;
    --accent: #F43F5E;
    --success: #34D399;
    --warning: #FB923C;
    --danger: #DC2626;
    --border: rgba(124, 58, 237, 0.15);
    --shadow: 0 8px 32px 0 rgba(31, 38, 135, 0.15);
    --card-bg: rgba(255,255,255,0.7);
  }

  [data-theme="dark"] {
    --background: #0F172A;
    --surface: #1E293B;
    --text: #F8FAFC;
    --text-muted: #94A3B8;
    --primary: #A855F7;
    --secondary: #22D3EE;
    --accent: #FB7185;
    --success: #4ADE80;
    --warning: #FBBF24;
    --danger: #F87171;
    --border: rgba(168, 85, 247, 0.2);
    --shadow: 0 8px 32px 0 rgba(0, 0, 0, 0.3);
    --card-bg: rgba(30, 41, 59, 0.8);
  }

  *, *::before, *::after {
    box-sizing: border-box;
  }

  a {
    color: var(--secondary);
    text-decoration: none;
    transition: color 0.2s;
    outline: none;
    &:hover, &:focus {
      color: var(--primary);
      outline: 2px solid var(--primary);
    }
  }

  button, input, select, textarea {
    font-family: inherit;
    font-size: 1em;
    border-radius: 8px;
    outline: none;
    border: 1px solid var(--border);
    transition: border-color 0.2s;
    &:focus {
      border-color: var(--primary);
      outline: 2px solid var(--primary);
    }
  }

  @media (max-width: 768px) {
    body {
      font-size: 15px;
    }
    .home-page, .landing-page, .register-page, .login-page {
      padding: 8px;
    }
    .modern-navbar {
      flex-direction: column;
      height: auto;
    }
    .navbar-menu {
      flex-direction: column;
      width: 100%;
    }
    .navbar-content {
      flex-direction: column;
      align-items: flex-start;
    }
  }
`;

export default GlobalStyles;
