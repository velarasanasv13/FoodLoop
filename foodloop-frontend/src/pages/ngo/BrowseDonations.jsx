import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Search, AlertCircle } from 'lucide-react';
import DonationCard from '../../components/DonationCard';
import LoadingSpinner from '../../components/LoadingSpinner';
import EmptyState from '../../components/EmptyState';
import Pagination from '../../components/Pagination';
import { donationService } from '../../services/donationService';
import { FOOD_CATEGORIES } from '../../utils/formatters';

const PAGE_SIZE = 6;

export default function BrowseDonations() {
  const navigate = useNavigate();
  const [donations, setDonations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [location, setLocation] = useState('');
  const [sortBy, setSortBy] = useState('deadline');
  const [page, setPage] = useState(1);

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      try {
        const data = await donationService.getAll();
        if (active) setDonations(Array.isArray(data) ? data : data?.content || []);
      } catch (err) {
        if (active) setError(err.message || 'Failed to fetch available donations.');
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
    const loc = location.trim().toLowerCase();
    const list = donations.filter((d) => {
      if (d.status !== 'AVAILABLE' && d.status !== 'RESERVED') return false;
      if (category !== 'ALL' && d.category !== category) return false;
      if (loc && !String(d.city || d.pickupLocation || '').toLowerCase().includes(loc)) return false;
      if (
        q &&
        !String(d.foodName || '').toLowerCase().includes(q) &&
        !String(d.donorName || '').toLowerCase().includes(q)
      ) {
        return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'quantity') return (b.availableQuantity ?? b.quantity) - (a.availableQuantity ?? a.quantity);
      if (sortBy === 'newest') return new Date(b.createdAt) - new Date(a.createdAt);
      return new Date(a.safeUseDeadline) - new Date(b.safeUseDeadline);
    });
  }, [donations, search, category, location, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const paginated = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <div>
      <div className="page-header-row">
        <div>
          <h1>Find Surplus Donations</h1>
          <p>Search by food item, category, or city to request fresh meals for your community.</p>
        </div>
      </div>

      {error && (
        <div className="alert alert-error" style={{ marginBottom: '1.2rem' }}>
          <AlertCircle size={18} /><span>{error}</span>
        </div>
      )}

      <div className="toolbar">
        <div className="input-with-icon toolbar-search">
          <span className="input-icon-left"><Search size={17} /></span>
          <input
            className="form-control"
            placeholder="Search food name or donor..."
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              setPage(1);
            }}
          />
        </div>
        <div className="input-with-icon" style={{ minWidth: 180 }}>
          <span className="input-icon-left"><MapPin size={16} /></span>
          <input
            className="form-control"
            placeholder="Filter by city..."
            value={location}
            onChange={(e) => {
              setLocation(e.target.value);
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
        <select className="form-control" value={sortBy} onChange={(e) => setSortBy(e.target.value)}>
          <option value="deadline">Urgent Deadlines First</option>
          <option value="newest">Newest Listed</option>
          <option value="quantity">Largest Quantity</option>
        </select>
      </div>

      {loading ? (
        <LoadingSpinner label="Searching surplus listings..." />
      ) : paginated.length === 0 ? (
        <EmptyState
          title="No available donations found"
          description="Try broadening your category or location filter to view more listings."
        />
      ) : (
        <>
          <div className="donations-grid">
            {paginated.map((d) => (
              <DonationCard
                key={d.id}
                donation={d}
                onViewDetails={(item) => navigate(`/ngo/donations/${item.id}`)}
              />
            ))}
          </div>
          <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}
