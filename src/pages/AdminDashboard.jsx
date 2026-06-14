import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  Users, 
  ShieldCheck, 
  FileText, 
  Settings, 
  Trash2, 
  Check, 
  X, 
  DollarSign, 
  Percent, 
  Clock, 
  MapPin, 
  AlertTriangle 
} from 'lucide-react';

const AdminDashboard = () => {
  const { 
    users, 
    dishes, 
    orders, 
    adminSettings, 
    setAdminSettings, 
    approveChef, 
    rejectChef, 
    updateOrderStatus,
    triggerNotification 
  } = useContext(AppContext);

  const [adminTab, setAdminTab] = useState('verifications'); // 'verifications' | 'moderation' | 'disputes' | 'configs'
  
  // Pending verification states
  const [rejectionReason, setRejectionReason] = useState('');
  const [rejectingChefId, setRejectingChefId] = useState(null);

  // Configurations states
  const [baseFee, setBaseFee] = useState(adminSettings.baseDeliveryFee);
  const [perMile, setPerMile] = useState(adminSettings.perMileRate);
  const [serviceFeePercent, setServiceFeePercent] = useState(adminSettings.platformFeePercent);
  const [codToggle, setCodToggle] = useState(adminSettings.codEnabled);
  const [geoRadius, setGeoRadius] = useState(adminSettings.geofencingRadius);

  const pendingChefs = users.filter(u => u.role === 'chef' && u.status === 'pending');
  const allChefs = users.filter(u => u.role === 'chef');

  // Moderation: get all reviews that are flagged
  const flaggedOrders = orders.filter(o => o.rating && o.rating.status === 'flagged');

  // Support Disputes: orders flagged as cancelled or refunded or marked DELIVERED but disputed
  const disputedOrders = orders.filter(o => o.status === 'CANCELLED' || o.status === 'REFUNDED' || o.rating?.chefRating < 3);

  const handleApproveChef = (id) => {
    approveChef(id);
    triggerNotification('Review Success', 'Chef account has been approved and is now live.', 'success');
  };

  const handleRejectSubmit = (e, id) => {
    e.preventDefault();
    if (!rejectionReason.trim()) return;
    rejectChef(id, rejectionReason);
    setRejectingChefId(null);
    setRejectionReason('');
    triggerNotification('Chef Rejected', 'Chef onboarding ticket rejected.', 'warning');
  };

  const handleManualRefund = (orderId) => {
    updateOrderStatus(orderId, 'CANCELLED');
    triggerNotification('Dispute Refunded', `Refund issued successfully for Order ${orderId}.`, 'success');
  };

  const handleSaveConfigs = (e) => {
    e.preventDefault();
    const updated = {
      baseDeliveryFee: parseFloat(baseFee),
      perMileRate: parseFloat(perMile),
      platformFeePercent: parseFloat(serviceFeePercent),
      codEnabled: codToggle,
      geofencingRadius: parseFloat(geoRadius),
      chefApprovalSla: adminSettings.chefApprovalSla
    };
    setAdminSettings(updated);
    triggerNotification('Settings Saved', 'Platform config parameters updated successfully.', 'success');
  };

  return (
    <div className="animate-fade-in-up" style={{ padding: '24px 0' }} id="admin-dashboard-page">
      <h2 style={{ fontSize: '1.6rem', marginBottom: '24px', fontFamily: 'var(--font-family-title)' }}>
        System Administration Control
      </h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '24px',
        alignItems: 'start'
      }} className="admin-grid-layout">
        
        {/* Left Side: Navigation Links */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }} id="admin-sub-navigation">
          <button
            onClick={() => setAdminTab('verifications')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: adminTab === 'verifications' ? 'var(--primary)' : 'white',
              color: adminTab === 'verifications' ? 'white' : 'var(--text-main)',
              fontWeight: 600,
              fontSize: '0.9rem',
              textAlign: 'left',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-sm)'
            }}
            id="admin-tab-verifications"
          >
            <ShieldCheck size={18} />
            <span>Chef Verification ({pendingChefs.length})</span>
          </button>

          <button
            onClick={() => setAdminTab('moderation')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: adminTab === 'moderation' ? 'var(--primary)' : 'white',
              color: adminTab === 'moderation' ? 'white' : 'var(--text-main)',
              fontWeight: 600,
              fontSize: '0.9rem',
              textAlign: 'left',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-sm)'
            }}
            id="admin-tab-moderation"
          >
            <FileText size={18} />
            <span>Review Moderation ({flaggedOrders.length})</span>
          </button>

          <button
            onClick={() => setAdminTab('disputes')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: adminTab === 'disputes' ? 'var(--primary)' : 'white',
              color: adminTab === 'disputes' ? 'white' : 'var(--text-main)',
              fontWeight: 600,
              fontSize: '0.9rem',
              textAlign: 'left',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-sm)'
            }}
            id="admin-tab-disputes"
          >
            <AlertTriangle size={18} />
            <span>Disputes & Refunds ({disputedOrders.length})</span>
          </button>

          <button
            onClick={() => setAdminTab('configs')}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '12px 16px',
              borderRadius: 'var(--radius-sm)',
              border: 'none',
              background: adminTab === 'configs' ? 'var(--primary)' : 'white',
              color: adminTab === 'configs' ? 'white' : 'var(--text-main)',
              fontWeight: 600,
              fontSize: '0.9rem',
              textAlign: 'left',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-sm)'
            }}
            id="admin-tab-configs"
          >
            <Settings size={18} />
            <span>Platform Configurations</span>
          </button>
        </div>

        {/* Right Side: Working Dashboard View */}
        <div style={{ flex: 1 }}>
          
          {/* 1. Chef Onboarding Verification Queue */}
          {adminTab === 'verifications' && (
            <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)' }} id="admin-verifications-panel">
              <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '10px' }}>
                Onboarding Approvals Review Tickets
              </h3>

              {pendingChefs.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>
                  No pending chef applications awaiting verification. Signup a new chef user to populate this list!
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                  {pendingChefs.map(chef => (
                    <div 
                      key={chef.id}
                      style={{
                        border: '1px solid var(--border-light)',
                        borderRadius: 'var(--radius-sm)',
                        padding: '18px',
                        background: 'rgba(110, 58, 237, 0.01)'
                      }}
                      id={`pending-chef-card-${chef.id}`}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '16px' }}>
                        <div>
                          <div style={{ fontWeight: 'bold', fontSize: '1rem' }}>{chef.name}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Email: {chef.email} | Phone: {chef.phone}</div>
                          <div style={{ fontSize: '0.8rem', marginTop: '6px' }}><strong>Specialty:</strong> {chef.specialty}</div>
                          <div style={{ fontSize: '0.8rem', marginTop: '4px', color: 'var(--text-muted)' }}><strong>Bio:</strong> {chef.bio}</div>
                        </div>

                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button 
                            onClick={() => handleApproveChef(chef.id)}
                            className="btn btn-primary" 
                            style={{ padding: '6px 14px', fontSize: '0.75rem', borderRadius: '4px', background: 'var(--color-success)' }}
                            id={`approve-chef-btn-${chef.id}`}
                          >
                            <Check size={14} />
                            <span>Approve</span>
                          </button>
                          
                          <button 
                            onClick={() => setRejectingChefId(chef.id)}
                            className="btn btn-outline" 
                            style={{ padding: '6px 14px', fontSize: '0.75rem', borderRadius: '4px', color: 'var(--color-error)' }}
                            id={`trigger-reject-chef-${chef.id}`}
                          >
                            <X size={14} />
                            <span>Reject</span>
                          </button>
                        </div>
                      </div>

                      {/* Mock Submitted Documents */}
                      <div style={{ display: 'flex', gap: '12px', background: '#fafafa', padding: '10px', borderRadius: '4px', border: '1px solid #ddd' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem' }}>
                          <FileText size={14} style={{ color: 'var(--primary)' }} />
                          <span>Gov_ID_Upload: <strong>{chef.docs?.idCard || 'gov_id.jpg'}</strong></span>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem' }}>
                          <FileText size={14} style={{ color: 'var(--primary)' }} />
                          <span>Safety_Cert: <strong>{chef.docs?.cert || 'food_handler_cert.jpg'}</strong></span>
                        </div>
                      </div>

                      {/* Inline Rejection Reason prompt */}
                      {rejectingChefId === chef.id && (
                        <form onSubmit={(e) => handleRejectSubmit(e, chef.id)} className="animate-fade-in-up" style={{ marginTop: '16px', background: '#fff5f5', padding: '12px', borderRadius: '4px', border: '1px solid var(--color-error)' }}>
                          <div className="form-group" style={{ marginBottom: '8px' }}>
                            <label className="form-label" htmlFor={`reject-reason-${chef.id}`} style={{ fontSize: '0.75rem' }}>Rejection Reason</label>
                            <input 
                              type="text" 
                              className="form-input" 
                              value={rejectionReason}
                              onChange={(e) => setRejectionReason(e.target.value)}
                              placeholder="e.g. ID document is blurry. Please resubmit."
                              id={`reject-reason-${chef.id}`}
                              required
                            />
                          </div>
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button type="submit" className="btn btn-primary" style={{ padding: '4px 10px', fontSize: '0.75rem', background: 'var(--color-error)' }} id={`submit-reject-${chef.id}`}>
                              Submit Rejection
                            </button>
                            <button type="button" onClick={() => setRejectingChefId(null)} className="btn btn-outline" style={{ padding: '4px 10px', fontSize: '0.75rem' }}>
                              Cancel
                            </button>
                          </div>
                        </form>
                      )}

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 2. Content Moderation (Flagged reviews / items) */}
          {adminTab === 'moderation' && (
            <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)' }} id="admin-moderation-panel">
              <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '10px' }}>
                Flagged Customer Reviews (Profanity holds)
              </h3>

              {flaggedOrders.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>
                  No reviews held for moderation.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                  {flaggedOrders.map(o => (
                    <div 
                      key={o.id} 
                      style={{ padding: '16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', background: '#fff9c4' }}
                      id={`flagged-review-${o.id}`}
                    >
                      <div className="flex-between" style={{ marginBottom: '8px' }}>
                        <div>
                          <strong>Order ID: {o.id}</strong>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Customer: {o.userName} | Chef: {o.chefName}</div>
                        </div>
                        <div style={{ display: 'flex', gap: '6px' }}>
                          <button 
                            onClick={() => {
                              o.rating.status = 'approved';
                              triggerNotification('Review Approved', 'Feedback published live.', 'success');
                            }}
                            className="btn btn-primary" 
                            style={{ padding: '4px 8px', fontSize: '0.7rem', borderRadius: '4px', background: 'var(--color-success)' }}
                            id={`approve-review-${o.id}`}
                          >
                            Approve
                          </button>
                          <button 
                            onClick={() => {
                              o.rating = null; // Delete review details
                              triggerNotification('Review Deleted', 'Flagged review deleted permanently.', 'info');
                            }}
                            className="btn btn-outline" 
                            style={{ padding: '4px 8px', fontSize: '0.7rem', borderRadius: '4px', color: 'var(--color-error)' }}
                            id={`delete-review-${o.id}`}
                          >
                            Delete
                          </button>
                        </div>
                      </div>

                      <div style={{ fontSize: '0.85rem', fontStyle: 'italic' }}>
                        "{o.rating.reviewText}"
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 3. Support Disputes Management & Manual Refunds */}
          {adminTab === 'disputes' && (
            <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)' }} id="admin-disputes-panel">
              <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '10px' }}>
                Disputed Orders Trail & Refunds
              </h3>

              {disputedOrders.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>
                  No disputed tickets in queue.
                </p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {disputedOrders.map(o => (
                    <div key={o.id} style={{ border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', padding: '16px' }}>
                      <div className="flex-between" style={{ marginBottom: '12px' }}>
                        <div>
                          <strong>Order ID: {o.id}</strong>
                          <span className="badge" style={{ marginLeft: '8px', background: o.status === 'CANCELLED' ? '#ffebee' : '#e8f5e9', color: o.status === 'CANCELLED' ? 'var(--color-error)' : 'var(--color-success)' }}>
                            {o.status}
                          </span>
                        </div>
                        {o.status !== 'CANCELLED' && o.status !== 'REFUNDED' && (
                          <button
                            onClick={() => handleManualRefund(o.id)}
                            className="btn btn-primary"
                            style={{ padding: '4px 8px', fontSize: '0.7rem', background: 'var(--color-error)' }}
                            id={`refund-dispute-${o.id}`}
                          >
                            Issue Manual Refund
                          </button>
                        )}
                      </div>

                      {/* Display Audit logs trail */}
                      <div style={{ background: '#f9f9f9', padding: '10px', borderRadius: '4px', fontSize: '0.75rem', fontFamily: 'monospace' }}>
                        <div style={{ fontWeight: 'bold', borderBottom: '1px solid #ddd', paddingBottom: '3px', marginBottom: '3px' }}>
                          Telemetry Order Logs Audit
                        </div>
                        <div>• Placed: {new Date(o.timestamps.placed).toLocaleTimeString()}</div>
                        {o.timestamps.confirmed && <div>• Confirmed: {new Date(o.timestamps.confirmed).toLocaleTimeString()}</div>}
                        {o.timestamps.preparing && <div>• Preparing: {new Date(o.timestamps.preparing).toLocaleTimeString()}</div>}
                        {o.timestamps.ready && <div>• Ready: {new Date(o.timestamps.ready).toLocaleTimeString()}</div>}
                        {o.timestamps.outForDelivery && <div>• OutForDelivery: {new Date(o.timestamps.outForDelivery).toLocaleTimeString()}</div>}
                        {o.timestamps.delivered && <div>• Delivered: {new Date(o.timestamps.delivered).toLocaleTimeString()}</div>}
                        {o.timestamps.cancelled && <div>• Cancelled: {new Date(o.timestamps.cancelled).toLocaleTimeString()}</div>}
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 4. Platform Configurations HUD */}
          {adminTab === 'configs' && (
            <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)' }} id="admin-configs-panel">
              <h3 style={{ fontSize: '1.1rem', marginBottom: '20px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '10px' }}>
                Pricing & Geofencing Parameters
              </h3>

              <form onSubmit={handleSaveConfigs}>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="config-base-fee">Base Delivery Fee ($)</label>
                    <input 
                      type="number" 
                      className="form-input" 
                      step="0.1"
                      value={baseFee} 
                      onChange={(e) => setBaseFee(e.target.value)} 
                      id="config-base-fee"
                    />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="config-per-mile">Per-Mile Delivery Rate ($)</label>
                    <input 
                      type="number" 
                      className="form-input" 
                      step="0.05"
                      value={perMile} 
                      onChange={(e) => setPerMile(e.target.value)} 
                      id="config-per-mile"
                    />
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="config-service-fee">Platform Service Fee (%)</label>
                    <input 
                      type="number" 
                      className="form-input" 
                      value={serviceFeePercent} 
                      onChange={(e) => setServiceFeePercent(e.target.value)} 
                      id="config-service-fee"
                    />
                  </div>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="config-geo-radius">Geofencing Radius Boundary (miles)</label>
                    <input 
                      type="number" 
                      className="form-input" 
                      value={geoRadius} 
                      onChange={(e) => setGeoRadius(e.target.value)} 
                      id="config-geo-radius"
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '0.9rem' }}>
                    <input 
                      type="checkbox" 
                      checked={codToggle} 
                      onChange={(e) => setCodToggle(e.target.checked)} 
                      id="config-cod-toggle"
                    />
                    <span>Allow Cash on Delivery (COD) payment option globally</span>
                  </label>
                </div>

                <button type="submit" className="btn btn-secondary" style={{ width: '100%', marginTop: '16px' }} id="save-configs-submit">
                  Save Configurations Parameters
                </button>
              </form>
            </div>
          )}

        </div>

      </div>

      <style>{`
        @media (min-width: 992px) {
          .admin-grid-layout {
            grid-template-columns: 280px 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;
