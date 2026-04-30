import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CarFront, LogOut, LayoutDashboard, Car, Users,
  BarChart2, Plus, Trash2, Pencil, X, Save,
  ChevronDown, Search, CheckCircle2, Clock
} from 'lucide-react';
import { useStore, STATUSES, STATUS_COLORS } from '../hooks/useStore';
import './ManagerDashboard.css';

const ROLES = ['Service Advisor', 'Receptionist', 'Security Guard', 'Technician'];

const EMPTY_STAFF = { name: '', role: 'Service Advisor', phone: '', email: '', status: 'Active' };

export default function ManagerDashboard() {
  const navigate = useNavigate();
  const { vehicles, staff, inventory, updateVehicle, updateVehicleStatus, addStaff, removeStaff, updateStaff, updateInventory } = useStore();

  const [activeNav, setActiveNav]     = useState('overview');
  const [search, setSearch]           = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  // Staff state
  const [showAddStaff, setShowAddStaff] = useState(false);
  const [staffForm, setStaffForm]       = useState(EMPTY_STAFF);
  const [editStaffId, setEditStaffId]   = useState(null);
  const [editStaffForm, setEditStaffForm] = useState({});

  // Vehicle details modal
  const [selectedVehicle, setSelectedVehicle] = useState(null);

  // Vehicle status change
  const [statusDropdown, setStatusDropdown] = useState(null);

  const today = new Date().toDateString();
  const todayVehicles = vehicles.filter(v => v.date === today);
  const allVehicles   = vehicles;

  // Calculate work amounts
  const calculateTotalWorkAmount = (vehicleList) => {
    return vehicleList.reduce((total, v) => {
      const workAmount = (v.works || []).reduce((sum, w) => sum + ((w.partCost || 0) + (w.laborCost || 0)), 0);
      return total + workAmount;
    }, 0);
  };

  const getTodayWorkAmount = () => {
    const today = new Date().toDateString();
    const todayVehicles = vehicles.filter(v => v.date === today);
    return calculateTotalWorkAmount(todayVehicles);
  };
  
  const getMonthWorkAmount = () => {
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    const monthVehicles = vehicles.filter(v => {
      if (!v.date) return false;
      const vDate = new Date(v.date);
      return vDate.getMonth() === currentMonth && vDate.getFullYear() === currentYear;
    });
    return calculateTotalWorkAmount(monthVehicles);
  };

  const advisors      = staff.filter(s => s.role === 'Service Advisor');
  const receptionists = staff.filter(s => s.role === 'Receptionist');
  const activeAdvisors = advisors.filter(s => s.status === 'Active');

  const inService   = allVehicles.filter(v => v.status === 'IN_SERVICE').length;
  const qcPending   = allVehicles.filter(v => v.status === 'QC_PENDING').length;
  const delivered   = allVehicles.filter(v => v.status === 'DELIVERED').length;
  const waitingAdv  = allVehicles.filter(v => v.status === 'WAITING_FOR_ADVISOR').length;

  // Filtered vehicles for monitor
  const filteredVehicles = allVehicles.filter(v => {
    const matchStatus = statusFilter === 'ALL' || v.status === statusFilter;
    const matchSearch = !search ||
      v.plate.toLowerCase().includes(search.toLowerCase()) ||
      v.makeModel.toLowerCase().includes(search.toLowerCase()) ||
      v.fullName.toLowerCase().includes(search.toLowerCase());
    return matchStatus && matchSearch;
  });

  // ── Staff handlers ──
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
  const saveEditStaff  = () => { updateStaff(editStaffId, editStaffForm); setEditStaffId(null); };

  // ── Assign advisor to vehicle ──
  const assignAdvisor = (vehicleId, advisorName) => {
    const vehicle = vehicles.find(v => v.id === vehicleId);
    updateVehicle(vehicleId, {
      assignedAdvisor: advisorName,
      status: 'ADVISOR_ASSIGNED',
      statusHistory: [
        ...(vehicle?.statusHistory || []),
        { status: 'ADVISOR_ASSIGNED', time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]
    });
  };

  return (
    <div className="mgr-layout">
      {/* ── Sidebar ── */}
      <aside className="mgr-sidebar">
        <div className="mgr-brand">
          <div className="mgr-brand-icon"><CarFront size={20} /></div>
          <div>
            <div className="mgr-brand-name">Vardhan's Garage</div>
            <div className="mgr-brand-sub">Service Excellence</div>
          </div>
        </div>

        <nav className="mgr-nav">
          {[
            { id: 'overview', icon: LayoutDashboard, label: 'Overview' },
            { id: 'queue',    icon: Clock,           label: 'Queue' },
            { id: 'vehicles', icon: Car,             label: 'Vehicles' },
            { id: 'staff',    icon: Users,           label: 'Staff' },
            { id: 'inventory', icon: BarChart2,      label: 'Inventory' },
            { id: 'reports',  icon: BarChart2,       label: 'Reports' },
          ].map(({ id, icon: Icon, label }) => (
            <div key={id} className={`mgr-nav-item ${activeNav === id ? 'active' : ''}`}
              onClick={() => setActiveNav(id)}>
              <Icon size={18} /> {label}
            </div>
          ))}
        </nav>

        <div className="mgr-sidebar-footer">
          <div className="mgr-role-badge">Role: Manager</div>
          <button className="mgr-logout-btn" onClick={() => navigate('/login')}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="mgr-main">

        {/* Top bar */}
        <div className="mgr-topbar">
          <div className="mgr-topbar-title">
            {{ overview: 'Overview', queue: 'Service Queue', vehicles: 'Vehicle Monitor',
               staff: 'Staff Management', reports: 'Reports' }[activeNav]}
          </div>
          <div className="mgr-search-wrap">
            <Search size={15} className="mgr-search-icon" />
            <input className="mgr-search" placeholder="Search vehicles, clients..."
              value={search} onChange={e => setSearch(e.target.value)} />
          </div>
        </div>

        {/* ══ OVERVIEW ══ */}
        {activeNav === 'overview' && (
          <div className="mgr-overview">
            <div className="mgr-stat-grid">
              {[
                { label: "Today's Check-ins", value: todayVehicles.length, color: 'blue' },
                { label: 'In Service',         value: inService,           color: 'purple' },
                { label: 'QC Pending',         value: qcPending,           color: 'orange' },
                { label: 'Delivered Today',    value: delivered,           color: 'green' },
                { label: 'Active Advisors',    value: activeAdvisors.length, color: 'teal' },
                { label: 'Waiting for Advisor',value: waitingAdv,          color: 'red' },
                { label: "Today's Work Amount", value: `₹${getTodayWorkAmount().toLocaleString()}`, color: 'gold' },
                { label: "This Month's Work Amount", value: `₹${getMonthWorkAmount().toLocaleString()}`, color: 'silver' },
              ].map(s => (
                <div key={s.label} className={`mgr-stat-card ${s.color}`}>
                  <div className="mgr-stat-value">{s.value}</div>
                  <div className="mgr-stat-label">{s.label}</div>
                </div>
              ))}
            </div>

            {/* Recent activity */}
            <div className="mgr-overview-grid">
              <div className="mgr-card">
                <div className="mgr-card-title">Recent Vehicle Activity</div>
                {allVehicles.length === 0
                  ? <div className="mgr-empty"><Car size={28}/><p>No vehicles yet</p></div>
                  : allVehicles.slice(0, 8).map(v => (
                    <div key={v.id} className="mgr-activity-row">
                      <div className="mgr-activity-plate">{v.plate}</div>
                      <div className="mgr-activity-model">{v.makeModel}</div>
                      <span className="mgr-status-badge" style={{ background: STATUS_COLORS[v.status] + '22', color: STATUS_COLORS[v.status] }}>
                        {v.status.replace(/_/g, ' ')}
                      </span>
                      <div className="mgr-activity-time">{v.time}</div>
                    </div>
                  ))
                }
              </div>

              <div className="mgr-card">
                <div className="mgr-card-title">Advisor Workload</div>
                {advisors.length === 0
                  ? <div className="mgr-empty"><Users size={28}/><p>No advisors added yet</p></div>
                  : advisors.map(a => {
                    const assigned = allVehicles.filter(v => v.assignedAdvisor === a.name && v.status !== 'DELIVERED').length;
                    return (
                      <div key={a.id} className="mgr-advisor-row">
                        <div className="mgr-advisor-avatar">{a.name.charAt(0)}</div>
                        <div className="mgr-advisor-info">
                          <div className="mgr-advisor-name">{a.name}</div>
                          <div className="mgr-advisor-role">{a.role}</div>
                        </div>
                        <div className="mgr-advisor-load">
                          <span className={`mgr-status-dot ${a.status === 'Active' ? 'green' : 'gray'}`} />
                          {assigned} vehicles
                        </div>
                      </div>
                    );
                  })
                }
              </div>
            </div>
          </div>
        )}

        {/* ══ QUEUE ══ */}
        {activeNav === 'queue' && (
          <div className="mgr-section">
            <div className="mgr-section-header">
              <div>
                <div className="mgr-section-title">Service Queue</div>
                <div className="mgr-section-sub">Vehicles waiting or in progress</div>
              </div>
            </div>
            <div className="mgr-table-wrap">
              <table className="mgr-table">
                <thead>
                  <tr>
                    <th>Vehicle</th><th>Customer</th><th>Status</th>
                    <th>Advisor</th><th>Checked In</th><th>Change Status</th>
                  </tr>
                </thead>
                <tbody>
                  {allVehicles.filter(v => v.status !== 'DELIVERED').length === 0
                    ? <tr><td colSpan={6} className="mgr-table-empty">No vehicles in queue</td></tr>
                    : allVehicles.filter(v => v.status !== 'DELIVERED').map(v => (
                      <tr key={v.id}>
                        <td>
                          <div className="mgr-table-plate">{v.plate}</div>
                          <div className="mgr-table-model">{v.makeModel}</div>
                        </td>
                        <td>{v.fullName}</td>
                        <td>
                          <span className="mgr-status-badge"
                            style={{ background: STATUS_COLORS[v.status] + '22', color: STATUS_COLORS[v.status] }}>
                            {v.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td>{v.assignedAdvisor || <span className="mgr-unassigned">Unassigned</span>}</td>
                        <td>{v.time}</td>
                        <td>
                          <div className="mgr-status-select-wrap">
                            <select className="mgr-status-select"
                              value={v.status}
                              onChange={e => updateVehicleStatus(v.id, e.target.value)}>
                              {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                            </select>
                          </div>
                        </td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ══ VEHICLES MONITOR ══ */}
        {activeNav === 'vehicles' && (
          <div className="mgr-section">
            <div className="mgr-section-header">
              <div>
                <div className="mgr-section-title">Global Vehicle Monitor</div>
                <div className="mgr-section-sub">All vehicles — all time (click to view details)</div>
              </div>
              <select className="mgr-filter-select" value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
                <option value="ALL">All Statuses</option>
                {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
              </select>
            </div>
            <div className="mgr-table-wrap">
              <table className="mgr-table">
                <thead>
                  <tr><th>Vehicle</th><th>Customer</th><th>Status</th><th>Advisor</th><th>Date</th><th>Complaint</th><th>Update Status</th></tr>
                </thead>
                <tbody>
                  {filteredVehicles.length === 0
                    ? <tr><td colSpan={7} className="mgr-table-empty">No vehicles found</td></tr>
                    : filteredVehicles.map(v => (
                      <tr key={v.id} onClick={() => setSelectedVehicle(v)} style={{ cursor: 'pointer' }}>
                        <td>
                          <div className="mgr-table-plate">{v.plate}</div>
                          <div className="mgr-table-model">{v.makeModel}</div>
                        </td>
                        <td>
                          <div>{v.fullName}</div>
                          {v.phone && <div className="mgr-table-sub">{v.phone}</div>}
                        </td>
                        <td>
                          <span className="mgr-status-badge"
                            style={{ background: STATUS_COLORS[v.status] + '22', color: STATUS_COLORS[v.status] }}>
                            {v.status.replace(/_/g, ' ')}
                          </span>
                        </td>
                        <td>{v.assignedAdvisor || <span className="mgr-unassigned">—</span>}</td>
                        <td>{v.date}</td>
                        <td className="mgr-complaint-cell">{v.complaint || '—'}</td>
                        <td onClick={e => e.stopPropagation()}>
                          <select className="mgr-status-select" value={v.status}
                            onChange={e => updateVehicleStatus(v.id, e.target.value)}>
                            {STATUSES.map(s => <option key={s} value={s}>{s.replace(/_/g, ' ')}</option>)}
                          </select>
                        </td>
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>

            {/* Vehicle Details Modal */}
            {selectedVehicle && (
              <div className="mgr-modal-overlay" onClick={() => setSelectedVehicle(null)}>
                <div className="mgr-modal" onClick={e => e.stopPropagation()}>
                  <div className="mgr-modal-header">
                    <div>
                      <div className="mgr-modal-title">{selectedVehicle.plate} - {selectedVehicle.makeModel}</div>
                      <div className="mgr-modal-sub">Customer: {selectedVehicle.fullName}</div>
                    </div>
                    <button className="mgr-icon-btn" onClick={() => setSelectedVehicle(null)}><X size={20} /></button>
                  </div>

                  <div className="mgr-modal-content">
                    {/* Vehicle Info */}
                    <div className="mgr-modal-section">
                      <div className="mgr-modal-section-title">Vehicle Information</div>
                      <div className="mgr-modal-info-grid">
                        <div className="mgr-info-item">
                          <span className="mgr-info-label">Registration</span>
                          <span className="mgr-info-value">{selectedVehicle.plate}</span>
                        </div>
                        <div className="mgr-info-item">
                          <span className="mgr-info-label">Model</span>
                          <span className="mgr-info-value">{selectedVehicle.makeModel}</span>
                        </div>
                        <div className="mgr-info-item">
                          <span className="mgr-info-label">Status</span>
                          <span className="mgr-status-badge" style={{ background: STATUS_COLORS[selectedVehicle.status] + '22', color: STATUS_COLORS[selectedVehicle.status] }}>
                            {selectedVehicle.status.replace(/_/g, ' ')}
                          </span>
                        </div>
                        <div className="mgr-info-item">
                          <span className="mgr-info-label">Advisor</span>
                          <span className="mgr-info-value">{selectedVehicle.assignedAdvisor || 'Unassigned'}</span>
                        </div>
                        <div className="mgr-info-item">
                          <span className="mgr-info-label">Check-in Date</span>
                          <span className="mgr-info-value">{selectedVehicle.date}</span>
                        </div>
                        <div className="mgr-info-item">
                          <span className="mgr-info-label">Check-in Time</span>
                          <span className="mgr-info-value">{selectedVehicle.time}</span>
                        </div>
                      </div>
                    </div>

                    {/* Customer Info */}
                    <div className="mgr-modal-section">
                      <div className="mgr-modal-section-title">Customer Information</div>
                      <div className="mgr-modal-info-grid">
                        <div className="mgr-info-item">
                          <span className="mgr-info-label">Name</span>
                          <span className="mgr-info-value">{selectedVehicle.fullName}</span>
                        </div>
                        <div className="mgr-info-item">
                          <span className="mgr-info-label">Phone</span>
                          <span className="mgr-info-value">{selectedVehicle.phone}</span>
                        </div>
                        <div className="mgr-info-item">
                          <span className="mgr-info-label">Complaint</span>
                          <span className="mgr-info-value">{selectedVehicle.complaint || 'No complaint noted'}</span>
                        </div>
                      </div>
                    </div>

                    {/* Work Done */}
                    {selectedVehicle.works && selectedVehicle.works.length > 0 && (
                      <div className="mgr-modal-section">
                        <div className="mgr-modal-section-title">Work Performed</div>
                        <div className="mgr-work-list">
                          {selectedVehicle.works.map((w, idx) => (
                            <div key={idx} className="mgr-work-item">
                              <div className="mgr-work-header">
                                <span className="mgr-work-service">{w.serviceName}</span>
                                <span className="mgr-work-time">{w.timestamp}</span>
                              </div>
                              {w.partName && (
                                <div className="mgr-work-detail">
                                  <span>Part: {w.partName}</span>
                                  <span>Qty: {w.quantity}</span>
                                  <span>₹{w.partCost}</span>
                                </div>
                              )}
                              <div className="mgr-work-cost">
                                <span>Labor: ₹{w.laborCost}</span>
                                <span className="mgr-work-total">Total: ₹{(w.partCost || 0) + (w.laborCost || 0)}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                        <div className="mgr-work-summary">
                          <span>Total Work Cost:</span>
                          <span className="mgr-work-total-amount">₹{selectedVehicle.works.reduce((sum, w) => sum + (w.partCost || 0) + (w.laborCost || 0), 0)}</span>
                        </div>
                      </div>
                    )}

                    {/* Bill (if ready for delivery) */}
                    {selectedVehicle.status === 'READY_FOR_DELIVERY' && selectedVehicle.works && selectedVehicle.works.length > 0 && (
                      <div className="mgr-modal-section mgr-bill-section">
                        <div className="mgr-modal-section-title">Bill</div>
                        <div className="mgr-bill">
                          <div className="mgr-bill-header">
                            <div className="mgr-bill-shop">
                              <div className="mgr-bill-shop-name">Vardhan's Garage</div>
                              <div className="mgr-bill-shop-sub">Professional Service</div>
                            </div>
                          </div>

                          <div className="mgr-bill-info">
                            <div className="mgr-bill-row">
                              <span>Vehicle:</span>
                              <span>{selectedVehicle.plate} - {selectedVehicle.makeModel}</span>
                            </div>
                            <div className="mgr-bill-row">
                              <span>Customer:</span>
                              <span>{selectedVehicle.fullName}</span>
                            </div>
                            <div className="mgr-bill-row">
                              <span>Phone:</span>
                              <span>{selectedVehicle.phone}</span>
                            </div>
                            <div className="mgr-bill-row">
                              <span>Date:</span>
                              <span>{selectedVehicle.date}</span>
                            </div>
                          </div>

                          <div className="mgr-bill-items">
                            <div className="mgr-bill-items-header">
                              <span>Service</span>
                              <span>Amount</span>
                            </div>
                            {selectedVehicle.works.map((w, idx) => (
                              <div key={idx} className="mgr-bill-item">
                                <span>{w.serviceName} {w.partName ? `(${w.partName} x${w.quantity})` : ''}</span>
                                <span>₹{(w.partCost || 0) + (w.laborCost || 0)}</span>
                              </div>
                            ))}
                          </div>

                          <div className="mgr-bill-totals">
                            {(() => {
                              const subtotal = selectedVehicle.works.reduce((sum, w) => sum + (w.partCost || 0) + (w.laborCost || 0), 0);
                              const gst = Math.round(subtotal * 0.18);
                              const total = subtotal + gst;
                              return (
                                <>
                                  <div className="mgr-bill-total-row">
                                    <span>Subtotal:</span>
                                    <span>₹{subtotal}</span>
                                  </div>
                                  <div className="mgr-bill-total-row">
                                    <span>GST (18%):</span>
                                    <span>₹{gst}</span>
                                  </div>
                                  <div className="mgr-bill-total-row mgr-bill-grand-total">
                                    <span>Total:</span>
                                    <span>₹{total}</span>
                                  </div>
                                </>
                              );
                            })()}
                          </div>
                        </div>
                      </div>
                    )}

                    {!selectedVehicle.works || selectedVehicle.works.length === 0 && (
                      <div className="mgr-modal-section">
                        <div className="mgr-empty"><Car size={28}/><p>No work performed yet</p></div>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ══ STAFF ══ */}
        {activeNav === 'staff' && (
          <div className="mgr-section">
            <div className="mgr-section-header">
              <div>
                <div className="mgr-section-title">Staff Management</div>
                <div className="mgr-section-sub">Add, remove or update team members</div>
              </div>
              <button className="mgr-add-btn" onClick={() => setShowAddStaff(true)}>
                <Plus size={16} /> Add Staff
              </button>
            </div>

            {/* Add staff form */}
            {showAddStaff && (
              <div className="mgr-card mgr-add-form">
                <div className="mgr-add-form-header">
                  <span>New Staff Member</span>
                  <button className="mgr-icon-btn" onClick={() => setShowAddStaff(false)}><X size={16} /></button>
                </div>
                <div className="mgr-add-form-grid">
                  <div className="mgr-field"><label>Full Name</label>
                    <input value={staffForm.name} onChange={e => setStaffForm({...staffForm, name: e.target.value})} placeholder="John Smith" /></div>
                  <div className="mgr-field"><label>Role</label>
                    <select value={staffForm.role} onChange={e => setStaffForm({...staffForm, role: e.target.value})}>
                      {ROLES.map(r => <option key={r}>{r}</option>)}
                    </select></div>
                  <div className="mgr-field"><label>Phone</label>
                    <input value={staffForm.phone} onChange={e => setStaffForm({...staffForm, phone: e.target.value})} placeholder="(555) 000-0000" /></div>
                  <div className="mgr-field"><label>Email</label>
                    <input value={staffForm.email} onChange={e => setStaffForm({...staffForm, email: e.target.value})} placeholder="staff@work.com" /></div>
                </div>
                <button className="mgr-save-btn" onClick={handleAddStaff}><CheckCircle2 size={15} /> Add Member</button>
              </div>
            )}

            {/* Staff table */}
            <div className="mgr-table-wrap">
              <table className="mgr-table">
                <thead>
                  <tr><th>Name</th><th>Role</th><th>Phone</th><th>Email</th><th>Status</th><th>Actions</th></tr>
                </thead>
                <tbody>
                  {staff.length === 0
                    ? <tr><td colSpan={6} className="mgr-table-empty">No staff added yet</td></tr>
                    : staff.map(s => (
                      <tr key={s.id}>
                        {editStaffId === s.id ? (
                          <>
                            <td><input className="mgr-inline-input" value={editStaffForm.name}
                              onChange={e => setEditStaffForm({...editStaffForm, name: e.target.value})} /></td>
                            <td><select className="mgr-inline-input" value={editStaffForm.role}
                              onChange={e => setEditStaffForm({...editStaffForm, role: e.target.value})}>
                              {ROLES.map(r => <option key={r}>{r}</option>)}</select></td>
                            <td><input className="mgr-inline-input" value={editStaffForm.phone}
                              onChange={e => setEditStaffForm({...editStaffForm, phone: e.target.value})} /></td>
                            <td><input className="mgr-inline-input" value={editStaffForm.email}
                              onChange={e => setEditStaffForm({...editStaffForm, email: e.target.value})} /></td>
                            <td><select className="mgr-inline-input" value={editStaffForm.status}
                              onChange={e => setEditStaffForm({...editStaffForm, status: e.target.value})}>
                              <option>Active</option><option>Inactive</option></select></td>
                            <td className="mgr-actions">
                              <button className="mgr-icon-btn green" onClick={saveEditStaff}><Save size={15} /></button>
                              <button className="mgr-icon-btn" onClick={() => setEditStaffId(null)}><X size={15} /></button>
                            </td>
                          </>
                        ) : (
                          <>
                            <td><div className="mgr-staff-name-row">
                              <div className="mgr-staff-avatar">{s.name.charAt(0)}</div>{s.name}
                            </div></td>
                            <td>{s.role}</td>
                            <td>{s.phone || '—'}</td>
                            <td>{s.email || '—'}</td>
                            <td><span className={`mgr-status-dot-label ${s.status === 'Active' ? 'green' : 'gray'}`}>{s.status}</span></td>
                            <td className="mgr-actions">
                              <button className="mgr-icon-btn blue" onClick={() => startEditStaff(s)}><Pencil size={15} /></button>
                              <button className="mgr-icon-btn red"  onClick={() => removeStaff(s.id)}><Trash2 size={15} /></button>
                            </td>
                          </>
                        )}
                      </tr>
                    ))
                  }
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ══ INVENTORY ══ */}
        {activeNav === 'inventory' && (
          <div className="mgr-section">
            <div className="mgr-section-header">
              <div>
                <div className="mgr-section-title">Inventory Management</div>
                <div className="mgr-section-sub">Spare parts and supplies stock</div>
              </div>
            </div>
            <div className="mgr-table-wrap">
              <table className="mgr-table">
                <thead>
                  <tr><th>Part ID</th><th>Part Name</th><th>Category</th><th>Unit Cost (₹)</th><th>Stock</th><th>Min Level</th><th>Status</th></tr>
                </thead>
                <tbody>
                  {inventory.length === 0
                    ? <tr><td colSpan={7} className="mgr-table-empty">No inventory items</td></tr>
                    : inventory.map(item => {
                      const isLow = item.stock <= item.minStock;
                      return (
                        <tr key={item.id}>
                          <td>{item.id}</td>
                          <td>{item.name}</td>
                          <td>{item.category}</td>
                          <td>₹{item.cost}</td>
                          <td><strong>{item.stock}</strong></td>
                          <td>{item.minStock}</td>
                          <td>
                            <span className={`mgr-status-badge ${isLow ? 'red' : 'green'}`}
                              style={{ background: isLow ? '#fff5f5' : '#e6f9f0', color: isLow ? '#ef4444' : '#1a9e5c' }}>
                              {isLow ? 'Low Stock' : 'In Stock'}
                            </span>
                          </td>
                        </tr>
                      );
                    })
                  }
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* ══ REPORTS ══ */}
        {activeNav === 'reports' && (
          <div className="mgr-section">
            <div className="mgr-section-title" style={{ marginBottom: 20 }}>Reports</div>
            <div className="mgr-report-grid">
              {/* Status breakdown */}
              <div className="mgr-card">
                <div className="mgr-card-title">Vehicle Status Breakdown</div>
                {STATUSES.map(s => {
                  const count = allVehicles.filter(v => v.status === s).length;
                  const pct   = allVehicles.length ? Math.round((count / allVehicles.length) * 100) : 0;
                  return (
                    <div key={s} className="mgr-report-row">
                      <span className="mgr-report-label">{s.replace(/_/g, ' ')}</span>
                      <div className="mgr-report-bar-wrap">
                        <div className="mgr-report-bar" style={{ width: `${pct}%`, background: STATUS_COLORS[s] }} />
                      </div>
                      <span className="mgr-report-count">{count}</span>
                    </div>
                  );
                })}
              </div>

              {/* Advisor performance */}
              <div className="mgr-card">
                <div className="mgr-card-title">Advisor Performance</div>
                {advisors.length === 0
                  ? <div className="mgr-empty"><Users size={28}/><p>No advisors yet</p></div>
                  : advisors.map(a => {
                    const total     = allVehicles.filter(v => v.assignedAdvisor === a.name).length;
                    const completed = allVehicles.filter(v => v.assignedAdvisor === a.name && v.status === 'DELIVERED').length;
                    return (
                      <div key={a.id} className="mgr-advisor-report-row">
                        <div className="mgr-advisor-avatar">{a.name.charAt(0)}</div>
                        <div style={{ flex: 1 }}>
                          <div className="mgr-advisor-name">{a.name}</div>
                          <div className="mgr-advisor-role">{a.role}</div>
                        </div>
                        <div className="mgr-advisor-stats">
                          <span>{total} assigned</span>
                          <span className="green-text">{completed} delivered</span>
                        </div>
                      </div>
                    );
                  })
                }
              </div>

              {/* Daily summary */}
              <div className="mgr-card">
                <div className="mgr-card-title">Today's Summary</div>
                {[
                  { label: "Total Check-ins",    value: todayVehicles.length },
                  { label: "Currently on Site",  value: todayVehicles.filter(v => v.status !== 'DELIVERED').length },
                  { label: "Delivered Today",    value: todayVehicles.filter(v => v.status === 'DELIVERED').length },
                  { label: "Waiting for Advisor",value: todayVehicles.filter(v => v.status === 'WAITING_FOR_ADVISOR').length },
                  { label: "In Service",         value: todayVehicles.filter(v => v.status === 'IN_SERVICE').length },
                ].map(r => (
                  <div key={r.label} className="mgr-summary-row">
                    <span>{r.label}</span><strong>{r.value}</strong>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
