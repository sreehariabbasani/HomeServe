import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { MapPin, Clock, Tag, ArrowRight, ShieldAlert } from 'lucide-react';

const Checkout = () => {
  const { 
    cart, 
    currentUser, 
    adminSettings, 
    promoCodes, 
    setActiveTab, 
    triggerNotification,
    networkOffline
  } = useContext(AppContext);

  const [address, setAddress] = useState(currentUser?.address || '');
  const [deliveryTimeOption, setDeliveryTimeOption] = useState('asap'); // 'asap' | 'scheduled'
  const [scheduledSlot, setScheduledSlot] = useState('Today, 6:00 PM');
  
  // Promo codes state
  const [promoCodeInput, setPromoCodeInput] = useState('');
  const [activePromo, setActivePromo] = useState(null);
  const [promoError, setPromoError] = useState('');

  // Geofencing warnings state
  const [geofencingError, setGeofencingError] = useState('');

  // Group items by Chef to check totals
  const chefIds = [...new Set(cart.map(item => item.chefId))];
  
  // Recalculate invoice
  let subtotal = cart.reduce((sum, item) => sum + (item.price * item.qty), 0);
  let deliveryFee = 0;
  
  chefIds.forEach(() => {
    // Simulated distance per chef
    const simulatedDistance = 3.2;
    deliveryFee += adminSettings.baseDeliveryFee + (simulatedDistance * adminSettings.perMileRate);
  });

  const platformFee = subtotal * (adminSettings.platformFeePercent / 100);
  const tax = subtotal * 0.08; // 8% local tax
  
  let discount = 0;
  if (activePromo) {
    discount = subtotal * (activePromo.discountPercent / 100);
  }

  const grandTotal = subtotal + deliveryFee + platformFee + tax - discount;

  // Run geofencing address range verification (EC-CHK-01)
  useEffect(() => {
    if (!address.trim()) {
      setGeofencingError('Please enter a delivery address.');
      return;
    }

    const addrLower = address.toLowerCase();
    // Simulate geofencing boundaries check: Columbus, OH is our geofenced market
    const inServiceArea = addrLower.includes('columbus') || addrLower.includes('oh') || addrLower.includes('43210') || addrLower.includes('43');
    
    if (!inServiceArea) {
      // Prompt geofence error
      setGeofencingError('Unfortunately, our chefs do not deliver to your address (Outside 15-mile service area).');
      triggerNotification('Outside Service Area', 'Address is outside the 15-mile geofencing service range.', 'warning');
    } else {
      setGeofencingError('');
    }
  }, [address]);

  // Promo Code verification (EC-PAY-07, EC-PAY-08)
  const handleApplyPromo = (e) => {
    e.preventDefault();
    setPromoError('');
    
    if (!promoCodeInput.trim()) return;

    const code = promoCodes.find(p => p.code.toUpperCase() === promoCodeInput.trim().toUpperCase());
    
    if (!code) {
      setPromoError('This promo code is invalid or has expired.');
      setActivePromo(null);
      triggerNotification('Invalid Promo', 'This promo code is invalid or has expired.', 'warning');
      return;
    }

    if (subtotal < code.minOrder) {
      setPromoError(`This code requires a minimum order of $${code.minOrder.toFixed(2)}.`);
      setActivePromo(null);
      triggerNotification('Min Order Not Met', `Minimum order of $${code.minOrder.toFixed(2)} required.`, 'warning');
      return;
    }

    setActivePromo(code);
    triggerNotification('Promo Applied', `Promo code ${code.code} successfully applied!`, 'success');
  };

  const handleProceedToPayment = () => {
    if (geofencingError) {
      triggerNotification('Geofencing Range Block', 'Unable to checkout. Delivery address is outside service range.', 'error');
      return;
    }
    
    if (cart.length === 0) return;

    // Save temporary checkout session parameters in sessionStorage to load in Payment page
    const checkoutParams = {
      address,
      deliveryTime: deliveryTimeOption === 'asap' ? 'ASAP' : scheduledSlot,
      promoCode: activePromo ? activePromo.code : null,
      subtotal,
      deliveryFee,
      platformFee,
      tax,
      discount,
      grandTotal
    };
    sessionStorage.setItem('hs_checkout_params', JSON.stringify(checkoutParams));

    setActiveTab('payment');
  };

  return (
    <div className="animate-fade-in-up" style={{ padding: '24px 0' }} id="checkout-wizard-page">
      <h2 style={{ fontSize: '1.6rem', marginBottom: '24px', fontFamily: 'var(--font-family-title)' }}>
        Checkout Review
      </h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '24px',
        alignItems: 'start'
      }} className="checkout-grid-layout">
        
        {/* Step inputs */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Step 1: Delivery Address */}
          <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MapPin size={18} style={{ color: 'var(--primary)' }} />
              <span>Step 1: Confirm Delivery Address</span>
            </h3>

            <div className="form-group" style={{ marginBottom: '10px' }}>
              <label className="form-label" htmlFor="checkout-address-input">Street Address</label>
              <input 
                type="text" 
                className="form-input" 
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 123 High Street, Columbus, OH"
                id="checkout-address-input"
                required
              />
            </div>

            {/* Geofence Block Warning */}
            {geofencingError && (
              <div style={{
                background: 'hsl(0, 75%, 95%)',
                border: '1px solid var(--color-error)',
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--color-error)',
                fontSize: '0.85rem',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }} id="geofence-error-banner">
                <ShieldAlert size={18} />
                <span>{geofencingError}</span>
              </div>
            )}
          </div>

          {/* Step 2: Time Selection */}
          <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={18} style={{ color: 'var(--primary)' }} />
              <span>Step 2: Select Delivery Time</span>
            </h3>

            <div style={{ display: 'flex', gap: '12px', marginBottom: '16px' }}>
              <button
                type="button"
                onClick={() => setDeliveryTimeOption('asap')}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${deliveryTimeOption === 'asap' ? 'var(--primary)' : 'var(--border-light)'}`,
                  background: deliveryTimeOption === 'asap' ? 'var(--primary-light)' : 'white',
                  color: deliveryTimeOption === 'asap' ? 'var(--primary)' : 'var(--text-main)',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
                id="time-asap-btn"
              >
                ASAP (Estimated 25-35 mins)
              </button>

              <button
                type="button"
                onClick={() => setDeliveryTimeOption('scheduled')}
                style={{
                  flex: 1,
                  padding: '12px',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${deliveryTimeOption === 'scheduled' ? 'var(--primary)' : 'var(--border-light)'}`,
                  background: deliveryTimeOption === 'scheduled' ? 'var(--primary-light)' : 'white',
                  color: deliveryTimeOption === 'scheduled' ? 'var(--primary)' : 'var(--text-main)',
                  fontWeight: 600,
                  fontSize: '0.85rem',
                  cursor: 'pointer'
                }}
                id="time-scheduled-btn"
              >
                Schedule for Later
              </button>
            </div>

            {deliveryTimeOption === 'scheduled' && (
              <div className="form-group animate-fade-in-up">
                <label className="form-label" htmlFor="time-slot-select">Choose Available Time Slot</label>
                <select
                  id="time-slot-select"
                  value={scheduledSlot}
                  onChange={(e) => setScheduledSlot(e.target.value)}
                  style={{
                    width: '100%',
                    padding: '10px 14px',
                    borderRadius: 'var(--radius-sm)',
                    border: '1px solid var(--border-light)',
                    background: 'white',
                    fontSize: '0.9rem',
                    cursor: 'pointer'
                  }}
                >
                  <option value="Today, 6:00 PM">Today, 6:00 PM</option>
                  <option value="Today, 7:00 PM">Today, 7:00 PM</option>
                  <option value="Today, 8:00 PM">Today, 8:00 PM</option>
                  <option value="Tomorrow, 12:00 PM">Tomorrow, 12:00 PM</option>
                  <option value="Tomorrow, 6:00 PM">Tomorrow, 6:00 PM</option>
                </select>
              </div>
            )}
          </div>

          {/* Promo Code Input */}
          <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Tag size={18} style={{ color: 'var(--primary)' }} />
              <span>Step 3: Apply Promo Code</span>
            </h3>

            <form onSubmit={handleApplyPromo} style={{ display: 'flex', gap: '10px' }}>
              <input
                type="text"
                className="form-input"
                placeholder="Enter promo (e.g. WELCOME10)"
                value={promoCodeInput}
                onChange={(e) => setPromoCodeInput(e.target.value)}
                style={{ flex: 1, textTransform: 'uppercase' }}
                id="promo-input-field"
              />
              <button type="submit" className="btn btn-secondary" style={{ padding: '0 20px', borderRadius: 'var(--radius-sm)' }} id="promo-apply-btn">
                Apply
              </button>
            </form>
            
            {promoError && (
              <span style={{ color: 'var(--color-error)', fontSize: '0.75rem', display: 'block', marginTop: '6px' }} id="promo-error-msg">
                {promoError}
              </span>
            )}
            
            {activePromo && (
              <span style={{ color: 'var(--color-success)', fontSize: '0.75rem', display: 'block', marginTop: '6px', fontWeight: 600 }} id="promo-success-msg">
                ✓ Promo code {activePromo.code} applied! ({activePromo.discountPercent}% off subtotal)
              </span>
            )}
          </div>

        </div>

        {/* Invoice Summary Card */}
        <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '10px' }}>
            Invoice Breakdown
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem', marginBottom: '20px' }}>
            <div className="flex-between">
              <span style={{ color: 'var(--text-muted)' }}>Items Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>

            <div className="flex-between">
              <span style={{ color: 'var(--text-muted)' }}>Delivery Charge</span>
              <span>${deliveryFee.toFixed(2)}</span>
            </div>

            <div className="flex-between">
              <span style={{ color: 'var(--text-muted)' }}>Platform Service Fee</span>
              <span>${platformFee.toFixed(2)}</span>
            </div>

            <div className="flex-between">
              <span style={{ color: 'var(--text-muted)' }}>Estimated Tax</span>
              <span>${tax.toFixed(2)}</span>
            </div>

            {activePromo && (
              <div className="flex-between" style={{ color: 'var(--color-success)', fontWeight: 600 }}>
                <span>Discount ({activePromo.code})</span>
                <span>-${discount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex-between" style={{ borderTop: '2px solid rgba(0,0,0,0.06)', paddingTop: '12px', fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--dark-slate)' }}>
              <span>Grand Total</span>
              <span id="checkout-grand-total">${grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <button
            onClick={handleProceedToPayment}
            className="btn btn-primary"
            style={{ width: '100%', marginBottom: '12px' }}
            disabled={!!geofencingError || cart.length === 0 || networkOffline}
            id="proceed-to-payment-btn"
          >
            <span>Proceed to Payment</span>
            <ArrowRight size={16} />
          </button>
          
          <button
            onClick={() => setActiveTab('cart')}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--text-muted)',
              cursor: 'pointer',
              fontSize: '0.85rem',
              display: 'block',
              margin: '0 auto',
              textAlign: 'center'
            }}
          >
            Back to Cart
          </button>
        </div>

      </div>

      <style>{`
        @media (min-width: 992px) {
          .checkout-grid-layout {
            grid-template-columns: 2fr 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Checkout;
