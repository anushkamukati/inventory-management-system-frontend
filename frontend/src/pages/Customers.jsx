import React, { useState, useEffect, useCallback, useMemo } from 'react';
import api from '../api/client';
import CustomerForm from '../components/CustomerForm';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import { 
  Users, 
  Search, 
  Plus, 
  Trash2, 
  ArrowUpDown, 
  Mail, 
  Phone, 
  Calendar 
} from 'lucide-react';

export default function Customers({ toast }) {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  
  // Table Sorting and Pagination States
  const [sortField, setSortField] = useState('full_name');
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Custom Delete Modal State
  const [deleteTarget, setDeleteTarget] = useState(null);

  const fetchCustomers = useCallback(() => {
    api
      .get('/api/customers')
      .then((r) => setCustomers(r.data))
      .catch((err) => toast(err.response?.data?.detail || 'Failed to load customers', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => { 
    fetchCustomers(); 
  }, [fetchCustomers]);

  const handleSave = async (data) => {
    await api.post('/api/customers', data);
    toast('Customer registered successfully');
    setShowForm(false);
    fetchCustomers();
  };

  const confirmDelete = (cust) => {
    setDeleteTarget(cust);
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.delete(`/api/customers/${deleteTarget.id}`);
      toast(`Customer "${deleteTarget.full_name}" and their associated orders deleted`);
      setDeleteTarget(null);
      fetchCustomers();
    } catch (err) {
      toast(err.response?.data?.detail || 'Delete failed', 'error');
    }
  };

  // Filter & Sort Logic
  const processedCustomers = useMemo(() => {
    let result = [...customers];

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        (c) => c.full_name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q)
      );
    }

    // Sorting
    result.sort((a, b) => {
      let valA = a[sortField] || '';
      let valB = b[sortField] || '';

      if (typeof valA === 'string') {
        valA = valA.toLowerCase();
        valB = valB.toLowerCase();
      }

      if (valA < valB) return sortDirection === 'asc' ? -1 : 1;
      if (valA > valB) return sortDirection === 'asc' ? 1 : -1;
      return 0;
    });

    return result;
  }, [customers, searchQuery, sortField, sortDirection]);

  // Reset pagination on search change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery]);

  // Paginated customers
  const paginatedCustomers = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return processedCustomers.slice(startIdx, startIdx + itemsPerPage);
  }, [processedCustomers, currentPage]);

  const totalPages = Math.max(1, Math.ceil(processedCustomers.length / itemsPerPage));

  const handleSortClick = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const headers = [
    { label: 'Full Name', sortable: true, onClick: () => handleSortClick('full_name'), icon: <ArrowUpDown size={12} /> },
    { label: 'Email Address', sortable: true, onClick: () => handleSortClick('email'), icon: <ArrowUpDown size={12} /> },
    { label: 'Phone Number' },
    { label: 'Joined Date', sortable: true, onClick: () => handleSortClick('created_at'), icon: <ArrowUpDown size={12} /> },
    { label: 'Actions', style: { textAlign: 'right' } },
  ];

  return (
    <>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Customers Database</h1>
          <p className="page-header-subtitle">Onboard, analyze, and review system customers and profiles</p>
        </div>
        <Button id="add-customer-btn" className="btn-primary" onClick={() => setShowForm(true)}>
          <Plus size={16} /> Add Customer
        </Button>
      </div>

      <Card>
        {/* Toolbar */}
        <div className="table-card-header" style={{ padding: '0 0 1.25rem 0', borderBottom: 'none' }}>
          <div className="table-title-area">
            <h2 className="section-heading" style={{ fontSize: '1.15rem' }}>All Customers</h2>
            <span className="table-title-badge">{processedCustomers.length}</span>
          </div>
          
          <div className="table-actions-area">
            <div className="search-input-wrap">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search customers"
              />
            </div>
          </div>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : customers.length === 0 ? (
          <div className="empty-view-wrapper">
            <div className="empty-view-icon"><Users size={28} /></div>
            <h3 className="empty-view-title">No customers onboarded</h3>
            <p className="empty-view-desc">Register your first customer to begin placing procurement orders.</p>
            <Button onClick={() => setShowForm(true)} variant="primary">Add Customer</Button>
          </div>
        ) : processedCustomers.length === 0 ? (
          <div className="empty-view-wrapper">
            <div className="empty-view-icon"><Search size={28} /></div>
            <h3 className="empty-view-title">No matching customers</h3>
            <p className="empty-view-desc">Try clearing your filters or testing another search phrase.</p>
          </div>
        ) : (
          <>
            <Table headers={headers}>
              {paginatedCustomers.map((c) => (
                <tr key={c.id}>
                  <td style={{ fontWeight: 600 }}>{c.full_name}</td>
                  <td>
                    <span className="flex items-center gap-2 text-secondary" style={{ fontSize: '13px' }}>
                      <Mail size={13} /> {c.email}
                    </span>
                  </td>
                  <td>
                    {c.phone ? (
                      <span className="flex items-center gap-2 text-secondary" style={{ fontSize: '13px' }}>
                        <Phone size={13} /> {c.phone}
                      </span>
                    ) : (
                      <span style={{ color: 'var(--text-muted)' }}>—</span>
                    )}
                  </td>
                  <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    <span className="flex items-center gap-2">
                      <Calendar size={13} />
                      {new Date(c.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <button 
                      className="table-row-action-btn delete" 
                      onClick={() => confirmDelete(c)}
                      title="Remove customer from records"
                    >
                      <Trash2 size={15} />
                    </button>
                  </td>
                </tr>
              ))}
            </Table>

            {/* Pagination Controls */}
            {totalPages > 1 && (
              <div className="pagination-area">
                <span className="pagination-info">
                  Showing {Math.min(processedCustomers.length, (currentPage - 1) * itemsPerPage + 1)} to{' '}
                  {Math.min(processedCustomers.length, currentPage * itemsPerPage)} of {processedCustomers.length} entries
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

      {/* Customer Form Modal */}
      {showForm && (
        <CustomerForm
          onClose={() => setShowForm(false)}
          onSave={handleSave}
        />
      )}

      {/* Delete Confirmation Modal */}
      <Modal
        isOpen={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Confirm Customer Deletion"
        footer={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>Cancel</Button>
            <Button variant="danger" onClick={handleDelete}>Delete Customer</Button>
          </>
        }
      >
        {deleteTarget && (
          <div className="flex flex-col gap-2">
            <p>
              Are you sure you want to permanently delete <strong>{deleteTarget.full_name}</strong>?
            </p>
            <div className="badge danger" style={{ alignSelf: 'flex-start' }}>
              Email: {deleteTarget.email}
            </div>
            <p className="small-text text-danger" style={{ marginTop: '0.85rem' }}>
              <strong>CRITICAL WARNING:</strong> Deleting this customer will automatically remove all procurement orders associated with them. This restores product quantities linked to those orders, and cannot be undone.
            </p>
          </div>
        )}
      </Modal>
    </>
  );
}
