import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Car, Users, BarChart2, Clock,
  Plus, Trash2, Pencil, X, Save, Search,
  CheckCircle2, TrendingUp, Package,
  DollarSign, AlertTriangle
} from 'lucide-react';
import { useStore, STATUSES } from '../hooks/useStore';
import { getStatusClass, getStatusLabel } from '../utils/statusUtils';
import DashboardLayout from '../components/DashboardLayout';
import './ManagerDashboard.css';

const ROLES = ['Service Advisor', 'Receptionist', 'Security Guard', 'Technician'];
const EMPTY_STAFF = { name: '', role: 'Service Advisor', phone: '', email: '', status: 'Active' };

const NAV_ITEMS = [
  { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
  { id: 'queue', icon: Clock, label: 'Queue' },
  { id: 'vehicles', icon: Car, label: 'Vehicles' },
  { id: 'staff', icon: Users, label: 'Staff' },
  { id: 'inventory', icon: Package, label: 'Inventory' },
  { id: 'reports', icon: BarChart2, label: 'Reports' },
];

export default function ManagerDashboard() {
  const { vehicles, staff, inventory, updateVehicleStatus, addStaff, removeStaff, updateStaff } = useStore();

  const [activeNav, setActiveNav] = useState('overview');
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [staffForm, setStaffForm] = useState(EMPTY_STAFF);
  const [editStaffId, setEditStaffId] = useState(null);
  const [editStaffForm, setEditStaffForm] = useState({});
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  const today = new Date().toDateString();
  const todayVehicles = vehicles.filter(v => v.date === today);
  const allVehicles = vehicles;

  const calculateTotalWorkAmount = (vehicleList) =>
    vehicleList.reduce((total, v) => {
      const workAmount = (v.works || []).reduce((sum, w) => sum + ((w.partCost || 0) + (w.laborCost || 0)), 0);
      return total + workAmount;
    }, 0);

  const getTodayWorkAmount = () => calculateTotalWorkAmount(todayVehicles);
  const getMonthWorkAmount = () => {
    const cm = new Date().getMonth(), cy = new Date().getFullYear();
    return calculateTotalWorkAmount(vehicles.filter(v => {
      if (!v.date) return false;
      const d = new Date(v.date);
      return d.getMonth() === cm && d.getFullYear() === cy;
    }));
  };

  const advisors = staff.filter(s => s.role === 'Service Advisor');
  const activeAdvisors = advisors.filter(s => s.status === 'Active');
  const inService = allVehicles.filter(v => v.status === 'IN_SERVICE').length;
  const qcPending = allVehicles.filter(v => v.status === 'QC_PENDING').length;
  const delivered = allVehicles.filter(v => v.status === 'DELIVERED').length;
  const waitingAdv = allVehicles.filter(v => v.status === 'WAITING_FOR_ADVISOR').length;

  const filteredVehicles = allVehicles.filter(v => {
    const matchStatus = statusFilter === 'ALL' || v.status === statusFilter;
    const matchSearch = !search ||
      v.plate.toLowerCase().includes(search.toLowerCase()) ||
      v.makeModel.toLowerCase().includes(search.toLowerCase()) ||
      v.fullName.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  const handleAddStaff = () => {
    if (!staffForm.name.trim()) return;
    const email = staffForm.role === 'Service Advisor'
      ? `advisor@${staffForm.name.toLowerCase().replace(/\s+/g, '')}`
      : staffForm.email;
    addStaff({ id: Date.now(), ...staffForm, email, password: '123' });
    setStaffForm(EMPTY_STAFF);
    setShowAddStaff(false);
  };

  const startEditStaff = (s) => { setEditStaffId(s.id); setEditStaffForm({ ...s }); };
  const saveEditStaff = () => { updateStaff(editStaffId, editStaffForm); setEditStaffId(null); };

  const topbarExtra = (
    <div className="search-wrap">
      <Search size={15} className="search-icon" />
      <input className="search-input" placeholder="Search vehicles, clients..."
        value={search} onChange={e => setSearch(e.target.value)} />
    </div>
  );

  return (
    <DashboardLayout
      role="Manager"
      subtitle="Service Excellence"
      navItems={NAV_ITEMS}
      activeNav={activeNav}
      onNavChange={setActiveNav}
      topbarTitle={{ overview: 'Overview', queue: 'Service Queue', vehicles: 'Vehicle Monitor', staff: 'Staff Management', inventory: 'Inventory', reports: 'Reports' }[activeNav]}
      topbarExtra={topbarExtra}
    >
      {/* ══ OVERVIEW ══ */}
      {activeNav === 'overview' && (
        <div className="mgr-overview">
          <div className="stat-grid">
            {[
              { label: "Today's Check-ins", value: todayVehicles.length, icon: Car, cls: 'accent' },
              { label: 'In Service', value: inService, icon: Clock, cls: 'purple' },
              { label: 'QC Pending', value: qcPending, icon: AlertTriangle, cls: 'warning' },
              { label: 'Delivered Today', value: delivered, icon: CheckCircle2, cls: 'success' },
              { label: 'Active Advisors', value: activeAdvisors.length, icon: Users, cls: 'teal' },
              { label: 'Waiting for Advisor', value: waitingAdv, icon: Clock, cls: 'danger' },
              { label: "Today's Revenue", value: `₹${getTodayWorkAmount().toLocaleString()}`, icon: DollarSign, cls: 'accent' },
              { label: "Monthly Revenue", value: `₹${getMonthWorkAmount().toLocaleString()}`, icon: TrendingUp, cls: 'success' },
            ].map((s, i) => (
              <motion.div key={s.label} className={`stat-card ${s.cls}`}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <div className={`stat-icon ${s.cls}`}><s.icon size={22} /></div>
                <div>
                  <div className="stat-value">{s.value}</div>
                  <div className="stat-label">{s.label}</div>
                </div>
              </motion.div>
            ))}
          </div>

          <div className="grid-2">
            <motion.div className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <h3 className="section-title">Recent Activity</h3>
              {allVehicles.length === 0 ? (
                <div className="empty-state"><div className="empty-state-icon"><Car size={24} /></div><div className="empty-state-text">No vehicles yet</div></div>
              ) : allVehicles.slice(0, 8).map((v) => (
                <div key={v.id} className="mgr-activity-row">
                  <span className="mgr-activity-plate">{v.plate}</span>
                  <span className="mgr-activity-model">{v.makeModel}</span>
                  <span className={`status-badge ${getStatusClass(v.status)}`}>{getStatusLabel(v.status)}</span>
                  <span className="mgr-activity-time">{v.time}</span>
                </div>
              ))}
            </motion.div>

            <motion.div className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
              <h3 className="section-title">Advisor Workload</h3>
              {advisors.length === 0 ? (
                <div className="empty-state"><div className="empty-state-icon"><Users size={24} /></div><div className="empty-state-text">No advisors added yet</div></div>
              ) : advisors.map(a => {
                const assigned = allVehicles.filter(v => v.assignedAdvisor === a.name && v.status !== 'DELIVERED').length;
                return (
                  <div key={a.id} className="mgr-advisor-row">
                    <div className="mgr-advisor-avatar">{a.name.charAt(0)}</div>
                    <div className="mgr-advisor-info">
                      <div className="mgr-advisor-name">{a.name}</div>
                      <div className="mgr-advisor-role">{a.role}</div>
                    </div>
                    <div className="mgr-advisor-load">
                      <span className={`mgr-dot ${a.status === 'Active' ? 'green' : 'gray'}`} />
                      {assigned} vehicles
                    </div>
                  </div>
                );
              })}
            </motion.div>
          </div>
        </div>
      )}

      {/* ══ QUEUE ══ */}
      {activeNav === 'queue' && (
        <div>
          <div className="section-header">
            <div><h2 className="section-title">Service Queue</h2><p className="section-subtitle">Vehicles waiting or in progress</p></div>
          </div>
          <div className="table-wrap">
            <div className="table-header mgr-queue-header">
              <span>Vehicle</span><span>Customer</span><span>Status</span><span>Advisor</span><span>Time</span><span>Change Status</span>
            </div>
            {allVehicles.filter(v => v.status !== 'DELIVERED').length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon"><Car size={24} /></div><div className="empty-state-text">No vehicles in queue</div></div>
            ) : allVehicles.filter(v => v.status !== 'DELIVERED').map((v, i) => (
              <motion.div key={v.id} className="table-row mgr-queue-row"
                initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}>
                <div>
                  <div className="mgr-table-plate">{v.plate}</div>
                  <div className="mgr-table-model">{v.makeModel}</div>
                </div>
                <span>{v.fullName}</span>
                <span className={`status-badge ${getStatusClass(v.status)}`}>{getStatusLabel(v.status)}</span>
                <span>{v.assignedAdvisor || <span className="mgr-unassigned">Unassigned</span>}</span>
                <span className="mgr-time-text">{v.time}</span>
                <select className="form-select mgr-status-select" value={v.status}
                  onChange={e => updateVehicleStatus(v.id, e.target.value)}>
                  {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                </select>
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* ══ VEHICLES ══ */}
      {activeNav === 'vehicles' && (
        <div>
          <div className="section-header">
            <div><h2 className="section-title">Global Vehicle Monitor</h2><p className="section-subtitle">All vehicles — all time</p></div>
            <select className="form-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
              <option value="ALL">All Statuses</option>
              {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
            </select>
          </div>
          <div className="table-wrap">
            <div className="table-header mgr-vehicles-header">
              <span>Vehicle</span><span>Customer</span><span>Status</span><span>Advisor</span><span>Date</span><span>Complaint</span><span>Update</span>
            </div>
            {filteredVehicles.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon"><Car size={24} /></div><div className="empty-state-text">No vehicles found</div></div>
            ) : filteredVehicles.map((v, i) => (
              <motion.div key={v.id} className="table-row mgr-vehicles-row"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}
                onClick={() => setSelectedVehicle(v)}>
                <div>
                  <div className="mgr-table-plate">{v.plate}</div>
                  <div className="mgr-table-model">{v.makeModel}</div>
                </div>
                <div>
                  <div>{v.fullName}</div>
                  {v.phone && <div className="mgr-sub-text">{v.phone}</div>}
                </div>
                <span className={`status-badge ${getStatusClass(v.status)}`}>{getStatusLabel(v.status)}</span>
                <span>{v.assignedAdvisor || <span className="mgr-unassigned">—</span>}</span>
                <span className="mgr-time-text">{v.date}</span>
                <span className="mgr-complaint-text">{v.complaint || '—'}</span>
                <div onClick={e => e.stopPropagation()}>
                  <select className="form-select mgr-status-select" value={v.status}
                    onChange={e => updateVehicleStatus(v.id, e.target.value)}>
                    {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                  </select>
                </div>
              </motion.div>
            ))}
          </div>

          {/* Vehicle Details Modal */}
          <AnimatePresence>
            {selectedVehicle && (
              <motion.div className="modal-overlay" onClick={() => setSelectedVehicle(null)}
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
                <motion.div className="modal-card mgr-modal" onClick={e => e.stopPropagation()}
                  initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}>
                  <div className="modal-header">
                    <div>
                      <h3 className="modal-title">{selectedVehicle.plate} — {selectedVehicle.makeModel}</h3>
                      <p className="section-subtitle">Customer: {selectedVehicle.fullName}</p>
                    </div>
                    <button className="modal-close" onClick={() => setSelectedVehicle(null)}><X size={18} /></button>
                  </div>

                  <div className="mgr-modal-body">
                    <div className="mgr-info-grid">
                      {[
                        { label: 'Registration', value: selectedVehicle.plate },
                        { label: 'Model', value: selectedVehicle.makeModel },
                        { label: 'Advisor', value: selectedVehicle.assignedAdvisor || 'Unassigned' },
                        { label: 'Check-in', value: `${selectedVehicle.date} ${selectedVehicle.time}` },
                      ].map(item => (
                        <div key={item.label} className="mgr-info-item">
                          <span className="mgr-info-label">{item.label}</span>
                          <span className="mgr-info-value">{item.value}</span>
                        </div>
                      ))}
                    </div>

                    <div className="mgr-modal-status">
                      <span className="mgr-info-label">Status</span>
                      <span className={`status-badge ${getStatusClass(selectedVehicle.status)}`}>{getStatusLabel(selectedVehicle.status)}</span>
                    </div>

                    {selectedVehicle.complaint && (
                      <div className="mgr-modal-section">
                        <span className="mgr-info-label">Complaint</span>
                        <p className="mgr-info-value">{selectedVehicle.complaint}</p>
                      </div>
                    )}

                    {selectedVehicle.works && selectedVehicle.works.length > 0 && (
                      <div className="mgr-modal-section">
                        <h4 className="section-title" style={{ fontSize: 14, marginBottom: 12 }}>Work Performed</h4>
                        {selectedVehicle.works.map((w, idx) => (
                          <div key={idx} className="mgr-work-item">
                            <div className="mgr-work-header">
                              <span className="mgr-work-service">{w.serviceName}</span>
                              <span className="mgr-work-total">₹{(w.partCost || 0) + (w.laborCost || 0)}</span>
                            </div>
                            {w.partName && <div className="mgr-work-detail">Part: {w.partName} x{w.quantity} — ₹{w.partCost}</div>}
                            <div className="mgr-work-detail">Labor: ₹{w.laborCost}</div>
                          </div>
                        ))}
                        <div className="mgr-work-summary">
                          <span>Total</span>
                          <span className="mgr-work-total-amount">₹{selectedVehicle.works.reduce((s, w) => s + (w.partCost || 0) + (w.laborCost || 0), 0)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* ══ STAFF ══ */}
      {activeNav === 'staff' && (
        <div>
          <div className="section-header">
            <div><h2 className="section-title">Staff Management</h2><p className="section-subtitle">Manage team members</p></div>
            <button className="btn-primary" onClick={() => setShowAddStaff(true)}><Plus size={16} /> Add Staff</button>
          </div>

          <AnimatePresence>
            {showAddStaff && (
              <motion.div className="section-card mgr-add-form" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                <div className="mgr-add-form-header">
                  <span>New Staff Member</span>
                  <button className="modal-close" onClick={() => setShowAddStaff(false)}><X size={16} /></button>
                </div>
                <div className="grid-2">
                  <div className="form-field"><label className="form-label">Full Name</label>
                    <input className="form-input" value={staffForm.name} onChange={e => setStaffForm({ ...staffForm, name: e.target.value })} placeholder="John Smith" /></div>
                  <div className="form-field"><label className="form-label">Role</label>
                    <select className="form-select" value={staffForm.role} onChange={e => setStaffForm({ ...staffForm, role: e.target.value })}>
                      {ROLES.map(r => <option key={r}>{r}</option>)}</select></div>
                  <div className="form-field"><label className="form-label">Phone</label>
                    <input className="form-input" value={staffForm.phone} onChange={e => setStaffForm({ ...staffForm, phone: e.target.value })} placeholder="+91 98765 43210" /></div>
                  <div className="form-field"><label className="form-label">Email</label>
                    <input className="form-input" value={staffForm.email} onChange={e => setStaffForm({ ...staffForm, email: e.target.value })} placeholder="staff@work" /></div>
                </div>
                <button className="btn-primary" style={{ marginTop: 12 }} onClick={handleAddStaff}><CheckCircle2 size={15} /> Add Member</button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="table-wrap" style={{ marginTop: 16 }}>
            <div className="table-header mgr-staff-header">
              <span>Name</span><span>Role</span><span>Phone</span><span>Email</span><span>Status</span><span>Actions</span>
            </div>
            {staff.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon"><Users size={24} /></div><div className="empty-state-text">No staff added yet</div></div>
            ) : staff.map((s, i) => (
              <motion.div key={s.id} className="table-row mgr-staff-row"
                initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.03 }}>
                {editStaffId === s.id ? (
                  <>
                    <input className="form-input mgr-inline-input" value={editStaffForm.name} onChange={e => setEditStaffForm({ ...editStaffForm, name: e.target.value })} />
                    <select className="form-select mgr-inline-input" value={editStaffForm.role} onChange={e => setEditStaffForm({ ...editStaffForm, role: e.target.value })}>
                      {ROLES.map(r => <option key={r}>{r}</option>)}</select>
                    <input className="form-input mgr-inline-input" value={editStaffForm.phone} onChange={e => setEditStaffForm({ ...editStaffForm, phone: e.target.value })} />
                    <input className="form-input mgr-inline-input" value={editStaffForm.email} onChange={e => setEditStaffForm({ ...editStaffForm, email: e.target.value })} />
                    <select className="form-select mgr-inline-input" value={editStaffForm.status} onChange={e => setEditStaffForm({ ...editStaffForm, status: e.target.value })}>
                      <option>Active</option><option>Inactive</option></select>
                    <div className="mgr-actions">
                      <button className="btn-icon" onClick={saveEditStaff}><Save size={14} /></button>
                      <button className="btn-icon" onClick={() => setEditStaffId(null)}><X size={14} /></button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="mgr-staff-name-cell">
                      <div className="mgr-staff-avatar">{s.name.charAt(0)}</div>
                      <span>{s.name}</span>
                    </div>
                    <span>{s.role}</span>
                    <span className="mgr-sub-text">{s.phone || '—'}</span>
                    <span className="mgr-sub-text">{s.email || '—'}</span>
                    <span className={`mgr-status-dot-label ${s.status === 'Active' ? 'active' : 'inactive'}`}>{s.status}</span>
                    <div className="mgr-actions">
                      <button className="btn-icon" onClick={() => startEditStaff(s)}><Pencil size={14} /></button>
                      <button className="btn-icon" style={{ color: '#f87171' }} onClick={() => removeStaff(s.id)}><Trash2 size={14} /></button>
                    </div>
                  </>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      )}

      {/* ══ INVENTORY ══ */}
      {activeNav === 'inventory' && (
        <div>
          <div className="section-header">
            <div><h2 className="section-title">Inventory Management</h2><p className="section-subtitle">Parts and supplies stock</p></div>
          </div>
          <div className="table-wrap">
            <div className="table-header mgr-inv-header">
              <span>Part ID</span><span>Name</span><span>Category</span><span>Cost</span><span>Stock</span><span>Min</span><span>Status</span>
            </div>
            {inventory.map((item, i) => {
              const isLow = item.stock <= item.minStock;
              return (
                <motion.div key={item.id} className="table-row mgr-inv-row"
                  initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: i * 0.02 }}>
                  <span className="mgr-part-id">{item.id}</span>
                  <span className="mgr-part-name">{item.name}</span>
                  <span className="mgr-sub-text">{item.category}</span>
                  <span>₹{item.cost}</span>
                  <span style={{ fontWeight: 700 }}>{item.stock}</span>
                  <span className="mgr-sub-text">{item.minStock}</span>
                  <span className={`status-badge ${isLow ? 'qc-pending' : 'ready'}`}>{isLow ? 'Low Stock' : 'In Stock'}</span>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}

      {/* ══ REPORTS ══ */}
      {activeNav === 'reports' && (
        <div>
          <h2 className="section-title" style={{ marginBottom: 20 }}>Reports & Analytics</h2>
          <div className="grid-3 mgr-report-grid">
            <motion.div className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
              <h4 className="section-title" style={{ fontSize: 14, marginBottom: 16 }}>Status Breakdown</h4>
              {STATUSES.map(s => {
                const count = allVehicles.filter(v => v.status === s).length;
                const pct = allVehicles.length ? Math.round((count / allVehicles.length) * 100) : 0;
                return (
                  <div key={s} className="mgr-report-row">
                    <span className="mgr-report-label">{s.replace(/_/g, ' ')}</span>
                    <div className="mgr-report-bar-wrap">
                      <motion.div className="mgr-report-bar" initial={{ width: 0 }} animate={{ width: `${pct}%` }} transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}>
                        <div className={`mgr-bar-fill ${getStatusClass(s)}`} />
                      </motion.div>
                    </div>
                    <span className="mgr-report-count">{count}</span>
                  </div>
                );
              })}
            </motion.div>

            <motion.div className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <h4 className="section-title" style={{ fontSize: 14, marginBottom: 16 }}>Advisor Performance</h4>
              {advisors.length === 0 ? (
                <div className="empty-state"><div className="empty-state-icon"><Users size={24} /></div><div className="empty-state-text">No advisors yet</div></div>
              ) : advisors.map(a => {
                const total = allVehicles.filter(v => v.assignedAdvisor === a.name).length;
                const completed = allVehicles.filter(v => v.assignedAdvisor === a.name && v.status === 'DELIVERED').length;
                return (
                  <div key={a.id} className="mgr-advisor-row">
                    <div className="mgr-advisor-avatar">{a.name.charAt(0)}</div>
                    <div className="mgr-advisor-info">
                      <div className="mgr-advisor-name">{a.name}</div>
                      <div className="mgr-advisor-role">{a.role}</div>
                    </div>
                    <div className="mgr-advisor-stats">
                      <span>{total} assigned</span>
                      <span className="mgr-green-text">{completed} done</span>
                    </div>
                  </div>
                );
              })}
            </motion.div>

            <motion.div className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
              <h4 className="section-title" style={{ fontSize: 14, marginBottom: 16 }}>Today's Summary</h4>
              {[
                { label: "Total Check-ins", value: todayVehicles.length },
                { label: "Currently on Site", value: todayVehicles.filter(v => v.status !== 'DELIVERED').length },
                { label: "Delivered Today", value: todayVehicles.filter(v => v.status === 'DELIVERED').length },
                { label: "Waiting for Advisor", value: todayVehicles.filter(v => v.status === 'WAITING_FOR_ADVISOR').length },
                { label: "In Service", value: todayVehicles.filter(v => v.status === 'IN_SERVICE').length },
              ].map(r => (
                <div key={r.label} className="mgr-summary-row">
                  <span>{r.label}</span>
                  <span className="mgr-summary-value">{r.value}</span>
                </div>
              ))}
            </motion.div>
          </div>
        </div>
      )}
    </DashboardLayout>
  );
}
