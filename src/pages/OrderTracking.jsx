import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import MapTracker from '../components/MapTracker';
import StarRating from '../components/StarRating';
import { Clock, PhoneCall, MessageSquare, ShieldAlert, CheckCircle, ArrowLeft, RefreshCw } from 'lucide-react';

const OrderTracking = () => {
  const { 
    orders, 
    currentUser, 
    trackingOrderId, 
    setTrackingOrderId, 
    updateOrderStatus, 
    rateOrder,
    setActiveTab, 
    triggerNotification 
  } = useContext(AppContext);

  // Review states
  const [chefRating, setChefRating] = useState(5);
  const [foodRating, setFoodRating] = useState(5);
  const [deliveryRating, setDeliveryRating] = useState(5);
  const [reviewText, setReviewText] = useState('');
  
  // Simulation switches
  const [simulate72hExpired, setSimulate72hExpired] = useState(false);
  const [showCancelWarning, setShowCancelWarning] = useState(false);

  // Locate current active tracking order
  const order = orders.find(o => o.id === trackingOrderId) || orders.find(o => o.userId === currentUser.id);

  useEffect(() => {
    if (order) {
      setTrackingOrderId(order.id);
    }
  }, [order]);

  const handleCancelOrder = () => {
    if (!order) return;
    
    // Cancellation policy: user can cancel free of charge before chef accepts
    const isFree = order.status === 'PLACED';
    
    if (isFree) {
      updateOrderStatus(order.id, 'CANCELLED');
      triggerNotification('Order Cancelled', 'Your order was cancelled successfully. Full refund initiated.', 'success');
      setShowCancelWarning(false);
    } else {
      // Confirmed or preparing
      updateOrderStatus(order.id, 'CANCELLED');
      triggerNotification('Order Cancelled', 'Order cancelled after acceptance. A 15% cancellation fee has been charged.', 'warning');
      setShowCancelWarning(false);
    }
  };

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!order) return;

    // Content Moderation check (EC-RAT-03)
    const profanityList = ['spam', 'badwords', 'scam', 'abuse'];
    const hasProfanity = profanityList.some(word => reviewText.toLowerCase().includes(word));

    const ratingData = {
      chefRating,
      foodRating,
      deliveryRating,
      reviewText,
      status: hasProfanity ? 'flagged' : 'approved'
    };

    rateOrder(order.id, ratingData);

    if (hasProfanity) {
      triggerNotification('Review Flagged', 'Your review contains restricted keywords and is held for admin review.', 'warning');
    } else {
      triggerNotification('Review Saved', 'Your feedback was published on chef profile.', 'success');
    }
  };

  if (!order) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white' }} className="glass-panel animate-fade-in-up" id="empty-orders-view">
        <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No Active Orders</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.9rem' }}>
          You have no current or past orders listed on this account.
        </p>
        <button className="btn btn-primary" onClick={() => setActiveTab('user-home')}>
          Explore Food Feed
        </button>
      </div>
    );
  }

  const getStatusNumber = (status) => {
    switch (status) {
      case 'PLACED': return 1;
      case 'CONFIRMED': return 2;
      case 'PREPARING': return 3;
      case 'READY': return 4;
      case 'OUT_FOR_DELIVERY': return 5;
      case 'DELIVERED': return 6;
      default: return 0;
    }
  };

  const currentStep = getStatusNumber(order.status);
  const isCancelled = order.status === 'CANCELLED';

  // Check if rating window is expired (72h post-delivery) (EC-RAT-02)
  const isRatingWindowExpired = simulate72hExpired || (order.timestamps.delivered && Date.now() - order.timestamps.delivered > 259200000);

  return (
    <div className="animate-fade-in-up" style={{ padding: '24px 0' }} id={`order-tracking-screen-${order.id}`}>
      {/* Header back navigation */}
      <div className="flex-between" style={{ marginBottom: '20px' }}>
        <button 
          onClick={() => setActiveTab('user-home')}
          style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 600, color: 'var(--text-muted)' }}
          id="tracking-back-home"
        >
          <ArrowLeft size={16} />
          <span>Go Explore Feed</span>
        </button>

        <select 
          value={order.id} 
          onChange={(e) => setTrackingOrderId(e.target.value)}
          style={{ padding: '6px 12px', borderRadius: '4px', border: '1px solid var(--border-light)', fontSize: '0.85rem' }}
          id="select-active-order-track"
        >
          {orders.filter(o => o.userId === currentUser.id).map(o => (
            <option key={o.id} value={o.id}>Order {o.id} ({o.status})</option>
          ))}
        </select>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '24px', alignItems: 'start' }} className="tracking-grid-layout">
        
        {/* Left Side: Map Tracker and Driver Contacts */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Map Tracker element */}
          {!isCancelled && order.status !== 'DELIVERED' && (
            <MapTracker order={order} />
          )}

          {/* Cancelled Banner */}
          {isCancelled && (
            <div className="glass-panel" style={{ background: 'hsl(0, 75%, 97%)', border: '1px solid var(--color-error)', color: 'var(--color-error)', padding: '20px', borderRadius: 'var(--radius-md)', textAlign: 'center' }} id="order-cancelled-splash">
              <ShieldAlert size={40} style={{ margin: '0 auto 10px auto' }} />
              <h3 style={{ fontSize: '1.2rem', marginBottom: '4px' }}>Order Cancelled</h3>
              <p style={{ fontSize: '0.85rem' }}>This order was cancelled. Refund has been credited to your payment method.</p>
            </div>
          )}

          {/* Delivered Banner */}
          {order.status === 'DELIVERED' && (
            <div className="glass-panel" style={{ background: 'hsl(134, 61%, 95%)', border: '1px solid var(--color-success)', color: 'var(--color-success)', padding: '20px', borderRadius: 'var(--radius-md)', textAlign: 'center' }} id="order-delivered-splash">
              <CheckCircle size={40} style={{ margin: '0 auto 10px auto', color: 'var(--color-success)' }} />
              <h3 style={{ fontSize: '1.2rem', marginBottom: '4px', color: 'var(--color-success)' }}>Delivered</h3>
              <p style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>Your order was delivered successfully. Enjoy your homestyle meal!</p>
            </div>
          )}

          {/* Driver Contact & Telemetry Panel */}
          {!isCancelled && order.status !== 'DELIVERED' && (
            <div className="glass-panel" style={{ background: 'white', padding: '20px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }} id="driver-contact-hud">
              <h3 style={{ fontSize: '1rem', marginBottom: '12px' }}>Your Delivery Driver</h3>
              <div className="flex-between">
                <div>
                  <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>{order.driverName}</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Masked VoIP Relay: 555-019-XXXX</div>
                </div>
                <div style={{ display: 'flex', gap: '10px' }}>
                  <button 
                    onClick={() => triggerNotification('Masked VoIP Call', `Dialing driver ${order.driverName} via encrypted VOIP tunnel...`, 'info')}
                    className="btn btn-secondary" 
                    style={{ padding: '8px 14px', borderRadius: 'var(--radius-sm)' }}
                  >
                    <PhoneCall size={14} />
                    <span style={{ fontSize: '0.8rem' }}>Call</span>
                  </button>
                  <button 
                    onClick={() => triggerNotification('SMS Masked Text', `Opening text channel with driver ${order.driverName}...`, 'info')}
                    className="btn btn-outline" 
                    style={{ padding: '8px 14px', borderRadius: 'var(--radius-sm)' }}
                  >
                    <MessageSquare size={14} />
                    <span style={{ fontSize: '0.8rem' }}>SMS</span>
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Side: Order Status Timeline, Cancellation policies, Review Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Order Details & Summary Card */}
          <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '10px' }}>
              Order Status (ID: {order.id})
            </h3>

            {/* Live ETA display */}
            {!isCancelled && order.status !== 'DELIVERED' && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '20px', background: 'var(--primary-light)', padding: '12px', borderRadius: 'var(--radius-sm)' }}>
                <Clock style={{ color: 'var(--primary)' }} size={20} />
                <div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Estimated Delivery Time</div>
                  <div style={{ fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--primary)' }}>Arriving in {order.eta} mins</div>
                </div>
              </div>
            )}

            {/* Vertical Status Timeline tracker */}
            {!isCancelled && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative', paddingLeft: '24px', borderLeft: '2px solid #ddd' }} id="tracking-timeline-list">
                <div style={{ position: 'absolute', left: '-5px', top: '10px', width: '8px', height: '8px', borderRadius: '50%', background: currentStep >= 1 ? 'var(--primary)' : '#ddd' }} />
                <div style={{ opacity: currentStep >= 1 ? 1 : 0.4 }}>
                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>Order Placed</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Awaiting chef confirmation...</div>
                </div>

                <div style={{ position: 'absolute', left: '-5px', top: '56px', width: '8px', height: '8px', borderRadius: '50%', background: currentStep >= 2 ? 'var(--primary)' : '#ddd' }} />
                <div style={{ opacity: currentStep >= 2 ? 1 : 0.4 }}>
                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>Confirmed by Chef</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Chef accepted order. Preparation time SLA set.</div>
                </div>

                <div style={{ position: 'absolute', left: '-5px', top: '102px', width: '8px', height: '8px', borderRadius: '50%', background: currentStep >= 3 ? 'var(--primary)' : '#ddd' }} />
                <div style={{ opacity: currentStep >= 3 ? 1 : 0.4 }}>
                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>Preparing Food</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Home chef is cooking your meal.</div>
                </div>

                <div style={{ position: 'absolute', left: '-5px', top: '148px', width: '8px', height: '8px', borderRadius: '50%', background: currentStep >= 5 ? 'var(--primary)' : '#ddd' }} />
                <div style={{ opacity: currentStep >= 5 ? 1 : 0.4 }}>
                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>Out for Delivery</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Driver collected food from chef. Live GPS active.</div>
                </div>

                <div style={{ position: 'absolute', left: '-5px', top: '194px', width: '8px', height: '8px', borderRadius: '50%', background: currentStep >= 6 ? 'var(--primary)' : '#ddd' }} />
                <div style={{ opacity: currentStep >= 6 ? 1 : 0.4 }}>
                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>Delivered</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Order left at delivery point. Enjoy!</div>
                </div>
              </div>
            )}

            {/* Cancellation policies triggers */}
            {!isCancelled && order.status !== 'DELIVERED' && (
              <div style={{ marginTop: '24px', borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '20px' }}>
                {showCancelWarning ? (
                  <div style={{ background: 'hsl(0, 75%, 97%)', border: '1px solid var(--color-error)', padding: '12px', borderRadius: 'var(--radius-sm)', marginBottom: '12px' }}>
                    <div style={{ fontSize: '0.8rem', color: 'var(--color-error)', fontWeight: 'bold', marginBottom: '8px' }}>
                      {order.status === 'PLACED' ? 'Confirm free cancellation?' : 'A 15% cancellation fee applies because the chef has already confirmed this order. Proceed?'}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={handleCancelOrder} className="btn btn-primary" style={{ flex: 1, padding: '6px', fontSize: '0.75rem', background: 'var(--color-error)' }} id="confirm-cancel-order">
                        Yes, Cancel Order
                      </button>
                      <button onClick={() => setShowCancelWarning(false)} className="btn btn-outline" style={{ flex: 1, padding: '6px', fontSize: '0.75rem' }}>
                        No, Keep Order
                      </button>
                    </div>
                  </div>
                ) : (
                  <button 
                    onClick={() => setShowCancelWarning(true)}
                    style={{
                      width: '100%',
                      background: 'none',
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '8px',
                      color: 'var(--color-error)',
                      cursor: 'pointer',
                      fontSize: '0.8rem',
                      fontWeight: 'bold'
                    }}
                    id="trigger-cancel-order"
                  >
                    Cancel Order
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Ratings & Reviews Panel (EC-RAT-01, EC-RAT-02, EC-RAT-03 validations) */}
          {order.status === 'DELIVERED' && (
            <div className="glass-panel animate-fade-in-up" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }} id="ratings-review-portal">
              <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '10px' }}>
                Rate Your Meal Experience
              </h3>

              {order.rating ? (
                /* Already rated state */
                <div style={{ background: 'rgba(0,0,0,0.01)', padding: '16px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border-light)' }}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                      <span>Chef Rating</span>
                      <StarRating rating={order.rating.chefRating} size={14} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                      <span>Food Quality</span>
                      <StarRating rating={order.rating.foodRating} size={14} />
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem' }}>
                      <span>Delivery Experience</span>
                      <StarRating rating={order.rating.deliveryRating} size={14} />
                    </div>
                    {order.rating.reviewText && (
                      <div style={{ fontSize: '0.85rem', color: 'var(--text-main)', marginTop: '8px', fontStyle: 'italic', borderTop: '1px solid #eee', paddingTop: '8px' }}>
                        "{order.rating.reviewText}"
                      </div>
                    )}
                    {order.rating.status === 'flagged' && (
                      <span className="badge" style={{ background: 'var(--color-warning)', color: 'white', fontSize: '0.65rem', alignSelf: 'flex-start', marginTop: '6px' }}>
                        Pending Moderation (Profanity filter flagged)
                      </span>
                    )}
                  </div>
                </div>
              ) : isRatingWindowExpired ? (
                /* Rating window expired (EC-RAT-02) */
                <div style={{ background: 'rgba(0,0,0,0.02)', padding: '16px', borderRadius: 'var(--radius-sm)', textAlign: 'center' }}>
                  <p style={{ color: 'var(--text-muted)', fontSize: '0.8rem', margin: 0 }}>
                    ⚠️ The 72-hour feedback rating window for this order has expired. Rating options are no longer available.
                  </p>
                </div>
              ) : (
                /* Ratings Input form */
                <form onSubmit={handleReviewSubmit}>
                  
                  {/* Simulate 72h expired switch */}
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '16px', cursor: 'pointer' }}>
                    <input 
                      type="checkbox" 
                      checked={simulate72hExpired} 
                      onChange={(e) => setSimulate72hExpired(e.target.checked)} 
                    />
                    <span>Simulate 72h window expired</span>
                  </label>

                  <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', marginBottom: '16px' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Rate Chef {order.chefName}</span>
                      <StarRating rating={chefRating} onChange={setChefRating} editable={true} size={20} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Rate Food Quality</span>
                      <StarRating rating={foodRating} onChange={setFoodRating} editable={true} size={20} />
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>Rate Delivery Service</span>
                      <StarRating rating={deliveryRating} onChange={setDeliveryRating} editable={true} size={20} />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label" htmlFor="review-textarea-field">Write Review (Max. 300 characters)</label>
                    <textarea 
                      className="form-input" 
                      rows={3} 
                      maxLength={300}
                      placeholder="Share your experience (tip: type 'spam' to test profanity filters)..."
                      value={reviewText}
                      onChange={(e) => setReviewText(e.target.value)}
                      id="review-textarea-field"
                    />
                  </div>

                  <button type="submit" className="btn btn-primary" style={{ width: '100%' }} id="submit-review-btn">
                    Submit Feedback
                  </button>

                </form>
              )}
            </div>
          )}

        </div>

      </div>

      <style>{`
        @media (min-width: 992px) {
          .tracking-grid-layout {
            grid-template-columns: 1.2fr 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default OrderTracking;
