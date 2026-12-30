import { api, isDemoMode } from './api';
import { demoStore } from './demoData';

export function buildDonationFormData(values, imageFile) {
  const formData = new FormData();
  const payload = {
    foodName: values.foodName,
    category: values.category,
    description: values.description,
    quantity: Number(values.quantity),
    unit: values.unit,
    preparationDateTime: values.preparationDateTime,
    safeUseDeadline: values.safeUseDeadline,
    pickupLocation: values.pickupLocation,
    city: values.city,
    contactInfo: values.contactInfo,
    specialInstructions: values.specialInstructions || '',
  };

  formData.append('donation', new Blob([JSON.stringify(payload)], { type: 'application/json' }));

  Object.entries(payload).forEach(([key, val]) => {
    formData.append(key, String(val));
  });

  if (imageFile) {
    formData.append('image', imageFile);
  }

  return formData;
}

export const donationService = {
  async getAll(params = {}) {
    if (isDemoMode()) {
      const list = await demoStore.getDonations();
      return list.filter((d) => {
        if (params.category && params.category !== 'ALL' && d.category !== params.category) return false;
        if (params.city && !d.city.toLowerCase().includes(params.city.toLowerCase())) return false;
        if (params.search) {
          const q = params.search.toLowerCase();
          return (
            d.foodName.toLowerCase().includes(q) ||
            d.donorName.toLowerCase().includes(q) ||
            d.city.toLowerCase().includes(q)
          );
        }
        return true;
      });
    }
    return api.get('/donations', params);
  },

  async getById(id) {
    if (isDemoMode()) return demoStore.getDonationById(id);
    return api.get(`/donations/${id}`);
  },

  async getMyDonations() {
    if (isDemoMode()) return demoStore.getDonations();
    return api.get('/donations/my-donations');
  },

  async create(values, imageFile, user) {
    if (isDemoMode()) {
      return demoStore.createDonation(
        { ...values, previewUrl: values.previewUrl || null },
        user
      );
    }
    const body = imageFile ? buildDonationFormData(values, imageFile) : values;
    return api.post('/donations', body);
  },

  async update(id, values, imageFile) {
    if (isDemoMode()) {
      return demoStore.updateDonation(id, { ...values, previewUrl: values.previewUrl || null });
    }
    const body = imageFile ? buildDonationFormData(values, imageFile) : values;
    return api.put(`/donations/${id}`, body);
  },

  async remove(id) {
    if (isDemoMode()) return demoStore.deleteDonation(id);
    return api.delete(`/donations/${id}`);
  },
};
