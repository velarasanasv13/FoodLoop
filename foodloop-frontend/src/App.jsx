import React, { useEffect } from 'react';
import { BrowserRouter, Navigate, Outlet, Route, Routes, useLocation } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import DashboardLayout from './components/DashboardLayout';
import ProtectedRoute from './components/ProtectedRoute';

// Public Pages
import Home from './pages/public/Home';
import About from './pages/public/About';
import HowItWorks from './pages/public/HowItWorks';
import Contact from './pages/public/Contact';

// Auth Pages
import Login from './pages/auth/Login';
import Register from './pages/auth/Register';
import ForgotPassword from './pages/auth/ForgotPassword';

// Donor Pages
import DonorDashboard from './pages/donor/DonorDashboard';
import CreateDonation from './pages/donor/CreateDonation';
import MyDonations from './pages/donor/MyDonations';
import DonationDetails from './pages/donor/DonationDetails';
import EditDonation from './pages/donor/EditDonation';

// NGO Pages
import NgoDashboard from './pages/ngo/NgoDashboard';
import BrowseDonations from './pages/ngo/BrowseDonations';
import NgoRequests from './pages/ngo/NgoRequests';

// Volunteer Pages
import VolunteerDashboard from './pages/volunteer/VolunteerDashboard';
import AvailableTasks from './pages/volunteer/AvailableTasks';
import MyDeliveries from './pages/volunteer/MyDeliveries';
import DeliveryDetails from './pages/volunteer/DeliveryDetails';

// Admin Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import UserManagement from './pages/admin/UserManagement';
import NgoVerification from './pages/admin/NgoVerification';
import AdminDonations from './pages/admin/AdminDonations';
import AdminRequests from './pages/admin/AdminRequests';
import VolunteerManagement from './pages/admin/VolunteerManagement';
import DeliveryManagement from './pages/admin/DeliveryManagement';
import AdminReports from './pages/admin/AdminReports';

function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [pathname]);
  return null;
}

function PublicLayout() {
  return (
    <div className="app-shell">
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}

function AuthLayout() {
  return (
    <div className="app-shell">
      <Navbar />
      <main style={{ flex: 1 }}>
        <Outlet />
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ToastProvider>
          <ScrollToTop />
          <Routes>
            {/* Public Marketing Pages */}
            <Route element={<PublicLayout />}>
              <Route path="/" element={<Home />} />
              <Route path="/about" element={<About />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/contact" element={<Contact />} />
            </Route>

            {/* Authentication Pages */}
            <Route element={<AuthLayout />}>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />
            </Route>

            {/* ADMIN Portal */}
            <Route
              path="/admin"
              element={
                <ProtectedRoute allowedRoles={['ADMIN']}>
                  <DashboardLayout title="Admin Console">
                    <Outlet />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/admin/dashboard" replace />} />
              <Route path="dashboard" element={<AdminDashboard />} />
              <Route path="users" element={<UserManagement />} />
              <Route path="ngo-verification" element={<NgoVerification />} />
              <Route path="donations" element={<AdminDonations />} />
              <Route path="donations/:id" element={<DonationDetails />} />
              <Route path="requests" element={<AdminRequests />} />
              <Route path="volunteers" element={<VolunteerManagement />} />
              <Route path="deliveries" element={<DeliveryManagement />} />
              <Route path="reports" element={<AdminReports />} />
            </Route>

            {/* DONOR Portal */}
            <Route
              path="/donor"
              element={
                <ProtectedRoute allowedRoles={['DONOR']}>
                  <DashboardLayout title="Donor Workspace">
                    <Outlet />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/donor/dashboard" replace />} />
              <Route path="dashboard" element={<DonorDashboard />} />
              <Route path="create-donation" element={<CreateDonation />} />
              <Route path="my-donations" element={<MyDonations />} />
              <Route path="donations/:id" element={<DonationDetails />} />
              <Route path="donations/:id/edit" element={<EditDonation />} />
            </Route>

            {/* NGO Portal */}
            <Route
              path="/ngo"
              element={
                <ProtectedRoute allowedRoles={['NGO']}>
                  <DashboardLayout title="NGO Distribution Hub">
                    <Outlet />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/ngo/dashboard" replace />} />
              <Route path="dashboard" element={<NgoDashboard />} />
              <Route path="browse-donations" element={<BrowseDonations />} />
              <Route path="donations/:id" element={<DonationDetails />} />
              <Route path="requests" element={<NgoRequests />} />
            </Route>

            {/* VOLUNTEER Portal */}
            <Route
              path="/volunteer"
              element={
                <ProtectedRoute allowedRoles={['VOLUNTEER']}>
                  <DashboardLayout title="Volunteer Delivery Hub">
                    <Outlet />
                  </DashboardLayout>
                </ProtectedRoute>
              }
            >
              <Route index element={<Navigate to="/volunteer/dashboard" replace />} />
              <Route path="dashboard" element={<VolunteerDashboard />} />
              <Route path="available-tasks" element={<AvailableTasks />} />
              <Route path="my-deliveries" element={<MyDeliveries />} />
              <Route path="deliveries/:id" element={<DeliveryDetails />} />
            </Route>

            {/* Catch-all */}
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </ToastProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}
