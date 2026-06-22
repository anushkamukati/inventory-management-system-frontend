import React, { useState, useEffect } from 'react';
import api from '../api/client';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, PieChart, Pie, Cell, BarChart, Bar, CartesianGrid } from 'recharts';
import { BarChart3, TrendingUp, DollarSign, ShoppingBag, Eye, RefreshCw, FileText } from 'lucide-react';

export default function Reports({ toast }) {
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [prodRes, ordRes] = await Promise.all([
        api.get('/api/products'),
        api.get('/api/orders'),
      ]);
      setProducts(prodRes.data);
      setOrders(ordRes.data);
    } catch (err) {
      toast('Failed to load reports data', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Compute stats
  const totalStockValue = products.reduce((acc, p) => acc + p.price * p.quantity_in_stock, 0);
  const totalSales = orders.reduce((acc, o) => acc + o.total_amount, 0);
  const avgOrderVal = orders.length > 0 ? totalSales / orders.length : 0;
  
  // 1. Revenue over time (Area Chart)
  const revenueData = [...orders]
    .sort((a, b) => new Date(a.created_at) - new Date(b.created_at))
    .reduce((acc, o) => {
      const date = new Date(o.created_at).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      const existing = acc.find((item) => item.date === date);
      if (existing) {
        existing.revenue += o.total_amount;
      } else {
        acc.push({ date, revenue: o.total_amount });
      }
      return acc;
    }, []);

  // 2. Price segments distribution (Pie Chart)
  const priceSegments = [
    { name: 'Low (< $20)', value: products.filter((p) => p.price < 20).length },
    { name: 'Medium ($20 - $100)', value: products.filter((p) => p.price >= 20 && p.price <= 100).length },
    { name: 'Premium (> $100)', value: products.filter((p) => p.price > 100).length },
  ].filter(seg => seg.value > 0);

  const COLORS = ['#3B82F6', '#10B981', '#F59E0B'];

  // 3. Stock Level distribution (Bar Chart)
  const stockDistribution = products
    .slice(0, 8) // Limit to top 8 products for visibility
    .map((p) => ({
      name: p.name.length > 12 ? p.name.slice(0, 12) + '...' : p.name,
      stock: p.quantity_in_stock,
    }));

  return (
    <>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Analytics & Reports</h1>
          <p className="page-header-subtitle">Comprehensive performance indicators and sales graphs</p>
        </div>
        <div className="page-header-actions">
          <Button onClick={fetchData} className="btn-secondary">
            <RefreshCw size={16} /> Refresh
          </Button>
          <Button onClick={() => window.print()} className="btn-primary">
            <FileText size={16} /> Print Report
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="loading"><div className="spinner" /></div>
      ) : (
        <>
          {/* KPI Mini-Cards */}
          <div className="kpi-grid" style={{ marginBottom: '1.5rem' }}>
            <Card className="kpi-card">
              <div className="kpi-content">
                <span className="kpi-title">Stock Valuation</span>
                <span className="kpi-value">${totalStockValue.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                <span className="kpi-trend neutral">Total catalog equity</span>
              </div>
              <div className="kpi-icon-wrap primary">
                <DollarSign size={24} />
              </div>
            </Card>

            <Card className="kpi-card">
              <div className="kpi-content">
                <span className="kpi-title">Total Orders Value</span>
                <span className="kpi-value">${totalSales.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                <span className="kpi-trend positive"><TrendingUp size={12} /> {orders.length} orders placed</span>
              </div>
              <div className="kpi-icon-wrap success">
                <ShoppingBag size={24} />
              </div>
            </Card>

            <Card className="kpi-card">
              <div className="kpi-content">
                <span className="kpi-title">Average Ticket</span>
                <span className="kpi-value">${avgOrderVal.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
                <span className="kpi-trend neutral">Per order average</span>
              </div>
              <div className="kpi-icon-wrap warning">
                <TrendingUp size={24} />
              </div>
            </Card>

            <Card className="kpi-card">
              <div className="kpi-content">
                <span className="kpi-title">Catalog Size</span>
                <span className="kpi-value">{products.length} Items</span>
                <span className="kpi-trend neutral">Active unique SKUs</span>
              </div>
              <div className="kpi-icon-wrap danger">
                <BarChart3 size={24} />
              </div>
            </Card>
          </div>

          {/* Charts Grid */}
          <div className="analytics-grid">
            <Card title="Sales Revenue Trend">
              <div className="chart-body">
                {revenueData.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-secondary">No sales recorded yet</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={revenueData}>
                      <defs>
                        <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.2}/>
                          <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="date" stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                      <YAxis stroke="var(--text-secondary)" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--card)',
                          borderColor: 'var(--border)',
                          borderRadius: 'var(--radius-md)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <Area type="monotone" dataKey="revenue" stroke="var(--primary)" strokeWidth={2} fillOpacity={1} fill="url(#colorRev)" />
                    </AreaChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>

            <Card title="Catalog Price Brackets">
              <div className="chart-body" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                {priceSegments.length === 0 ? (
                  <div className="text-secondary">No product pricing data</div>
                ) : (
                  <div className="flex items-center gap-4 w-full h-full">
                    <div style={{ width: '60%', height: '100%' }}>
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={priceSegments}
                            cx="50%"
                            cy="50%"
                            innerRadius={60}
                            outerRadius={80}
                            paddingAngle={5}
                            dataKey="value"
                          >
                            {priceSegments.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                            ))}
                          </Pie>
                          <Tooltip
                            contentStyle={{
                              backgroundColor: 'var(--card)',
                              borderColor: 'var(--border)',
                              borderRadius: 'var(--radius-md)',
                              color: 'var(--text-primary)',
                            }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                    </div>
                    <div className="flex flex-col gap-2" style={{ width: '40%' }}>
                      {priceSegments.map((seg, idx) => (
                        <div key={seg.name} className="flex items-center gap-2" style={{ fontSize: '13px' }}>
                          <div style={{ width: 12, height: 12, borderRadius: '50%', backgroundColor: COLORS[idx] }} />
                          <span className="font-medium text-secondary">{seg.name}:</span>
                          <span className="font-bold">{seg.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </Card>

            <Card title="Stock Distribution (Selected Products)" className="w-full" style={{ gridColumn: 'span 2' }}>
              <div className="chart-body">
                {stockDistribution.length === 0 ? (
                  <div className="flex items-center justify-center h-full text-secondary">No stock levels to display</div>
                ) : (
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={stockDistribution}>
                      <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                      <XAxis dataKey="name" stroke="var(--text-secondary)" fontSize={11} tickLine={false} />
                      <YAxis stroke="var(--text-secondary)" fontSize={11} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: 'var(--card)',
                          borderColor: 'var(--border)',
                          borderRadius: 'var(--radius-md)',
                          color: 'var(--text-primary)',
                        }}
                      />
                      <Bar dataKey="stock" fill="#10B981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                )}
              </div>
            </Card>
          </div>
        </>
      )}
    </>
  );
}
