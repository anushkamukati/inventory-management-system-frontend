import React, { useState, useEffect, useCallback } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Sidebar from './components/Sidebar';
import Navbar from './components/Navbar';
import Dashboard from './pages/Dashboard';
import Products from './pages/Products';
import Customers from './pages/Customers';
import Orders from './pages/Orders';
import Categories from './pages/Categories';
import Inventory from './pages/Inventory';
import Suppliers from './pages/Suppliers';
import Reports from './pages/Reports';
import Settings from './pages/Settings';
import { CheckCircle, AlertCircle, Info } from 'lucide-react';

function App() {
  const [toasts, setToasts] = useState([]);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [isDark, setIsDark] = useState(false);

  // Initialize theme on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('inventrack_theme');
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const darkThemeSelected = savedTheme === 'dark' || (!savedTheme && prefersDark);
    
    setIsDark(darkThemeSelected);
    if (darkThemeSelected) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const handleThemeToggle = () => {
    const nextDark = !isDark;
    setIsDark(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('inventrack_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('inventrack_theme', 'light');
    }
  };

  /** Show a toast that auto-dismisses after 4 seconds. */
  const toast = useCallback((message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => setToasts((prev) => prev.filter((t) => t.id !== id)), 4000);
  }, []);

  const getToastIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle size={18} style={{ color: 'var(--success)' }} />;
      case 'error':
        return <AlertCircle size={18} style={{ color: 'var(--danger)' }} />;
      case 'warning':
        return <AlertCircle size={18} style={{ color: 'var(--warning)' }} />;
      default:
        return <Info size={18} style={{ color: 'var(--primary)' }} />;
    }
  };

  return (
    <BrowserRouter>
      <div className="app-layout">
        <Sidebar 
          collapsed={sidebarCollapsed} 
          onToggle={() => setSidebarCollapsed(!sidebarCollapsed)}
          mobileOpen={mobileOpen}
          onMobileClose={() => setMobileOpen(false)}
        />

        <div className={`main-container ${sidebarCollapsed ? 'collapsed' : ''}`}>
          <Navbar 
            onMenuToggle={() => setMobileOpen(true)}
            isDark={isDark}
            onThemeToggle={handleThemeToggle}
          />

          <main className="main-content">
            <Routes>
              <Route path="/" element={<Dashboard toast={toast} />} />
              <Route path="/products" element={<Products toast={toast} />} />
              <Route path="/customers" element={<Customers toast={toast} />} />
              <Route path="/orders" element={<Orders toast={toast} />} />
              <Route path="/categories" element={<Categories toast={toast} />} />
              <Route path="/inventory" element={<Inventory toast={toast} />} />
              <Route path="/suppliers" element={<Suppliers toast={toast} />} />
              <Route path="/reports" element={<Reports toast={toast} />} />
              <Route path="/settings" element={<Settings toast={toast} />} />
            </Routes>
          </main>
        </div>
      </div>

      {/* Toast layer */}
      <div className="toast-container" role="alert">
        {toasts.map((t) => (
          <div key={t.id} className={`toast-pill ${t.type}`}>
            {getToastIcon(t.type)}
            <span className="toast-message">{t.message}</span>
            <button 
              className="toast-close" 
              onClick={() => setToasts((prev) => prev.filter((toast) => toast.id !== t.id))}
              aria-label="Dismiss toast"
            >
              &times;
            </button>
          </div>
        ))}
      </div>
    </BrowserRouter>
  );
}

export default App;
