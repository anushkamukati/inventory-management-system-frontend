import React, { useState, useEffect, useCallback } from 'react';
import api from '../api/client';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Table from '../components/common/Table';
import Badge from '../components/common/Badge';
import { Boxes, Plus, Minus, Search, RefreshCw } from 'lucide-react';

export default function Inventory({ toast }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [locations, setLocations] = useState({});

  const fetchProducts = useCallback(() => {
    setLoading(true);
    api
      .get('/api/products')
      .then((r) => {
        setProducts(r.data);
        // Initialize mock warehouse locations if not present
        const savedLocs = localStorage.getItem('inventrack_warehouse_locations');
        let locMap = savedLocs ? JSON.parse(savedLocs) : {};
        let modified = false;

        r.data.forEach((p) => {
          if (!locMap[p.id]) {
            const sections = ['A', 'B', 'C', 'D'];
            const shelf = Math.floor(Math.random() * 9) + 1;
            const bin = Math.floor(Math.random() * 20) + 1;
            locMap[p.id] = `WH-${sections[Math.floor(Math.random() * sections.length)]}-${shelf}-${bin}`;
            modified = true;
          }
        });

        if (modified) {
          localStorage.setItem('inventrack_warehouse_locations', JSON.stringify(locMap));
        }
        setLocations(locMap);
      })
      .catch((err) => toast(err.response?.data?.detail || 'Failed to load products', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const adjustStock = async (product, amount) => {
    const newQty = product.quantity_in_stock + amount;
    if (newQty < 0) {
      toast('Stock level cannot fall below 0', 'error');
      return;
    }

    try {
      const payload = {
        name: product.name,
        sku: product.sku,
        price: product.price,
        quantity_in_stock: newQty,
      };
      await api.put(`/api/products/${product.id}`, payload);
      toast(`Stock adjusted: ${amount > 0 ? '+' : ''}${amount} for ${product.name}`);
      // Optimistic state update
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? { ...p, quantity_in_stock: newQty } : p))
      );
    } catch (err) {
      toast(err.response?.data?.detail || 'Failed to adjust stock', 'error');
    }
  };

  const filtered = products.filter((p) => {
    const q = searchQuery.toLowerCase();
    return p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
  });

  const getStatus = (qty) => {
    if (qty === 0) return <Badge variant="danger">Out of Stock</Badge>;
    if (qty <= 5) return <Badge variant="warning">Low Stock</Badge>;
    return <Badge variant="success">In Stock</Badge>;
  };

  const headers = [
    { label: 'Product Name' },
    { label: 'SKU' },
    { label: 'Warehouse Bin' },
    { label: 'Current Level' },
    { label: 'Status' },
    { label: 'Quick Adjustments', style: { textAlign: 'right' } },
  ];

  return (
    <>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Inventory Control</h1>
          <p className="page-header-subtitle">Real-time stock levels, bin tracking, and quick adjustments</p>
        </div>
        <Button onClick={fetchProducts} className="btn-secondary">
          <RefreshCw size={16} /> Refresh
        </Button>
      </div>

      <Card>
        <div className="flex justify-between items-center mb-4 gap-4">
          <div className="search-input-wrap">
            <Search size={16} />
            <input
              type="text"
              placeholder="Filter products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <div className="small-text font-medium">
            Showing {filtered.length} of {products.length} products
          </div>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-view-wrapper">
            <div className="empty-view-icon"><Boxes size={28} /></div>
            <h3 className="empty-view-title">No products found</h3>
            <p className="empty-view-desc">Try clearing your filters or add a new product in the Products screen.</p>
          </div>
        ) : (
          <Table headers={headers}>
            {filtered.map((p) => (
              <tr key={p.id}>
                <td style={{ fontWeight: 600 }}>{p.name}</td>
                <td className="font-mono">{p.sku}</td>
                <td className="font-mono text-secondary" style={{ fontSize: '13px' }}>
                  {locations[p.id] || 'WH-A-1-1'}
                </td>
                <td style={{ fontSize: '15px', fontWeight: 700 }}>{p.quantity_in_stock}</td>
                <td>{getStatus(p.quantity_in_stock)}</td>
                <td style={{ textAlign: 'right' }}>
                  <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      onClick={() => adjustStock(p, -1)}
                      disabled={p.quantity_in_stock === 0}
                      title="Decrease stock by 1"
                    >
                      <Minus size={14} />
                    </Button>
                    <Button 
                      variant="secondary" 
                      size="sm" 
                      onClick={() => adjustStock(p, 1)}
                      title="Increase stock by 1"
                    >
                      <Plus size={14} />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>
    </>
  );
}
