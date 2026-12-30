/**
 * Explicit Demo Preview Dataset.
 * ONLY used when the user manually activates "Offline Demo Preview Mode"
 * (for inspecting the UI when the Spring Boot backend at localhost:8080 is not running).
 * When Demo Mode is off (the default), every service sends real native Fetch API requests.
 */

import foodCooked from '../assets/food-cooked.jpg';
import foodVegetables from '../assets/food-vegetables.jpg';
import heroFood from '../assets/hero-food-sharing.jpg';
import aboutCommunity from '../assets/about-community.jpg';
import volunteerDelivery from '../assets/volunteer-delivery.jpg';

const delay = (ms = 240) => new Promise((r) => setTimeout(r, ms));

const hoursFromNow = (h) => new Date(Date.now() + h * 3600 * 1000).toISOString();
const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString();

export const DEMO_USERS = [
  {
    id: 1,
    fullName: 'Aarav Mehta',
    email: 'admin@foodloop.org',
    phone: '+91 98201 00100',
    role: 'ADMIN',
    verified: true,
    status: 'ACTIVE',
    createdAt: hoursAgo(960),
  },
  {
    id: 2,
    fullName: 'Priya Nair',
    email: 'donor@foodloop.org',
    phone: '+91 98201 22410',
    role: 'DONOR',
    organizationName: 'GreenLeaf Bistro & Kitchen',
    address: '42 MG Road, Indiranagar, Bengaluru',
    contactInfo: 'Chef Priya · +91 98201 22410',
    verified: true,
    status: 'ACTIVE',
    createdAt: hoursAgo(720),
  },
  {
    id: 3,
    fullName: 'Rohan Deshmukh',
    email: 'ngo@foodloop.org',
    phone: '+91 98111 45092',
    role: 'NGO',
    organizationName: 'HopePlate Community Foundation',
    registrationNumber: 'NGO-KA-2021-88412',
    organizationAddress: '18 Residency Road, Shanthala Nagar, Bengaluru',
    contactPerson: 'Rohan Deshmukh',
    verified: true,
    status: 'VERIFIED',
    createdAt: hoursAgo(610),
  },
  {
    id: 4,
    fullName: 'Ananya Iyer',
    email: 'volunteer@foodloop.org',
    phone: '+91 98450 77321',
    role: 'VOLUNTEER',
    address: '7th Cross, Koramangala 4th Block, Bengaluru',
    availability: 'Evenings & Weekends (5 PM – 10 PM)',
    serviceArea: 'Koramangala, Indiranagar, HSR Layout',
    verified: true,
    status: 'ACTIVE',
    completedDeliveries: 48,
    createdAt: hoursAgo(540),
  },
  {
    id: 5,
    fullName: 'Meera Krishnan',
    email: 'harvest@sevacare.org',
    phone: '+91 98765 11220',
    role: 'NGO',
    organizationName: 'SevaCare Meal Trust',
    registrationNumber: 'NGO-MH-2023-44901',
    organizationAddress: '104 Linking Road, Bandra West, Mumbai',
    contactPerson: 'Meera Krishnan',
    verified: false,
    status: 'PENDING_VERIFICATION',
    createdAt: hoursAgo(36),
  },
  {
    id: 6,
    fullName: 'Vikram Singh',
    email: 'ops@grandpavilion.in',
    phone: '+91 99001 66742',
    role: 'DONOR',
    organizationName: 'Grand Pavilion Hotel',
    address: '15 Airport Road, Pune',
    contactInfo: 'Banquet Ops · +91 99001 66742',
    verified: true,
    status: 'ACTIVE',
    createdAt: hoursAgo(430),
  },
  {
    id: 7,
    fullName: 'Kabir Sharma',
    email: 'kabir.vol@foodloop.org',
    phone: '+91 97110 88214',
    role: 'VOLUNTEER',
    address: 'Sector 18, Gurugram',
    availability: 'Mornings (7 AM – 12 PM)',
    serviceArea: 'Central Gurugram & DLF Phase 2',
    verified: true,
    status: 'ACTIVE',
    completedDeliveries: 29,
    createdAt: hoursAgo(310),
  },
  {
    id: 8,
    fullName: 'Neha Patel',
    email: 'nourish@warmhands.org',
    phone: '+91 98250 33198',
    role: 'NGO',
    organizationName: 'WarmHands Shelter Network',
    registrationNumber: 'NGO-GJ-2022-77213',
    organizationAddress: '22 CG Road, Navrangpura, Ahmedabad',
    contactPerson: 'Neha Patel',
    verified: false,
    status: 'PENDING_VERIFICATION',
    createdAt: hoursAgo(19),
  },
];

let demoDonations = [
  {
    id: 101,
    foodName: 'Wholesome Lentil Curry & Herb Rice Trays',
    category: 'COOKED_FOOD',
    description: 'Freshly prepared buffet surplus sealed in food-grade biodegradable kraft trays. Mild spices, vegetarian, stored at safe holding temperature.',
    quantity: 45,
    availableQuantity: 30,
    unit: 'meals',
    imageUrl: foodCooked,
    preparationDateTime: hoursAgo(2),
    safeUseDeadline: hoursFromNow(5),
    pickupLocation: 'GreenLeaf Bistro, 42 MG Road, Indiranagar',
    city: 'Bengaluru',
    contactInfo: 'Chef Priya · +91 98201 22410',
    specialInstructions: 'Bring insulated thermal boxes. Enter via rear kitchen gate.',
    donorId: 2,
    donorName: 'GreenLeaf Bistro & Kitchen',
    status: 'AVAILABLE',
    createdAt: hoursAgo(2),
  },
  {
    id: 102,
    foodName: 'Organic Harvest Vegetables Crate',
    category: 'VEGETABLES',
    description: 'Surplus farm-direct produce including vine tomatoes, kale, bell peppers, carrots, and broccoli from morning retail sorting.',
    quantity: 32,
    availableQuantity: 32,
    unit: 'kg',
    imageUrl: foodVegetables,
    preparationDateTime: hoursAgo(4),
    safeUseDeadline: hoursFromNow(48),
    pickupLocation: 'FreshMart Organic Hub, Koramangala',
    city: 'Bengaluru',
    contactInfo: 'Store Lead · +91 98451 90311',
    specialInstructions: 'Wooden crates available to borrow; return within 48 hours.',
    donorId: 2,
    donorName: 'GreenLeaf Bistro & Kitchen',
    status: 'AVAILABLE',
    createdAt: hoursAgo(4),
  },
  {
    id: 103,
    foodName: 'Seasonal Mixed Fruits Baskets',
    category: 'FRUITS',
    description: 'Ripe apples, oranges, pears, grapes, and berries surplus from a corporate wellness conference. Clean, washed, ready for immediate distribution.',
    quantity: 20,
    availableQuantity: 20,
    unit: 'kg',
    imageUrl: aboutCommunity,
    preparationDateTime: hoursAgo(3),
    safeUseDeadline: hoursFromNow(28),
    pickupLocation: 'Grand Pavilion Hotel, Banquet Hall B',
    city: 'Pune',
    contactInfo: 'Vikram Singh · +91 99001 66742',
    specialInstructions: 'Keep shaded during transport; fragile berries on top layer.',
    donorId: 6,
    donorName: 'Grand Pavilion Hotel',
    status: 'AVAILABLE',
    createdAt: hoursAgo(3),
  },
  {
    id: 104,
    foodName: 'Artisan Sourdough & Croissant Assortment',
    category: 'BAKERY_ITEMS',
    description: 'End-of-day fresh bakery loaves, seeded dinner rolls, and butter croissants carefully packed in unbleached kraft bags.',
    quantity: 60,
    availableQuantity: 60,
    unit: 'pieces',
    imageUrl: volunteerDelivery,
    preparationDateTime: hoursAgo(5),
    safeUseDeadline: hoursFromNow(18),
    pickupLocation: 'Hearth & Crumb Bakery, Bandra West',
    city: 'Mumbai',
    contactInfo: 'Bakery Desk · +91 98209 55110',
    specialInstructions: 'Store dry. Best consumed or toasted within 18 hours.',
    donorId: 6,
    donorName: 'Grand Pavilion Hotel',
    status: 'AVAILABLE',
    createdAt: hoursAgo(5),
  },
  {
    id: 105,
    foodName: 'Pantry Staples & Packaged Grain Packs',
    category: 'PACKAGED_FOOD',
    description: 'Unopened whole-grain pasta, canned chickpeas, oat jars, and dry rice pouches approaching promotional rotation.',
    quantity: 28,
    availableQuantity: 10,
    unit: 'boxes',
    imageUrl: heroFood,
    preparationDateTime: hoursAgo(12),
    safeUseDeadline: hoursFromNow(240),
    pickupLocation: 'GreenLeaf Pantry Annex, Whitefield',
    city: 'Bengaluru',
    contactInfo: 'Chef Priya · +91 98201 22410',
    specialInstructions: 'Dry storage only. Loading dock accessible for compact vans.',
    donorId: 2,
    donorName: 'GreenLeaf Bistro & Kitchen',
    status: 'RESERVED',
    createdAt: hoursAgo(12),
  },
  {
    id: 106,
    foodName: 'Executive Lunch Boxes (Vegetarian)',
    category: 'COOKED_FOOD',
    description: 'Individually boxed lunch meals from a canceled afternoon summit — paneer pulao, salad, and whole wheat flatbread.',
    quantity: 50,
    availableQuantity: 0,
    unit: 'meals',
    imageUrl: foodCooked,
    preparationDateTime: hoursAgo(18),
    safeUseDeadline: hoursAgo(10),
    pickupLocation: 'GreenLeaf Bistro, 42 MG Road, Indiranagar',
    city: 'Bengaluru',
    contactInfo: 'Chef Priya · +91 98201 22410',
    specialInstructions: 'Already collected and delivered.',
    donorId: 2,
    donorName: 'GreenLeaf Bistro & Kitchen',
    status: 'COMPLETED',
    createdAt: hoursAgo(18),
  },
];

let demoRequests = [
  {
    id: 201,
    donationId: 101,
    donationName: 'Wholesome Lentil Curry & Herb Rice Trays',
    category: 'COOKED_FOOD',
    donorName: 'GreenLeaf Bistro & Kitchen',
    ngoId: 3,
    ngoName: 'HopePlate Community Foundation',
    requestedQuantity: 15,
    unit: 'meals',
    message: 'We serve dinner at Shanthala Night Shelter at 7:30 PM and can receive 15 warm trays immediately.',
    status: 'REQUESTED',
    createdAt: hoursAgo(1),
  },
  {
    id: 202,
    donationId: 105,
    donationName: 'Pantry Staples & Packaged Grain Packs',
    category: 'PACKAGED_FOOD',
    donorName: 'GreenLeaf Bistro & Kitchen',
    ngoId: 3,
    ngoName: 'HopePlate Community Foundation',
    requestedQuantity: 18,
    unit: 'boxes',
    message: 'Needed for our weekly family nutrition kits supporting 45 households.',
    status: 'ASSIGNED',
    createdAt: hoursAgo(6),
  },
  {
    id: 203,
    donationId: 106,
    donationName: 'Executive Lunch Boxes (Vegetarian)',
    category: 'COOKED_FOOD',
    donorName: 'GreenLeaf Bistro & Kitchen',
    ngoId: 3,
    ngoName: 'HopePlate Community Foundation',
    requestedQuantity: 50,
    unit: 'meals',
    message: 'Afternoon community kitchen distribution.',
    status: 'DELIVERED',
    createdAt: hoursAgo(16),
  },
  {
    id: 204,
    donationId: 104,
    donationName: 'Artisan Sourdough & Croissant Assortment',
    category: 'BAKERY_ITEMS',
    donorName: 'Grand Pavilion Hotel',
    ngoId: 5,
    ngoName: 'SevaCare Meal Trust',
    requestedQuantity: 30,
    unit: 'pieces',
    message: 'Morning breakfast program for schoolchildren.',
    status: 'APPROVED',
    createdAt: hoursAgo(4),
  },
];

let demoDeliveries = [
  {
    id: 301,
    requestId: 202,
    donationId: 105,
    foodName: 'Pantry Staples & Packaged Grain Packs',
    quantity: 18,
    unit: 'boxes',
    donorName: 'GreenLeaf Bistro & Kitchen',
    pickupLocation: 'GreenLeaf Pantry Annex, Whitefield, Bengaluru',
    pickupContact: 'Chef Priya · +91 98201 22410',
    ngoName: 'HopePlate Community Foundation',
    dropoffLocation: '18 Residency Road, Shanthala Nagar, Bengaluru',
    dropoffContact: 'Rohan Deshmukh · +91 98111 45092',
    volunteerId: 4,
    volunteerName: 'Ananya Iyer',
    status: 'IN_TRANSIT',
    specialInstructions: 'Dry storage only. Two volunteers recommended for 18 boxes.',
    updatedAt: hoursAgo(0.5),
    createdAt: hoursAgo(5),
  },
  {
    id: 302,
    requestId: 204,
    donationId: 104,
    foodName: 'Artisan Sourdough & Croissant Assortment',
    quantity: 30,
    unit: 'pieces',
    donorName: 'Grand Pavilion Hotel',
    pickupLocation: 'Hearth & Crumb Bakery, Bandra West, Mumbai',
    pickupContact: 'Bakery Desk · +91 98209 55110',
    ngoName: 'SevaCare Meal Trust',
    dropoffLocation: '104 Linking Road, Bandra West, Mumbai',
    dropoffContact: 'Meera Krishnan · +91 98765 11220',
    volunteerId: null,
    volunteerName: null,
    status: 'ASSIGNED',
    specialInstructions: 'Handle bakery bags gently to avoid crushing croissants.',
    updatedAt: hoursAgo(2),
    createdAt: hoursAgo(2),
  },
  {
    id: 303,
    requestId: 201,
    donationId: 101,
    foodName: 'Wholesome Lentil Curry & Herb Rice Trays',
    quantity: 15,
    unit: 'meals',
    donorName: 'GreenLeaf Bistro & Kitchen',
    pickupLocation: 'GreenLeaf Bistro, 42 MG Road, Indiranagar',
    pickupContact: 'Chef Priya · +91 98201 22410',
    ngoName: 'HopePlate Community Foundation',
    dropoffLocation: '18 Residency Road, Shanthala Nagar, Bengaluru',
    dropoffContact: 'Rohan Deshmukh · +91 98111 45092',
    volunteerId: null,
    volunteerName: null,
    status: 'ASSIGNED',
    specialInstructions: 'Insulated thermal bag required for hot meals.',
    updatedAt: hoursAgo(1),
    createdAt: hoursAgo(1),
  },
  {
    id: 304,
    requestId: 203,
    donationId: 106,
    foodName: 'Executive Lunch Boxes (Vegetarian)',
    quantity: 50,
    unit: 'meals',
    donorName: 'GreenLeaf Bistro & Kitchen',
    pickupLocation: 'GreenLeaf Bistro, 42 MG Road, Indiranagar',
    pickupContact: 'Chef Priya · +91 98201 22410',
    ngoName: 'HopePlate Community Foundation',
    dropoffLocation: '18 Residency Road, Shanthala Nagar, Bengaluru',
    dropoffContact: 'Rohan Deshmukh · +91 98111 45092',
    volunteerId: 4,
    volunteerName: 'Ananya Iyer',
    status: 'DELIVERED',
    specialInstructions: 'Delivered on schedule with temperature log verified.',
    updatedAt: hoursAgo(12),
    createdAt: hoursAgo(15),
  },
];

let demoNotifications = [
  {
    id: 1,
    title: 'New donation request received',
    message: 'HopePlate Community Foundation requested 15 meals of Wholesome Lentil Curry.',
    createdAt: hoursAgo(0.8),
    read: false,
  },
  {
    id: 2,
    title: 'Delivery in transit',
    message: 'Ananya Iyer picked up 18 boxes of Pantry Staples en route to HopePlate.',
    createdAt: hoursAgo(1.5),
    read: false,
  },
  {
    id: 3,
    title: 'NGO verification pending',
    message: 'SevaCare Meal Trust submitted registration documents for admin review.',
    createdAt: hoursAgo(5),
    read: true,
  },
];

const MONTHLY_ANALYTICS = [
  { month: 'Jul', donations: 112, deliveries: 98, meals: 3420 },
  { month: 'Aug', donations: 148, deliveries: 132, meals: 4580 },
  { month: 'Sep', donations: 176, deliveries: 161, meals: 5390 },
  { month: 'Oct', donations: 204, deliveries: 189, meals: 6410 },
  { month: 'Nov', donations: 248, deliveries: 230, meals: 7820 },
  { month: 'Dec', donations: 292, deliveries: 274, meals: 9160 },
];

const CATEGORY_BREAKDOWN = [
  { name: 'Cooked Food', value: 38 },
  { name: 'Vegetables', value: 24 },
  { name: 'Bakery Items', value: 16 },
  { name: 'Fruits', value: 12 },
  { name: 'Packaged Food', value: 10 },
];

export const demoStore = {
  async loginByRole(role) {
    await delay(180);
    return DEMO_USERS.find((u) => u.role === role) || DEMO_USERS[1];
  },

  async getDonations() {
    await delay();
    return [...demoDonations];
  },

  async getDonationById(id) {
    await delay();
    return demoDonations.find((d) => String(d.id) === String(id)) || null;
  },

  async createDonation(payload, user) {
    await delay();
    const newItem = {
      id: Date.now(),
      ...payload,
      availableQuantity: Number(payload.quantity) || 0,
      quantity: Number(payload.quantity) || 0,
      donorId: user?.id || 2,
      donorName: user?.organizationName || user?.fullName || 'Demo Donor',
      status: 'AVAILABLE',
      imageUrl: payload.previewUrl || foodCooked,
      createdAt: new Date().toISOString(),
    };
    demoDonations = [newItem, ...demoDonations];
    return newItem;
  },

  async updateDonation(id, payload) {
    await delay();
    demoDonations = demoDonations.map((d) =>
      String(d.id) === String(id)
        ? {
            ...d,
            ...payload,
            imageUrl: payload.previewUrl || d.imageUrl,
            quantity: Number(payload.quantity ?? d.quantity),
            availableQuantity: Number(payload.quantity ?? d.availableQuantity),
          }
        : d
    );
    return demoDonations.find((d) => String(d.id) === String(id));
  },

  async deleteDonation(id) {
    await delay();
    demoDonations = demoDonations.filter((d) => String(d.id) !== String(id));
    return { deleted: true };
  },

  async getRequests() {
    await delay();
    return [...demoRequests];
  },

  async createRequest(payload, user) {
    await delay();
    const donation = demoDonations.find((d) => String(d.id) === String(payload.donationId));
    const req = {
      id: Date.now(),
      donationId: payload.donationId,
      donationName: donation?.foodName || 'Surplus Food Donation',
      category: donation?.category || 'OTHERS',
      donorName: donation?.donorName || 'Verified Donor',
      ngoId: user?.id || 3,
      ngoName: user?.organizationName || user?.fullName || 'HopePlate Community Foundation',
      requestedQuantity: Number(payload.requestedQuantity) || 1,
      unit: donation?.unit || 'meals',
      message: payload.message || '',
      status: 'REQUESTED',
      createdAt: new Date().toISOString(),
    };
    demoRequests = [req, ...demoRequests];
    return req;
  },

  async updateRequestStatus(id, status) {
    await delay();
    demoRequests = demoRequests.map((r) => (String(r.id) === String(id) ? { ...r, status } : r));
    return demoRequests.find((r) => String(r.id) === String(id));
  },

  async getDeliveries() {
    await delay();
    return [...demoDeliveries];
  },

  async getDeliveryById(id) {
    await delay();
    return demoDeliveries.find((d) => String(d.id) === String(id)) || null;
  },

  async updateDeliveryStatus(id, status, user) {
    await delay();
    demoDeliveries = demoDeliveries.map((d) =>
      String(d.id) === String(id)
        ? {
            ...d,
            status,
            volunteerId: d.volunteerId || user?.id || 4,
            volunteerName: d.volunteerName || user?.fullName || 'Ananya Iyer',
            updatedAt: new Date().toISOString(),
          }
        : d
    );
    return demoDeliveries.find((d) => String(d.id) === String(id));
  },

  async getUsers() {
    await delay();
    return [...DEMO_USERS];
  },

  async verifyNgo(id, approved = true) {
    await delay();
    const target = DEMO_USERS.find((u) => String(u.id) === String(id));
    if (target) {
      target.verified = approved;
      target.status = approved ? 'VERIFIED' : 'REJECTED';
    }
    return target;
  },

  async getDashboardStats() {
    await delay();
    const donors = DEMO_USERS.filter((u) => u.role === 'DONOR').length;
    const ngos = DEMO_USERS.filter((u) => u.role === 'NGO').length;
    const volunteers = DEMO_USERS.filter((u) => u.role === 'VOLUNTEER').length;
    const pendingVerifications = DEMO_USERS.filter((u) => u.role === 'NGO' && !u.verified).length;
    const completedDeliveries = demoDeliveries.filter((d) => d.status === 'DELIVERED').length;

    return {
      totalUsers: DEMO_USERS.length,
      totalDonors: donors,
      totalNgos: ngos,
      totalVolunteers: volunteers,
      totalDonations: demoDonations.length,
      pendingNgoVerifications: pendingVerifications,
      completedDeliveries,
      monthlyAnalytics: MONTHLY_ANALYTICS,
      categoryBreakdown: CATEGORY_BREAKDOWN,
      recentActivities: [
        { id: 1, text: 'HopePlate requested 15 meals of Wholesome Lentil Curry', time: '48 min ago', type: 'request' },
        { id: 2, text: 'Ananya Iyer updated Pantry Staples delivery to IN_TRANSIT', time: '1 hr ago', type: 'delivery' },
        { id: 3, text: 'SevaCare Meal Trust submitted NGO verification documents', time: '5 hrs ago', type: 'verify' },
        { id: 4, text: 'Grand Pavilion Hotel listed 60 artisan bakery items', time: '6 hrs ago', type: 'donation' },
      ],
    };
  },

  async getReports() {
    await delay();
    return {
      monthlyAnalytics: MONTHLY_ANALYTICS,
      categoryBreakdown: CATEGORY_BREAKDOWN,
      impactSummary: {
        totalMealsSaved: 36780,
        co2AvoidedKg: 14920,
        activeCities: 14,
        onTimeDeliveryRate: 94.6,
      },
    };
  },

  async getNotifications() {
    await delay(140);
    return [...demoNotifications];
  },

  async markNotificationRead(id) {
    await delay(100);
    demoNotifications = demoNotifications.map((n) =>
      String(n.id) === String(id) ? { ...n, read: true } : n
    );
    return demoNotifications.find((n) => String(n.id) === String(id));
  },
};
