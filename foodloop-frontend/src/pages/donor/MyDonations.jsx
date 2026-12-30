import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PlusCircle, Search, Edit3, Trash2, AlertCircle } from 'lucide-react';
import DonationCard from '../../components/DonationCard';
import ConfirmDialog from '../../components/ConfirmDialog';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import { donationService } from '../../services/donationService';
import { FOOD_CATEGORIES } from '../../utils/formatters';
import { useToast } from '../../context/ToastContext';

const PAGE_SIZE = 6;

export default function MyDonations() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');
  const [page, setPage] = useState(1);

  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await donationService.getMyDonations();
        if (active) setDonations(Array.isArray(data) ? data : data?.content || []);
      } catch (err) {
        if (active) setError(err.message || 'Unable to load your donations.');
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    const list = donations.filter((d) => {
      if (category !== 'ALL' && d.category !== category) return false;
      if (status !== 'ALL' && d.status !== status) return false;
      if (q && !d.foodName.toLowerCase().includes(q) && !d.city?.toLowerCase().includes(q)) return false;
      return true;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'quantity') return (b.availableQuantity ?? b.quantity) - (a.availableQuantity ?? a.quantity);
      if (sortBy === 'deadline') return new Date(a.safeUseDeadline) - new Date(b.safeUseDeadline);
      return new Date(b.createdAt) - new Date(a.createdAt);
    });
  }, [donations, search, category, status, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await donationService.remove(deleteTarget.id);
      setDonations((prev) => prev.filter((d) => d.id !== deleteTarget.id));
      addToast('Donation deleted successfully.', 'success');
      setDeleteTarget(null);
    } catch (err) {
      addToast(err.message || 'Could not delete donation.', 'error');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1>My Donations</h1>
          <p>Search, edit, or remove your surplus food listings.</p>
        </div>
        <Link to="/donor/create-donation" className="btn btn-primary">
          <PlusCircle size={17} /> New Donation
        </Link>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.2rem' }}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
      )}

      <div className="toolbar">
        <div className="input-with-icon toolbar-search">
          <span className="input-icon-left"><Search size={17} /></span>
          <input
            className="form-control"
            placeholder="Search by food name or city..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <select
          className="form-control"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
        >
          <option value="ALL">All Categories</option>
          {FOOD_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>{c.label}</option>
          ))}
        </select>
        <select
          className="form-control"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
        >
          <option value="ALL">All Statuses</option>
          <option value="AVAILABLE">Available</option>
          <option value="RESERVED">Reserved</option>
          <option value="COMPLETED">Completed</option>
        </select>
        <select className="form-control" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="newest">Newest First</option>
          <option value="deadline">Earliest Deadline</option>
          <option value="quantity">Highest Quantity</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading your donations..." />
      ) : paginated.length === 0 ? (
        <EmptyState
          title="No donations match your filters"
          description="Try clearing your search or publish a new surplus food donation."
          action={
            <Link to="/donor/create-donation" className="btn btn-primary btn-sm">
              <PlusCircle size={16} /> Create Donation
            </Link>
          }
        />
      ) : (
        <>
          <div className="donations-grid">
            {paginated.map((d) => (
              <DonationCard
                key={d.id}
                donation={d}
                onViewDetails={(item) => navigate(`/donor/donations/${item.id}`)}
                actions={
                  <div style={{ display: 'flex', gap: '0.4rem' }}>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      title="Edit donation"
                      aria-label={`Edit ${d.foodName}`}
                      onClick={() => navigate(`/donor/donations/${d.id}/edit`)}
                    >
                      <Edit3 size={16} />
                    </button>
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon"
                      style={{ color: 'var(--fl-red)' }}
                      title="Delete donation"
                      aria-label={`Delete ${d.foodName}`}
                      onClick={() => setDeleteTarget(d)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                }
              />
            ))}
          </div>
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete Donation?"
        message={`Are you sure you want to permanently remove "${deleteTarget?.foodName}"? This action cannot be undone.`}
        confirmLabel="Delete"
        variant="danger"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
