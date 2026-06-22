import React, { useState } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import api from '../api/client';
import { Settings, Save, Database, ShieldAlert, Cpu } from 'lucide-react';

export default function SettingsPage({ toast }) {
  const [profile, setProfile] = useState({
    name: 'Anushka Mukati',
    email: 'anushka@example.com',
    role: 'Administrator',
  });

  const [system, setSystem] = useState({
    appName: 'InvenTrack',
    currency: 'USD ($)',
    threshold: '5',
  });

  const [checkingPing, setCheckingPing] = useState(false);

  const handleProfileSave = (e) => {
    e.preventDefault();
    toast('Profile settings updated (simulated)');
  };

  const handleSystemSave = (e) => {
    e.preventDefault();
    toast('System configurations applied (simulated)');
  };

  const handleResetSimulatedData = () => {
    if (!window.confirm('This will restore all default mock categories, suppliers, and warehouse bins. Proceed?')) return;
    localStorage.removeItem('inventrack_categories');
    localStorage.removeItem('inventrack_suppliers');
    localStorage.removeItem('inventrack_warehouse_locations');
    toast('Simulated cache cleared — default data restored');
    setTimeout(() => window.location.reload(), 1000);
  };

  const checkApiPing = async () => {
    setCheckingPing(true);
    try {
      // Fetch dashboard which is a light endpoint
      await api.get('/api/dashboard');
      toast('API Ping: Success! Backend connection is active.');
    } catch (err) {
      toast('API Ping: Connection failed. Check backend service.', 'error');
    } finally {
      setCheckingPing(false);
    }
  };

  return (
    <>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Settings</h1>
          <p className="page-header-subtitle">Manage app theme, credentials, database, and diagnostics</p>
        </div>
      </div>

      <div className="analytics-grid">
        {/* User profile */}
        <Card title="User Profile Details">
          <form onSubmit={handleProfileSave}>
            <Input
              id="set-name"
              label="Full Name"
              value={profile.name}
              onChange={(e) => setProfile({ ...profile, name: e.target.value })}
              required
            />
            <Input
              id="set-email"
              label="Email Address"
              type="email"
              value={profile.email}
              onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              required
            />
            <div className="form-field-group">
              <label htmlFor="set-role" className="form-label">System Role</label>
              <input
                id="set-role"
                type="text"
                className="form-input"
                value={profile.role}
                disabled
                style={{ backgroundColor: 'var(--border)', cursor: 'not-allowed' }}
              />
            </div>
            <Button type="submit" className="btn-primary mt-4">
              <Save size={16} /> Save Changes
            </Button>
          </form>
        </Card>

        {/* System Config */}
        <Card title="System Settings">
          <form onSubmit={handleSystemSave}>
            <Input
              id="set-appname"
              label="Application Brand Name"
              value={system.appName}
              onChange={(e) => setSystem({ ...system, appName: e.target.value })}
              required
            />
            <div className="form-field-group">
              <label htmlFor="set-currency" className="form-label">Base Currency</label>
              <select
                id="set-currency"
                className="form-select"
                value={system.currency}
                onChange={(e) => setSystem({ ...system, currency: e.target.value })}
              >
                <option value="USD ($)">USD — United States Dollar ($)</option>
                <option value="EUR (€)">EUR — Euro (€)</option>
                <option value="GBP (£)">GBP — British Pound (£)</option>
              </select>
            </div>
            <Input
              id="set-threshold"
              label="Low Stock Warning Limit"
              type="number"
              value={system.threshold}
              onChange={(e) => setSystem({ ...system, threshold: e.target.value })}
              required
            />
            <Button type="submit" className="btn-primary mt-4">
              <Save size={16} /> Apply Settings
            </Button>
          </form>
        </Card>

        {/* Database & Diagnostics */}
        <Card title="Diagnostics & Maintenance" style={{ gridColumn: 'span 2' }}>
          <div className="flex flex-col gap-4">
            <p>Admin tools to verify system integrity and clear temporary client-side data stores.</p>
            
            <div className="flex gap-4" style={{ flexWrap: 'wrap' }}>
              <div className="flex-1 card-container" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem' }}>
                <Cpu size={24} style={{ color: 'var(--primary)' }} />
                <div>
                  <h4 className="font-semibold" style={{ fontSize: '14px' }}>FastAPI Endpoint Ping</h4>
                  <p className="small-text">Verify client connectivity to local backend services.</p>
                  <Button onClick={checkApiPing} className="btn-secondary btn-sm mt-4" disabled={checkingPing}>
                    {checkingPing ? 'Pinging...' : 'Ping Server'}
                  </Button>
                </div>
              </div>

              <div className="flex-1 card-container" style={{ display: 'flex', alignItems: 'center', gap: '1rem', padding: '1rem' }}>
                <Database size={24} style={{ color: 'var(--warning)' }} />
                <div>
                  <h4 className="font-semibold" style={{ fontSize: '14px' }}>Clear Simulated Cache</h4>
                  <p className="small-text">Reset simulated category and supplier values in LocalStorage.</p>
                  <Button onClick={handleResetSimulatedData} className="btn-danger btn-sm mt-4">
                    Clear & Refresh
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
