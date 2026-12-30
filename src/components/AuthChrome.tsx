import { ArrowLeft, Moon, Sun } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import '../styles/auth.css';

export function AuthHeader() {
  const { theme, toggleTheme } = useTheme();
  return (
    <header className="auth-header">
      <div className="auth-chrome-inner">
        <a href="/" className="auth-brand">
          <img src="/images/software/optimized/icon-96.webp" width="36" height="36" alt="" />
          <span>TypoDocs</span>
        </a>
        <div className="auth-header-actions">
          <a href="/" className="auth-back"><ArrowLeft size={17} aria-hidden="true" /><span>Back to website</span></a>
          <button type="button" className="auth-theme-toggle" onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}>
            {theme === 'dark' ? <Sun size={19} aria-hidden="true" /> : <Moon size={19} aria-hidden="true" />}
          </button>
        </div>
      </div>
    </header>
  );
}

export function AuthFooter() {
  return (
    <footer className="auth-footer">
      <div className="auth-chrome-inner">
        <p>© {new Date().getFullYear()} TypoDocs</p>
        <nav aria-label="Account help and legal">
          <a href="/support">Help & support</a>
          <a href="/privacy">Privacy</a>
          <a href="/terms">Terms</a>
        </nav>
      </div>
    </footer>
  );
}
