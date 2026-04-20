import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import './Header.css';

function Header() {
  const [time, setTime] = useState(new Date());
  const location = useLocation();

  useEffect(() => {
    const timer = setInterval(() => setTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  const getPageTitle = () => {
    switch (location.pathname) {
      case '/dashboard': return 'Fleet Dashboard';
      case '/servers': return 'Server Instances';
      case '/optimizer': return 'Cost Optimizer';
      default: return 'Pulse';
    }
  };

  return (
    <header className="header">
      <div className="header__left">
        <h1 className="header__title">{getPageTitle()}</h1>
        <div className="header__health">
          <span className="header__health-dot"></span>
          <span className="header__health-text">System Healthy</span>
        </div>
      </div>
      
      <div className="header__right">
        <div className="header__time">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10"></circle>
            <polyline points="12 6 12 12 16 14"></polyline>
          </svg>
          <span>{time.toLocaleTimeString()}</span>
        </div>
        
        <div className="header__avatar">
          AD
        </div>
      </div>
    </header>
  );
}

export default Header;
