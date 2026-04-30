import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Car, Users, ClipboardList, CheckCircle2,
  ChevronRight, Wrench, AlertTriangle, FileText, X
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { getStatusClass, getStatusLabel } from '../utils/statusUtils';
import DashboardLayout from '../components/DashboardLayout';
import './ReceptionDashboard.css';

const NAV = [
  { id: 'queue', icon: ClipboardList, label: 'Service Queue' },
  { id: 'vehicles', icon: Car, label: 'All Vehicles' },
  { id: 'advisors', icon: Users, label: 'Advisors' },
];

export default function ReceptionDashboard() {
  const { vehicles, staff, updateVehicle } = useStore();

  const [activeNav, setActiveNav] = useState('queue');
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [selectedAdvisor, setSelectedAdvisor] = useState(null);
  const [assignSuccess, setAssignSuccess] = useState(false);
  const [detailVehicle, setDetailVehicle] = useState(null);
  const [billVehicle, setBillVehicle] = useState(null);

  const advisors = staff.filter(s => s.role === 'Service Advisor');
  const queueVehicles = vehicles.filter(v => v.status === 'CHECKED_IN' || v.status === 'WAITING_FOR_ADVISOR');
  const getLoad = (name) => vehicles.filter(v => v.assignedAdvisor === name && v.status !== 'DELIVERED').length;
  const getLoadColor = (l) => l >= 5 ? 'red' : l >= 3 ? 'orange' : 'green';
  const [mountTime] = useState(() => Date.now());
  const getWaitMins = (v) => v.checkinTimestamp ? Math.floor((mountTime - v.checkinTimestamp) / 60000) : null;

  const handleConfirmAssign = () => {
    if (!selectedVehicle || !selectedAdvisor) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    updateVehicle(selectedVehicle.id, {
      assignedAdvisor: selectedAdvisor.name,
      status: 'ADVISOR_ASSIGNED',
      statusHistory: [...(selectedVehicle.statusHistory || []), { status: 'ADVISOR_ASSIGNED', time: now }],
    });
    setAssignSuccess(true);
    setSelectedVehicle(null);
    setSelectedAdvisor(null);
    setTimeout(() => setAssignSuccess(false), 3000);
  };

  const navWithBadges = NAV.map(item => ({
    ...item,
    badge: item.id === 'queue' ? queueVehicles.length : undefined,
  }));

  return (
    <DashboardLayout
      role="Receptionist"
      subtitle="Service Coordination"
      navItems={navWithBadges}
      activeNav={activeNav}
      onNavChange={(id) => { setActiveNav(id); setSelectedVehicle(null); setSelectedAdvisor(null); }}
      topbarTitle={{ queue: 'Service Queue', vehicles: 'All Vehicles', advisors: 'Service Advisors' }[activeNav]}
    >
      <AnimatePresence>
        {assignSuccess && (
          <motion.div className="toast-success" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -10 }}>
            <CheckCircle2 size={16} /> Advisor assigned successfully
          </motion.div>
        )}
      </AnimatePresence>

      {/* ══ QUEUE ══ */}
      {activeNav === 'queue' && (
        <div className="rec-queue-layout">
          <motion.div className="section-card rec-queue-list" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <h3 className="section-title">Waiting for Advisor</h3>
            <p className="section-subtitle">{queueVehicles.length} vehicle{queueVehicles.length !== 1 ? 's' : ''} in queue</p>
            {queueVehicles.length === 0 ? (
              <div className="empty-state"><div className="empty-state-icon"><Car size={24} /></div><div className="empty-state-text">No vehicles waiting</div></div>
            ) : (
              <div className="rec-vehicle-list">
                {queueVehicles.map((v, i) => {
                  const mins = getWaitMins(v);
                  const isSelected = selectedVehicle?.id === v.id;
                  return (
                    <motion.div key={v.id}
                      className={`rec-vehicle-card ${isSelected ? 'selected' : ''} ${mins >= 30 ? 'urgent' : ''}`}
                      onClick={() => { setSelectedVehicle(v); setSelectedAdvisor(null); }}
                      initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.05 }}
                      whileHover={{ x: 4 }}>
                      <div className="rec-vcard-top">
                        {mins !== null && (
                          <span className={`rec-wait-badge ${mins >= 30 ? 'red' : mins >= 15 ? 'orange' : 'blue'}`}>
                            {mins >= 30 && <AlertTriangle size={10} />} {mins}m
                          </span>
                        )}
                        <span className="rec-plate-tag">{v.plate}</span>
                      </div>
                      <div className="rec-vcard-model">{v.makeModel}</div>
                      <div className="rec-vcard-row"><Users size={12} /> {v.fullName}</div>
                      {v.complaint && <div className="rec-vcard-row complaint"><Wrench size={12} /> {v.complaint}</div>}
                    </motion.div>
                  );
                })}
              </div>
            )}
          </motion.div>

          <motion.div className="section-card rec-assign-panel" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
            {!selectedVehicle ? (
              <div className="rec-assign-placeholder">
                <ChevronRight size={28} />
                <p>Select a vehicle to assign an advisor</p>
              </div>
            ) : (
              <>
                <div className="rec-assign-info">
                  <div className="rec-assign-label">ASSIGNING VEHICLE</div>
                  <div className="rec-assign-name">{selectedVehicle.makeModel} <span className="rec-assign-plate">{selectedVehicle.plate}</span></div>
                  {selectedVehicle.complaint && <p className="rec-assign-complaint">{selectedVehicle.complaint}</p>}
                  <div className="rec-assign-customer">
                    <span>Customer:</span> <strong>{selectedVehicle.fullName}</strong>
                    {selectedVehicle.phone && <span> · {selectedVehicle.phone}</span>}
                  </div>
                </div>

                <div className="rec-advisors-label"><Users size={14} /> Available Advisors</div>
                {advisors.length === 0 ? (
                  <div className="empty-state"><div className="empty-state-icon"><Users size={24} /></div><div className="empty-state-text">No advisors added yet</div></div>
                ) : (
                  <div className="rec-advisor-cards">
                    {advisors.map(a => {
                      const load = getLoad(a.name);
                      const loadColor = getLoadColor(load);
                      const isChosen = selectedAdvisor?.id === a.id;
                      const pct = Math.min((load / 6) * 100, 100);
                      return (
                        <motion.div key={a.id}
                          className={`rec-adv-card ${isChosen ? 'chosen' : ''} ${a.status !== 'Active' ? 'inactive' : ''}`}
                          onClick={() => a.status === 'Active' && setSelectedAdvisor(a)}
                          whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                          <div className="rec-adv-card-top">
                            <div className="rec-adv-avatar">{a.name.charAt(0)}</div>
                            <div>
                              <div className="rec-adv-name">{a.name} {isChosen && <CheckCircle2 size={14} className="rec-chosen-icon" />}</div>
                              <div className="rec-adv-role">{a.role}</div>
                            </div>
                          </div>
                          <div className="rec-adv-workload">
                            <span>Workload</span>
                            <span className={`rec-load-val ${loadColor}`}>{load} Vehicles</span>
                          </div>
                          <div className="rec-load-bar-wrap">
                            <motion.div className="rec-load-bar" initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                              style={{ background: loadColor === 'red' ? '#ef4444' : loadColor === 'orange' ? '#f97316' : '#6366f1' }} />
                          </div>
                          {a.status !== 'Active' && <div className="rec-inactive-badge">Inactive</div>}
                        </motion.div>
                      );
                    })}
                  </div>
                )}

                {selectedAdvisor && (
                  <motion.button className="btn-primary rec-confirm-btn" onClick={handleConfirmAssign}
                    initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.01 }} whileTap={{ scale: 0.99 }}>
                    <CheckCircle2 size={18} /> Confirm Assignment
                  </motion.button>
                )}
              </>
            )}
          </motion.div>
        </div>
      )}

      {/* ══ ALL VEHICLES ══ */}
      {activeNav === 'vehicles' && (
        <div className="grid-auto">
          {vehicles.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon"><Car size={28} /></div><div className="empty-state-title">No vehicles</div></div>
          ) : vehicles.map((v, i) => (
            <motion.div key={v.id} className="section-card rec-veh-card"
              initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.03 }}
              onClick={() => setDetailVehicle(detailVehicle?.id === v.id ? null : v)}>
              <div className="rec-veh-top">
                <div>
                  <div className="rec-veh-plate">{v.plate}</div>
                  <div className="rec-veh-model">{v.makeModel}</div>
                </div>
                <span className={`status-badge ${getStatusClass(v.status)}`}>{getStatusLabel(v.status)}</span>
              </div>
              <div className="rec-veh-meta"><Users size={12} /> {v.fullName}</div>
              {v.assignedAdvisor && <div className="rec-veh-meta"><Wrench size={12} /> {v.assignedAdvisor}</div>}

              <AnimatePresence>
                {detailVehicle?.id === v.id && (
                  <motion.div className="rec-veh-detail" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                    <div className="rec-detail-grid">
                      {v.phone && <div className="rec-detail-row"><span>Phone</span><span>{v.phone}</span></div>}
                      {v.email && <div className="rec-detail-row"><span>Email</span><span>{v.email}</span></div>}
                      {v.mileage && <div className="rec-detail-row"><span>Mileage</span><span>{v.mileage}</span></div>}
                      {v.complaint && <div className="rec-detail-row"><span>Complaint</span><span>{v.complaint}</span></div>}
                      <div className="rec-detail-row"><span>Checked In</span><span>{v.time} — {v.date}</span></div>
                    </div>
                    {v.statusHistory?.length > 0 && (
                      <div className="rec-history">
                        <div className="rec-history-title">Status History</div>
                        {v.statusHistory.map((h, j) => (
                          <div key={j} className="rec-history-row">
                            <span className={`rec-history-dot ${getStatusClass(h.status)}`} />
                            <span>{h.status.replace(/_/g, ' ')}</span>
                            <span className="rec-history-time">{h.time}</span>
                          </div>
                        ))}
                      </div>
                    )}
                    {v.status === 'READY_FOR_DELIVERY' && (
                      <button className="btn-primary btn-sm" onClick={(e) => { e.stopPropagation(); setBillVehicle(v); }}>
                        <FileText size={14} /> Generate Bill
                      </button>
                    )}
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      )}

      {/* ══ ADVISORS ══ */}
      {activeNav === 'advisors' && (
        <div className="grid-auto">
          {advisors.length === 0 ? (
            <div className="empty-state"><div className="empty-state-icon"><Users size={28} /></div><div className="empty-state-title">No advisors</div></div>
          ) : advisors.map((a, i) => {
            const load = getLoad(a.name);
            const loadColor = getLoadColor(load);
            const pct = Math.min((load / 6) * 100, 100);
            const myVehicles = vehicles.filter(v => v.assignedAdvisor === a.name && v.status !== 'DELIVERED');
            const deliveredCount = vehicles.filter(v => v.assignedAdvisor === a.name && v.status === 'DELIVERED').length;
            return (
              <motion.div key={a.id} className="section-card" initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <div className="rec-adv-full-header">
                  <div className="rec-adv-avatar lg">{a.name.charAt(0)}</div>
                  <div className="rec-adv-full-info">
                    <div className="rec-adv-name">{a.name}</div>
                    <div className="rec-adv-role">{a.role}</div>
                    <span className={`rec-advisor-status ${a.status === 'Active' ? 'active' : 'inactive'}`}>{a.status}</span>
                  </div>
                  <div className="rec-adv-stats">
                    <div className="rec-adv-stat"><div className="rec-adv-stat-val">{load}</div><div className="rec-adv-stat-label">Active</div></div>
                    <div className="rec-adv-stat"><div className="rec-adv-stat-val">{deliveredCount}</div><div className="rec-adv-stat-label">Done</div></div>
                  </div>
                </div>
                <div className="rec-adv-workload"><span>Workload</span><span className={`rec-load-val ${loadColor}`}>{load}/6</span></div>
                <div className="rec-load-bar-wrap">
                  <motion.div className="rec-load-bar" initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                    style={{ background: loadColor === 'red' ? '#ef4444' : loadColor === 'orange' ? '#f97316' : '#6366f1' }} />
                </div>
                {myVehicles.length > 0 && (
                  <div className="rec-adv-vehicles">
                    <div className="rec-adv-vehicles-title">Current Vehicles</div>
                    {myVehicles.map(v => (
                      <div key={v.id} className="rec-adv-veh-row">
                        <div><div className="rec-veh-plate sm">{v.plate}</div><div className="rec-veh-model sm">{v.makeModel}</div></div>
                        <span className={`status-badge ${getStatusClass(v.status)}`}>{getStatusLabel(v.status)}</span>
                      </div>
                    ))}
                  </div>
                )}
              </motion.div>
            );
          })}
        </div>
      )}

      {/* ── Bill Modal ── */}
      <AnimatePresence>
        {billVehicle && (
          <motion.div className="modal-overlay" onClick={() => setBillVehicle(null)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal-card rec-bill-modal" onClick={e => e.stopPropagation()}
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}>
              <div className="modal-header">
                <h3 className="modal-title">Service Invoice</h3>
                <button className="modal-close" onClick={() => setBillVehicle(null)}><X size={18} /></button>
              </div>
              <div className="rec-bill-body">
                <div className="rec-bill-section">
                  <div className="rec-bill-row"><span>Invoice No:</span><span>INV-{billVehicle.id.toString().slice(-4)}</span></div>
                  <div className="rec-bill-row"><span>Date:</span><span>{new Date().toLocaleDateString()}</span></div>
                </div>
                <div className="rec-bill-section">
                  <div className="rec-bill-row"><span>Customer:</span><span>{billVehicle.fullName}</span></div>
                  <div className="rec-bill-row"><span>Vehicle:</span><span>{billVehicle.plate} — {billVehicle.makeModel}</span></div>
                  <div className="rec-bill-row"><span>Advisor:</span><span>{billVehicle.assignedAdvisor || 'N/A'}</span></div>
                </div>
                {billVehicle.works && billVehicle.works.length > 0 && (
                  <div className="rec-bill-section">
                    <div className="table-wrap">
                      <div className="table-header rec-bill-table-header"><span>Description</span><span>Qty</span><span>Amount</span></div>
                      {billVehicle.works.map((w, idx) => (
                        <div key={idx} className="table-row rec-bill-table-row">
                          <span>{w.serviceName}{w.partName ? ` — ${w.partName}` : ''}</span>
                          <span>{w.quantity}</span>
                          <span>₹{(w.partCost || 0) + (w.laborCost || 0)}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                <div className="rec-bill-totals">
                  {(() => {
                    const subtotal = billVehicle.works ? billVehicle.works.reduce((s, w) => s + (w.partCost || 0) + (w.laborCost || 0), 0) : 0;
                    const gst = Math.round(subtotal * 0.18);
                    return (
                      <>
                        <div className="rec-bill-total-row"><span>Subtotal</span><span>₹{subtotal}</span></div>
                        <div className="rec-bill-total-row"><span>GST (18%)</span><span>₹{gst}</span></div>
                        <div className="rec-bill-total-row grand"><span>Total</span><span>₹{subtotal + gst}</span></div>
                      </>
                    );
                  })()}
                </div>
                <button className="btn-primary" style={{ width: '100%', marginTop: 12 }} onClick={() => window.print()}>Print Bill</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
