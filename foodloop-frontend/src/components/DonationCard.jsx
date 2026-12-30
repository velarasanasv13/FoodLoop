import React from 'react';
import StatusBadge from './StatusBadge';
import { MapPin, Clock, Package, User, ArrowRight } from 'lucide-react';
import {
  formatRelativeDeadline,
  getCategoryFallbackImage,
  getCategoryLabel,
} from '../utils/formatters';
import { resolveImageUrl } from '../services/api';

export default function DonationCard({ donation, onViewDetails, actions }) {
  const fallback = getCategoryFallbackImage(donation.category);
  const imgSrc = resolveImageUrl(donation.imageUrl, fallback);
  const available = donation.availableQuantity ?? donation.quantity;

  return (
    <article className="donation-card">
      <div className="donation-card-media">
        <img
          src={imgSrc}
          alt={donation.foodName}
          loading="lazy"
          onError={(e) => {
            e.currentTarget.src = fallback;
          }}
        />
        <div className="donation-card-badges">
          <span className="category-chip">{getCategoryLabel(donation.category)}</span>
          <StatusBadge status={donation.status} pulse={donation.status === 'AVAILABLE'} />
        </div>
      </div>

      <div className="donation-card-body">
        <h3 className="donation-card-title">{donation.foodName}</h3>

        <div className="donation-meta-list">
          <div className="donation-meta-row">
            <Package size={15} />
            <span>
              <strong>
                {available} {donation.unit}
              </strong>{' '}
              available
            </span>
          </div>
          <div className="donation-meta-row">
            <User size={15} />
            <span>{donation.donorName || 'Verified Donor'}</span>
          </div>
          <div className="donation-meta-row">
            <MapPin size={15} />
            <span>{donation.city || donation.pickupLocation}</span>
          </div>
          <div className="donation-meta-row">
            <Clock size={15} />
            <span>Safe-use: {formatRelativeDeadline(donation.safeUseDeadline)}</span>
          </div>
        </div>

        <div className="donation-card-footer">
          {onViewDetails && (
            <button type="button" className="btn btn-outline btn-sm" onClick={() => onViewDetails(donation)}>
              View Details
              <ArrowRight size={14} />
            </button>
          )}
          {actions}
        </div>
      </div>
    </article>
  );
}
