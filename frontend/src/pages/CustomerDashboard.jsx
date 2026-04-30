import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  CarFront, LogOut, Car, Clock, CheckCircle2, AlertCircle,
  MapPin, Phone, Mail, ChevronRight, Eye, Download, CreditCard,
  MessageSquare, X, ArrowRight
} from 'lucide-react';
import { useStore, STATUS_COLORS } from '../hooks/useStore';
import './CustomerDashboard.css';

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const { vehicles } = useStore();

  const [customerEmail, setCustomerEmail] = useState('');
  const [customerName, setCustomerName] = useState('');
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showBillModal, setShowBillModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({
    cardName: '',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    amount: 0
  });
  const [paymentStatus, setPaymentStatus] = useState(null);

  useEffect(() => {
    const email = localStorage.getItem('currentCustomerEmail');
    const name = localStorage.getItem('currentCustomerName');
    if (!email || !name) navigate('/login');
    setCustomerEmail(email);
    setCustomerName(name);
  }, [navigate]);

  // Get customer's vehicles
  const myVehicles = vehicles.filter(v => v.email === customerEmail);

  // Get vehicle status info
  const getStatusInfo = (status) => {
    const statusMap = {
      'CHECKED_IN': { label: 'Checked In', color: '#6b7280', icon: '✓' },
      'WAITING_FOR_ADVISOR': { label: 'Waiting for Advisor', color: '#f59e0b', icon: '⏳' },
      'ADVISOR_ASSIGNED': { label: 'Advisor Assigned', color: '#3b82f6', icon: '👤' },
      'IN_SERVICE': { label: 'In Service', color: '#8b5cf6', icon: '🔧' },
      'QC_PENDING': { label: 'QC Pending', color: '#f97316', icon: '✓' },
      'READY_FOR_DELIVERY': { label: 'Ready for Delivery', color: '#10b981', icon: '✓' },
      'DELIVERED': { label: 'Delivered', color: '#1a9e5c', icon: '✓' }
    };
    return statusMap[status] || { label: status, color: '#999', icon: '?' };
  };

  // Calculate bill amount
  const calculateBillAmount = (vehicle) => {
    if (!vehicle.works || vehicle.works.length === 0) return 0;
    const subtotal = vehicle.works.reduce((sum, w) => sum + (w.partCost || 0) + (w.laborCost || 0), 0);
    return Math.round(subtotal * 1.18); // Include 18% GST
  };

  // Handle payment
  const handlePayment = () => {
    if (!paymentForm.cardName || !paymentForm.cardNumber || !paymentForm.expiryDate || !paymentForm.cvv) {
      alert('Please fill all payment details');
      return;
    }
    
    // Simulate payment processing
    setPaymentStatus('processing');
    setTimeout(() => {
      setPaymentStatus('success');
      setTimeout(() => {
        setPaymentStatus(null);
        setShowPaymentModal(false);
        setPaymentForm({ cardName: '', cardNumber: '', expiryDate: '', cvv: '', amount: 0 });
        setShowBillModal(false);
        setSelectedVehicle(null);
      }, 2000);
    }, 1500);
  };

  const handleLogout = () => {
    localStorage.removeItem('currentCustomerEmail');
    localStorage.removeItem('currentCustomerName');
    navigate('/login');
  };

  if (!customerEmail) return null;

  return (
    <div className="cust-layout">
      {/* ── Sidebar ── */}
      <aside className="cust-sidebar">
        <div className="cust-brand">
          <div className="cust-brand-icon"><CarFront size={20} /></div>
          <div>
            <div className="cust-brand-name">Vardhan's Garage</div>
            <div className="cust-brand-sub">Customer Portal</div>
          </div>
        </div>

        <nav className="cust-nav">
          <div className="cust-nav-item active">
            <Car size={18} /> My Vehicles
            {myVehicles.length > 0 && <span className="cust-nav-badge">{myVehicles.length}</span>}
          </div>
        </nav>

        <div className="cust-sidebar-footer">
          <div className="cust-profile">
            <div className="cust-profile-avatar">{customerName.charAt(0)}</div>
            <div>
              <div className="cust-profile-name">{customerName}</div>
              <div className="cust-profile-email">{customerEmail}</div>
            </div>
          </div>
          <button className="cust-logout-btn" onClick={handleLogout}>
            <LogOut size={16} /> Logout
          </button>
        </div>
      </aside>

      {/* ── Main ── */}
      <main className="cust-main">
        {/* Top bar */}
        <div className="cust-topbar">
          <div>
            <div className="cust-topbar-title">My Service Vehicles</div>
            <div className="cust-topbar-sub">Track your vehicle service status</div>
          </div>
          <div className="cust-topbar-right">
            <span className="cust-role-tag">Customer</span>
          </div>
        </div>

        {/* Content */}
        <div className="cust-content">
          {myVehicles.length === 0 ? (
            <div className="cust-empty">
              <Car size={48} />
              <p>No vehicles found</p>
              <span>Your service vehicles will appear here</span>
            </div>
          ) : (
            <div className="cust-vehicles-grid">
              {myVehicles.map(v => {
                const statusInfo = getStatusInfo(v.status);
                const billAmount = calculateBillAmount(v);
                const isReadyForDelivery = v.status === 'READY_FOR_DELIVERY';
                
                return (
                  <div key={v.id} className="cust-vehicle-card">
                    {/* Vehicle header */}
                    <div className="cust-vehicle-header">
                      <div>
                        <div className="cust-vehicle-plate">{v.plate}</div>
                        <div className="cust-vehicle-model">{v.makeModel}</div>
                      </div>
                      <span className="cust-status-badge" style={{ background: statusInfo.color + '22', color: statusInfo.color }}>
                        {statusInfo.label}
                      </span>
                    </div>

                    {/* Progress bar */}
                    {(() => {
                      const statuses = ['CHECKED_IN', 'WAITING_FOR_ADVISOR', 'IN_SERVICE', 'QC_PENDING', 'READY_FOR_DELIVERY', 'DELIVERED'];
                      const currentIdx = statuses.indexOf(v.status);
                      const progressPercent = ((currentIdx + 1) / statuses.length) * 100;
                      
                      let barColor = '#ef4444'; // red for checked_in, waiting, in_service
                      if (v.status === 'QC_PENDING') barColor = '#f59e0b'; // yellow for qc_pending
                      if (v.status === 'READY_FOR_DELIVERY' || v.status === 'DELIVERED') barColor = '#10b981'; // green for ready and delivered
                      
                      return (
                        <div className="cust-progress-section">
                          <div className="cust-progress-bar-container">
                            <div className="cust-progress-bar-background">
                              <div 
                                className="cust-progress-bar-fill" 
                                style={{ 
                                  width: `${progressPercent}%`,
                                  backgroundColor: barColor
                                }}
                              />
                            </div>
                            <div className="cust-progress-percentage">{progressPercent.toFixed(0)}%</div>
                          </div>
                          <div className="cust-progress-labels">
                            {['CHECKED_IN', 'WAITING_FOR_ADVISOR', 'IN_SERVICE', 'QC_PENDING', 'READY_FOR_DELIVERY', 'DELIVERED'].map((status, idx) => (
                              <div key={status} className={`cust-progress-label ${v.status === status ? 'active' : ''}`}>
                                <span className="cust-label-text">{status.replace(/_/g, ' ')}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      );
                    })()}

                    {/* Vehicle info */}
                    <div className="cust-vehicle-info">
                      <div className="cust-info-row">
                        <span className="cust-info-label">Check-in Date</span>
                        <span className="cust-info-value">{v.date}</span>
                      </div>
                      <div className="cust-info-row">
                        <span className="cust-info-label">Check-in Time</span>
                        <span className="cust-info-value">{v.time}</span>
                      </div>
                      {v.assignedAdvisor && (
                        <div className="cust-info-row">
                          <span className="cust-info-label">Service Advisor</span>
                          <span className="cust-info-value">{v.assignedAdvisor}</span>
                        </div>
                      )}
                      {v.complaint && (
                        <div className="cust-info-row">
                          <span className="cust-info-label">Issue</span>
                          <span className="cust-info-value">{v.complaint}</span>
                        </div>
                      )}
                    </div>

                    {/* Work summary */}
                    {v.works && v.works.length > 0 && (
                      <div className="cust-work-summary">
                        <div className="cust-work-count">{v.works.length} service(s) performed</div>
                        <div className="cust-work-cost">
                          Total: <strong>₹{v.works.reduce((sum, w) => sum + (w.partCost || 0) + (w.laborCost || 0), 0)}</strong>
                        </div>
                      </div>
                    )}

                    {/* Action buttons */}
                    <div className="cust-vehicle-actions">
                      <button className="cust-detail-btn" onClick={() => setSelectedVehicle(v)}>
                        <Eye size={16} /> View Details
                      </button>
                      {isReadyForDelivery && (
                        <button className="cust-bill-btn" onClick={() => {
                          setSelectedVehicle(v);
                          setShowBillModal(true);
                        }}>
                          <Download size={16} /> View Bill
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </main>

      {/* ── Vehicle Details Modal ── */}
      {selectedVehicle && !showBillModal && (
        <div className="cust-modal-overlay" onClick={() => setSelectedVehicle(null)}>
          <div className="cust-modal" onClick={e => e.stopPropagation()}>
            <div className="cust-modal-header">
              <div>
                <div className="cust-modal-title">{selectedVehicle.plate} - {selectedVehicle.makeModel}</div>
                <div className="cust-modal-sub">Service Details</div>
              </div>
              <button className="cust-modal-close" onClick={() => setSelectedVehicle(null)}><X size={20} /></button>
            </div>

            <div className="cust-modal-content">
              {/* Vehicle Info */}
              <div className="cust-modal-section">
                <div className="cust-modal-section-title">Vehicle Information</div>
                <div className="cust-modal-info-grid">
                  <div className="cust-info-item">
                    <span className="cust-info-label">Registration</span>
                    <span className="cust-info-value">{selectedVehicle.plate}</span>
                  </div>
                  <div className="cust-info-item">
                    <span className="cust-info-label">Model</span>
                    <span className="cust-info-value">{selectedVehicle.makeModel}</span>
                  </div>
                  <div className="cust-info-item">
                    <span className="cust-info-label">Mileage</span>
                    <span className="cust-info-value">{selectedVehicle.mileage || 'N/A'}</span>
                  </div>
                  <div className="cust-info-item">
                    <span className="cust-info-label">Status</span>
                    <span className="cust-status-badge" style={{ background: STATUS_COLORS[selectedVehicle.status] + '22', color: STATUS_COLORS[selectedVehicle.status] }}>
                      {selectedVehicle.status.replace(/_/g, ' ')}
                    </span>
                  </div>
                </div>
              </div>

              {/* Service Info */}
              <div className="cust-modal-section">
                <div className="cust-modal-section-title">Service Information</div>
                <div className="cust-modal-info-grid">
                  <div className="cust-info-item">
                    <span className="cust-info-label">Check-in Date</span>
                    <span className="cust-info-value">{selectedVehicle.date}</span>
                  </div>
                  <div className="cust-info-item">
                    <span className="cust-info-label">Check-in Time</span>
                    <span className="cust-info-value">{selectedVehicle.time}</span>
                  </div>
                  <div className="cust-info-item">
                    <span className="cust-info-label">Service Advisor</span>
                    <span className="cust-info-value">{selectedVehicle.assignedAdvisor || 'Not assigned'}</span>
                  </div>
                  <div className="cust-info-item">
                    <span className="cust-info-label">Issue</span>
                    <span className="cust-info-value">{selectedVehicle.complaint || 'No complaint noted'}</span>
                  </div>
                </div>
              </div>

              {/* Work Performed */}
              {selectedVehicle.works && selectedVehicle.works.length > 0 && (
                <div className="cust-modal-section">
                  <div className="cust-modal-section-title">Work Performed</div>
                  <div className="cust-work-list">
                    {selectedVehicle.works.map((w, idx) => (
                      <div key={idx} className="cust-work-item">
                        <div className="cust-work-header">
                          <span className="cust-work-service">{w.serviceName}</span>
                          <span className="cust-work-time">{w.timestamp}</span>
                        </div>
                        {w.partName && (
                          <div className="cust-work-detail">
                            <span>Part: {w.partName}</span>
                            <span>Qty: {w.quantity}</span>
                            <span>₹{w.partCost}</span>
                          </div>
                        )}
                        <div className="cust-work-cost">
                          <span>Labor: ₹{w.laborCost}</span>
                          <span className="cust-work-total">Total: ₹{(w.partCost || 0) + (w.laborCost || 0)}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                  <div className="cust-work-summary-box">
                    <span>Total Work Cost:</span>
                    <span className="cust-work-total-amount">₹{selectedVehicle.works.reduce((sum, w) => sum + (w.partCost || 0) + (w.laborCost || 0), 0)}</span>
                  </div>
                </div>
              )}

              {/* Status History */}
              {selectedVehicle.statusHistory && selectedVehicle.statusHistory.length > 0 && (
                <div className="cust-modal-section">
                  <div className="cust-modal-section-title">Status History</div>
                  <div className="cust-history-list">
                    {selectedVehicle.statusHistory.map((h, i) => (
                      <div key={i} className="cust-history-item">
                        <span className="cust-history-dot" style={{ background: STATUS_COLORS[h.status] }} />
                        <span className="cust-history-status">{h.status.replace(/_/g, ' ')}</span>
                        <span className="cust-history-time">{h.time}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Action buttons */}
              <div className="cust-modal-actions">
                {selectedVehicle.status === 'READY_FOR_DELIVERY' && (
                  <button className="cust-pay-btn" onClick={() => {
                    setShowBillModal(true);
                  }}>
                    <CreditCard size={16} /> View & Pay Bill
                  </button>
                )}
                <button className="cust-close-btn" onClick={() => setSelectedVehicle(null)}>
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Bill Modal ── */}
      {showBillModal && selectedVehicle && (
        <div className="cust-modal-overlay" onClick={() => setShowBillModal(false)}>
          <div className="cust-modal cust-bill-modal" onClick={e => e.stopPropagation()}>
            <div className="cust-modal-header">
              <div>
                <div className="cust-modal-title">Service Bill</div>
                <div className="cust-modal-sub">{selectedVehicle.plate} - {selectedVehicle.makeModel}</div>
              </div>
              <button className="cust-modal-close" onClick={() => setShowBillModal(false)}><X size={20} /></button>
            </div>

            <div className="cust-modal-content">
              <div className="cust-bill">
                <div className="cust-bill-header">
                  <div className="cust-bill-shop">
                    <div className="cust-bill-shop-name">Vardhan's Garage</div>
                    <div className="cust-bill-shop-sub">Professional Service</div>
                  </div>
                </div>

                <div className="cust-bill-info">
                  <div className="cust-bill-row">
                    <span>Vehicle:</span>
                    <span>{selectedVehicle.plate} - {selectedVehicle.makeModel}</span>
                  </div>
                  <div className="cust-bill-row">
                    <span>Customer:</span>
                    <span>{customerName}</span>
                  </div>
                  <div className="cust-bill-row">
                    <span>Email:</span>
                    <span>{customerEmail}</span>
                  </div>
                  <div className="cust-bill-row">
                    <span>Date:</span>
                    <span>{selectedVehicle.date}</span>
                  </div>
                </div>

                <div className="cust-bill-items">
                  <div className="cust-bill-items-header">
                    <span>Service</span>
                    <span>Amount</span>
                  </div>
                  {selectedVehicle.works && selectedVehicle.works.map((w, idx) => (
                    <div key={idx} className="cust-bill-item">
                      <span>{w.serviceName} {w.partName ? `(${w.partName} x${w.quantity})` : ''}</span>
                      <span>₹{(w.partCost || 0) + (w.laborCost || 0)}</span>
                    </div>
                  ))}
                </div>

                <div className="cust-bill-totals">
                  {(() => {
                    const subtotal = selectedVehicle.works ? selectedVehicle.works.reduce((sum, w) => sum + (w.partCost || 0) + (w.laborCost || 0), 0) : 0;
                    const gst = Math.round(subtotal * 0.18);
                    const total = subtotal + gst;
                    return (
                      <>
                        <div className="cust-bill-total-row">
                          <span>Subtotal:</span>
                          <span>₹{subtotal}</span>
                        </div>
                        <div className="cust-bill-total-row">
                          <span>GST (18%):</span>
                          <span>₹{gst}</span>
                        </div>
                        <div className="cust-bill-total-row cust-bill-grand-total">
                          <span>Total Amount Due:</span>
                          <span>₹{total}</span>
                        </div>
                      </>
                    );
                  })()}
                </div>
              </div>

              {/* Payment section */}
              <div className="cust-payment-section">
                <button className="cust-pay-now-btn" onClick={() => {
                  const subtotal = selectedVehicle.works ? selectedVehicle.works.reduce((sum, w) => sum + (w.partCost || 0) + (w.laborCost || 0), 0) : 0;
                  const total = Math.round(subtotal * 1.18);
                  setPaymentForm({ ...paymentForm, amount: total });
                  setShowPaymentModal(true);
                }}>
                  <CreditCard size={16} /> Pay Now
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Payment Modal ── */}
      {showPaymentModal && selectedVehicle && (
        <div className="cust-modal-overlay" onClick={() => !paymentStatus && setShowPaymentModal(false)}>
          <div className="cust-modal cust-payment-modal" onClick={e => e.stopPropagation()}>
            <div className="cust-modal-header">
              <div>
                <div className="cust-modal-title">Payment Details</div>
                <div className="cust-modal-sub">Amount Due: ₹{paymentForm.amount}</div>
              </div>
              {!paymentStatus && (
                <button className="cust-modal-close" onClick={() => setShowPaymentModal(false)}><X size={20} /></button>
              )}
            </div>

            <div className="cust-modal-content">
              {paymentStatus === 'processing' && (
                <div className="cust-payment-processing">
                  <div className="cust-spinner" />
                  <p>Processing Payment...</p>
                </div>
              )}

              {paymentStatus === 'success' && (
                <div className="cust-payment-success">
                  <CheckCircle2 size={48} />
                  <p>Payment Successful!</p>
                  <span>Your bill has been paid successfully</span>
                </div>
              )}

              {!paymentStatus && (
                <div className="cust-payment-form">
                  <div className="cust-field">
                    <label>Cardholder Name</label>
                    <input
                      type="text"
                      placeholder="John Doe"
                      value={paymentForm.cardName}
                      onChange={e => setPaymentForm({ ...paymentForm, cardName: e.target.value })}
                    />
                  </div>

                  <div className="cust-field">
                    <label>Card Number</label>
                    <input
                      type="text"
                      placeholder="1234 5678 9012 3456"
                      maxLength="19"
                      value={paymentForm.cardNumber}
                      onChange={e => {
                        let val = e.target.value.replace(/\s/g, '');
                        val = val.replace(/(\d{4})/g, '$1 ').trim();
                        setPaymentForm({ ...paymentForm, cardNumber: val });
                      }}
                    />
                  </div>

                  <div className="cust-field-row">
                    <div className="cust-field">
                      <label>Expiry Date</label>
                      <input
                        type="text"
                        placeholder="MM/YY"
                        maxLength="5"
                        value={paymentForm.expiryDate}
                        onChange={e => {
                          let val = e.target.value.replace(/\D/g, '');
                          if (val.length >= 2) val = val.slice(0, 2) + '/' + val.slice(2, 4);
                          setPaymentForm({ ...paymentForm, expiryDate: val });
                        }}
                      />
                    </div>
                    <div className="cust-field">
                      <label>CVV</label>
                      <input
                        type="text"
                        placeholder="123"
                        maxLength="3"
                        value={paymentForm.cvv}
                        onChange={e => setPaymentForm({ ...paymentForm, cvv: e.target.value.replace(/\D/g, '') })}
                      />
                    </div>
                  </div>

                  <div className="cust-payment-buttons">
                    <button className="cust-pay-submit-btn" onClick={handlePayment}>
                      <CreditCard size={16} /> Pay ₹{paymentForm.amount}
                    </button>
                    <button className="cust-cancel-btn" onClick={() => setShowPaymentModal(false)}>
                      Cancel
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
