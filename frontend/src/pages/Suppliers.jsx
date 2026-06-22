import React, { useState, useEffect } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import Badge from '../components/common/Badge';
import { Truck, Plus, Edit2, Trash2, Mail, Phone, MapPin } from 'lucide-react';

const defaultSuppliers = [
  { id: 1, name: 'Apex Logistical Corp', contactPerson: 'Sarah Jenkins', email: 'sarah@apexlog.com', phone: '+1 (555) 019-2834', status: 'active', address: 'Chicago, IL' },
  { id: 2, name: 'Summit Components Inc', contactPerson: 'Robert Chen', email: 'r.chen@summitcomp.net', phone: '+1 (555) 048-1934', status: 'active', address: 'San Jose, CA' },
  { id: 3, name: 'Vanguard Global', contactPerson: 'Elena Rostova', email: 'elena.r@vanguard.io', phone: '+44 20 7946 0958', status: 'active', address: 'London, UK' },
  { id: 4, name: 'BlueRiver Packaging Co', contactPerson: 'Marcus Vance', email: 'mvance@blueriver.com', phone: '+1 (555) 077-8822', status: 'inactive', address: 'Memphis, TN' },
];

export default function Suppliers({ toast }) {
  const [suppliers, setSuppliers] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', contactPerson: '', email: '', phone: '', address: '', status: 'active' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const saved = localStorage.getItem('inventrack_suppliers');
    if (saved) {
      setSuppliers(JSON.parse(saved));
    } else {
      localStorage.setItem('inventrack_suppliers', JSON.stringify(defaultSuppliers));
      setSuppliers(defaultSuppliers);
    }
  }, []);

  const saveToStorage = (data) => {
    localStorage.setItem('inventrack_suppliers', JSON.stringify(data));
    setSuppliers(data);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', contactPerson: '', email: '', phone: '', address: '', status: 'active' });
    setErrors({});
    setShowModal(true);
  };

  const openEdit = (sup) => {
    setEditing(sup);
    setForm({ ...sup });
    setErrors({});
    setShowModal(true);
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Supplier name is required';
    if (!form.contactPerson.trim()) e.contactPerson = 'Contact person is required';
    if (!form.email.trim()) e.email = 'Email is required';
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) e.email = 'Invalid email format';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (editing) {
      const updated = suppliers.map((s) => (s.id === editing.id ? { ...form, id: editing.id } : s));
      saveToStorage(updated);
      toast('Supplier details updated');
    } else {
      const newSup = {
        ...form,
        id: Date.now(),
      };
      saveToStorage([...suppliers, newSup]);
      toast('Supplier added successfully');
    }
    setShowModal(false);
  };

  const handleDelete = (id) => {
    if (!window.confirm('Delete this supplier?')) return;
    const filtered = suppliers.filter((s) => s.id !== id);
    saveToStorage(filtered);
    toast('Supplier deleted');
  };

  const headers = [
    { label: 'Supplier Name' },
    { label: 'Contact Person' },
    { label: 'Contact Details' },
    { label: 'Address' },
    { label: 'Status' },
    { label: 'Actions', style: { textAlign: 'right' } },
  ];

  return (
    <>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Suppliers</h1>
          <p className="page-header-subtitle">Manage procurement contacts and vendor partnerships</p>
        </div>
        <Button onClick={openCreate} className="btn-primary">
          <Plus size={16} /> Add Supplier
        </Button>
      </div>

      <Card>
        {suppliers.length === 0 ? (
          <div className="empty-view-wrapper">
            <div className="empty-view-icon"><Truck size={28} /></div>
            <h3 className="empty-view-title">No suppliers found</h3>
            <p className="empty-view-desc">Get started by onboarding your first parts vendor or carrier.</p>
            <Button onClick={openCreate} variant="primary">Add Supplier</Button>
          </div>
        ) : (
          <Table headers={headers}>
            {suppliers.map((sup) => (
              <tr key={sup.id}>
                <td>
                  <div style={{ fontWeight: 600 }}>{sup.name}</div>
                </td>
                <td style={{ fontSize: '13px', fontWeight: 500 }}>{sup.contactPerson}</td>
                <td>
                  <div className="flex flex-col gap-2" style={{ fontSize: '12px' }}>
                    <span className="flex items-center gap-2">
                      <Mail size={12} /> {sup.email}
                    </span>
                    {sup.phone && (
                      <span className="flex items-center gap-2">
                        <Phone size={12} /> {sup.phone}
                      </span>
                    )}
                  </div>
                </td>
                <td style={{ fontSize: '13px' }}>
                  <span className="flex items-center gap-2" style={{ color: 'var(--text-secondary)' }}>
                    <MapPin size={13} /> {sup.address || '—'}
                  </span>
                </td>
                <td>
                  <Badge variant={sup.status === 'active' ? 'success' : 'danger'}>
                    {sup.status}
                  </Badge>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
                    <button 
                      className="table-row-action-btn edit" 
                      onClick={() => openEdit(sup)}
                      title="Edit Supplier"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button 
                      className="table-row-action-btn delete" 
                      onClick={() => handleDelete(sup.id)}
                      title="Delete Supplier"
                    >
                      <Trash2 size={15} />
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </Table>
        )}
      </Card>

      <Modal
        isOpen={showModal}
        onClose={() => setShowModal(false)}
        title={editing ? 'Edit Supplier' : 'Add Supplier'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSubmit}>
              {editing ? 'Save Changes' : 'Add Supplier'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <Input
            id="sup-name"
            label="Supplier Company Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={errors.name}
            required
          />
          <Input
            id="sup-contact"
            label="Contact Person Name"
            value={form.contactPerson}
            onChange={(e) => setForm({ ...form, contactPerson: e.target.value })}
            error={errors.contactPerson}
            required
          />
          <Input
            id="sup-email"
            label="Email Address"
            type="email"
            value={form.email}
            onChange={(e) => setForm({ ...form, email: e.target.value })}
            error={errors.email}
            required
          />
          <Input
            id="sup-phone"
            label="Phone Number"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
          />
          <Input
            id="sup-address"
            label="Business Address"
            value={form.address}
            onChange={(e) => setForm({ ...form, address: e.target.value })}
          />
          <div className="form-field-group" style={{ marginTop: '1rem' }}>
            <label htmlFor="sup-status" className="form-label">Vendor Status</label>
            <select
              id="sup-status"
              className="form-select"
              value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}
            >
              <option value="active">Active Vendor</option>
              <option value="inactive">Inactive Vendor</option>
            </select>
          </div>
        </form>
      </Modal>
    </>
  );
}
