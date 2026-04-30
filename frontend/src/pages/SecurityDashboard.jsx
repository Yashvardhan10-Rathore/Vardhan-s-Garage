import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CarFront, LogOut, Car, ClipboardCheck, Users,
  CheckCircle2, Pencil, X, Save
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import './SecurityDashboard.css';

const EMPTY_FORM = {
  fullName: '', phone: '', email: '',
  plate: '', makeModel: '', mileage: '', complaint: '',
};

const SecurityDashboard = () => {
  const navigate = useNavigate();
  const { vehicles, addVehicle, updateVehicle } = useStore();

  const [activeNav, setActiveNav] = useState('checkin');
  const [form, setForm]           = useState(EMPTY_FORM);
  const [formError, setFormError] = useState('');
  const [success, setSuccess]     = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm]   = useState({});

  // Today's check-ins only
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
      id:        Date.now(),
      date:      now.toDateString(),
      fullName:  form.fullName.trim(),
      phone:     form.phone.trim(),
      email:     form.email.trim(),
      plate:     form.plate.trim().toUpperCase(),
      makeModel: form.makeModel.trim(),
      mileage:   form.mileage.trim(),
      complaint: form.complaint.trim(),
      time,
      checkinTimestamp: Date.now(),
      status:        'CHECKED_IN',
      statusHistory: [{ status: 'CHECKED_IN', time }],
      assignedAdvisor: null,
    });
    setForm(EMPTY_FORM);
    setSuccess(true);
    setTimeout(() => setSuccess(false), 3000);
  };

  const startEdit = (v) => {
    setEditingId(v.id);
    setEditForm({ fullName: v.fullName, phone: v.phone, email: v.email,
                  plate: v.plate, makeModel: v.makeModel, mileage: v.mileage, complaint: v.complaint });
  };
  const cancelEdit = () => { setEditingId(null); setEditForm({}); };
  const saveEdit   = (id) => {
    updateVehicle(id, { ...editForm, plate: editForm.plate.toUpperCase() });
    setEditingId(null); setEditForm({});
  };
  const handleEditChange = (e) => setEditForm({ ...editForm, [e.target.name]: e.target.value });

  return (
    <div className="sec-layout">
      <aside className="sec-sidebar">
        <div className="sec-brand">
          <div className="sec-brand-icon"><CarFront size={20} /></div>
          <div>
            <div className="sec-brand-name">Vardhan's Garage</div>
            <div className="sec-brand-sub">Professional Service</div>
          </div>
        </div>
        <nav className="sec-nav">
          <div className={`sec-nav-item ${activeNav === 'checkin' ? 'active' : ''}`} onClick={() => setActiveNav('checkin')}>
            <ClipboardCheck size={18} /> Check-in
          </div>
          <div className={`sec-nav-item ${activeNav === 'onsite' ? 'active' : ''}`} onClick={() => setActiveNav('onsite')}>
            <Car size={18} /> Vehicles on Site
            {onSiteVehicles.length > 0 && <span className="sec-nav-count">{onSiteVehicles.length}</span>}
          </div>
        </nav>
        <div className="sec-sidebar-footer">
          <div className="sec-role-badge">Role: Security Guard</div>
          <button className="sec-logout-btn" onClick={() => navigate('/login')}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      <main className="sec-main">
        <div className="sec-stats-bar">
          <div className="sec-stat-card">
            <div className="sec-stat-icon blue"><ClipboardCheck size={20} /></div>
            <div>
              <div className="sec-stat-value">{todayVehicles.length}</div>
              <div className="sec-stat-label">Today's Check-ins</div>
            </div>
          </div>
          <div className="sec-stat-card">
            <div className="sec-stat-icon green"><Users size={20} /></div>
            <div>
              <div className="sec-stat-value">{onSiteVehicles.length}</div>
              <div className="sec-stat-label">Vehicles on Site</div>
            </div>
          </div>
        </div>

        {/* CHECK-IN VIEW */}
        {activeNav === 'checkin' && (
          <div className="sec-content-grid">
            <section className="sec-form-section">
              <div>
                <h2 className="sec-section-title">Check-in New Vehicle</h2>
                <p className="sec-section-sub">Fast-entry terminal for arriving service vehicles.</p>
              </div>
              {success   && <div className="sec-success-banner"><CheckCircle2 size={16} /> Vehicle checked in successfully.</div>}
              {formError && <div className="sec-error-banner">{formError}</div>}
              <form onSubmit={handleCheckIn}>
                <div className="sec-form-row">
                  <div className="sec-form-card">
                    <div className="sec-form-card-title"><Users size={15} /> Customer</div>
                    <div className="sec-field"><label>Full Name <span className="req">*</span></label>
                      <input name="fullName" value={form.fullName} onChange={handleChange} placeholder="e.g., Jane Doe" /></div>
                    <div className="sec-field"><label>Phone Number</label>
                      <input name="phone" value={form.phone} onChange={handleChange} placeholder="(555) 000-0000" /></div>
                    <div className="sec-field"><label>Email (Optional)</label>
                      <input name="email" value={form.email} onChange={handleChange} placeholder="customer@email.com" /></div>
                  </div>
                  <div className="sec-form-card">
                    <div className="sec-form-card-title"><Car size={15} /> Vehicle</div>
                    <div className="sec-field"><label>Plate # <span className="req">*</span></label>
                      <input name="plate" value={form.plate} onChange={handleChange} placeholder="ABC-1234" /></div>
                    <div className="sec-field"><label>Make &amp; Model <span className="req">*</span></label>
                      <input name="makeModel" value={form.makeModel} onChange={handleChange} placeholder="e.g., Honda Civic" /></div>
                    <div className="sec-field"><label>Mileage</label>
                      <input name="mileage" value={form.mileage} onChange={handleChange} placeholder="45000" type="number" /></div>
                  </div>
                </div>
                <div className="sec-form-card sec-complaint-card">
                  <div className="sec-field"><label>Primary Complaint / Reason for Visit</label>
                    <textarea name="complaint" value={form.complaint} onChange={handleChange}
                      placeholder="Briefly describe the issue..." rows={3} /></div>
                </div>
                <button type="submit" className="sec-checkin-btn">
                  <CheckCircle2 size={20} /> Complete Check-in
                </button>
              </form>
            </section>

            <aside className="sec-log-section">
              <div className="sec-log-header">
                <span className="sec-log-title">Recent Check-ins Today</span>
                <span className="sec-log-badge">{todayVehicles.length} Total</span>
              </div>
              <div className="sec-log-list">
                {todayVehicles.length === 0
                  ? <div className="sec-empty-state"><Car size={28} /><p>No check-ins yet today</p></div>
                  : todayVehicles.map(c => (
                    <div key={c.id} className="sec-log-item">
                      <div className="sec-log-avatar blue"><Car size={16} /></div>
                      <div className="sec-log-info">
                        <div className="sec-log-plate">{c.plate}</div>
                        <div className="sec-log-model">{c.makeModel}</div>
                      </div>
                      <div className="sec-log-time">{c.time}</div>
                    </div>
                  ))
                }
              </div>
            </aside>
          </div>
        )}

        {/* VEHICLES ON SITE VIEW */}
        {activeNav === 'onsite' && (
          <div className="sec-onsite-section">
            <div>
              <h2 className="sec-section-title">Vehicles on Site</h2>
              <p className="sec-section-sub">All vehicles currently present. Click edit to update details.</p>
            </div>
            {onSiteVehicles.length === 0
              ? <div className="sec-onsite-empty"><Car size={36} /><p>No vehicles currently on site</p></div>
              : <div className="sec-onsite-grid">
                  {onSiteVehicles.map(v => (
                    <div key={v.id} className="sec-onsite-card">
                      {editingId === v.id ? (
                        <div className="sec-edit-form">
                          <div className="sec-edit-header">
                            <span className="sec-edit-title">Editing — {v.plate}</span>
                            <button className="sec-icon-btn cancel" onClick={cancelEdit}><X size={16} /></button>
                          </div>
                          <div className="sec-edit-grid">
                            {[
                              { label: 'Full Name', name: 'fullName', placeholder: 'Jane Doe' },
                              { label: 'Phone',     name: 'phone',    placeholder: '(555) 000-0000' },
                              { label: 'Email',     name: 'email',    placeholder: 'customer@email.com' },
                              { label: 'Plate #',   name: 'plate',    placeholder: 'ABC-1234' },
                              { label: 'Make & Model', name: 'makeModel', placeholder: 'Honda Civic' },
                              { label: 'Mileage',   name: 'mileage',  placeholder: '45000', type: 'number' },
                            ].map(f => (
                              <div className="sec-field" key={f.name}>
                                <label>{f.label}</label>
                                <input name={f.name} value={editForm[f.name] || ''} onChange={handleEditChange}
                                  placeholder={f.placeholder} type={f.type || 'text'} />
                              </div>
                            ))}
                          </div>
                          <div className="sec-field"><label>Complaint</label>
                            <textarea name="complaint" value={editForm.complaint || ''} onChange={handleEditChange} rows={2} /></div>
                          <button className="sec-save-btn" onClick={() => saveEdit(v.id)}>
                            <Save size={15} /> Save Changes
                          </button>
                        </div>
                      ) : (
                        <>
                          <div className="sec-onsite-card-header">
                            <div className="sec-onsite-plate-row">
                              <div className="sec-log-avatar blue"><Car size={16} /></div>
                              <div>
                                <div className="sec-onsite-plate">{v.plate}</div>
                                <div className="sec-onsite-model">{v.makeModel}</div>
                              </div>
                            </div>
                            <button className="sec-icon-btn edit" onClick={() => startEdit(v)}><Pencil size={15} /></button>
                          </div>
                          <div className="sec-onsite-details">
                            <div className="sec-detail-row"><span>Customer</span><span>{v.fullName}</span></div>
                            {v.phone     && <div className="sec-detail-row"><span>Phone</span><span>{v.phone}</span></div>}
                            {v.mileage   && <div className="sec-detail-row"><span>Mileage</span><span>{v.mileage} mi</span></div>}
                            {v.complaint && <div className="sec-detail-row"><span>Complaint</span><span>{v.complaint}</span></div>}
                            <div className="sec-detail-row"><span>Status</span><span>{v.status}</span></div>
                            <div className="sec-detail-row"><span>Checked in</span><span>{v.time}</span></div>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
            }
          </div>
        )}
      </main>
    </div>
  );
};

export default SecurityDashboard;
