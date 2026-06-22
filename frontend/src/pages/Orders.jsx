import React, { useState, useEffect, useCallback, useMemo } from 'react';
import api from '../api/client';
import OrderForm from '../components/OrderForm';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Table from '../components/common/Table';
import Badge from '../components/common/Badge';
import Modal from '../components/common/Modal';
import { 
  ShoppingCart, 
  Search, 
  Plus, 
  Trash2, 
  Eye, 
  ArrowUpDown, 
  Calendar,
  AlertCircle
} from 'lucide-react';

export default function Orders({ toast }) {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreate, setShowCreate] = useState(false);
  const [viewOrder, setViewOrder] = useState(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');

  // Client side sorting & pagination
  const [sortField, setSortField] = useState('id');
  const [sortDirection, setSortDirection] = useState('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Custom Cancel Modal target
  const [cancelTarget, setCancelTarget] = useState(null);

  const fetchOrders = useCallback(() => {
    api
      .get('/api/orders')
      .then((r) => setOrders(r.data))
      .catch((err) => toast(err.response?.data?.detail || 'Failed to load orders', 'error'))
      .finally(() => setLoading(false));
  }, [toast]);

  useEffect(() => { 
    fetchOrders(); 
  }, [fetchOrders]);

  const handleCreateOrder = async (payload) => {
    await api.post('/api/orders', payload);
    toast('Order created successfully');
    setShowCreate(false);
    fetchOrders();
  };

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.patch(`/api/orders/${orderId}/status`, { status: newStatus });
      toast(`Order #${orderId} status set to ${newStatus}`);
      fetchOrders();
      
      // Update open view details modal if active
      if (viewOrder && viewOrder.id === orderId) {
        openDetail(orderId);
      }
    } catch (err) {
      toast(err.response?.data?.detail || 'Failed to update order status', 'error');
    }
  };

  const confirmCancel = (order) => {
    setCancelTarget(order);
  };

  const handleCancelOrder = async () => {
    if (!cancelTarget) return;
    try {
      await api.delete(`/api/orders/${cancelTarget.id}`);
      toast(`Order #${cancelTarget.id} cancelled. Stock quantities restored.`);
      setCancelTarget(null);
      fetchOrders();
    } catch (err) {
      toast(err.response?.data?.detail || 'Cancellation failed', 'error');
    }
  };

  const openDetail = async (id) => {
    try {
      const { data } = await api.get(`/api/orders/${id}`);
      setViewOrder(data);
    } catch (err) {
      toast(err.response?.data?.detail || 'Failed to load order detailed view', 'error');
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'pending':
        return <Badge variant="warning">Pending</Badge>;
      case 'processing':
        return <Badge variant="info">Processing</Badge>;
      case 'shipped':
        return <Badge variant="primary">Shipped</Badge>;
      case 'delivered':
        return <Badge variant="success">Delivered</Badge>;
      default:
        return <Badge>{status}</Badge>;
    }
  };

  // Filter & Sort logic
  const processedOrders = useMemo(() => {
    let result = [...orders];

    // Search filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter((o) => {
        const customerName = (o.customer_name || '').toLowerCase();
        const orderIdStr = String(o.id);
        return customerName.includes(q) || orderIdStr.includes(q);
      });
    }

    // Status filter
    if (statusFilter !== 'all') {
      result = result.filter((o) => o.status === statusFilter);
    }

    // Sorting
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
  }, [orders, searchQuery, statusFilter, sortField, sortDirection]);

  // Reset page number on search/filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, statusFilter]);

  // Paginated list
  const paginatedOrders = useMemo(() => {
    const startIdx = (currentPage - 1) * itemsPerPage;
    return processedOrders.slice(startIdx, startIdx + itemsPerPage);
  }, [processedOrders, currentPage]);

  const totalPages = Math.max(1, Math.ceil(processedOrders.length / itemsPerPage));

  const handleSortClick = (field) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const headers = [
    { label: 'Order ID', sortable: true, onClick: () => handleSortClick('id'), icon: <ArrowUpDown size={12} /> },
    { label: 'Customer', sortable: true, onClick: () => handleSortClick('customer_name'), icon: <ArrowUpDown size={12} /> },
    { label: 'Items Count' },
    { label: 'Total Amount', sortable: true, onClick: () => handleSortClick('total_amount'), icon: <ArrowUpDown size={12} /> },
    { label: 'Order Status' },
    { label: 'Order Date', sortable: true, onClick: () => handleSortClick('created_at'), icon: <ArrowUpDown size={12} /> },
    { label: 'Actions', style: { textAlign: 'right' } },
  ];

  return (
    <>
      <div className="page-header">
        <div className="page-header-text">
          <h1 className="page-title">Procurement Orders</h1>
          <p className="page-header-subtitle">Create orders, update fulfillment statuses, and track invoice amounts</p>
        </div>
        <Button id="create-order-btn" className="btn-primary" onClick={() => setShowCreate(true)}>
          <Plus size={16} /> Create Order
        </Button>
      </div>

      <Card>
        {/* Toolbar */}
        <div className="table-card-header" style={{ padding: '0 0 1.25rem 0', borderBottom: 'none' }}>
          <div className="table-title-area">
            <h2 className="section-heading" style={{ fontSize: '1.15rem' }}>All Orders</h2>
            <span className="table-title-badge">{processedOrders.length}</span>
          </div>
          
          <div className="table-actions-area">
            <div className="search-input-wrap">
              <Search size={16} />
              <input
                type="text"
                placeholder="Search ID or customer..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                aria-label="Search orders"
              />
            </div>
            
            <select
              className="form-select"
              style={{ width: '160px', padding: '0.45rem 0.75rem', fontSize: '13px' }}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              aria-label="Filter by order status"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="processing">Processing</option>
              <option value="shipped">Shipped</option>
              <option value="delivered">Delivered</option>
            </select>
          </div>
        </div>

        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : orders.length === 0 ? (
          <div className="empty-view-wrapper">
            <div className="empty-view-icon"><ShoppingCart size={28} /></div>
            <h3 className="empty-view-title">No orders placed yet</h3>
            <p className="empty-view-desc">Onboard customers and catalog products to submit your first invoice.</p>
            <Button onClick={() => setShowCreate(true)} variant="primary">Create Order</Button>
          </div>
        ) : processedOrders.length === 0 ? (
          <div className="empty-view-wrapper">
            <div className="empty-view-icon"><Search size={28} /></div>
            <h3 className="empty-view-title">No matching orders</h3>
            <p className="empty-view-desc">Try modifying your search query or selecting another status filter.</p>
          </div>
        ) : (
          <>
            <Table headers={headers}>
              {paginatedOrders.map((o) => (
                <tr key={o.id}>
                  <td>
                    <span className="badge primary font-mono">#{o.id}</span>
                  </td>
                  <td style={{ fontWeight: 600 }}>{o.customer_name || `#${o.customer_id}`}</td>
                  <td>{o.item_count} items</td>
                  <td className="font-semibold">${o.total_amount.toFixed(2)}</td>
                  <td>{getStatusBadge(o.status)}</td>
                  <td style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
                    <span className="flex items-center gap-2">
                      <Calendar size={13} />
                      {new Date(o.created_at).toLocaleDateString(undefined, {
                        year: 'numeric',
                        month: 'short',
                        day: 'numeric',
                      })}
                    </span>
                  </td>
                  <td style={{ textAlign: 'right' }}>
                    <div className="flex gap-2" style={{ justifyContent: 'flex-end', alignItems: 'center' }}>
                      <select
                        className="form-select"
                        style={{ padding: '0.25rem 0.5rem', width: '110px', fontSize: '12px' }}
                        value={o.status}
                        onChange={(e) => handleStatusChange(o.id, e.target.value)}
                        aria-label="Set order status"
                      >
                        <option value="pending">Pending</option>
                        <option value="processing">Processing</option>
                        <option value="shipped">Shipped</option>
                        <option value="delivered">Delivered</option>
                      </select>
                      
                      <button 
                        className="table-row-action-btn edit" 
                        onClick={() => openDetail(o.id)}
                        title="View order summary invoice"
                      >
                        <Eye size={15} />
                      </button>
                      <button 
                        className="table-row-action-btn delete" 
                        onClick={() => confirmCancel(o)}
                        title="Cancel order and restore stock levels"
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
                  Showing {Math.min(processedOrders.length, (currentPage - 1) * itemsPerPage + 1)} to{' '}
                  {Math.min(processedOrders.length, currentPage * itemsPerPage)} of {processedOrders.length} entries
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

      {/* Create Order Modal */}
      {showCreate && (
        <OrderForm
          onClose={() => setShowCreate(false)}
          onSave={handleCreateOrder}
        />
      )}

      {/* Order Detail Modal */}
      {viewOrder && (
        <Modal
          isOpen={true}
          onClose={() => setViewOrder(null)}
          title={`Procurement Invoice #${viewOrder.id}`}
          footer={<Button variant="ghost" onClick={() => setViewOrder(null)}>Close</Button>}
          maxWidth={620}
        >
          <div className="modal-detail-grid">
            <div className="modal-detail-item">
              <span className="modal-detail-label">Customer Profile</span>
              <span className="modal-detail-val">{viewOrder.customer_name || `#${viewOrder.customer_id}`}</span>
            </div>
            <div className="modal-detail-item">
              <span className="modal-detail-label">Submission Date</span>
              <span className="modal-detail-val">{new Date(viewOrder.created_at).toLocaleString()}</span>
            </div>
            <div className="modal-detail-item">
              <span className="modal-detail-label">Fulfillment Status</span>
              <span className="modal-detail-val">{getStatusBadge(viewOrder.status)}</span>
            </div>
            <div className="modal-detail-item">
              <span className="modal-detail-label">Grand Total Invoice</span>
              <span className="modal-detail-val" style={{ color: 'var(--success)' }}>
                ${viewOrder.total_amount.toFixed(2)}
              </span>
            </div>
          </div>

          <h3 className="card-title font-semibold" style={{ fontSize: '14px', marginBottom: '0.5rem' }}>Line Items Breakdown</h3>
          <div className="table-container" style={{ border: '1px solid var(--border)', borderRadius: 'var(--radius-md)' }}>
            <table className="saas-table" style={{ fontSize: '13px' }}>
              <thead>
                <tr>
                  <th style={{ padding: '0.5rem 1rem' }}>Product</th>
                  <th style={{ padding: '0.5rem 1rem' }}>SKU</th>
                  <th style={{ padding: '0.5rem 1rem' }}>Unit Price</th>
                  <th style={{ padding: '0.5rem 1rem' }}>Qty</th>
                  <th style={{ padding: '0.5rem 1rem', textAlign: 'right' }}>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {viewOrder.items.map((item) => (
                  <tr key={item.id}>
                    <td style={{ padding: '0.75rem 1rem', fontWeight: 600 }}>{item.product_name || `#${item.product_id}`}</td>
                    <td style={{ padding: '0.75rem 1rem' }} className="font-mono text-secondary">{item.product_sku || '—'}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>${item.unit_price.toFixed(2)}</td>
                    <td style={{ padding: '0.75rem 1rem' }}>{item.quantity}</td>
                    <td style={{ padding: '0.75rem 1rem', textAlign: 'right', fontWeight: 600 }}>
                      ${(item.unit_price * item.quantity).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Modal>
      )}

      {/* Cancel Confirmation Modal */}
      <Modal
        isOpen={!!cancelTarget}
        onClose={() => setCancelTarget(null)}
        title="Confirm Order Cancellation"
        footer={
          <>
            <Button variant="ghost" onClick={() => setCancelTarget(null)}>No, Keep Order</Button>
            <Button variant="danger" onClick={handleCancelOrder}>Cancel Order & Restore Stock</Button>
          </>
        }
      >
        {cancelTarget && (
          <div className="flex flex-col gap-2">
            <p>
              Are you sure you want to cancel order <strong>#{cancelTarget.id}</strong> submitted by{' '}
              <strong>{cancelTarget.customer_name}</strong>?
            </p>
            <div className="badge danger" style={{ alignSelf: 'flex-start' }}>
              Total Invoice: ${cancelTarget.total_amount.toFixed(2)}
            </div>
            <p className="small-text text-danger" style={{ marginTop: '0.85rem' }}>
              <strong>CRITICAL INFO:</strong> Cancelling this order will immediately increment product inventory levels on the database for every line item in this order. This action cannot be reversed.
            </p>
          </div>
        )}
      </Modal>
    </>
  );
}
