import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Trash2, AlertCircle, ArrowRight, ShoppingCart as CartIcon } from 'lucide-react';

const Cart = () => {
  const { 
    cart, 
    dishes, 
    users, 
    updateCartQty, 
    removeFromCart, 
    adminSettings, 
    setActiveTab, 
    triggerNotification,
    networkOffline
  } = useContext(AppContext);

  const [discrepancyAlerts, setDiscrepancyAlerts] = useState([]);
  const [approvedPriceChanges, setApprovedPriceChanges] = useState({});

  // Dynamic cart validations (EC-CART-01, EC-CART-02, EC-CART-03, EC-CART-05)
  useEffect(() => {
    const alerts = [];
    cart.forEach(item => {
      const dbDish = dishes.find(d => d.id === item.dishId);
      const dbChef = users.find(u => u.id === item.chefId);

      // 1. Chef deactivated check (EC-CART-05)
      if (!dbChef || dbChef.status !== 'approved') {
        removeFromCart(item.dishId);
        alerts.push(`Some items were removed because Chef ${item.chefName} is no longer available.`);
        triggerNotification('Chef Unavailable', `Chef ${item.chefName} is no longer taking orders.`, 'warning');
        return;
      }

      // 2. Sold out check (EC-CART-01)
      if (!dbDish || dbDish.servings === 0) {
        removeFromCart(item.dishId);
        alerts.push(`⚠ ${item.name} is now sold out and has been removed from your cart.`);
        triggerNotification('Item Sold Out', `${item.name} just sold out and was removed from your cart.`, 'warning');
        return;
      }

      // 3. Quantity reduced check (EC-CART-02)
      if (dbDish.servings < item.qty) {
        updateCartQty(item.dishId, dbDish.servings);
        alerts.push(`Only ${dbDish.servings} servings of ${item.name} are available. Quantity adjusted.`);
        triggerNotification('Quantity Adjusted', `Stock reduced for ${item.name}.`, 'warning');
      }

      // 4. Price change check (EC-CART-03)
      if (dbDish.price !== item.price && !approvedPriceChanges[item.dishId]) {
        alerts.push(`The price of ${item.name} has been updated from $${item.price.toFixed(2)} to $${dbDish.price.toFixed(2)}.`);
      }
    });

    if (alerts.length > 0) {
      setDiscrepancyAlerts(prev => [...new Set([...prev, ...alerts])]);
    }
  }, [dishes, users, cart]);

  const handleApprovePrice = (dishId, newPrice) => {
    setApprovedPriceChanges(prev => ({ ...prev, [dishId]: true }));
    // Update cart item price to match new price in DB
    const item = cart.find(i => i.dishId === dishId);
    if (item) {
      item.price = newPrice;
    }
    setDiscrepancyAlerts(prev => prev.filter(a => !a.includes(item.name) || !a.includes('price')));
    triggerNotification('Price Approved', `Updated price for ${item.name} accepted.`, 'success');
  };

  // Group items by Chef
  const groupedCart = cart.reduce((groups, item) => {
    if (!groups[item.chefId]) {
      groups[item.chefId] = {
        chefName: item.chefName,
        items: []
      };
    }
    groups[item.chefId].items.push(item);
    return groups;
  }, {});

  const chefIds = Object.keys(groupedCart);

  // Calculate prices
  let totalItemsPrice = 0;
  let totalDeliveryFee = 0;

  chefIds.forEach(chefId => {
    const group = groupedCart[chefId];
    const subtotal = group.items.reduce((sum, item) => {
      // Find latest price from DB or cart
      const latestDish = dishes.find(d => d.id === item.dishId) || item;
      return sum + (latestDish.price * item.qty);
    }, 0);
    totalItemsPrice += subtotal;

    // Delivery fee calculated based on distance from chef to user
    const simulatedDistance = 3.2; // 3.2 miles simulated
    const groupDeliveryFee = adminSettings.baseDeliveryFee + (simulatedDistance * adminSettings.perMileRate);
    totalDeliveryFee += groupDeliveryFee;
  });

  const serviceFee = totalItemsPrice * (adminSettings.platformFeePercent / 100);
  const tax = totalItemsPrice * 0.08; // 8% local tax
  const grandTotal = totalItemsPrice + totalDeliveryFee + serviceFee + tax;

  const handleCheckoutClick = () => {
    if (cart.length === 0) return;
    
    // Check if any unapproved price changes exist
    const hasUnapproved = cart.some(item => {
      const dbDish = dishes.find(d => d.id === item.dishId);
      return dbDish && dbDish.price !== item.price && !approvedPriceChanges[item.dishId];
    });

    if (hasUnapproved) {
      triggerNotification('Pending Price Change', 'Please approve updated dish prices before checking out.', 'warning');
      return;
    }

    setActiveTab('checkout');
  };

  if (cart.length === 0) {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white' }} className="glass-panel animate-fade-in-up" id="empty-cart-view">
        <CartIcon size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
        <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>Your Cart is Empty</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '24px', fontSize: '0.9rem' }}>
          Browse local home chefs to add freshly cooked dishes to your cart.
        </p>
        <button className="btn btn-primary" onClick={() => setActiveTab('user-home')} id="cart-continue-browsing-empty">
          Start Exploring
        </button>
      </div>
    );
  }

  return (
    <div className="animate-fade-in-up" style={{ padding: '24px 0' }} id="cart-screen-container">
      <h2 style={{ fontSize: '1.6rem', marginBottom: '20px', fontFamily: 'var(--font-family-title)' }}>
        Your Cart
      </h2>

      {/* Discrepancy Alert Banner */}
      {discrepancyAlerts.length > 0 && (
        <div style={{
          background: 'hsl(35, 100%, 96%)',
          border: '1px solid var(--color-warning)',
          borderRadius: 'var(--radius-sm)',
          padding: '16px',
          marginBottom: '20px',
          display: 'flex',
          flexDirection: 'column',
          gap: '8px'
        }} id="cart-discrepancies-banner">
          {discrepancyAlerts.map((alert, idx) => (
            <div key={idx} style={{ display: 'flex', gap: '8px', fontSize: '0.85rem', alignItems: 'flex-start' }}>
              <AlertCircle size={16} style={{ color: 'var(--color-warning)', flexShrink: 0, marginTop: '2px' }} />
              <div>
                <span>{alert}</span>
                {/* Approve Button for Price Changes */}
                {alert.includes('price') && (
                  <button
                    onClick={() => {
                      const item = cart.find(i => alert.includes(i.name));
                      const dbDish = dishes.find(d => d.id === item.dishId);
                      if (item && dbDish) handleApprovePrice(item.dishId, dbDish.price);
                    }}
                    style={{
                      background: 'var(--primary)',
                      color: 'white',
                      border: 'none',
                      padding: '2px 8px',
                      borderRadius: '4px',
                      fontSize: '0.7rem',
                      fontWeight: 'bold',
                      marginLeft: '8px',
                      cursor: 'pointer'
                    }}
                  >
                    Confirm Price
                  </button>
                )}
              </div>
            </div>
          ))}
          <button 
            onClick={() => setDiscrepancyAlerts([])}
            style={{ alignSelf: 'flex-end', background: 'none', border: 'none', fontSize: '0.75rem', color: 'var(--text-muted)', cursor: 'pointer', fontWeight: 600 }}
          >
            Dismiss All Alerts
          </button>
        </div>
      )}

      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr',
        gap: '24px',
        alignItems: 'start'
      }} className="cart-grid-layout">
        
        {/* Cart items list by Chef */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }} id="cart-chefs-groupings">
          {chefIds.map(chefId => {
            const group = groupedCart[chefId];
            return (
              <div 
                key={chefId} 
                className="glass-panel" 
                style={{ background: 'white', borderRadius: 'var(--radius-md)', padding: '20px', border: '1px solid var(--border-light)' }}
              >
                {/* Chef Title Header */}
                <h3 style={{ fontSize: '1.05rem', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '10px', marginBottom: '16px', color: 'var(--secondary)' }}>
                  Chef: {group.chefName}
                </h3>

                {/* Items in this Chef group */}
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                  {group.items.map(item => {
                    const dbDish = dishes.find(d => d.id === item.dishId) || item;
                    const itemPrice = dbDish.price;
                    const lineTotal = itemPrice * item.qty;

                    return (
                      <div key={item.dishId} className="flex-between" style={{ gap: '16px', flexWrap: 'wrap' }} id={`cart-item-row-${item.dishId}`}>
                        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                          <img 
                            src={item.image} 
                            alt={item.name} 
                            style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px' }} 
                          />
                          <div>
                            <h4 style={{ fontSize: '0.9rem', margin: 0 }}>{item.name}</h4>
                            <span style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                              ${itemPrice.toFixed(2)} per serving
                            </span>
                          </div>
                        </div>

                        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                          {/* Quantity stepper +/- */}
                          <div style={{ display: 'flex', alignItems: 'center', background: '#f5f5f5', borderRadius: '4px', overflow: 'hidden' }}>
                            <button 
                              onClick={() => updateCartQty(item.dishId, item.qty - 1)}
                              style={{ border: 'none', background: 'none', padding: '6px 10px', cursor: 'pointer', fontWeight: 'bold' }}
                            >
                              -
                            </button>
                            <span style={{ padding: '0 8px', fontSize: '0.85rem', fontWeight: 'bold', minWidth: '20px', textAlign: 'center' }}>
                              {item.qty}
                            </span>
                            <button 
                              onClick={() => updateCartQty(item.dishId, item.qty + 1)}
                              style={{ border: 'none', background: 'none', padding: '6px 10px', cursor: 'pointer', fontWeight: 'bold' }}
                            >
                              +
                            </button>
                          </div>

                          <div style={{ fontWeight: 'bold', fontSize: '0.95rem', minWidth: '60px', textAlign: 'right' }}>
                            ${lineTotal.toFixed(2)}
                          </div>

                          <button 
                            onClick={() => removeFromCart(item.dishId)}
                            style={{ background: 'none', border: 'none', color: '#ff1744', cursor: 'pointer' }}
                            title="Remove item"
                            id={`remove-cart-item-${item.dishId}`}
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            );
          })}
        </div>

        {/* Invoice Summary and Checkout CTA */}
        <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)', border: '1px solid var(--border-light)' }}>
          <h3 style={{ fontSize: '1.15rem', marginBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '10px' }}>
            Invoice Summary
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', fontSize: '0.9rem', marginBottom: '20px' }}>
            <div className="flex-between">
              <span style={{ color: 'var(--text-muted)' }}>Items Subtotal</span>
              <span>${totalItemsPrice.toFixed(2)}</span>
            </div>
            
            <div className="flex-between">
              <span style={{ color: 'var(--text-muted)' }}>Delivery Fee ({chefIds.length} Chefs)</span>
              <span>${totalDeliveryFee.toFixed(2)}</span>
            </div>
            
            <div className="flex-between">
              <span style={{ color: 'var(--text-muted)' }}>Platform Service Fee ({adminSettings.platformFeePercent}%)</span>
              <span>${serviceFee.toFixed(2)}</span>
            </div>
            
            <div className="flex-between">
              <span style={{ color: 'var(--text-muted)' }}>Estimated Sales Tax (8%)</span>
              <span>${tax.toFixed(2)}</span>
            </div>

            <div className="flex-between" style={{ borderTop: '2px solid rgba(0,0,0,0.06)', paddingTop: '12px', fontWeight: 'bold', fontSize: '1.1rem', color: 'var(--dark-slate)' }}>
              <span>Grand Total</span>
              <span id="grand-total-amount">${grandTotal.toFixed(2)}</span>
            </div>
          </div>

          <button 
            onClick={handleCheckoutClick}
            className="btn btn-primary"
            style={{ width: '100%', marginBottom: '16px' }}
            disabled={networkOffline}
            id="proceed-to-checkout-btn"
          >
            <span>Proceed to Checkout</span>
            <ArrowRight size={16} />
          </button>

          <button 
            onClick={() => setActiveTab('user-home')}
            style={{
              background: 'none',
              border: 'none',
              color: 'var(--secondary)',
              fontWeight: 'bold',
              cursor: 'pointer',
              fontSize: '0.85rem',
              display: 'block',
              margin: '0 auto',
              textAlign: 'center'
            }}
          >
            Continue Browsing
          </button>
        </div>

      </div>

      <style>{`
        @media (min-width: 992px) {
          .cart-grid-layout {
            grid-template-columns: 2fr 1fr;
          }
        }
      `}</style>
    </div>
  );
};

export default Cart;
