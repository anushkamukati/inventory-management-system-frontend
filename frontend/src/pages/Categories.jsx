import React, { useState, useEffect } from 'react';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import { Tag, Plus, Edit2, Trash2 } from 'lucide-react';

const defaultCategories = [
  { id: 1, name: 'Electronics', description: 'Gadgets, devices, and accessories', productCount: 12 },
  { id: 2, name: 'Furniture', description: 'Office and home furniture items', productCount: 5 },
  { id: 3, name: 'Apparel', description: 'Clothing and apparel merchandise', productCount: 8 },
  { id: 4, name: 'Office Supplies', description: 'Stationery and daily office essentials', productCount: 15 },
];

export default function Categories({ toast }) {
  const [categories, setCategories] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState({ name: '', description: '' });
  const [errors, setErrors] = useState({});

  useEffect(() => {
    const saved = localStorage.getItem('inventrack_categories');
    if (saved) {
      setCategories(JSON.parse(saved));
    } else {
      localStorage.setItem('inventrack_categories', JSON.stringify(defaultCategories));
      setCategories(defaultCategories);
    }
  }, []);

  const saveToStorage = (data) => {
    localStorage.setItem('inventrack_categories', JSON.stringify(data));
    setCategories(data);
  };

  const openCreate = () => {
    setEditing(null);
    setForm({ name: '', description: '' });
    setErrors({});
    setShowModal(true);
  };

  const openEdit = (cat) => {
    setEditing(cat);
    setForm({ name: cat.name, description: cat.description });
    setErrors({});
    setShowModal(true);
  };

  const validate = () => {
    const e = {};
    if (!form.name.trim()) e.name = 'Category name is required';
    setErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    if (editing) {
      const updated = categories.map((c) =>
        c.id === editing.id ? { ...c, name: form.name.trim(), description: form.description.trim() } : c
      );
      saveToStorage(updated);
      toast('Category updated successfully');
    } else {
      const newCat = {
        id: Date.now(),
        name: form.name.trim(),
        description: form.description.trim(),
        productCount: 0,
      };
      saveToStorage([...categories, newCat]);
      toast('Category created successfully');
    }
    setShowModal(false);
  };

  const handleDelete = (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    const filtered = categories.filter((c) => c.id !== id);
    saveToStorage(filtered);
    toast('Category deleted');
  };

  const headers = [
    { label: 'Category Name' },
    { label: 'Description' },
    { label: 'Products Linked' },
    { label: 'Actions', style: { textAlign: 'right' } },
  ];

  return (
    <>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Categories</h1>
          <p className="page-header-subtitle">Organize and group your product inventory</p>
        </div>
        <Button onClick={openCreate} className="btn-primary">
          <Plus size={16} /> Add Category
        </Button>
      </div>

      <Card>
        {categories.length === 0 ? (
          <div className="empty-view-wrapper">
            <div className="empty-view-icon"><Tag size={28} /></div>
            <h3 className="empty-view-title">No categories found</h3>
            <p className="empty-view-desc">Add a category to help organize your catalog.</p>
            <Button onClick={openCreate} variant="primary">Create Category</Button>
          </div>
        ) : (
          <Table headers={headers}>
            {categories.map((cat) => (
              <tr key={cat.id}>
                <td style={{ fontWeight: 600 }}>{cat.name}</td>
                <td>{cat.description || <span style={{ color: 'var(--text-muted)' }}>No description</span>}</td>
                <td>
                  <span className="badge primary">{cat.productCount} items</span>
                </td>
                <td style={{ textAlign: 'right' }}>
                  <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
                    <button 
                      className="table-row-action-btn edit" 
                      onClick={() => openEdit(cat)}
                      title="Edit Category"
                    >
                      <Edit2 size={15} />
                    </button>
                    <button 
                      className="table-row-action-btn delete" 
                      onClick={() => handleDelete(cat.id)}
                      title="Delete Category"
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
        title={editing ? 'Edit Category' : 'Add Category'}
        footer={
          <>
            <Button variant="ghost" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button variant="primary" onClick={handleSubmit}>
              {editing ? 'Update Category' : 'Create Category'}
            </Button>
          </>
        }
      >
        <form onSubmit={handleSubmit}>
          <Input
            id="cat-name"
            label="Category Name"
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            error={errors.name}
            required
          />
          <div className="form-field-group" style={{ marginTop: '1rem' }}>
            <label htmlFor="cat-desc" className="form-label">Description</label>
            <textarea
              id="cat-desc"
              className="form-input"
              rows="3"
              placeholder="Enter category description..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>
        </form>
      </Modal>
    </>
  );
}
