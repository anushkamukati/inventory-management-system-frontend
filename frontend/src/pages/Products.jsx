import React, { useState, useEffect, useCallback, useMemo } from 'react';
import api from '../api/client';
import ProductForm from '../components/ProductForm';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Table from '../components/common/Table';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import { 
  Package, 
  Search, 
  Download, 
  Upload, 
  Plus, 
  Edit2, 
  Trash2, 
  ArrowUpDown,
  X,
  CheckCircle2,
  AlertCircle
} from 'lucide-react';

export default function Products({ toast }) {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [bulkResult, setBulkResult] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Sorting, Filtering, Pagination States
  const [sortField, setSortField] = useState('name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [stockFilter, setStockFilter] = useState('all');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Custom Delete Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchProducts = useCallback(() => {
    api
      .get('/api/products')
      .then((r) => setProducts(r.data))
      .catch((err) => toast(err.response?.data?.detail || 'Failed to load products', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => { 
    fetchProducts(); 
  }, [fetchProducts]);

  const handleBulkUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('file', file);

    setUploading(true);
    setBulkResult(null);

    try {
      const response = await api.post('/api/products/bulk', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      });
      setBulkResult(response.data);
      toast(response.data.message || 'CSV imported successfully');
      fetchProducts();
    } catch (err) {
      setBulkResult({
        error: err.response?.data?.detail || 'Upload failed',
        errors: err.response?.data?.errors || [],
      });
      toast(err.response?.data?.detail || 'CSV upload failed', 'error');
    } finally {
      setUploading(false);
      e.target.value = ''; // reset file input
    }
  };

  const openCreate = () => { setEditing(null); setShowForm(true); };
  const openEdit = (p) => { setEditing(p); setShowForm(true); };

  const handleSave = async (data) => {
    if (editing) {
      await api.put(`/api/products/${editing.id}`, data);
      toast('Product updated successfully');
    } else {
      await api.post('/api/products', data);
      toast('Product created successfully');
    }
    setShowForm(false);
    fetchProducts();
  };

  const confirmDelete = (p) => {
    setDeleteTarget(p);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/api/products/${deleteTarget.id}`);
      toast(`Product "${deleteTarget.name}" deleted successfully`);
      setDeleteTarget(null);
      fetchProducts();
    } catch (err) {
      toast(err.response?.data?.detail || 'Delete failed', 'error');
    }
  };

  // Filter & Sort Logic
  const processedProducts = useMemo(() => {
    let result = [...products];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (p) => p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q)
      );
    }

    // Stock level filter
    if (stockFilter !== 'all') {
      if (stockFilter === 'instock') {
        result = result.filter((p) => p.quantity_in_stock > 5);
      } else if (stockFilter === 'lowstock') {
        result = result.filter((p) => p.quantity_in_stock > 0 && p.quantity_in_stock <= 5);
      } else if (stockFilter === 'out') {
        result = result.filter((p) => p.quantity_in_stock === 0);
      }
    }

    // Sort sorting
    result.sort((a, b) => {
      let valA = a[sortField];
      let valB = b[sortField];

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [products, searchQuery, stockFilter, sortField, sortDirection]);

  // Reset pagination on search/filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, stockFilter]);

  // Paginated products
  const paginatedProducts = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return processedProducts.slice(startIdx, startIdx + itemsPerPage);
  }, [processedProducts, currentPage]);

  const totalPages = Math.max(1, Math.ceil(processedProducts.length / itemsPerPage));

  const getStockBadge = (qty) => {
    if (qty === 0) return <Badge variant="danger">Out of Stock</Badge>;
    if (qty <= 5) return <Badge variant="warning">Low Stock</Badge>;
    return <Badge variant="success">In Stock</Badge>;
  };

  const handleSortClick = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const headers = [
    { label: 'Product Name', sortable: true, onClick: () => handleSortClick('name'), icon: <ArrowUpDown size={12} /> },
    { label: 'SKU', sortable: true, onClick: () => handleSortClick('sku'), icon: <ArrowUpDown size={12} /> },
    { label: 'Unit Price', sortable: true, onClick: () => handleSortClick('price'), icon: <ArrowUpDown size={12} /> },
    { label: 'Quantity', sortable: true, onClick: () => handleSortClick('quantity_in_stock'), icon: <ArrowUpDown size={12} /> },
    { label: 'Status' },
    { label: 'Actions', style: { textAlign: 'right' } },
  ];

  return (
    <>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Products Catalog</h1>
          <p className="page-header-subtitle">Manage catalog items, pricing, SKUs, and csv bulk imports</p>
        </div>
        <div className="page-header-actions">
          <a href="/products_template.csv" download className="btn btn-secondary">
            <Download size={15} /> Template
          </a>
          <label htmlFor="csv-upload" className="btn btn-secondary" style={{ cursor: 'pointer' }}>
            <Upload size={15} /> {uploading ? 'Uploading...' : 'Import CSV'}
          </label>
          <input
            id="csv-upload"
            type="file"
            accept=".csv"
            onChange={handleBulkUpload}
            style={{ display: 'none' }}
            disabled={uploading}
          />
          <Button id="add-product-btn" className="btn-primary" onClick={openCreate}>
            <Plus size={16} /> Add Product
          </Button>
        </div>
      </div>

      <Card>
        {/* Toolbar */}
        <div className="table-card-header" style={{ padding: '0 0 1.25rem 0', borderBottom: 'none' }}>
          <div className="table-title-area">
            <h2 className="section-heading" style={{ fontSize: '1.15rem' }}>All Products</h2>
            <span className="table-title-badge">{processedProducts.length}</span>
          </div>
          
          <div className="table-actions-area">
            <div className="search-input-wrap">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search name or SKU..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search products"
              />
            </div>
            
            <select
              className="form-select"
              style={{ width: '150px', padding: '0.45rem 0.75rem', fontSize: '13px' }}
              value={stockFilter}
              onChange={(e) => setStockFilter(e.target.value)}
              aria-label="Filter by stock status"
            >
              <option value="all">All Statuses</option>
              <option value="instock">In Stock</option>
              <option value="lowstock">Low Stock</option>
              <option value="out">Out of Stock</option>
            </select>
          </div>
        </div>

        {/* Bulk Upload results modal feedback */}
        {bulkResult && (
          <div className={`csv-bulk-error-list ${bulkResult.error ? '' : 'success'}`} style={{
            backgroundColor: bulkResult.error ? 'var(--danger-bg)' : 'var(--success-bg)',
            color: bulkResult.error ? 'var(--danger-text)' : 'var(--success-text)',
            border: '1px solid var(--border)'
          }}>
            <div className="flex justify-between items-start">
              <div>
                <h4 className="font-semibold flex items-center gap-2">
                  {bulkResult.error ? <AlertCircle size={16} /> : <CheckCircle2 size={16} />}
                  {bulkResult.error ? 'CSV Import Failed' : 'CSV Import Completed'}
                </h4>
                <p className="small-text">{bulkResult.error ? bulkResult.error : bulkResult.message}</p>
                {bulkResult.errors && bulkResult.errors.length > 0 && (
                  <ul style={{ marginTop: '0.5rem' }}>
                    {bulkResult.errors.map((err, i) => (
                      <li key={i}>{err}</li>
                    ))}
                  </ul>
                )}
              </div>
              <button 
                onClick={() => setBulkResult(null)} 
                style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', fontSize: '16px' }}
              >
                &times;
              </button>
            </div>
          </div>
        )}

        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : products.length === 0 ? (
          <div className="empty-view-wrapper">
            <div className="empty-view-icon"><Package size={28} /></div>
            <h3 className="empty-view-title">No products created yet</h3>
            <p className="empty-view-desc">Onboard products to manage price tiers, SKUs, and stock quantities.</p>
            <Button onClick={openCreate} variant="primary">Add Product</Button>
          </div>
        ) : processedProducts.length === 0 ? (
          <div className="empty-view-wrapper">
            <div className="empty-view-icon"><Search size={28} /></div>
            <h3 className="empty-view-title">No matching products</h3>
            <p className="empty-view-desc">Try checking your search phrase or adjusting your stock status filters.</p>
          </div>
        ) : (
          <>
            <Table headers={headers}>
              {paginatedProducts.map((p) => (
                <tr key={p.id}>
                  <td style={{ fontWeight: 600 }}>{p.name}</td>
                  <td className="font-mono text-secondary">{p.sku}</td>
                  <td className="font-medium">${p.price.toFixed(2)}</td>
                  <td className="font-semibold">{p.quantity_in_stock}</td>
                  <td>{getStockBadge(p.quantity_in_stock)}</td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="flex gap-2" style={{ justifyContent: 'flex-end' }}>
                      <button 
                        className="table-row-action-btn edit" 
                        onClick={() => openEdit(p)}
                        title="Edit product details"
                      >
                        <Edit2 size={15} />
                      </button>
                      <button 
                        className="table-row-action-btn delete" 
                        onClick={() => confirmDelete(p)}
                        title="Delete product catalog entry"
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </Table>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="pagination-area">
                <span className="pagination-info">
                  Showing {Math.min(processedProducts.length, (currentPage - 1) * itemsPerPage + 1)} to{' '}
                  {Math.min(processedProducts.length, currentPage * itemsPerPage)} of {processedProducts.length} entries
                </span>
                <div className="pagination-controls">
                  <button
                    className="pagination-btn"
                    onClick={() => setCurrentPage(1)}
                    disabled={currentPage === 1}
                  >
                    First
                  </button>
                  <button
                    className="pagination-btn"
                    onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                  >
                    Prev
                  </button>
                  {Array.from({ length: totalPages }).map((_, i) => (
                    <button
                      key={i}
                      className={`pagination-btn ${currentPage === i + 1 ? 'active' : ''}`}
                      onClick={() => setCurrentPage(i + 1)}
                    >
                      {i + 1}
                    </button>
                  ))}
                  <button
                    className="pagination-btn"
                    onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </button>
                  <button
                    className="pagination-btn"
                    onClick={() => setCurrentPage(totalPages)}
                    disabled={currentPage === totalPages}
                  >
                    Last
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </Card>

      {/* Product Form Modal */}
      {showForm && (
        <ProductForm
          product={editing}
          onClose={() => setShowForm(false)}
          onSave={handleSave}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Product Deletion"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete Product</Button>
          </>
        }
      >
        {deleteTarget && (
          <div className="flex flex-col gap-2">
            <p>
              Are you sure you want to permanently delete <strong>{deleteTarget.name}</strong> from the catalog?
            </p>
            <div className="badge danger" style={{ alignSelf: 'flex-start' }}>
              SKU: {deleteTarget.sku}
            </div>
            <p className="small-text text-danger" style={{ marginTop: '0.5rem' }}>
              Warning: This action is irreversible. Orders linking to this product will preserve historical data, but you will not be able to create new orders with this item.
            </p>
          </div>
        )}
      </Modal>
    </>
  );
}
