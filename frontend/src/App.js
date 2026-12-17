import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import './App.css';

// Auth pages
import Login from './pages/Login';
import Register from './pages/Register';
import ForgotPassword from './pages/ForgotPassword';

// Donor dashboard
import DonorDashboard from './dashboards/DonorDashboard';
import MyDonations from './dashboards/MyDonations';
import DonationRequests from './dashboards/DonationRequests';
import DonationHistory from './dashboards/DonationHistory';

// Recipient dashboard
import RecipientDashboard from './dashboards/RecipientDashboard';
import AvailableDonations from './dashboards/AvailableDonations';
import MyRequests from './dashboards/MyRequests';
import MyCollections from './dashboards/MyCollections';

// Admin dashboard
import AdminDashboard from './dashboards/AdminDashboard';
import UserManagement from './dashboards/UserManagement';
import OrganizationVerification from './dashboards/OrganizationVerification';
import DonationManagement from './dashboards/DonationManagement';
import Reports from './dashboards/Reports';

// Common components
import Header from './components/Header';
import Footer from './components/Footer';
import Sidebar from './components/Sidebar';

function App() {
  return (
    <Router>
      <div className="app">
        <ToastContainer />
        <Header />
        <div className="main-content">
          <Sidebar />
          <main className="content">
            <Routes>
              {/* Public Routes */}
              <Route path="/" element={<Navigate to="/login" replace />} />
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />
              <Route path="/forgot-password" element={<ForgotPassword />} />

              {/* Donor Routes */}
              <Route path="/donor" element={<ProtectedRoute role="donor"><DonorDashboard /></ProtectedRoute>} />
              <Route path="/donor/donations" element={<ProtectedRoute role="donor"><MyDonations /></ProtectedRoute>} />
              <Route path="/donor/requests" element={<ProtectedRoute role="donor"><DonationRequests /></ProtectedRoute>} />
              <Route path="/donor/history" element={<ProtectedRoute role="donor"><DonationHistory /></ProtectedRoute>} />

              {/* Recipient Routes */}
              <Route path="/recipient" element={<ProtectedRoute role="recipient"><RecipientDashboard /></ProtectedRoute>} />
              <Route path="/recipient/available" element={<ProtectedRoute role="recipient"><AvailableDonations /></ProtectedRoute>} />
              <Route path="/recipient/requests" element={<ProtectedRoute role="recipient"><MyRequests /></ProtectedRoute>} />
              <Route path="/recipient/collections" element={<ProtectedRoute role="recipient"><MyCollections /></ProtectedRoute>} />

              {/* Admin Routes */}
              <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
              <Route path="/admin/users" element={<ProtectedRoute role="admin"><UserManagement /></ProtectedRoute>} />
              <Route path="/admin/organizations" element={<ProtectedRoute role="admin"><OrganizationVerification /></ProtectedRoute>} />
              <Route path="/admin/donations" element={<ProtectedRoute role="admin"><DonationManagement /></ProtectedRoute>} />
              <Route path="/admin/reports" element={<ProtectedRoute role="admin"><Reports /></ProtectedRoute>} />

              {/* Catch-all */}
              <Route path="*" element={<div>Page Not Found</div>} />
            </Routes>
          </main>
        </div>
        <Footer />
      </div>
    </Router>
  );
}

// Protected Route Component
function ProtectedRoute({ children, role }) {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (role && userRole !== role) {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default App;