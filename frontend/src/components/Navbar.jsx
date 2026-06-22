import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Sun, Moon, Bell, Search, Menu, ChevronRight } from 'lucide-react';

export default function Navbar({ onMenuToggle, isDark, onThemeToggle }) {
  const { pathname } = useLocation();
  const pathnames = pathname.split('/').filter((x) => x);
  
  return (
    <header className="navbar">
      <div className="navbar-left">
        <button className="menu-toggle-btn" onClick={onMenuToggle} aria-label="Open menu">
          <Menu size={20} />
        </button>
        <nav className="breadcrumbs" aria-label="Breadcrumb">
          <Link to="/" className="breadcrumbs-item" style={{ color: 'inherit', textDecoration: 'none' }}>
            Home
          </Link>
          {pathnames.length > 0 ? (
            pathnames.map((value, index) => {
              const to = `/${pathnames.slice(0, index + 1).join('/')}`;
              const isLast = index === pathnames.length - 1;
              const formattedName = value.charAt(0).toUpperCase() + value.slice(1);
              return (
                <div key={to} className="breadcrumbs-item">
                  <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />
                  {isLast ? (
                    <span>{formattedName}</span>
                  ) : (
                    <Link to={to} style={{ color: 'inherit', textDecoration: 'none' }}>
                      {formattedName}
                    </Link>
                  )}
                </div>
              );
            })
          ) : (
            <div className="breadcrumbs-item">
              <ChevronRight size={14} style={{ color: 'var(--text-muted)' }} />
              <span>Dashboard</span>
            </div>
          )}
        </nav>
      </div>

      <div className="navbar-right">
        <div className="navbar-search">
          <Search size={16} />
          <input type="text" placeholder="Quick search..." aria-label="Search" />
        </div>

        <button 
          className="nav-action-btn" 
          onClick={onThemeToggle} 
          aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
        >
          {isDark ? <Sun size={18} /> : <Moon size={18} />}
        </button>

        <button className="nav-action-btn" aria-label="View notifications">
          <Bell size={18} />
          <span className="nav-badge" />
        </button>

        <div className="user-profile">
          <div className="avatar">AM</div>
          <div className="user-info">
            <span className="user-name">Anushka Mukati</span>
            <span className="user-role">Administrator</span>
          </div>
        </div>
      </div>
    </header>
  );
}
