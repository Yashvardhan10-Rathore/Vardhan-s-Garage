import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  ClipboardCheck, Car, CheckCircle2,
  Pencil, X, Save, User,
  MessageSquare, Plus
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { getStatusClass, getStatusLabel } from '../utils/statusUtils';
import DashboardLayout from '../components/DashboardLayout';
import './SecurityDashboard.css';

const EMPTY_FORM = {
  fullName: '', phone: '', email: '',
  plate: '', makeModel: '', mileage: '', complaint: '',
};

const NAV_ITEMS = [
  { id: 'checkin', icon: ClipboardCheck, label: 'Check-in' },
  { id: 'onsite', icon: Car, label: 'Vehicles on Site' },
];

const SecurityDashboard = () => {
  const { vehicles, addVehicle, updateVehicle } = useStore();

  const [activeNav, setActiveNav] = useState('checkin');
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [success, setSuccess] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({});

  const today = new Date().toDateString();
  const todayVehicles = vehicles.filter(v => v.date === today);
  const onSiteVehicles = todayVehicles.filter(v => v.status !== 'DELIVERED');

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleCheckIn = (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.plate.trim() || !form.makeModel.trim()) {
      setFormError('Full Name, Plate # and Make & Model are required.');
      return;
    }
    setFormError('');
    const now = new Date();
    const time = now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    addVehicle({
      id: Date.now(),
      date: now.toDateString(),
      fullName: form.fullName.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      plate: form.plate.trim().toUpperCase(),
      makeModel: form.makeModel.trim(),
      mileage: form.mileage.trim(),
      complaint: form.complaint.trim(),
      time,
      checkinTimestamp: Date.now(),
      status: 'CHECKED_IN',
      statusHistory: [{ status: 'CHECKED_IN', time }],
      assignedAdvisor: null,
    });
    setForm(EMPTY_FORM);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  const startEdit = (v) => {
    setEditingId(v.id);
    setEditForm({
      fullName: v.fullName, phone: v.phone, email: v.email,
      plate: v.plate, makeModel: v.makeModel, mileage: v.mileage, complaint: v.complaint
    });
  };
  const cancelEdit = () => { setEditingId(null); setEditForm({}); };
  const saveEdit = (id) => {
    updateVehicle(id, { ...editForm, plate: editForm.plate.toUpperCase() });
    setEditingId(null);
    setEditForm({});
  };
  const handleEditChange = (e) => setEditForm({ ...editForm, [e.target.name]: e.target.value });

  const navWithBadges = NAV_ITEMS.map(item => ({
    ...item,
    badge: item.id === 'onsite' ? onSiteVehicles.length : undefined,
  }));

  return (
    <DashboardLayout
      role="Security Guard"
      subtitle="Gate Operations"
      navItems={navWithBadges}
      activeNav={activeNav}
      onNavChange={setActiveNav}
      topbarTitle={activeNav === 'checkin' ? 'Vehicle Check-in' : 'Vehicles on Site'}
    >
      {/* Stats */}
      <div className="stat-grid">
        <motion.div className="stat-card accent" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <div className="stat-icon accent"><ClipboardCheck size={22} /></div>
          <div>
            <div className="stat-value">{todayVehicles.length}</div>
            <div className="stat-label">Today's Check-ins</div>
          </div>
        </motion.div>
        <motion.div className="stat-card success" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <div className="stat-icon success"><Car size={22} /></div>
          <div>
            <div className="stat-value">{onSiteVehicles.length}</div>
            <div className="stat-label">Vehicles on Site</div>
          </div>
        </motion.div>
      </div>

      {/* CHECK-IN VIEW */}
      {activeNav === 'checkin' && (
        <div className="sec-content-grid">
          <motion.div className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
            <div className="section-header">
              <div>
                <h2 className="section-title">New Vehicle Check-in</h2>
                <p className="section-subtitle">Register arriving service vehicles</p>
              </div>
              <Plus size={20} className="sec-header-icon" />
            </div>

            <AnimatePresence>
              {success && (
                <motion.div className="toast-success" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  <CheckCircle2 size={16} /> Vehicle checked in successfully!
                </motion.div>
              )}
              {formError && (
                <motion.div className="toast-error" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
                  {formError}
                </motion.div>
              )}
            </AnimatePresence>

            <form onSubmit={handleCheckIn} className="sec-form">
              <div className="sec-form-group">
                <div className="sec-form-group-title"><User size={14} /> Owner Details</div>
                <div className="grid-2">
                  <div className="form-field">
                    <label className="form-label">Full Name <span className="req">*</span></label>
                    <input className="form-input" name="fullName" value={form.fullName} onChange={handleChange} placeholder="John Doe" />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Phone</label>
                    <input className="form-input" name="phone" value={form.phone} onChange={handleChange} placeholder="+91 98765 43210" />
                  </div>
                </div>
                <div className="form-field">
                  <label className="form-label">Email</label>
                  <input className="form-input" name="email" value={form.email} onChange={handleChange} placeholder="john@example.com" />
                </div>
              </div>

              <div className="sec-form-group">
                <div className="sec-form-group-title"><Car size={14} /> Vehicle Details</div>
                <div className="grid-2">
                  <div className="form-field">
                    <label className="form-label">Plate # <span className="req">*</span></label>
                    <input className="form-input" name="plate" value={form.plate} onChange={handleChange} placeholder="MH 01 AB 1234" />
                  </div>
                  <div className="form-field">
                    <label className="form-label">Make & Model <span className="req">*</span></label>
                    <input className="form-input" name="makeModel" value={form.makeModel} onChange={handleChange} placeholder="Maruti Suzuki Swift" />
                  </div>
                </div>
                <div className="form-field">
                  <label className="form-label">Mileage (km)</label>
                  <input className="form-input" name="mileage" value={form.mileage} onChange={handleChange} placeholder="45,000" />
                </div>
              </div>

              <div className="sec-form-group">
                <div className="sec-form-group-title"><MessageSquare size={14} /> Complaint</div>
                <div className="form-field">
                  <textarea className="form-input sec-textarea" name="complaint" value={form.complaint} onChange={handleChange} placeholder="Describe the issue..." rows={3} />
                </div>
              </div>

              <motion.button type="submit" className="btn-primary sec-submit-btn" whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                <ClipboardCheck size={18} />
                <span>Check-in Vehicle</span>
              </motion.button>
            </form>
          </motion.div>

          {/* Recent check-ins sidebar */}
          <motion.div className="section-card sec-recent-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
            <h3 className="section-title">Recent Check-ins</h3>
            <p className="section-subtitle">Today's arrivals</p>
            <div className="sec-recent-list">
              {todayVehicles.length === 0 ? (
                <div className="empty-state">
                  <div className="empty-state-icon"><Car size={24} /></div>
                  <div className="empty-state-text">No check-ins yet today</div>
                </div>
              ) : (
                todayVehicles.slice(0, 8).map((v, i) => (
                  <motion.div key={v.id} className="sec-recent-item" initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 * i }}>
                    <div className="sec-recent-plate">{v.plate}</div>
                    <div className="sec-recent-info">
                      <div className="sec-recent-name">{v.fullName}</div>
                      <div className="sec-recent-model">{v.makeModel}</div>
                    </div>
                    <div className="sec-recent-time">{v.time}</div>
                  </motion.div>
                ))
              )}
            </div>
          </motion.div>
        </div>
      )}

      {/* ON-SITE VIEW */}
      {activeNav === 'onsite' && (
        <div className="sec-onsite-section">
          {onSiteVehicles.length === 0 ? (
            <div className="empty-state">
              <div className="empty-state-icon"><Car size={28} /></div>
              <div className="empty-state-title">No vehicles on site</div>
              <div className="empty-state-text">All vehicles have been delivered</div>
            </div>
          ) : (
            <div className="table-wrap">
              <div className="table-header sec-table-header">
                <span>Plate</span>
                <span>Owner</span>
                <span>Vehicle</span>
                <span>Time</span>
                <span>Status</span>
                <span>Actions</span>
              </div>
              {onSiteVehicles.map((v, i) => (
                <motion.div
                  key={v.id}
                  className="table-row sec-table-row"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  {editingId === v.id ? (
                    <>
                      <input className="form-input sec-edit-input" name="plate" value={editForm.plate} onChange={handleEditChange} />
                      <input className="form-input sec-edit-input" name="fullName" value={editForm.fullName} onChange={handleEditChange} />
                      <input className="form-input sec-edit-input" name="makeModel" value={editForm.makeModel} onChange={handleEditChange} />
                      <span className="sec-time-tag">{v.time}</span>
                      <span className={`status-badge ${getStatusClass(v.status)}`}>{getStatusLabel(v.status)}</span>
                      <div className="sec-actions">
                        <button className="btn-icon" onClick={() => saveEdit(v.id)} title="Save"><Save size={14} /></button>
                        <button className="btn-icon" onClick={cancelEdit} title="Cancel"><X size={14} /></button>
                      </div>
                    </>
                  ) : (
                    <>
                      <span className="sec-plate-tag">{v.plate}</span>
                      <span className="sec-owner-name">{v.fullName}</span>
                      <span className="sec-vehicle-model">{v.makeModel}</span>
                      <span className="sec-time-tag">{v.time}</span>
                      <span className={`status-badge ${getStatusClass(v.status)}`}>{getStatusLabel(v.status)}</span>
                      <div className="sec-actions">
                        <button className="btn-icon" onClick={() => startEdit(v)} title="Edit"><Pencil size={14} /></button>
                      </div>
                    </>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}
    </DashboardLayout>
  );
};

export default SecurityDashboard;
