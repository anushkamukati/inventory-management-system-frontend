import React, { useState } from 'react';
import Input from './common/Input';
import Button from './common/Button';
import Modal from './common/Modal';

/**
 * CustomerForm — Modal for adding a customer.
 * Props:
 *   onClose — close modal
 *   onSave  — (formData) => Promise
 */
export default function CustomerForm({ onClose, onSave }) {
  const [form, setForm] = useState({ full_name: '', email: '', phone: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState('');
  const [saving, setSaving] = useState(false);

  const validate = () => {
    const e = {};
    if (!form.full_name.trim()) e.full_name = 'Full name is required';
    if (!form.email.trim()) e.email = 'Email address is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email address format';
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
        full_name: form.full_name.trim(),
        email: form.email.trim().toLowerCase(),
        phone: form.phone.trim() || null,
      });
    } catch (err) {
      setApiError(err.response?.data?.detail || 'Failed to register customer database record.');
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
        {saving ? 'Registering...' : 'Add Customer'}
      </Button>
    </>
  );

  return (
    <Modal
      isOpen={true}
      onClose={onClose}
      title="Onboard New Customer"
      footer={footer}
    >
      <form onSubmit={handleSubmit}>
        {apiError && <div className="api-error">{apiError}</div>}

        <Input
          id="cf-name"
          label="Full Name"
          value={form.full_name}
          onChange={set('full_name')}
          error={errors.full_name}
          required
        />

        <Input
          id="cf-email"
          label="Email Address"
          type="email"
          value={form.email}
          onChange={set('email')}
          error={errors.email}
          required
        />

        <Input
          id="cf-phone"
          label="Phone Number (optional)"
          value={form.phone}
          onChange={set('phone')}
        />
      </form>
    </Modal>
  );
}
