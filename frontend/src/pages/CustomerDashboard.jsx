import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Car, CheckCircle2, CreditCard, X, Eye, ArrowRight
} from 'lucide-react';
import { useStore } from '../hooks/useStore';
import { getStatusClass, getStatusLabel } from '../utils/statusUtils';
import DashboardLayout from '../components/DashboardLayout';
import './CustomerDashboard.css';

const NAV_ITEMS = [{ id: 'vehicles', icon: Car, label: 'My Vehicles' }];

const SERVICE_STEPS = ['CHECKED_IN', 'WAITING_FOR_ADVISOR', 'IN_SERVICE', 'QC_PENDING', 'READY_FOR_DELIVERY', 'DELIVERED'];

export default function CustomerDashboard() {
  const navigate = useNavigate();
  const { vehicles } = useStore();

  const [customerEmail] = useState(() => localStorage.getItem('currentCustomerEmail') || '');
  const [customerName] = useState(() => localStorage.getItem('currentCustomerName') || '');
  const [selectedVehicle, setSelectedVehicle] = useState(null);
  const [showBillModal, setShowBillModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [paymentForm, setPaymentForm] = useState({ cardName: '', cardNumber: '', expiryDate: '', cvv: '', amount: 0 });
  const [paymentStatus, setPaymentStatus] = useState(null);

  useEffect(() => {
    if (!customerEmail || !customerName) navigate('/login');
  }, [customerEmail, customerName, navigate]);

  const myVehicles = vehicles.filter(v => v.email === customerEmail);

  const calculateBillAmount = (v) => {
    if (!v.works || v.works.length === 0) return 0;
    return Math.round(v.works.reduce((s, w) => s + (w.partCost || 0) + (w.laborCost || 0), 0) * 1.18);
  };

  const handlePayment = () => {
    if (!paymentForm.cardName || !paymentForm.cardNumber || !paymentForm.expiryDate || !paymentForm.cvv) return;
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
    <DashboardLayout
      role="Customer"
      subtitle="Service Portal"
      navItems={NAV_ITEMS.map(i => ({ ...i, badge: myVehicles.length }))}
      activeNav="vehicles"
      onNavChange={() => {}}
      topbarTitle="My Service Vehicles"
      profileName={customerName}
      profileSub={customerEmail}
      onLogout={handleLogout}
    >
      {myVehicles.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon"><Car size={32} /></div>
          <div className="empty-state-title">No vehicles found</div>
          <div className="empty-state-text">Your service vehicles will appear here</div>
        </div>
      ) : (
        <div className="cust-grid">
          {myVehicles.map((v, i) => {
            const currentIdx = SERVICE_STEPS.indexOf(v.status);
            const pct = ((currentIdx + 1) / SERVICE_STEPS.length) * 100;
            const barColor = v.status === 'QC_PENDING' ? '#f59e0b' :
              (v.status === 'READY_FOR_DELIVERY' || v.status === 'DELIVERED') ? '#10b981' : '#6366f1';
            const billAmount = calculateBillAmount(v);

            return (
              <motion.div key={v.id} className="section-card cust-card"
                initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.08 }}>
                {/* Header */}
                <div className="cust-card-header">
                  <div>
                    <div className="cust-card-plate">{v.plate}</div>
                    <div className="cust-card-model">{v.makeModel}</div>
                  </div>
                  <span className={`status-badge ${getStatusClass(v.status)}`}>{getStatusLabel(v.status)}</span>
                </div>

                {/* Progress */}
                <div className="cust-progress">
                  <div className="cust-progress-bar-wrap">
                    <motion.div className="cust-progress-bar" initial={{ width: 0 }} animate={{ width: `${pct}%` }}
                      style={{ background: barColor }} transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }} />
                  </div>
                  <div className="cust-progress-pct">{pct.toFixed(0)}%</div>
                </div>

                <div className="cust-progress-steps">
                  {SERVICE_STEPS.map((step, idx) => (
                    <div key={step} className={`cust-step ${idx <= currentIdx ? 'done' : ''} ${step === v.status ? 'current' : ''}`}>
                      <div className="cust-step-dot" />
                      <span>{step.replace(/_/g, ' ')}</span>
                    </div>
                  ))}
                </div>

                {/* Info */}
                <div className="cust-info-grid">
                  <div className="cust-info-row"><span>Check-in</span><span>{v.date} · {v.time}</span></div>
                  {v.assignedAdvisor && <div className="cust-info-row"><span>Advisor</span><span>{v.assignedAdvisor}</span></div>}
                  {v.complaint && <div className="cust-info-row"><span>Issue</span><span>{v.complaint}</span></div>}
                </div>

                {/* Work summary */}
                {v.works && v.works.length > 0 && (
                  <div className="cust-work-summary">
                    <div className="cust-work-meta">
                      <span>{v.works.length} service(s)</span>
                      <span className="cust-work-cost">₹{billAmount}</span>
                    </div>
                  </div>
                )}

                {/* Actions */}
                <div className="cust-card-actions">
                  <button className="btn-secondary btn-sm" onClick={() => setSelectedVehicle(selectedVehicle?.id === v.id ? null : v)}>
                    <Eye size={14} /> {selectedVehicle?.id === v.id ? 'Hide' : 'Details'}
                  </button>
                  {v.status === 'READY_FOR_DELIVERY' && v.works?.length > 0 && (
                    <button className="btn-primary btn-sm" onClick={() => { setSelectedVehicle(v); setShowBillModal(true); }}>
                      <CreditCard size={14} /> View Bill
                    </button>
                  )}
                </div>

                {/* Detail expand */}
                <AnimatePresence>
                  {selectedVehicle?.id === v.id && !showBillModal && (
                    <motion.div className="cust-detail" initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}>
                      {v.statusHistory?.length > 0 && (
                        <div className="cust-detail-section">
                          <div className="cust-detail-title">Status Timeline</div>
                          {v.statusHistory.map((h, j) => (
                            <div key={j} className="cust-timeline-row">
                              <span className={`cust-timeline-dot ${getStatusClass(h.status)}`} />
                              <span>{h.status.replace(/_/g, ' ')}</span>
                              <span className="cust-timeline-time">{h.time}</span>
                            </div>
                          ))}
                        </div>
                      )}
                      {v.works && v.works.length > 0 && (
                        <div className="cust-detail-section">
                          <div className="cust-detail-title">Work Performed</div>
                          {v.works.map((w, idx) => (
                            <div key={idx} className="cust-work-row">
                              <span>{w.serviceName}{w.partName ? ` — ${w.partName}` : ''}</span>
                              <span>₹{(w.partCost || 0) + (w.laborCost || 0)}</span>
                            </div>
                          ))}
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            );
          })}
        </div>
      )}

      {/* Bill Modal */}
      <AnimatePresence>
        {showBillModal && selectedVehicle && (
          <motion.div className="modal-overlay" onClick={() => { setShowBillModal(false); setShowPaymentModal(false); }}
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div className="modal-card cust-bill-modal" onClick={e => e.stopPropagation()}
              initial={{ scale: 0.95, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.95, opacity: 0 }}>
              <div className="modal-header">
                <h3 className="modal-title">Service Bill</h3>
                <button className="modal-close" onClick={() => { setShowBillModal(false); setShowPaymentModal(false); }}><X size={18} /></button>
              </div>

              {!showPaymentModal ? (
                <div className="cust-bill-body">
                  <div className="cust-bill-section">
                    <div className="cust-bill-row"><span>Vehicle</span><span>{selectedVehicle.plate} — {selectedVehicle.makeModel}</span></div>
                    <div className="cust-bill-row"><span>Date</span><span>{selectedVehicle.date}</span></div>
                    <div className="cust-bill-row"><span>Advisor</span><span>{selectedVehicle.assignedAdvisor || 'N/A'}</span></div>
                  </div>

                  {selectedVehicle.works && selectedVehicle.works.length > 0 && (
                    <div className="cust-bill-section">
                      <div className="table-wrap">
                        <div className="table-header cust-bill-table-header"><span>Service</span><span>Amount</span></div>
                        {selectedVehicle.works.map((w, idx) => (
                          <div key={idx} className="table-row cust-bill-table-row">
                            <span>{w.serviceName}{w.partName ? ` (${w.partName} x${w.quantity})` : ''}</span>
                            <span>₹{(w.partCost || 0) + (w.laborCost || 0)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="cust-bill-totals">
                    {(() => {
                      const subtotal = selectedVehicle.works ? selectedVehicle.works.reduce((s, w) => s + (w.partCost || 0) + (w.laborCost || 0), 0) : 0;
                      const gst = Math.round(subtotal * 0.18);
                      return (
                        <>
                          <div className="cust-bill-total-row"><span>Subtotal</span><span>₹{subtotal}</span></div>
                          <div className="cust-bill-total-row"><span>GST (18%)</span><span>₹{gst}</span></div>
                          <div className="cust-bill-total-row grand"><span>Total</span><span>₹{subtotal + gst}</span></div>
                        </>
                      );
                    })()}
                  </div>

                  <button className="btn-primary" style={{ width: '100%', marginTop: 12 }}
                    onClick={() => { setPaymentForm({ ...paymentForm, amount: calculateBillAmount(selectedVehicle) }); setShowPaymentModal(true); }}>
                    <CreditCard size={16} /> Pay Now <ArrowRight size={16} />
                  </button>
                </div>
              ) : (
                <div className="cust-payment-body">
                  {paymentStatus === 'success' ? (
                    <motion.div className="cust-payment-success" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
                      <CheckCircle2 size={48} />
                      <h3>Payment Successful</h3>
                      <p>₹{paymentForm.amount}</p>
                    </motion.div>
                  ) : paymentStatus === 'processing' ? (
                    <div className="cust-payment-processing">
                      <div className="login-spinner" style={{ width: 36, height: 36 }} />
                      <p>Processing payment...</p>
                    </div>
                  ) : (
                    <>
                      <div className="cust-payment-amount">
                        <span>Amount</span>
                        <span className="cust-payment-value">₹{paymentForm.amount}</span>
                      </div>
                      <div className="form-field"><label className="form-label">Cardholder Name</label>
                        <input className="form-input" value={paymentForm.cardName} onChange={e => setPaymentForm({ ...paymentForm, cardName: e.target.value })} placeholder="John Doe" /></div>
                      <div className="form-field"><label className="form-label">Card Number</label>
                        <input className="form-input" value={paymentForm.cardNumber} onChange={e => setPaymentForm({ ...paymentForm, cardNumber: e.target.value })} placeholder="4242 4242 4242 4242" /></div>
                      <div className="grid-2">
                        <div className="form-field"><label className="form-label">Expiry</label>
                          <input className="form-input" value={paymentForm.expiryDate} onChange={e => setPaymentForm({ ...paymentForm, expiryDate: e.target.value })} placeholder="MM/YY" /></div>
                        <div className="form-field"><label className="form-label">CVV</label>
                          <input className="form-input" type="password" value={paymentForm.cvv} onChange={e => setPaymentForm({ ...paymentForm, cvv: e.target.value })} placeholder="***" /></div>
                      </div>
                      <button className="btn-primary" style={{ width: '100%', marginTop: 8 }} onClick={handlePayment}>
                        <CreditCard size={16} /> Confirm Payment
                      </button>
                    </>
                  )}
                </div>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </DashboardLayout>
  );
}
