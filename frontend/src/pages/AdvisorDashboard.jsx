import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Car, CheckCircle2, ChevronRight, Wrench,
  AlertCircle, TrendingUp, Plus, X, Save, Trash2
} from 'lucide-react';
import { useStore, STATUSES } from '../hooks/useStore';
import { getStatusClass, getStatusLabel } from '../utils/statusUtils';
import DashboardLayout from '../components/DashboardLayout';
import './AdvisorDashboard.css';

const NAV_ITEMS = [{ id: 'vehicles', icon: Car, label: 'My Vehicles' }];

export default function AdvisorDashboard() {
  const navigate = useNavigate();
  const { vehicles, inventory, services, updateVehicleStatus, updateVehicle, useInventoryPart: consumePart } = useStore();

  const [advisorName] = useState(() => {
    const name = localStorage.getItem('currentAdvisorName');
    const id = localStorage.getItem('currentAdvisorId');
    if (!name || !id) return '';
    return name;
  });
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showWorkModal, setShowWorkModal] = useState(false);
  const [workForm, setWorkForm] = useState({ serviceId: '', partId: '', quantity: 1 });
  const [showStatusModal, setShowStatusModal] = useState(false);

  useEffect(() => {
    if (!advisorName) navigate('/login');
  }, [advisorName, navigate]);

  const myVehicles = vehicles.filter(v => v.assignedAdvisor === advisorName && v.status !== 'DELIVERED');
  const completedToday = vehicles.filter(v =>
    v.assignedAdvisor === advisorName && v.status === 'DELIVERED' && v.date === new Date().toDateString()
  ).length;

  const inService = myVehicles.filter(v => v.status === 'IN_SERVICE').length;
  const qcPending = myVehicles.filter(v => v.status === 'QC_PENDING').length;
  const readyForDelivery = myVehicles.filter(v => v.status === 'READY_FOR_DELIVERY').length;

  const calculateTotalCost = (v) => (v.works || []).reduce((s, w) => s + (w.partCost || 0) + (w.laborCost || 0), 0);

  const handleAddWork = () => {
    if (!selectedVehicle || !workForm.serviceId) return;
    const service = services.find(s => s.id === workForm.serviceId);
    const part = workForm.partId ? inventory.find(p => p.id === workForm.partId) : null;
    const work = {
      id: Date.now(),
      serviceId: workForm.serviceId,
      serviceName: service?.name,
      partId: workForm.partId || null,
      partName: part?.name || null,
      quantity: workForm.quantity,
      partCost: part ? part.cost * workForm.quantity : 0,
      laborCost: service?.labor || 0,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };
    const updatedWorks = [...(selectedVehicle.works || []), work];
    updateVehicle(selectedVehicle.id, { works: updatedWorks });
    setSelectedVehicle({ ...selectedVehicle, works: updatedWorks });
    if (workForm.partId) consumePart(workForm.partId, workForm.quantity);
    setWorkForm({ serviceId: '', partId: '', quantity: 1 });
    setShowWorkModal(false);
  };

  const handleRemoveWork = (workId) => {
    const updatedWorks = selectedVehicle.works.filter(w => w.id !== workId);
    updateVehicle(selectedVehicle.id, { works: updatedWorks });
    setSelectedVehicle({ ...selectedVehicle, works: updatedWorks });
  };

  const handleStatusChange = (vehicle, status) => {
    updateVehicleStatus(vehicle.id, status);
    setShowStatusModal(false);
    setSelectedVehicle(null);
  };

  const handleLogout = () => {
    localStorage.removeItem('currentAdvisorId');
    localStorage.removeItem('currentAdvisorName');
    navigate('/login');
  };

  if (!advisorName) return null;

  return (
    <DashboardLayout
      role="Service Advisor"
      subtitle="Repair Workspace"
      navItems={NAV_ITEMS.map(i => ({ ...i, badge: myVehicles.length }))}
      activeNav="vehicles"
      onNavChange={() => {}}
      topbarTitle="Repair Workspace"
      profileName={advisorName}
      profileSub="Service Advisor"
      onLogout={handleLogout}
    >
      {/* Stats */}
      <div className="stat-grid">
        {[
          { label: 'Active', value: myVehicles.length, icon: Car, cls: 'accent' },
          { label: 'In Service', value: inService, icon: Wrench, cls: 'purple' },
          { label: 'QC Pending', value: qcPending, icon: AlertCircle, cls: 'warning' },
          { label: 'Ready', value: readyForDelivery, icon: CheckCircle2, cls: 'success' },
          { label: 'Completed', value: completedToday, icon: TrendingUp, cls: 'teal' },
        ].map((s, i) => (
          <motion.div key={s.label} className={`stat-card ${s.cls}`}
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
            <div className={`stat-icon ${s.cls}`}><s.icon size={20} /></div>
            <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
          </motion.div>
        ))}
      </div>

      {/* Vehicles */}
      {myVehicles.length === 0 ? (
        <div className="empty-state"><div className="empty-state-icon"><Car size={32} /></div><div className="empty-state-title">No vehicles assigned</div><div className="empty-state-text">Wait for reception to assign vehicles</div></div>
      ) : (
        <div className="grid-auto">
          {myVehicles.map((v, i) => {
            const isSelected = selectedVehicle?.id === v.id;
            const totalCost = calculateTotalCost(v);
            return (
              <motion.div key={v.id} className={`section-card adv-card ${isSelected ? 'selected' : ''}`}
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
                <div className="adv-card-header">
                  <div className="adv-card-image"><Car size={36} /></div>
                  <span className={`status-badge ${getStatusClass(v.status)}`}>
                    {v.status === 'IN_SERVICE' && <Wrench size={11} />}
                    {getStatusLabel(v.status)}
                  </span>
                </div>

                <div className="adv-card-body">
                  <div className="adv-card-title">{v.makeModel}</div>
                  <div className="adv-card-plate">{v.plate}</div>
                  <div className="adv-card-customer"><span>Customer</span><strong>{v.fullName}</strong></div>
                  {v.complaint && <div className="adv-card-complaint"><span>Issue</span><p>{v.complaint}</p></div>}
                  {totalCost > 0 && <div className="adv-card-cost"><span>Work Cost</span><strong>₹{totalCost}</strong></div>}

                  <div className="adv-card-actions">
                    <motion.button className="btn-primary btn-sm" whileTap={{ scale: 0.97 }}
                      onClick={() => { setSelectedVehicle(v); setShowWorkModal(true); }}>
                      <Plus size={14} /> Add Work
                    </motion.button>
                    <button className="btn-secondary btn-sm" onClick={() => setSelectedVehicle(isSelected ? null : v)}>
                      <ChevronRight size={14} />
                    </button>
                  </div>

                  <AnimatePresence>
                    {isSelected && (
                      <motion.div className="adv-detail" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                        <div className="adv-detail-section">
                          <div className="adv-detail-title">Details</div>
                          {v.mileage && <div className="adv-detail-row"><span>Mileage</span><span>{v.mileage}</span></div>}
                          <div className="adv-detail-row"><span>Checked In</span><span>{v.time}</span></div>
                          {v.phone && <div className="adv-detail-row"><span>Phone</span><span>{v.phone}</span></div>}
                          {v.email && <div className="adv-detail-row"><span>Email</span><span>{v.email}</span></div>}
                        </div>

                        {v.works && v.works.length > 0 && (
                          <div className="adv-detail-section">
                            <div className="adv-detail-title">Work Performed</div>
                            {v.works.map(w => (
                              <div key={w.id} className="adv-work-item">
                                <div className="adv-work-top">
                                  <div><div className="adv-work-name">{w.serviceName}</div>{w.partName && <div className="adv-work-part">{w.partName} x{w.quantity}</div>}</div>
                                  <button className="btn-icon" style={{ color: '#f87171' }} onClick={() => handleRemoveWork(w.id)}><Trash2 size={12} /></button>
                                </div>
                                <div className="adv-work-bottom"><span>{w.timestamp}</span><span className="adv-work-amount">₹{(w.partCost || 0) + (w.laborCost || 0)}</span></div>
                              </div>
                            ))}
                            <div className="adv-work-total"><span>Total</span><strong>₹{totalCost}</strong></div>
                          </div>
                        )}

                        {v.statusHistory?.length > 0 && (
                          <div className="adv-detail-section">
                            <div className="adv-detail-title">Status History</div>
                            {v.statusHistory.map((h, j) => (
                              <div key={j} className="adv-history-row">
                                <span className={`adv-history-dot ${getStatusClass(h.status)}`} />
                                <span>{h.status.replace(/_/g, ' ')}</span>
                                <span className="adv-history-time">{h.time}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {v.status !== 'READY_FOR_DELIVERY' && (
                          <button className="btn-primary" style={{ width: '100%', marginTop: 8 }}
                            onClick={() => { setSelectedVehicle(v); setShowStatusModal(true); }}>
                            <CheckCircle2 size={16} /> Update Status
                          </button>
                        )}
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Work Modal */}
      <AnimatePresence>
        {showWorkModal && selectedVehicle && (
          <motion.div className="modal-overlay" onClick={() => setShowWorkModal(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal-card" onClick={e => e.stopPropagation()} initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}>
              <div className="modal-header"><h3 className="modal-title">Add Work — {selectedVehicle.plate}</h3><button className="modal-close" onClick={() => setShowWorkModal(false)}><X size={18} /></button></div>
              <div className="adv-modal-body">
                <div className="form-field"><label className="form-label">Service Type</label>
                  <select className="form-select" value={workForm.serviceId} onChange={e => setWorkForm({ ...workForm, serviceId: e.target.value })}>
                    <option value="">Select a service...</option>
                    {services.map(s => <option key={s.id} value={s.id}>{s.name} (₹{s.labor})</option>)}
                  </select>
                </div>
                <div className="form-field"><label className="form-label">Part (Optional)</label>
                  <select className="form-select" value={workForm.partId} onChange={e => setWorkForm({ ...workForm, partId: e.target.value })}>
                    <option value="">No part</option>
                    {inventory.map(p => <option key={p.id} value={p.id}>{p.name} (₹{p.cost}, Stock: {p.stock})</option>)}
                  </select>
                </div>
                {workForm.partId && (
                  <div className="form-field"><label className="form-label">Quantity</label>
                    <input className="form-input" type="number" min="1" value={workForm.quantity} onChange={e => setWorkForm({ ...workForm, quantity: parseInt(e.target.value) || 1 })} />
                  </div>
                )}
                <button className="btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={handleAddWork}><Save size={15} /> Add Work</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Status Modal */}
      <AnimatePresence>
        {showStatusModal && selectedVehicle && (
          <motion.div className="modal-overlay" onClick={() => setShowStatusModal(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal-card" onClick={e => e.stopPropagation()} initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }}>
              <div className="modal-header"><h3 className="modal-title">Update Status — {selectedVehicle.plate}</h3><button className="modal-close" onClick={() => setShowStatusModal(false)}><X size={18} /></button></div>
              <div className="adv-status-options">
                {STATUSES.filter(s => s !== 'CHECKED_IN' && s !== 'WAITING_FOR_ADVISOR' && s !== 'ADVISOR_ASSIGNED').map(s => (
                  <motion.button key={s}
                    className={`adv-status-option ${selectedVehicle.status === s ? 'active' : ''}`}
                    onClick={() => handleStatusChange(selectedVehicle, s)}
                    whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
                    <span className={`adv-status-dot ${getStatusClass(s)}`} />
                    {s.replace(/_/g, ' ')}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
