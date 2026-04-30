import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CarFront, LogOut, LayoutDashboard, Car, Users,
  ClipboardList, CheckCircle2, Clock, ChevronRight,
  Info, Wrench, AlertTriangle, FileText
} from 'lucide-react';
import { useStore, STATUS_COLORS } from '../hooks/useStore';
import './ReceptionDashboard.css';

const NAV = [
  { id: 'queue',    icon: ClipboardList,  label: 'Service Queue'   },
  { id: 'vehicles', icon: Car,            label: 'All Vehicles'    },
  { id: 'advisors', icon: Users,          label: 'Advisors'        },
];

export default function ReceptionDashboard() {
  const navigate = useNavigate();
  const { vehicles, staff, updateVehicle, updateVehicleStatus } = useStore();

  const [activeNav,      setActiveNav]      = useState('queue');
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [selectedAdvisor, setSelectedAdvisor] = useState(null);
  const [assignSuccess,   setAssignSuccess]   = useState(false);
  const [detailVehicle,   setDetailVehicle]   = useState(null);
  const [billVehicle,     setBillVehicle]     = useState(null);

  const advisors = staff.filter(s => s.role === 'Service Advisor');

  // Vehicles waiting for advisor assignment
  const queueVehicles = vehicles.filter(v =>
    v.status === 'CHECKED_IN' || v.status === 'WAITING_FOR_ADVISOR'
  );

  // All non-delivered for status view
  const activeVehicles = vehicles.filter(v => v.status !== 'DELIVERED');

  // Workload per advisor
  const getLoad = (advisorName) =>
    vehicles.filter(v => v.assignedAdvisor === advisorName && v.status !== 'DELIVERED').length;

  const getLoadColor = (load) => {
    if (load >= 5) return 'red';
    if (load >= 3) return 'orange';
    return 'green';
  };

  const getWaitMins = (vehicle) => {
    if (!vehicle.checkinTimestamp) return null;
    return Math.floor((Date.now() - vehicle.checkinTimestamp) / 60000);
  };

  // ── Assign advisor ──
  const handleConfirmAssign = () => {
    if (!selectedVehicle || !selectedAdvisor) return;
    const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    updateVehicle(selectedVehicle.id, {
      assignedAdvisor: selectedAdvisor.name,
      status: 'ADVISOR_ASSIGNED',
      statusHistory: [
        ...(selectedVehicle.statusHistory || []),
        { status: 'ADVISOR_ASSIGNED', time: now },
      ],
    });
    setAssignSuccess(true);
    setSelectedVehicle(null);
    setSelectedAdvisor(null);
    setTimeout(() => setAssignSuccess(false), 3000);
  };

  return (
    <div className="rec-layout">

      {/* ── Sidebar ── */}
      <aside className="rec-sidebar">
        <div className="rec-brand">
          <div className="rec-brand-icon"><CarFront size={20} /></div>
          <div>
            <div className="rec-brand-name">Vardhan's Garage</div>
            <div className="rec-brand-sub">Professional Service</div>
          </div>
        </div>

        <nav className="rec-nav">
          {NAV.map(({ id, icon: Icon, label }) => (
            <div key={id}
              className={`rec-nav-item ${activeNav === id ? 'active' : ''}`}
              onClick={() => { setActiveNav(id); setSelectedVehicle(null); setSelectedAdvisor(null); }}>
              <Icon size={18} /> {label}
              {id === 'queue' && queueVehicles.length > 0 &&
                <span className="rec-nav-badge">{queueVehicles.length}</span>}
            </div>
          ))}
        </nav>

        <div className="rec-sidebar-footer">
          <div className="rec-role-badge">Role: Receptionist</div>
          <button className="rec-logout-btn" onClick={() => navigate('/login')}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="rec-main">

        {/* Top bar */}
        <div className="rec-topbar">
          <div className="rec-topbar-title">
            {{ queue: 'Service Queue', vehicles: 'All Vehicles', advisors: 'Service Advisors' }[activeNav]}
          </div>
          <div className="rec-topbar-right">
            <span className="rec-role-tag">Role: Receptionist</span>
          </div>
        </div>

        {assignSuccess && (
          <div className="rec-success-toast">
            <CheckCircle2 size={16} /> Advisor assigned successfully.
          </div>
        )}

        {/* ══ QUEUE VIEW ══ */}
        {activeNav === 'queue' && (
          <div className="rec-queue-layout">

            {/* Left: vehicle list */}
            <div className="rec-queue-list-wrap">
              <div className="rec-queue-header">
                <span className="rec-queue-title">Waiting for Advisor</span>
                <span className="rec-queue-sub">{queueVehicles.length} vehicle{queueVehicles.length !== 1 ? 's' : ''} in queue</span>
              </div>

              {queueVehicles.length === 0 ? (
                <div className="rec-empty"><Car size={32} /><p>No vehicles waiting</p></div>
              ) : (
                <div className="rec-vehicle-list">
                  {queueVehicles.map(v => {
                    const mins = getWaitMins(v);
                    const isSelected = selectedVehicle?.id === v.id;
                    return (
                      <div key={v.id}
                        className={`rec-vehicle-card ${isSelected ? 'selected' : ''} ${mins >= 30 ? 'urgent' : ''}`}
                        onClick={() => { setSelectedVehicle(v); setSelectedAdvisor(null); }}>
                        <div className="rec-vehicle-card-top">
                          {mins !== null && (
                            <span className={`rec-wait-badge ${mins >= 30 ? 'red' : mins >= 15 ? 'orange' : 'blue'}`}>
                              {mins >= 30 && <AlertTriangle size={11} />}
                              WAITING {mins}m
                            </span>
                          )}
                          <span className="rec-plate-tag">{v.plate}</span>
                        </div>
                        <div className="rec-vehicle-card-name">{v.makeModel}</div>
                        <div className="rec-vehicle-card-row"><Users size={13} /> {v.fullName}</div>
                        {v.complaint && <div className="rec-vehicle-card-row"><Wrench size={13} /> {v.complaint}</div>}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right: assign panel */}
            <div className="rec-assign-panel">
              {!selectedVehicle ? (
                <div className="rec-assign-placeholder">
                  <ChevronRight size={32} />
                  <p>Select a vehicle from the queue to assign an advisor</p>
                </div>
              ) : (
                <>
                  {/* Vehicle detail */}
                  <div className="rec-assign-vehicle-info">
                    <div className="rec-assign-label">ASSIGNING VEHICLE</div>
                    <div className="rec-assign-vehicle-name">
                      {selectedVehicle.makeModel}
                      <span className="rec-assign-plate">{selectedVehicle.plate}</span>
                    </div>
                    {selectedVehicle.complaint && (
                      <p className="rec-assign-complaint">{selectedVehicle.complaint}</p>
                    )}
                    <div className="rec-assign-customer">
                      <span>Customer</span>
                      <strong>{selectedVehicle.fullName}</strong>
                      {selectedVehicle.phone && <span>{selectedVehicle.phone}</span>}
                    </div>
                  </div>

                  {/* Advisor cards */}
                  <div className="rec-advisors-label">
                    <Users size={15} /> Available Service Advisors
                  </div>

                  {advisors.length === 0 ? (
                    <div className="rec-empty"><Users size={28}/><p>No advisors added by manager yet</p></div>
                  ) : (
                    <div className="rec-advisor-cards">
                      {advisors.map(a => {
                        const load      = getLoad(a.name);
                        const loadColor = getLoadColor(load);
                        const isChosen  = selectedAdvisor?.id === a.id;
                        const pct       = Math.min((load / 6) * 100, 100);
                        return (
                          <div key={a.id}
                            className={`rec-advisor-card ${isChosen ? 'chosen' : ''} ${a.status !== 'Active' ? 'inactive' : ''}`}
                            onClick={() => a.status === 'Active' && setSelectedAdvisor(a)}>
                            <div className="rec-advisor-card-top">
                              <div className="rec-advisor-avatar">{a.name.charAt(0)}</div>
                              <div className="rec-advisor-card-info">
                                <div className="rec-advisor-card-name">
                                  {a.name}
                                  {isChosen && <CheckCircle2 size={15} className="rec-chosen-check" />}
                                </div>
                                <div className="rec-advisor-card-role">{a.role}</div>
                              </div>
                            </div>
                            <div className="rec-advisor-workload-row">
                              <span>Current Workload</span>
                              <span className={`rec-load-val ${loadColor}`}>{load} Vehicles</span>
                            </div>
                            <div className="rec-load-bar-wrap">
                              <div className="rec-load-bar" style={{ width: `${pct}%`, background: loadColor === 'red' ? '#ef4444' : loadColor === 'orange' ? '#f97316' : '#3b82f6' }} />
                            </div>
                            {loadColor === 'red'
                              ? <div className="rec-load-warning red"><AlertTriangle size={12} /> High Workload</div>
                              : load === 0
                              ? <div className="rec-load-warning green"><CheckCircle2 size={12} /> Available Now</div>
                              : <div className="rec-load-warning gray"><Clock size={12} /> Est. ~{load * 15} mins</div>
                            }
                            {a.status !== 'Active' && <div className="rec-inactive-overlay">Inactive</div>}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {selectedAdvisor && (
                    <button className="rec-confirm-btn" onClick={handleConfirmAssign}>
                      <CheckCircle2 size={18} /> Confirm Assignment
                    </button>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* ══ ALL VEHICLES VIEW ══ */}
        {activeNav === 'vehicles' && (
          <div className="rec-vehicles-section">
            <div className="rec-vehicles-grid">
              {vehicles.length === 0 ? (
                <div className="rec-empty full"><Car size={36}/><p>No vehicles checked in yet</p></div>
              ) : (
                vehicles.map(v => (
                  <div key={v.id} className="rec-veh-card" onClick={() => setDetailVehicle(detailVehicle?.id === v.id ? null : v)}>
                    <div className="rec-veh-card-top">
                      <div>
                        <div className="rec-veh-plate">{v.plate}</div>
                        <div className="rec-veh-model">{v.makeModel}</div>
                      </div>
                      <span className="rec-status-badge"
                        style={{ background: STATUS_COLORS[v.status] + '22', color: STATUS_COLORS[v.status] }}>
                        {v.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="rec-veh-customer"><Users size={13} /> {v.fullName}</div>
                    {v.assignedAdvisor && <div className="rec-veh-advisor"><Wrench size={13} /> {v.assignedAdvisor}</div>}

                    {/* Expanded detail */}
                    {detailVehicle?.id === v.id && (
                      <div className="rec-veh-detail">
                        <div className="rec-detail-grid">
                          {v.phone     && <div className="rec-detail-row"><span>Phone</span><span>{v.phone}</span></div>}
                          {v.email     && <div className="rec-detail-row"><span>Email</span><span>{v.email}</span></div>}
                          {v.mileage   && <div className="rec-detail-row"><span>Mileage</span><span>{v.mileage} mi</span></div>}
                          {v.complaint && <div className="rec-detail-row"><span>Complaint</span><span>{v.complaint}</span></div>}
                          <div className="rec-detail-row"><span>Checked In</span><span>{v.time} — {v.date}</span></div>
                        </div>
                        {/* Status history */}
                        {v.statusHistory?.length > 0 && (
                          <div className="rec-status-history">
                            <div className="rec-history-title">Status History</div>
                            {v.statusHistory.map((h, i) => (
                              <div key={i} className="rec-history-row">
                                <span className="rec-history-dot" style={{ background: STATUS_COLORS[h.status] }} />
                                <span className="rec-history-status">{h.status.replace(/_/g, ' ')}</span>
                                <span className="rec-history-time">{h.time}</span>
                              </div>
                            ))}
                          </div>
                        )}
                        {/* Bill button for ready vehicles */}
                        {v.status === 'READY_FOR_DELIVERY' && (
                          <button className="rec-bill-btn" onClick={() => setBillVehicle(v)}>
                            <FileText size={14} /> Generate Bill
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ══ ADVISORS VIEW ══ */}
        {activeNav === 'advisors' && (
          <div className="rec-advisors-section">
            {advisors.length === 0 ? (
              <div className="rec-empty full"><Users size={36}/><p>No advisors added by manager yet</p></div>
            ) : (
              <div className="rec-advisors-full-grid">
                {advisors.map(a => {
                  const load       = getLoad(a.name);
                  const loadColor  = getLoadColor(load);
                  const pct        = Math.min((load / 6) * 100, 100);
                  const myVehicles = vehicles.filter(v => v.assignedAdvisor === a.name && v.status !== 'DELIVERED');
                  const delivered  = vehicles.filter(v => v.assignedAdvisor === a.name && v.status === 'DELIVERED').length;

                  return (
                    <div key={a.id} className="rec-advisor-full-card">
                      <div className="rec-advisor-full-header">
                        <div className="rec-advisor-avatar large">{a.name.charAt(0)}</div>
                        <div>
                          <div className="rec-advisor-full-name">{a.name}</div>
                          <div className="rec-advisor-full-role">{a.role}</div>
                          <span className={`rec-advisor-status-tag ${a.status === 'Active' ? 'green' : 'gray'}`}>
                            {a.status}
                          </span>
                        </div>
                        <div className="rec-advisor-full-stats">
                          <div className="rec-advisor-stat">
                            <div className="rec-advisor-stat-val">{load}</div>
                            <div className="rec-advisor-stat-label">Active</div>
                          </div>
                          <div className="rec-advisor-stat">
                            <div className="rec-advisor-stat-val">{delivered}</div>
                            <div className="rec-advisor-stat-label">Delivered</div>
                          </div>
                        </div>
                      </div>

                      <div className="rec-advisor-workload-row">
                        <span>Workload</span>
                        <span className={`rec-load-val ${loadColor}`}>{load} / 6 vehicles</span>
                      </div>
                      <div className="rec-load-bar-wrap">
                        <div className="rec-load-bar" style={{ width: `${pct}%`, background: loadColor === 'red' ? '#ef4444' : loadColor === 'orange' ? '#f97316' : '#3b82f6' }} />
                      </div>

                      {/* Vehicles under this advisor */}
                      {myVehicles.length > 0 && (
                        <div className="rec-advisor-vehicles">
                          <div className="rec-advisor-vehicles-title">Current Vehicles</div>
                          {myVehicles.map(v => (
                            <div key={v.id} className="rec-advisor-vehicle-row">
                              <div>
                                <div className="rec-veh-plate small">{v.plate}</div>
                                <div className="rec-veh-model small">{v.makeModel}</div>
                              </div>
                              <span className="rec-status-badge small"
                                style={{ background: STATUS_COLORS[v.status] + '22', color: STATUS_COLORS[v.status] }}>
                                {v.status.replace(/_/g, ' ')}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

      </main>

      {/* ── Bill Modal ── */}
      {billVehicle && (
        <div className="rec-bill-modal-overlay" onClick={() => setBillVehicle(null)}>
          <div className="rec-bill-modal" onClick={e => e.stopPropagation()}>
            <div className="rec-bill-header">
              <h2>SERVICE BILL / INVOICE</h2>
              <button className="rec-bill-close" onClick={() => setBillVehicle(null)}>×</button>
            </div>
            <div className="rec-bill-content">
              <div className="rec-bill-section">
                <div className="rec-bill-title">Shop Details</div>
                <div className="rec-bill-row"><span>Shop Name:</span><span>Vardhan's Garage</span></div>
                <div className="rec-bill-row"><span>Invoice No:</span><span>INV-{billVehicle.id.toString().slice(-4)}</span></div>
                <div className="rec-bill-row"><span>Date:</span><span>{new Date().toLocaleDateString()}</span></div>
              </div>

              <div className="rec-bill-section">
                <div className="rec-bill-title">Customer Details</div>
                <div className="rec-bill-row"><span>Name:</span><span>{billVehicle.fullName}</span></div>
                <div className="rec-bill-row"><span>Contact:</span><span>{billVehicle.phone || 'N/A'}</span></div>
                <div className="rec-bill-row"><span>Vehicle:</span><span>{billVehicle.plate} - {billVehicle.makeModel}</span></div>
              </div>

              <div className="rec-bill-section">
                <div className="rec-bill-title">Service Details</div>
                <div className="rec-bill-row"><span>Advisor:</span><span>{billVehicle.assignedAdvisor || 'N/A'}</span></div>
                <div className="rec-bill-row"><span>Service Date:</span><span>{billVehicle.date}</span></div>
              </div>

              {/* Work items */}
              {billVehicle.works && billVehicle.works.length > 0 && (
                <div className="rec-bill-section">
                  <div className="rec-bill-title">Work Performed</div>
                  <table className="rec-bill-table">
                    <thead>
                      <tr>
                        <th>Description</th>
                        <th>Qty</th>
                        <th>Unit Price (₹)</th>
                        <th>Total (₹)</th>
                      </tr>
                    </thead>
                    <tbody>
                      {billVehicle.works.map(w => (
                        <tr key={w.id}>
                          <td>{w.serviceName}{w.partName ? ` - ${w.partName}` : ''}</td>
                          <td>{w.quantity}</td>
                          <td>{w.partCost + w.laborCost}</td>
                          <td>{w.partCost + w.laborCost}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {/* Totals */}
              <div className="rec-bill-section">
                <div className="rec-bill-total-row">
                  <span>Subtotal:</span>
                  <span>₹{billVehicle.works ? billVehicle.works.reduce((sum, w) => sum + w.partCost + w.laborCost, 0) : 0}</span>
                </div>
                <div className="rec-bill-total-row">
                  <span>GST (18%):</span>
                  <span>₹{Math.round((billVehicle.works ? billVehicle.works.reduce((sum, w) => sum + w.partCost + w.laborCost, 0) : 0) * 0.18)}</span>
                </div>
                <div className="rec-bill-total-row grand">
                  <span>TOTAL AMOUNT DUE:</span>
                  <span>₹{Math.round((billVehicle.works ? billVehicle.works.reduce((sum, w) => sum + w.partCost + w.laborCost, 0) : 0) * 1.18)}</span>
                </div>
              </div>

              <button className="rec-bill-print" onClick={() => window.print()}>
                Print Bill
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
