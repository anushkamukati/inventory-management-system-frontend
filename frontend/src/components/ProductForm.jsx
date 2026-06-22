import React, { useState, useEffect } from 'react';
import Input from './common/Input';
import Button from './common/Button';
import Modal from './common/Modal';

/**
 * ProductForm — Modal for creating or editing a product.
 * Props:
 *   product   — null for create, object for edit
 *   onClose   — close the modal
 *   onSave    — (formData) => Promise  — called on submit
 */
export default function ProductForm({ product, onClose, onSave }) {
  const isEdit = !!product;

  const [form, setForm] = useState({
    name: '',
    sku: '',
    price: '',
    quantity_in_stock: '',
  });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (product) {
      setForm({
        name: product.name,
        sku: product.sku,
        price: String(product.price),
        quantity_in_stock: String(product.quantity_in_stock),
      });
    }
  }, [product]);

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Product name is required';
    if (!form.sku.trim()) e.sku = 'SKU identifier is required';
    if (!form.price || Number(form.price) <= 0) e.price = 'Price must be greater than $0.00';
    if (form.quantity_in_stock === '' || Number(form.quantity_in_stock) < 0)
      e.quantity_in_stock = 'Stock level must be greater than or equal to 0';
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
        name: form.name.trim(),
        sku: form.sku.trim(),
        price: parseFloat(form.price),
        quantity_in_stock: parseInt(form.quantity_in_stock, 10),
      });
    } catch (err) {
      setApiError(err.response?.data?.detail || 'An unexpected server error occurred.');
    } finally {
      setSaving(false);
    }
  };

  const set = (field) => (e) => {
    setForm((f) => ({ ...f, [field]: e.target.value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: null }));
    }
  };

  const footer = (
    <>
      <Button variant="ghost" onClick={onClose} disabled={saving}>Cancel</Button>
      <Button variant="primary" onClick={handleSubmit} disabled={saving}>
        {saving ? 'Saving...' : isEdit ? 'Update Details' : 'Create Product'}
      </Button>
    </>
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title={isEdit ? 'Edit Product Catalog Item' : 'Register New Product'}
      footer={footer}
    >
      <form onSubmit={handleSubmit}>
        {apiError && <div className="api-error">{apiError}</div>}

        <Input
          id="pf-name"
          label="Product Name"
          value={form.name}
          onChange={set('name')}
          error={errors.name}
          required
        />
        
        <Input
          id="pf-sku"
          label="SKU Code"
          value={form.sku}
          onChange={set('sku')}
          error={errors.sku}
          required
          disabled={isEdit} // Backend matches SKU on updates, making it read-only on edit prevents manual mismatches
        />

        <Input
          id="pf-price"
          label="Unit Price ($)"
          type="number"
          step="0.01"
          min="0.01"
          value={form.price}
          onChange={set('price')}
          error={errors.price}
          required
        />

        <Input
          id="pf-stock"
          label="Initial Inventory Quantity"
          type="number"
          min="0"
          value={form.quantity_in_stock}
          onChange={set('quantity_in_stock')}
          error={errors.quantity_in_stock}
          required
        />
      </form>
    </Modal>
  );
}
