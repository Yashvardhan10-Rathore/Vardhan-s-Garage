import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Login from './pages/Login';
import SecurityDashboard from './pages/SecurityDashboard';
import ManagerDashboard from './pages/ManagerDashboard';
import ReceptionDashboard from './pages/ReceptionDashboard';
import AdvisorDashboard from './pages/AdvisorDashboard';
import AdminDashboard from './pages/AdminDashboard';
import CustomerDashboard from './pages/CustomerDashboard';
import VehicleCheckIn from './pages/VehicleCheckIn';
import AdvisorAssignment from './pages/AdvisorAssignment';
import ServiceStatus from './pages/ServiceStatus';
import Reports from './pages/Reports';

import './index.css';

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" />} />
        <Route path="/login" element={<Login />} />
        <Route path="/security" element={<SecurityDashboard />} />
        <Route path="/manager"  element={<ManagerDashboard />} />
        <Route path="/reception" element={<ReceptionDashboard />} />
        <Route path="/advisor"  element={<AdvisorDashboard />} />
        <Route path="/admin" element={<AdminDashboard />} />
        <Route path="/customer" element={<CustomerDashboard />} />
        <Route path="/check-in" element={<VehicleCheckIn />} />
        <Route path="/assign-advisor" element={<AdvisorAssignment />} />
        <Route path="/service-status" element={<ServiceStatus />} />
        <Route path="/reports" element={<Reports />} />
      </Routes>
    </Router>
  );
}

export default App;
