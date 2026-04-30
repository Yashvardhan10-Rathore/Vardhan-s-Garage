import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  BarChart3, Car, Users, Package, Settings, Activity,
  DollarSign, Wrench, CheckCircle2, AlertCircle,
  RefreshCw, Shield
} from 'lucide-react';
import { useStore, STATUSES } from '../hooks/useStore';
import { getStatusClass, getStatusLabel } from '../utils/statusUtils';
import DashboardLayout from '../components/DashboardLayout';
import './AdminDashboard.css';

const NAV = [
  { id: 'overview', icon: BarChart3, label: 'Overview' },
  { id: 'vehicles', icon: Car, label: 'Vehicles' },
  { id: 'staff', icon: Users, label: 'Staff' },
  { id: 'inventory', icon: Package, label: 'Inventory' },
  { id: 'settings', icon: Settings, label: 'Settings' },
];

export default function AdminDashboard() {
  const navigate = useNavigate();
  const { vehicles, staff, inventory, services } = useStore();
  const [activeNav, setActiveNav] = useState('overview');

  const handleLogout = () => navigate('/login');

  const totalRevenue = vehicles.reduce((sum, v) =>
    sum + (v.works || []).reduce((s, w) => s + (w.partCost || 0) + (w.laborCost || 0), 0), 0);
  const delivered = vehicles.filter(v => v.status === 'DELIVERED').length;
  const inService = vehicles.filter(v => v.status === 'IN_SERVICE').length;
  const advisors = staff.filter(s => s.role === 'Service Advisor');
  const activeAdvisors = advisors.filter(a => a.status === 'Active').length;
  const lowStockItems = inventory.filter(p => p.stock <= (p.minStock || 5));

  const statusCounts = STATUSES.reduce((acc, s) => {
    acc[s] = vehicles.filter(v => v.status === s).length;
    return acc;
  }, {});

  const maxStatusCount = Math.max(...Object.values(statusCounts), 1);

  return (
    <DashboardLayout
      role="Admin"
      subtitle="System Administration"
      navItems={NAV}
      activeNav={activeNav}
      onNavChange={setActiveNav}
      topbarTitle={{ overview: 'System Overview', vehicles: 'All Vehicles', staff: 'Staff Directory', inventory: 'Inventory', settings: 'Settings' }[activeNav]}
      onLogout={handleLogout}
    >
      {/* ══ OVERVIEW ══ */}
      {activeNav === 'overview' && (
        <>
          <div className="stat-grid">
            {[
              { label: 'Total Vehicles', value: vehicles.length, icon: Car, cls: 'accent' },
              { label: 'In Service', value: inService, icon: Wrench, cls: 'purple' },
              { label: 'Delivered', value: delivered, icon: CheckCircle2, cls: 'success' },
              { label: 'Revenue', value: `₹${totalRevenue.toLocaleString()}`, icon: DollarSign, cls: 'teal' },
              { label: 'Active Advisors', value: `${activeAdvisors}/${advisors.length}`, icon: Users, cls: 'accent' },
              { label: 'Low Stock', value: lowStockItems.length, icon: AlertCircle, cls: 'warning' },
            ].map((s, i) => (
              <motion.div key={s.label} className={`stat-card ${s.cls}`}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <div className={`stat-icon ${s.cls}`}><s.icon size={20} /></div>
                <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
              </motion.div>
            ))}
          </div>

          <div className="grid-2">
            <motion.div className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <h3 className="section-title">Vehicle Status Distribution</h3>
              <div className="admin-status-chart">
                {STATUSES.map(status => (
                  <div key={status} className="admin-chart-row">
                    <div className="admin-chart-label">{status.replace(/_/g, ' ')}</div>
                    <div className="admin-chart-bar-wrap">
                      <motion.div className={`admin-chart-bar ${getStatusClass(status)}`}
                        initial={{ width: 0 }} animate={{ width: `${(statusCounts[status] / maxStatusCount) * 100}%` }}
                        transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }} />
                    </div>
                    <div className="admin-chart-count">{statusCounts[status]}</div>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.25 }}>
              <h3 className="section-title">Advisor Performance</h3>
              {advisors.length === 0 ? (
                <div className="empty-state"><div className="empty-state-text">No advisors</div></div>
              ) : (
                <div className="admin-advisor-list">
                  {advisors.map(a => {
                    const active = vehicles.filter(v => v.assignedAdvisor === a.name && v.status !== 'DELIVERED').length;
                    const done = vehicles.filter(v => v.assignedAdvisor === a.name && v.status === 'DELIVERED').length;
                    const rev = vehicles.filter(v => v.assignedAdvisor === a.name)
                      .reduce((s, v) => s + (v.works || []).reduce((ss, w) => ss + (w.partCost || 0) + (w.laborCost || 0), 0), 0);
                    return (
                      <div key={a.id} className="admin-advisor-row">
                        <div className="admin-advisor-avatar">{a.name.charAt(0)}</div>
                        <div className="admin-advisor-info">
                          <div className="admin-advisor-name">{a.name}</div>
                          <div className="admin-advisor-meta">{active} active · {done} delivered · ₹{rev.toLocaleString()}</div>
                        </div>
                        <span className={`admin-advisor-status ${a.status === 'Active' ? 'active' : 'inactive'}`}>{a.status}</span>
                      </div>
                    );
                  })}
                </div>
              )}
            </motion.div>
          </div>

          {lowStockItems.length > 0 && (
            <motion.div className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <h3 className="section-title"><AlertCircle size={16} style={{ color: '#f97316' }} /> Low Stock Alerts</h3>
              <div className="admin-low-stock">
                {lowStockItems.map(p => (
                  <div key={p.id} className="admin-low-stock-item">
                    <div><div className="admin-ls-name">{p.name}</div><div className="admin-ls-cat">{p.category}</div></div>
                    <div className="admin-ls-stock"><span className="admin-ls-count">{p.stock}</span> / {p.minStock || 5} min</div>
                  </div>
                ))}
              </div>
            </motion.div>
          )}
        </>
      )}

      {/* ══ VEHICLES ══ */}
      {activeNav === 'vehicles' && (
        <motion.div className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {vehicles.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon"><Car size={28} /></div><div className="empty-state-title">No vehicles</div></div>
          ) : (
            <div className="table-wrap">
              <div className="table-header admin-veh-header">
                <span>Plate</span><span>Make/Model</span><span>Customer</span><span>Advisor</span><span>Status</span>
              </div>
              {vehicles.map((v, i) => (
                <motion.div key={v.id} className="table-row admin-veh-row"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}>
                  <span className="admin-veh-plate">{v.plate}</span>
                  <span>{v.makeModel}</span>
                  <span>{v.fullName}</span>
                  <span>{v.assignedAdvisor || '—'}</span>
                  <span className={`status-badge ${getStatusClass(v.status)}`}>{getStatusLabel(v.status)}</span>
                </motion.div>
              ))}
            </div>
          )}
        </motion.div>
      )}

      {/* ══ STAFF ══ */}
      {activeNav === 'staff' && (
        <motion.div className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          {staff.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon"><Users size={28} /></div><div className="empty-state-title">No staff</div></div>
          ) : (
            <div className="table-wrap">
              <div className="table-header admin-staff-header">
                <span>Name</span><span>Role</span><span>Email</span><span>Active Vehicles</span><span>Status</span>
              </div>
              {staff.map((s, i) => {
                const active = vehicles.filter(v => v.assignedAdvisor === s.name && v.status !== 'DELIVERED').length;
                return (
                  <motion.div key={s.id} className="table-row admin-staff-row"
                    initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                    <span className="admin-staff-name">{s.name}</span>
                    <span>{s.role}</span>
                    <span className="admin-staff-email">{s.email || '—'}</span>
                    <span>{active}</span>
                    <span className={`admin-advisor-status ${s.status === 'Active' ? 'active' : 'inactive'}`}>{s.status}</span>
                  </motion.div>
                );
              })}
            </div>
          )}
        </motion.div>
      )}

      {/* ══ INVENTORY ══ */}
      {activeNav === 'inventory' && (
        <motion.div className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <div className="table-wrap">
            <div className="table-header admin-inv-header">
              <span>Part</span><span>Category</span><span>Cost</span><span>Stock</span><span>Status</span>
            </div>
            {inventory.map((p, i) => {
              const isLow = p.stock <= (p.minStock || 5);
              return (
                <motion.div key={p.id} className={`table-row admin-inv-row ${isLow ? 'low-stock' : ''}`}
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}>
                  <span>{p.name}</span>
                  <span className="admin-inv-cat">{p.category}</span>
                  <span>₹{p.cost}</span>
                  <span className={isLow ? 'admin-low' : ''}>{p.stock}</span>
                  <span>{isLow ? <span className="status-badge warning">Low Stock</span> : <span className="status-badge success">In Stock</span>}</span>
                </motion.div>
              );
            })}
          </div>
        </motion.div>
      )}

      {/* ══ SETTINGS ══ */}
      {activeNav === 'settings' && (
        <div className="grid-2">
          <motion.div className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h3 className="section-title"><Shield size={16} /> System Info</h3>
            <div className="admin-settings-list">
              <div className="admin-setting-row"><span>Application</span><span>Vardhan's Garage v2.0</span></div>
              <div className="admin-setting-row"><span>Frontend</span><span>React + Vite</span></div>
              <div className="admin-setting-row"><span>Backend</span><span>Express + MongoDB</span></div>
              <div className="admin-setting-row"><span>Total Vehicles</span><span>{vehicles.length}</span></div>
              <div className="admin-setting-row"><span>Total Staff</span><span>{staff.length}</span></div>
              <div className="admin-setting-row"><span>Inventory Items</span><span>{inventory.length}</span></div>
              <div className="admin-setting-row"><span>Services</span><span>{services.length}</span></div>
            </div>
          </motion.div>

          <motion.div className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            <h3 className="section-title"><Activity size={16} /> Quick Actions</h3>
            <div className="admin-actions">
              <button className="btn-secondary admin-action-btn" onClick={() => { localStorage.clear(); window.location.reload(); }}>
                <RefreshCw size={16} /> Reset All Data
              </button>
              <button className="btn-secondary admin-action-btn" onClick={() => setActiveNav('vehicles')}>
                <Car size={16} /> View Vehicles
              </button>
              <button className="btn-secondary admin-action-btn" onClick={() => setActiveNav('staff')}>
                <Users size={16} /> Manage Staff
              </button>
              <button className="btn-secondary admin-action-btn" onClick={() => setActiveNav('inventory')}>
                <Package size={16} /> View Inventory
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </DashboardLayout>
  );
}
