import React, { useEffect, useState } from 'react';
import { UploadCloud, X, Save, AlertCircle } from 'lucide-react';
import { FOOD_CATEGORIES, QUANTITY_UNITS, toLocalDateTimeInput } from '../utils/formatters';
import { resolveImageUrl } from '../services/api';

export default function DonationForm({
  initialValues = null,
  submitLabel = 'Publish Donation',
  submitting = false,
  serverError = '',
  onSubmit,
  onCancel,
}) {
  const [values, setValues] = useState({
    foodName: initialValues?.foodName || '',
    category: initialValues?.category || 'COOKED_FOOD',
    description: initialValues?.description || '',
    quantity: initialValues?.quantity || '',
    unit: initialValues?.unit || 'meals',
    preparationDateTime: toLocalDateTimeInput(initialValues?.preparationDateTime),
    safeUseDeadline: initialValues?.safeUseDeadline
      ? toLocalDateTimeInput(initialValues.safeUseDeadline)
      : toLocalDateTimeInput(new Date(Date.now() + 6 * 3600 * 1000)),
    pickupLocation: initialValues?.pickupLocation || '',
    city: initialValues?.city || '',
    contactInfo: initialValues?.contactInfo || '',
    specialInstructions: initialValues?.specialInstructions || '',
  });
  const [imageFile, setImageFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(
    initialValues?.imageUrl ? resolveImageUrl(initialValues.imageUrl, '') : ''
  );
  const [errors, setErrors] = useState({});

  useEffect(() => {
    return () => {
      if (previewUrl && previewUrl.startsWith('blob:')) {
        URL.revokeObjectURL(previewUrl);
      }
    };
  }, [previewUrl]);

  const update = (field, val) => setValues((p) => ({ ...p, [field]: val }));

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setErrors((prev) => ({ ...prev, image: 'Please select a valid image file (JPG, PNG, or WebP).' }));
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({ ...prev, image: 'Image must be smaller than 5 MB.' }));
      return;
    }
    setErrors((prev) => ({ ...prev, image: undefined }));
    setImageFile(file);
    setPreviewUrl(URL.createObjectURL(file));
  };

  const validate = () => {
    const next = {};
    if (!values.foodName.trim()) next.foodName = 'Food name is required.';
    if (!values.description.trim()) next.description = 'Description is required.';
    if (!values.quantity || Number(values.quantity) <= 0) next.quantity = 'Enter a positive quantity.';
    if (!values.preparationDateTime) next.preparationDateTime = 'Preparation date & time is required.';
    if (!values.safeUseDeadline) next.safeUseDeadline = 'Safe-use deadline is required.';
    if (
      values.preparationDateTime &&
      values.safeUseDeadline &&
      new Date(values.safeUseDeadline) <= new Date(values.preparationDateTime)
    ) {
      next.safeUseDeadline = 'Safe-use deadline must be after preparation time.';
    }
    if (!values.pickupLocation.trim()) next.pickupLocation = 'Pickup location is required.';
    if (!values.city.trim()) next.city = 'City is required.';
    if (!values.contactInfo.trim()) next.contactInfo = 'Contact information is required.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;
    onSubmit(
      {
        ...values,
        quantity: Number(values.quantity),
        previewUrl: previewUrl || null,
      },
      imageFile
    );
  };

  return (
    <form className="panel" onSubmit={handleSubmit} noValidate style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      {serverError && (
        <div className="alert alert-error" role="alert">
          <AlertCircle size={18} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{serverError}</span>
        </div>
      )}

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label" htmlFor="df-name">Food Name <span className="req">*</span></label>
          <input
            id="df-name"
            className={`form-control ${errors.foodName ? 'has-error' : ''}`}
            placeholder="e.g. Fresh Lentil Curry & Herb Rice Trays"
            value={values.foodName}
            onChange={(e) => update('foodName', e.target.value)}
          />
          {errors.foodName && <span className="form-error">{errors.foodName}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="df-cat">Food Category <span className="req">*</span></label>
          <select
            id="df-cat"
            className="form-control"
            value={values.category}
            onChange={(e) => update('category', e.target.value)}
          >
            {FOOD_CATEGORIES.map((c) => (
              <option key={c.value} value={c.value}>{c.label}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <label className="form-label" htmlFor="df-desc">Description <span className="req">*</span></label>
        <textarea
          id="df-desc"
          className={`form-control ${errors.description ? 'has-error' : ''}`}
          placeholder="Describe ingredients, dietary info (veg/vegan/allergens), packaging, and storage state..."
          value={values.description}
          onChange={(e) => update('description', e.target.value)}
        />
        {errors.description && <span className="form-error">{errors.description}</span>}
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label" htmlFor="df-qty">Quantity <span className="req">*</span></label>
          <input
            id="df-qty"
            type="number"
            min="1"
            step="any"
            className={`form-control ${errors.quantity ? 'has-error' : ''}`}
            placeholder="e.g. 40"
            value={values.quantity}
            onChange={(e) => update('quantity', e.target.value)}
          />
          {errors.quantity && <span className="form-error">{errors.quantity}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="df-unit">Quantity Unit <span className="req">*</span></label>
          <select
            id="df-unit"
            className="form-control"
            value={values.unit}
            onChange={(e) => update('unit', e.target.value)}
          >
            {QUANTITY_UNITS.map((u) => (
              <option key={u} value={u}>{u}</option>
            ))}
          </select>
        </div>
      </div>

      <div className="form-group">
        <span className="form-label">Food Image Upload</span>
        {previewUrl ? (
          <div className="upload-preview">
            <img src={previewUrl} alt="Donation preview" />
            <button
              type="button"
              className="upload-remove-btn"
              onClick={() => {
                setImageFile(null);
                setPreviewUrl('');
              }}
            >
              <X size={14} /> Remove Image
            </button>
          </div>
        ) : (
          <label className="upload-dropzone" htmlFor="df-image">
            <UploadCloud size={30} color="#2563eb" />
            <strong style={{ fontSize: '0.94rem' }}>Click to upload a fresh food photo</strong>
            <span className="form-hint">JPG, PNG, or WebP up to 5 MB</span>
            <input
              id="df-image"
              type="file"
              accept="image/*"
              className="sr-only"
              onChange={handleFileChange}
            />
          </label>
        )}
        {errors.image && <span className="form-error">{errors.image}</span>}
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label" htmlFor="df-prep">Preparation Date &amp; Time <span className="req">*</span></label>
          <input
            id="df-prep"
            type="datetime-local"
            className={`form-control ${errors.preparationDateTime ? 'has-error' : ''}`}
            value={values.preparationDateTime}
            onChange={(e) => update('preparationDateTime', e.target.value)}
          />
          {errors.preparationDateTime && <span className="form-error">{errors.preparationDateTime}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="df-safe">Safe-Use Deadline <span className="req">*</span></label>
          <input
            id="df-safe"
            type="datetime-local"
            className={`form-control ${errors.safeUseDeadline ? 'has-error' : ''}`}
            value={values.safeUseDeadline}
            onChange={(e) => update('safeUseDeadline', e.target.value)}
          />
          {errors.safeUseDeadline && <span className="form-error">{errors.safeUseDeadline}</span>}
        </div>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label" htmlFor="df-loc">Pickup Location <span className="req">*</span></label>
          <input
            id="df-loc"
            className={`form-control ${errors.pickupLocation ? 'has-error' : ''}`}
            placeholder="Street address, landmark, gate info"
            value={values.pickupLocation}
            onChange={(e) => update('pickupLocation', e.target.value)}
          />
          {errors.pickupLocation && <span className="form-error">{errors.pickupLocation}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="df-city">City <span className="req">*</span></label>
          <input
            id="df-city"
            className={`form-control ${errors.city ? 'has-error' : ''}`}
            placeholder="e.g. Bengaluru"
            value={values.city}
            onChange={(e) => update('city', e.target.value)}
          />
          {errors.city && <span className="form-error">{errors.city}</span>}
        </div>
      </div>

      <div className="form-grid">
        <div className="form-group">
          <label className="form-label" htmlFor="df-contact">Contact Information <span className="req">*</span></label>
          <input
            id="df-contact"
            className={`form-control ${errors.contactInfo ? 'has-error' : ''}`}
            placeholder="Contact name & phone number"
            value={values.contactInfo}
            onChange={(e) => update('contactInfo', e.target.value)}
          />
          {errors.contactInfo && <span className="form-error">{errors.contactInfo}</span>}
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="df-notes">Special Handling Instructions</label>
          <input
            id="df-notes"
            className="form-control"
            placeholder="e.g. Keep refrigerated, bring thermal crates"
            value={values.specialInstructions}
            onChange={(e) => update('specialInstructions', e.target.value)}
          />
        </div>
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.75rem', paddingTop: '0.5rem', flexWrap: 'wrap' }}>
        {onCancel && (
          <button type="button" className="btn btn-secondary" onClick={onCancel} disabled={submitting}>
            Cancel
          </button>
        )}
        <button type="submit" className="btn btn-primary btn-lg" disabled={submitting}>
          {submitting ? <span className="spinner-inline" /> : <Save size={18} />}
          {submitting ? 'Saving...' : submitLabel}
        </button>
      </div>
    </form>
  );
}
