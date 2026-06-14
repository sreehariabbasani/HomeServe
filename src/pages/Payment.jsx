import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { CreditCard, Landmark, DollarSign, Loader2, AlertTriangle, ShieldCheck } from 'lucide-react';

const Payment = () => {
  const { 
    placeOrder, 
    adminSettings, 
    setActiveTab, 
    setTrackingOrderId, 
    triggerNotification,
    networkOffline
  } = useContext(AppContext);

  const [checkoutParams, setCheckoutParams] = useState(null);
  const [paymentMethod, setPaymentMethod] = useState('card'); // 'card' | 'wallet' | 'cod'
  
  // Card Form Inputs
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');

  // Processing States
  const [isProcessing, setIsProcessing] = useState(false);
  const [paymentError, setPaymentError] = useState('');
  
  // Load checkout parameters
  useEffect(() => {
    const params = sessionStorage.getItem('hs_checkout_params');
    if (params) {
      setCheckoutParams(JSON.parse(params));
    } else {
      triggerNotification('No Session found', 'Please checkout from cart first.', 'warning');
      setActiveTab('cart');
    }
  }, []);

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    if (isProcessing) return; // Prevent duplicate payment attempts (EC-PAY-05)
    
    setPaymentError('');
    setIsProcessing(true);

    // Simulated Stripe network roundtrip delay
    setTimeout(() => {
      // 1. Simulate Card Decline (EC-PAY-01 / ERR_PAY_001)
      const isDecline = cardName.toLowerCase().trim() === 'decline' || cardNumber.endsWith('0000');
      if (paymentMethod === 'card' && isDecline) {
        setPaymentError('Your payment was declined. Please check your card details or try a different method.');
        triggerNotification('Payment Declined', 'Transaction declined by issuer bank.', 'error');
        setIsProcessing(false);
        return;
      }

      // 2. Simulate Gateway Timeout (EC-PAY-03 / ERR_PAY_002)
      const isTimeout = cardName.toLowerCase().trim() === 'timeout' || cardNumber.endsWith('9999');
      if (paymentMethod === 'card' && isTimeout) {
        setPaymentError('Payment gateway timeout. Payment is taking longer than expected. Please wait or try again.');
        triggerNotification('Gateway Timeout', 'Gateway timeout connecting to server. Card not charged.', 'warning');
        setIsProcessing(false);
        return;
      }

      // 3. Success checkout creation
      const res = placeOrder(
        checkoutParams.address, 
        checkoutParams.deliveryTime, 
        paymentMethod === 'card' ? 'Credit/Debit Card' : paymentMethod === 'wallet' ? 'Google/Apple Pay' : 'Cash on Delivery'
      );

      if (res.success && res.orders.length > 0) {
        // Clear temp parameters
        sessionStorage.removeItem('hs_checkout_params');
        // Route to the first tracking order created
        setTrackingOrderId(res.orders[0].id);
        setActiveTab('order-tracking');
        triggerNotification('Order Confirmed', 'Your payment hold was authorized successfully via Stripe!', 'success');
      } else {
        setPaymentError('Unable to place order. Please try again.');
        setIsProcessing(false);
      }
    }, 2000); // 2 second delay to mock Stripe processing
  };

  if (!checkoutParams) {
    return (
      <div style={{ textAlign: 'center', padding: '40px' }}>
        <Loader2 className="animate-spin" style={{ margin: '0 auto' }} />
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up" style={{ padding: '24px 0' }} id="payment-page-container">
      <h2 style={{ fontSize: '1.6rem', marginBottom: '24px', fontFamily: 'var(--font-family-title)' }}>
        Complete Payment
      </h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '24px',
        alignItems: 'start'
      }} className="payment-grid-layout">
        
        {/* Billing Method options */}
        <div>
          <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '20px' }}>Select Payment Method</h3>
            
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '24px' }}>
              
              {/* Credit Card option */}
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px',
                borderRadius: 'var(--radius-sm)',
                border: `1px solid ${paymentMethod === 'card' ? 'var(--primary)' : 'var(--border-light)'}`,
                background: paymentMethod === 'card' ? 'var(--primary-light)' : 'transparent',
                cursor: 'pointer'
              }} id="pay-method-card-label">
                <input 
                  type="radio" 
                  name="paymentMethod" 
                  checked={paymentMethod === 'card'} 
                  onChange={() => setPaymentMethod('card')}
                  style={{ accentColor: 'var(--primary)' }}
                />
                <CreditCard size={18} style={{ color: 'var(--primary)' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Credit / Debit Card</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Stripe tokenized (Visa, MasterCard, Amex)</div>
                </div>
              </label>

              {/* Digital Wallet option */}
              <label style={{
                display: 'flex',
                alignItems: 'center',
                gap: '12px',
                padding: '16px',
                borderRadius: 'var(--radius-sm)',
                border: `1px solid ${paymentMethod === 'wallet' ? 'var(--primary)' : 'var(--border-light)'}`,
                background: paymentMethod === 'wallet' ? 'var(--primary-light)' : 'transparent',
                cursor: 'pointer'
              }} id="pay-method-wallet-label">
                <input 
                  type="radio" 
                  name="paymentMethod" 
                  checked={paymentMethod === 'wallet'} 
                  onChange={() => setPaymentMethod('wallet')}
                  style={{ accentColor: 'var(--primary)' }}
                />
                <Landmark size={18} style={{ color: 'var(--primary)' }} />
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Apple Pay / Google Pay</div>
                  <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Quick wallet checkout</div>
                </div>
              </label>

              {/* Cash on Delivery option (EC-PAY-09: Conditionally hidden based on admin settings) */}
              {adminSettings.codEnabled && (
                <label style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px',
                  padding: '16px',
                  borderRadius: 'var(--radius-sm)',
                  border: `1px solid ${paymentMethod === 'cod' ? 'var(--primary)' : 'var(--border-light)'}`,
                  background: paymentMethod === 'cod' ? 'var(--primary-light)' : 'transparent',
                  cursor: 'pointer'
                }} id="pay-method-cod-label">
                  <input 
                    type="radio" 
                    name="paymentMethod" 
                    checked={paymentMethod === 'cod'} 
                    onChange={() => setPaymentMethod('cod')}
                    style={{ accentColor: 'var(--primary)' }}
                  />
                  <DollarSign size={18} style={{ color: 'var(--primary)' }} />
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Cash on Delivery</div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Pay cash upon driver delivery</div>
                  </div>
                </label>
              )}
            </div>

            {/* Error notifications */}
            {paymentError && (
              <div style={{
                background: 'hsl(0, 75%, 95%)',
                border: '1px solid var(--color-error)',
                padding: '12px',
                borderRadius: 'var(--radius-sm)',
                color: 'var(--color-error)',
                fontSize: '0.85rem',
                marginBottom: '16px',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }} id="payment-error-banner">
                <AlertTriangle size={18} />
                <span>{paymentError}</span>
              </div>
            )}

            {/* Card Inputs Form */}
            {paymentMethod === 'card' && (
              <form onSubmit={handlePaymentSubmit} className="animate-fade-in-up" style={{ borderTop: '1px solid var(--border-light)', paddingTop: '20px' }}>
                <div className="form-group">
                  <label className="form-label" htmlFor="card-name-input">Cardholder Name</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="Sreehari Reddy"
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    id="card-name-input"
                    required
                  />
                  <small style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Type "Decline" or "Timeout" to simulate gateway errors.</small>
                </div>

                <div className="form-group">
                  <label className="form-label" htmlFor="card-number-input">Card Number</label>
                  <input 
                    type="text" 
                    className="form-input" 
                    placeholder="4111 2222 3333 4444"
                    maxLength={19}
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value.replace(/\D/g, '').replace(/(.{4})/g, '$1 ').trim())}
                    id="card-number-input"
                    required
                  />
                </div>

                <div style={{ display: 'flex', gap: '12px' }}>
                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="card-expiry-input">Expiration Date</label>
                    <input 
                      type="text" 
                      className="form-input" 
                      placeholder="MM/YY"
                      maxLength={5}
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value.replace(/\D/g, '').replace(/(.{2})/g, '$1/').replace(/\/$/, ''))}
                      id="card-expiry-input"
                      required
                    />
                  </div>

                  <div className="form-group" style={{ flex: 1 }}>
                    <label className="form-label" htmlFor="card-cvv-input">CVV</label>
                    <input 
                      type="password" 
                      className="form-input" 
                      placeholder="123"
                      maxLength={3}
                      value={cardCvv}
                      onChange={(e) => setCardCvv(e.target.value.replace(/\D/g, ''))}
                      id="card-cvv-input"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="btn btn-primary"
                  style={{ width: '100%', marginTop: '10px' }}
                  disabled={isProcessing || networkOffline}
                  id="card-submit-payment-btn"
                >
                  {isProcessing ? (
                    <>
                      <Loader2 className="animate-spin" size={16} />
                      <span>Verifying Stripe Hold...</span>
                    </>
                  ) : (
                    <span>Authorize ${checkoutParams.grandTotal.toFixed(2)} Hold</span>
                  )}
                </button>
              </form>
            )}

            {/* Non-Card quick pay CTA */}
            {paymentMethod !== 'card' && (
              <button
                onClick={handlePaymentSubmit}
                className="btn btn-primary"
                style={{ width: '100%' }}
                disabled={isProcessing || networkOffline}
                id="noncard-submit-payment-btn"
              >
                {isProcessing ? (
                  <>
                    <Loader2 className="animate-spin" size={16} />
                    <span>Processing Order...</span>
                  </>
                ) : (
                  <span>Place Order (${checkoutParams.grandTotal.toFixed(2)})</span>
                )}
              </button>
            )}

          </div>
        </div>

        {/* Invoice Summary panel */}
        <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '10px' }}>
            Invoice Overview
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem', marginBottom: '20px' }}>
            <div className="flex-between">
              <span style={{ color: 'var(--text-muted)' }}>Items Subtotal</span>
              <span>${checkoutParams.subtotal.toFixed(2)}</span>
            </div>

            <div className="flex-between">
              <span style={{ color: 'var(--text-muted)' }}>Delivery Fee</span>
              <span>${checkoutParams.deliveryFee.toFixed(2)}</span>
            </div>

            <div className="flex-between">
              <span style={{ color: 'var(--text-muted)' }}>Service Fee</span>
              <span>${checkoutParams.platformFee.toFixed(2)}</span>
            </div>

            <div className="flex-between">
              <span style={{ color: 'var(--text-muted)' }}>Sales Tax</span>
              <span>${checkoutParams.tax.toFixed(2)}</span>
            </div>

            {checkoutParams.discount > 0 && (
              <div className="flex-between" style={{ color: 'var(--color-success)', fontWeight: 600 }}>
                <span>Discount ({checkoutParams.promoCode})</span>
                <span>-${checkoutParams.discount.toFixed(2)}</span>
              </div>
            )}

            <div className="flex-between" style={{ borderTop: '2px solid rgba(0,0,0,0.06)', paddingTop: '12px', fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--dark-slate)' }}>
              <span>Total Charge</span>
              <span id="payment-grand-total">${checkoutParams.grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <div style={{
            background: 'var(--primary-light)',
            padding: '12px',
            borderRadius: 'var(--radius-sm)',
            fontSize: '0.75rem',
            color: 'var(--text-main)',
            display: 'flex',
            gap: '8px',
            alignItems: 'center'
          }}>
            <ShieldCheck size={18} style={{ color: 'var(--primary)', flexShrink: 0 }} />
            <span>Card credentials tokenized via Stripe secure vault. No data is saved on app servers.</span>
          </div>
        </div>

      </div>

      <style>{`
        @media (min-width: 992px) {
          .payment-grid-layout {
            grid-template-columns: 2fr 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Payment;
