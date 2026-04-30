import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CarFront, LogOut, Car, CheckCircle2, Clock,
  ChevronRight, Wrench, AlertCircle, TrendingUp,
  Plus, X, Save, Trash2
} from 'lucide-react';
import { useStore, STATUSES, STATUS_COLORS } from '../hooks/useStore';
import './AdvisorDashboard.css';

export default function AdvisorDashboard() {
  const navigate = useNavigate();
  const { vehicles, inventory, services, updateVehicleStatus, updateVehicle, useInventoryPart } = useStore();

  const [advisorName, setAdvisorName] = useState('');
  const [advisorId, setAdvisorId] = useState(null);
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showWorkModal, setShowWorkModal] = useState(false);
  const [workForm, setWorkForm] = useState({ serviceId: '', partId: '', quantity: 1 });
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [newStatus, setNewStatus] = useState('');

  useEffect(() => {
    const name = localStorage.getItem('currentAdvisorName');
    const id = localStorage.getItem('currentAdvisorId');
    if (!name || !id) navigate('/login');
    setAdvisorName(name);
    setAdvisorId(id);
  }, [navigate]);

  // Vehicles assigned to this advisor
  const myVehicles = vehicles.filter(v => v.assignedAdvisor === advisorName && v.status !== 'DELIVERED');
  const completedToday = vehicles.filter(v =>
    v.assignedAdvisor === advisorName && v.status === 'DELIVERED' && v.date === new Date().toDateString()
  ).length;

  const inService = myVehicles.filter(v => v.status === 'IN_SERVICE').length;
  const qcPending = myVehicles.filter(v => v.status === 'QC_PENDING').length;
  const readyForDelivery = myVehicles.filter(v => v.status === 'READY_FOR_DELIVERY').length;

  const getTimeInStatus = (vehicle) => {
    if (!vehicle.statusHistory || vehicle.statusHistory.length === 0) return null;
    return Math.floor(Math.random() * 180) + 15;
  };

  // Add work to vehicle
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
    
    // Update selected vehicle to reflect changes
    setSelectedVehicle({ ...selectedVehicle, works: updatedWorks });
    
    // Use inventory if part was added
    if (workForm.partId) {
      useInventoryPart(workForm.partId, workForm.quantity);
    }
    
    setWorkForm({ serviceId: '', partId: '', quantity: 1 });
    setShowWorkModal(false);
  };

  const handleRemoveWork = (workId) => {
    const updatedWorks = selectedVehicle.works.filter(w => w.id !== workId);
    updateVehicle(selectedVehicle.id, { works: updatedWorks });
    setSelectedVehicle({ ...selectedVehicle, works: updatedWorks });
  };

  const calculateTotalCost = (vehicle) => {
    if (!vehicle.works) return 0;
    return vehicle.works.reduce((sum, w) => sum + w.partCost + w.laborCost, 0);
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
    <div className="adv-layout">

      {/* ── Sidebar ── */}
      <aside className="adv-sidebar">
        <div className="adv-brand">
          <div className="adv-brand-icon"><CarFront size={20} /></div>
          <div>
            <div className="adv-brand-name">Vardhan's Garage</div>
            <div className="adv-brand-sub">Service Excellence</div>
          </div>
        </div>

        <nav className="adv-nav">
          <div className="adv-nav-item active">
            <Car size={18} /> My Vehicles
            {myVehicles.length > 0 && <span className="adv-nav-badge">{myVehicles.length}</span>}
          </div>
        </nav>

        <div className="adv-sidebar-footer">
          <div className="adv-profile">
            <div className="adv-profile-avatar">{advisorName.charAt(0)}</div>
            <div>
              <div className="adv-profile-name">{advisorName}</div>
              <div className="adv-profile-role">Service Advisor</div>
            </div>
          </div>
          <button className="adv-logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="adv-main">

        {/* Top bar */}
        <div className="adv-topbar">
          <div>
            <div className="adv-topbar-title">Repair Workspace</div>
            <div className="adv-topbar-sub">Manage your assigned vehicles</div>
          </div>
          <div className="adv-topbar-right">
            <span className="adv-role-tag">Role: Service Advisor</span>
          </div>
        </div>

        {/* Stats */}
        <div className="adv-stats-bar">
          <div className="adv-stat-card">
            <div className="adv-stat-icon blue"><Car size={18} /></div>
            <div>
              <div className="adv-stat-value">{myVehicles.length}</div>
              <div className="adv-stat-label">Active Vehicles</div>
            </div>
          </div>
          <div className="adv-stat-card">
            <div className="adv-stat-icon purple"><Wrench size={18} /></div>
            <div>
              <div className="adv-stat-value">{inService}</div>
              <div className="adv-stat-label">In Service</div>
            </div>
          </div>
          <div className="adv-stat-card">
            <div className="adv-stat-icon orange"><AlertCircle size={18} /></div>
            <div>
              <div className="adv-stat-value">{qcPending}</div>
              <div className="adv-stat-label">QC Pending</div>
            </div>
          </div>
          <div className="adv-stat-card">
            <div className="adv-stat-icon green"><CheckCircle2 size={18} /></div>
            <div>
              <div className="adv-stat-value">{readyForDelivery}</div>
              <div className="adv-stat-label">Ready for Delivery</div>
            </div>
          </div>
          <div className="adv-stat-card">
            <div className="adv-stat-icon teal"><TrendingUp size={18} /></div>
            <div>
              <div className="adv-stat-value">{completedToday}</div>
              <div className="adv-stat-label">Completed Today</div>
            </div>
          </div>
        </div>

        {/* Vehicles grid */}
        <div className="adv-content">
          {myVehicles.length === 0 ? (
            <div className="adv-empty">
              <Car size={40} />
              <p>No vehicles assigned yet</p>
            </div>
          ) : (
            <div className="adv-vehicles-grid">
              {myVehicles.map(v => {
                const timeInStatus = getTimeInStatus(v);
                const isSelected = selectedVehicle?.id === v.id;
                const totalCost = calculateTotalCost(v);
                return (
                  <div key={v.id} className={`adv-vehicle-card ${isSelected ? 'selected' : ''}`}>
                    {/* Vehicle image placeholder */}
                    <div className="adv-vehicle-image">
                      <div className="adv-image-placeholder">
                        <Car size={48} />
                      </div>
                      <span className={`adv-status-badge ${v.status.toLowerCase().replace(/_/g, '-')}`}>
                        {v.status === 'IN_SERVICE' && <Wrench size={12} />}
                        {v.status === 'QC_PENDING' && <AlertCircle size={12} />}
                        {v.status === 'READY_FOR_DELIVERY' && <CheckCircle2 size={12} />}
                        {v.status.replace(/_/g, ' ')}
                      </span>
                    </div>

                    {/* Vehicle info */}
                    <div className="adv-vehicle-info">
                      <div className="adv-vehicle-header">
                        <div>
                          <div className="adv-vehicle-name">{v.makeModel}</div>
                          <div className="adv-vehicle-plate">{v.plate}</div>
                        </div>
                        <div className="adv-time-in-status">
                          <Clock size={14} />
                          <span>{timeInStatus}m</span>
                        </div>
                      </div>

                      <div className="adv-vehicle-customer">
                        <span>Customer</span>
                        <strong>{v.fullName}</strong>
                      </div>

                      {v.complaint && (
                        <div className="adv-vehicle-complaint">
                          <span>Issue</span>
                          <p>{v.complaint}</p>
                        </div>
                      )}

                      {/* Work cost display */}
                      {totalCost > 0 && (
                        <div className="adv-work-cost">
                          <span>Total Work Cost</span>
                          <strong>₹{totalCost}</strong>
                        </div>
                      )}

                      {/* Action buttons */}
                      <div className="adv-vehicle-actions">
                        <button className="adv-add-work-btn" onClick={() => {
                          setSelectedVehicle(v);
                          setShowWorkModal(true);
                        }}>
                          <Plus size={16} /> Add Work
                        </button>
                        <button className="adv-detail-btn" onClick={() => setSelectedVehicle(isSelected ? null : v)}>
                          <ChevronRight size={16} />
                        </button>
                      </div>

                      {/* Expanded detail */}
                      {isSelected && (
                        <div className="adv-vehicle-detail">
                          <div className="adv-detail-section">
                            <div className="adv-detail-title">Vehicle Details</div>
                            {v.mileage && <div className="adv-detail-row"><span>Mileage</span><span>{v.mileage} mi</span></div>}
                            <div className="adv-detail-row"><span>Checked In</span><span>{v.time}</span></div>
                          </div>

                          {v.phone && (
                            <div className="adv-detail-section">
                              <div className="adv-detail-title">Customer Contact</div>
                              <div className="adv-detail-row"><span>Phone</span><span>{v.phone}</span></div>
                              {v.email && <div className="adv-detail-row"><span>Email</span><span>{v.email}</span></div>}
                            </div>
                          )}

                          {/* Work performed */}
                          {v.works && v.works.length > 0 && (
                            <div className="adv-detail-section">
                              <div className="adv-detail-title">Work Performed</div>
                              {v.works.map(w => (
                                <div key={w.id} className="adv-work-item">
                                  <div className="adv-work-header">
                                    <div>
                                      <div className="adv-work-service">{w.serviceName}</div>
                                      {w.partName && <div className="adv-work-part">{w.partName} x{w.quantity}</div>}
                                    </div>
                                    <button className="adv-work-remove" onClick={() => handleRemoveWork(w.id)}>
                                      <Trash2 size={13} />
                                    </button>
                                  </div>
                                  <div className="adv-work-cost-row">
                                    <span className="adv-work-time">{w.timestamp}</span>
                                    <span className="adv-work-amount">₹{w.partCost + w.laborCost}</span>
                                  </div>
                                </div>
                              ))}
                              <div className="adv-work-total">
                                <span>Total</span>
                                <strong>₹{totalCost}</strong>
                              </div>
                            </div>
                          )}

                          {v.statusHistory?.length > 0 && (
                            <div className="adv-detail-section">
                              <div className="adv-detail-title">Status History</div>
                              {v.statusHistory.map((h, i) => (
                                <div key={i} className="adv-history-row">
                                  <span className="adv-history-dot" style={{ background: STATUS_COLORS[h.status] }} />
                                  <span className="adv-history-status">{h.status.replace(/_/g, ' ')}</span>
                                  <span className="adv-history-time">{h.time}</span>
                                </div>
                              ))}
                            </div>
                          )}

                          {/* Update status button */}
                          {v.status !== 'READY_FOR_DELIVERY' && (
                            <button className="adv-update-status-btn" onClick={() => {
                              setSelectedVehicle(v);
                              setShowStatusModal(true);
                            }}>
                              <CheckCircle2 size={16} /> Update Status
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </main>

      {/* ── Add Work Modal ── */}
      {showWorkModal && selectedVehicle && (
        <div className="adv-modal-overlay" onClick={() => setShowWorkModal(false)}>
          <div className="adv-modal" onClick={e => e.stopPropagation()}>
            <div className="adv-modal-header">
              <span>Add Work — {selectedVehicle.plate}</span>
              <button className="adv-modal-close" onClick={() => setShowWorkModal(false)}><X size={18} /></button>
            </div>
            <div className="adv-modal-body">
              <div className="adv-field">
                <label>Service Type</label>
                <select value={workForm.serviceId} onChange={e => setWorkForm({...workForm, serviceId: e.target.value})}>
                  <option value="">Select a service...</option>
                  {services.map(s => <option key={s.id} value={s.id}>{s.name} (₹{s.labor})</option>)}
                </select>
              </div>
              <div className="adv-field">
                <label>Part Used (Optional)</label>
                <select value={workForm.partId} onChange={e => setWorkForm({...workForm, partId: e.target.value})}>
                  <option value="">No part</option>
                  {inventory.map(p => <option key={p.id} value={p.id}>{p.name} (₹{p.cost}, Stock: {p.stock})</option>)}
                </select>
              </div>
              {workForm.partId && (
                <div className="adv-field">
                  <label>Quantity</label>
                  <input type="number" min="1" value={workForm.quantity} onChange={e => setWorkForm({...workForm, quantity: parseInt(e.target.value) || 1})} />
                </div>
              )}
              <button className="adv-modal-submit" onClick={handleAddWork}>
                <Save size={15} /> Add Work
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Status Modal ── */}
      {showStatusModal && selectedVehicle && (
        <div className="adv-modal-overlay" onClick={() => setShowStatusModal(false)}>
          <div className="adv-modal" onClick={e => e.stopPropagation()}>
            <div className="adv-modal-header">
              <span>Update Status — {selectedVehicle.plate}</span>
              <button className="adv-modal-close" onClick={() => setShowStatusModal(false)}><X size={18} /></button>
            </div>
            <div className="adv-modal-body">
              <div className="adv-status-options">
                {STATUSES.filter(s => s !== 'CHECKED_IN' && s !== 'WAITING_FOR_ADVISOR' && s !== 'ADVISOR_ASSIGNED').map(s => (
                  <button key={s}
                    className={`adv-status-option ${selectedVehicle.status === s ? 'active' : ''}`}
                    onClick={() => handleStatusChange(selectedVehicle, s)}>
                    <span className="adv-status-dot" style={{ background: STATUS_COLORS[s] }} />
                    {s.replace(/_/g, ' ')}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
}
