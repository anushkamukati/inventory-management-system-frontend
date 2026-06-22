import React, { useState, useEffect } from 'react';
import { ResponsiveContainer, BarChart, Bar, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
import api from '../api/client';
import Card from '../components/common/Card';
import Badge from '../components/common/Badge';
import Table from '../components/common/Table';
import Button from '../components/common/Button';
import { 
  Package, 
  Users, 
  ShoppingCart, 
  DollarSign, 
  TrendingUp, 
  AlertTriangle,
  Boxes,
  ArrowRight
} from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Dashboard({ toast }) {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api
      .get('/api/dashboard')
      .then((r) => setStats(r.data))
      .catch((err) => toast(err.response?.data?.detail || 'Failed to load dashboard statistics', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  if (loading) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
        <div className="page-header">
          <div className="page-header-text">
            <div className="skeleton-box" style={{ width: 250, height: 36, marginBottom: 8 }} />
            <div className="skeleton-box" style={{ width: 350, height: 16 }} />
          </div>
        </div>
        <div className="kpi-grid">
          {[1, 2, 3, 4].map((i) => (
            <Card key={i} className="kpi-card" style={{ height: 110 }}>
              <div className="kpi-content" style={{ width: '70%', gap: '0.75rem' }}>
                <div className="skeleton-box" style={{ width: '60%', height: 12 }} />
                <div className="skeleton-box" style={{ width: '80%', height: 28 }} />
              </div>
              <div className="skeleton-box skeleton-circle" />
            </Card>
          ))}
        </div>
        <div className="dashboard-layout">
          <Card style={{ height: 350 }}><div className="skeleton-box" style={{ height: '100%' }} /></Card>
          <Card style={{ height: 350 }}><div className="skeleton-box" style={{ height: '100%' }} /></Card>
        </div>
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="empty-view-wrapper" style={{ minHeight: '60vh' }}>
        <div className="empty-view-icon"><AlertTriangle size={28} /></div>
        <h3 className="empty-view-title">Unable to load dashboard</h3>
        <p className="empty-view-desc">Please check that the backend FastAPI server and database are running.</p>
        <Button variant="primary" onClick={() => window.location.reload()}>Retry Connection</Button>
      </div>
    );
  }

  const alertHeaders = [
    { label: 'Product Name' },
    { label: 'SKU' },
    { label: 'Stock Level' },
  ];

  return (
    <>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Dashboard Overview</h1>
          <p className="page-header-subtitle">Welcome back! Review your inventory status and metrics below.</p>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="kpi-grid">
        <Card className="kpi-card">
          <div className="kpi-content">
            <span className="kpi-title">Total Products</span>
            <span className="kpi-value">{stats.total_products}</span>
            <span className="kpi-trend positive">
              <TrendingUp size={12} /> +2.4%
            </span>
          </div>
          <div className="kpi-icon-wrap primary">
            <Package size={22} />
          </div>
        </Card>

        <Card className="kpi-card">
          <div className="kpi-content">
            <span className="kpi-title">Total Customers</span>
            <span className="kpi-value">{stats.total_customers}</span>
            <span className="kpi-trend positive">
              <TrendingUp size={12} /> +5.8%
            </span>
          </div>
          <div className="kpi-icon-wrap success">
            <Users size={22} />
          </div>
        </Card>

        <Card className="kpi-card">
          <div className="kpi-content">
            <span className="kpi-title">Total Orders</span>
            <span className="kpi-value">{stats.total_orders}</span>
            <span className="kpi-trend positive">
              <TrendingUp size={12} /> +12.3%
            </span>
          </div>
          <div className="kpi-icon-wrap warning">
            <ShoppingCart size={22} />
          </div>
        </Card>

        <Card className="kpi-card">
          <div className="kpi-content">
            <span className="kpi-title">Total Revenue</span>
            <span className="kpi-value">
              ${stats.total_revenue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
            </span>
            <span className="kpi-trend positive">
              <TrendingUp size={12} /> +8.2%
            </span>
          </div>
          <div className="kpi-icon-wrap danger">
            <DollarSign size={22} />
          </div>
        </Card>
      </div>

      {/* Charts Grid */}
      <div className="analytics-grid">
        <Card title="Top 5 Selling Products" className="chart-card">
          <div className="chart-body">
            {stats.top_products.length === 0 ? (
              <div className="flex items-center justify-center h-full text-secondary">
                No product sales data available yet
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats.top_products} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--text-secondary)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'var(--bg-secondary)', 
                      border: '1px solid var(--border)', 
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-primary)'
                    }} 
                  />
                  <Bar dataKey="total_quantity_sold" fill="var(--primary)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>

        <Card title="Order Volume (Last 7 Days)" className="chart-card">
          <div className="chart-body">
            {stats.total_orders === 0 ? (
              <div className="flex items-center justify-center h-full text-secondary">
                No orders placed in this period
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={stats.orders_per_day} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                  <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                  <YAxis stroke="var(--text-secondary)" fontSize={11} tickLine={false} axisLine={false} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ 
                      background: 'var(--bg-secondary)', 
                      border: '1px solid var(--border)', 
                      borderRadius: 'var(--radius-md)',
                      color: 'var(--text-primary)'
                    }} 
                  />
                  <Line type="monotone" dataKey="count" stroke="var(--success)" strokeWidth={3} dot={{ fill: 'var(--success)', r: 4 }} activeDot={{ r: 6 }} />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </Card>
      </div>

      {/* Low Stock Alerts */}
      <Card 
        title="Low Stock Warning Alerts" 
        actions={
          <Link to="/inventory" className="btn btn-secondary btn-sm">
            Manage Inventory <ArrowRight size={14} />
          </Link>
        }
      >
        {stats.low_stock_products.length === 0 ? (
          <div className="empty-view-wrapper" style={{ padding: '2rem 1rem' }}>
            <div className="empty-view-icon" style={{ backgroundColor: 'var(--success-bg)', color: 'var(--success)' }}>
              <Boxes size={24} />
            </div>
            <h4 className="font-semibold">All products stocked up</h4>
            <p className="small-text">No active items are currently below the low-stock threshold.</p>
          </div>
        ) : (
          <Table headers={alertHeaders}>
            {stats.low_stock_products.map((p) => (
              <tr key={p.id}>
                <td style={{ fontWeight: 600 }}>{p.name}</td>
                <td className="font-mono text-secondary">{p.sku}</td>
                <td>
                  {p.quantity_in_stock === 0 ? (
                    <Badge variant="danger">Out of Stock</Badge>
                  ) : (
                    <Badge variant="warning">{p.quantity_in_stock} remaining</Badge>
                  )}
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
