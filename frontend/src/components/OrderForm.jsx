import React, { useState, useEffect, useMemo } from 'react';
import api from '../api/client';
import Modal from './common/Modal';
import Button from './common/Button';
import { Plus, Trash2, ShoppingCart, AlertCircle } from 'lucide-react';

/**
 * OrderForm — Modal for creating an order.
 * Fetches customers & products on mount. Shows live-calculated total.
 *
 * Props:
 *   onClose — close modal
 *   onSave  — (payload) => Promise
 */
export default function OrderForm({ onClose, onSave }) {
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [customerId, setCustomerId] = useState('');
  const [items, setItems] = useState([{ product_id: '', quantity: '1' }]);
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    api.get('/api/customers').then((r) => setCustomers(r.data)).catch(() => {});
    api.get('/api/products').then((r) => setProducts(r.data)).catch(() => {});
  }, []);

  /* Build a lookup map: product_id → product */
  const productMap = useMemo(
    () => Object.fromEntries(products.map((p) => [p.id, p])),
    [products]
  );

  /* Live-calculated order total preview */
  const previewTotal = useMemo(() => {
    let total = 0;
    for (const item of items) {
      const p = productMap[item.product_id];
      if (p && item.quantity > 0) total += p.price * Number(item.quantity);
    }
    return total;
  }, [items, productMap]);

  const addRow = () => setItems((prev) => [...prev, { product_id: '', quantity: '1' }]);

  const removeRow = (idx) => setItems((prev) => prev.filter((_, i) => i !== idx));

  const updateRow = (idx, field, val) => {
    setItems((prev) => prev.map((r, i) => (i === idx ? { ...r, [field]: val } : r)));
    // Clear item specific errors on change
    if (errors[`p_${idx}`] || errors[`q_${idx}`]) {
      setErrors((prev) => {
        const next = { ...prev };
        delete next[`p_${idx}`];
        delete next[`q_${idx}`];
        return next;
      });
    }
  };

  const validate = () => {
    const e = {};
    if (!customerId) e.customer = 'Please select a customer';
    if (items.length === 0) e.items = 'Add at least one product';
    
    items.forEach((item, idx) => {
      if (!item.product_id) {
        e[`p_${idx}`] = 'Select a product';
      }
      if (!item.quantity || Number(item.quantity) <= 0) {
        e[`q_${idx}`] = 'Qty > 0';
      } else {
        const selectedProduct = productMap[item.product_id];
        if (selectedProduct && Number(item.quantity) > selectedProduct.quantity_in_stock) {
          e[`q_${idx}`] = `Max: ${selectedProduct.quantity_in_stock}`;
        }
      }
    });

    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = async (e) => {
    if (e) e.preventDefault();
    if (!validate()) return;
    setSaving(true);
    setApiError('');

    try {
      await onSave({
        customer_id: parseInt(customerId, 10),
        items: items.map((i) => ({
          product_id: parseInt(i.product_id, 10),
          quantity: parseInt(i.quantity, 10),
        })),
      });
    } catch (err) {
      setApiError(err.response?.data?.detail || 'Failed to submit order. Check stock availability.');
    } finally {
      setSaving(false);
    }
  };

  const footer = (
    <>
      <Button variant="ghost" onClick={onClose} disabled={saving}>Cancel</Button>
      <Button variant="primary" onClick={handleSubmit} disabled={saving}>
        {saving ? 'Creating Order...' : 'Place Order'}
      </Button>
    </>
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Create Procurement Order"
      footer={footer}
      maxWidth={620}
    >
      <form onSubmit={handleSubmit}>
        {apiError && <div className="api-error">{apiError}</div>}

        {/* Customer Select */}
        <div className="form-field-group">
          <label htmlFor="of-customer" className="form-label">Select Customer</label>
          <select
            id="of-customer"
            className={`form-select ${errors.customer ? 'error' : ''}`}
            value={customerId}
            onChange={(e) => {
              setCustomerId(e.target.value);
              if (errors.customer) setErrors((prev) => ({ ...prev, customer: null }));
            }}
          >
            <option value="">Choose a customer record...</option>
            {customers.map((c) => (
              <option key={c.id} value={c.id}>
                {c.full_name} ({c.email})
              </option>
            ))}
          </select>
          {errors.customer && <span className="error-text">{errors.customer}</span>}
        </div>

        {/* Line items heading */}
        <div className="flex justify-between items-center mb-2 mt-4">
          <span className="form-label" style={{ display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
            <ShoppingCart size={15} /> Order Line Items
          </span>
          <Button variant="ghost" size="sm" onClick={addRow}>
            <Plus size={14} /> Add Row
          </Button>
        </div>
        {errors.items && <div className="error-text" style={{ marginBottom: 12 }}>{errors.items}</div>}

        {/* Rows map */}
        {items.map((item, idx) => {
          const selectedProduct = productMap[item.product_id];
          const isOverStock = selectedProduct && Number(item.quantity) > selectedProduct.quantity_in_stock;

          return (
            <div className="order-item-grid-row" key={idx}>
              {/* Product select */}
              <div className="form-field-group" style={{ marginBottom: 0 }}>
                <label htmlFor={`of-prod-${idx}`} className="form-label small-text">Product Item</label>
                <select
                  id={`of-prod-${idx}`}
                  className={`form-select ${errors[`p_${idx}`] ? 'error' : ''}`}
                  value={item.product_id}
                  onChange={(e) => updateRow(idx, 'product_id', e.target.value)}
                >
                  <option value="">Choose item...</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id} disabled={p.quantity_in_stock === 0}>
                      {p.name} — ${p.price.toFixed(2)} ({p.quantity_in_stock} in stock)
                    </option>
                  ))}
                </select>
                {selectedProduct && (
                  <div className={`stock-helper-text ${isOverStock ? 'warning' : ''}`}>
                    Available stock: {selectedProduct.quantity_in_stock} units
                  </div>
                )}
                {errors[`p_${idx}`] && <span className="error-text">{errors[`p_${idx}`]}</span>}
              </div>

              {/* Quantity input */}
              <div className="form-field-group" style={{ marginBottom: 0 }}>
                <label htmlFor={`of-qty-${idx}`} className="form-label small-text">Quantity</label>
                <input
                  id={`of-qty-${idx}`}
                  type="number"
                  min="1"
                  className={`form-input ${errors[`q_${idx}`] ? 'error' : ''}`}
                  value={item.quantity}
                  onChange={(e) => updateRow(idx, 'quantity', e.target.value)}
                />
                {errors[`q_${idx}`] && <span className="error-text">{errors[`q_${idx}`]}</span>}
              </div>

              {/* Delete row btn */}
              {items.length > 1 && (
                <button
                  type="button"
                  className="table-row-action-btn delete"
                  style={{ marginTop: '1.25rem', padding: '0.5rem', borderRadius: 'var(--radius-md)' }}
                  onClick={() => removeRow(idx)}
                  title="Remove item line"
                >
                  <Trash2 size={16} />
                </button>
              )}
            </div>
          );
        })}

        {/* Total Price Preview Card */}
        <div className="order-total-preview-card">
          <span className="order-total-preview-title">Estimated Total Cost</span>
          <span className="order-total-preview-val">${previewTotal.toFixed(2)}</span>
        </div>
      </form>
    </Modal>
  );
}
