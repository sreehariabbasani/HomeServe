import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  TrendingUp, 
  PlusCircle, 
  Trash2, 
  Pause, 
  Play, 
  Check, 
  X, 
  Settings, 
  Award, 
  Star, 
  Users,
  CreditCard,
  AlertTriangle
} from 'lucide-react';

const ChefDashboard = () => {
  const { 
    currentUser, 
    setCurrentUser,
    dishes, 
    updateDish, 
    deleteDish, 
    orders, 
    updateOrderStatus, 
    triggerNotification,
    networkOffline
  } = useContext(AppContext);

  const [activeSubTab, setActiveSubTab] = useState('orders'); // 'orders' | 'listings' | 'settings' | 'earnings'
  
  // Inline edit state
  const [editingDishId, setEditingDishId] = useState(null);
  const [editServings, setEditServings] = useState(0);
  const [editPrice, setEditPrice] = useState(0);
  const [dashboardError, setDashboardError] = useState('');

  // Chef settings states
  const [chefName, setChefName] = useState(currentUser?.name || '');
  const [chefSpecialty, setChefSpecialty] = useState(currentUser?.specialty || '');
  const [chefBio, setChefBio] = useState(currentUser?.bio || '');
  const [bankAccount, setBankAccount] = useState(currentUser?.bankAccount || '');

  // Filter listings and orders for this chef
  const chefDishes = dishes.filter(d => d.chefId === currentUser.id);
  const chefOrders = orders.filter(o => o.chefId === currentUser.id);
  
  const pendingOrders = chefOrders.filter(o => o.status === 'PLACED');
  const activeOrders = chefOrders.filter(o => ['CONFIRMED', 'PREPARING', 'READY', 'OUT_FOR_DELIVERY'].includes(o.status));
  const completedOrders = chefOrders.filter(o => o.status === 'DELIVERED');

  // Stats calculation
  const totalListedServings = chefDishes.reduce((sum, d) => sum + d.servings, 0);
  const earningsToday = completedOrders.reduce((sum, o) => sum + (o.subtotal - o.discount), 0);

  // Incoming Order acceptance timer tick simulation
  const [timers, setTimers] = useState({});

  useEffect(() => {
    // Set mock countdown timers for PLACED orders (10-minute acceptance SLA window)
    const newTimers = {};
    pendingOrders.forEach(o => {
      const elapsed = Math.floor((Date.now() - o.timestamps.placed) / 1000);
      const remaining = Math.max(0, 600 - elapsed); // 10 minutes (600s) SLA
      newTimers[o.id] = remaining;
    });
    setTimers(newTimers);

    const interval = setInterval(() => {
      setTimers(prev => {
        const next = {};
        Object.keys(prev).forEach(id => {
          if (prev[id] > 0) {
            next[id] = prev[id] - 1;
            
            // SLA warning at 2 minutes remaining (120 seconds) (NOTIF code check)
            if (prev[id] === 120) {
              triggerNotification('Deadline Warning', '2 minutes left to accept incoming order or it will be cancelled.', 'warning');
            }
          } else {
            // Expired -> auto cancel order (EC-CHEF-20)
            updateOrderStatus(id, 'CANCELLED');
            triggerNotification('Order Expired', 'Acceptance window expired. Order cancelled automatically.', 'error');
          }
        });
        return next;
      });
    }, 1000);

    return () => clearInterval(interval);
  }, [orders]);

  const handleAcceptOrder = (orderId) => {
    const order = orders.find(o => o.id === orderId);
    if (!order) return;

    // Check inventory stock mismatch check (EC-CHEF-21)
    let hasStock = true;
    order.items.forEach(item => {
      const dbDish = dishes.find(d => d.id === item.dishId);
      if (!dbDish || dbDish.servings < 0) {
        hasStock = false;
      }
    });

    if (!hasStock) {
      updateOrderStatus(orderId, 'CANCELLED');
      triggerNotification('Acceptance Failed', 'Stock exhausted. Order cancelled and customer refunded.', 'warning');
      return;
    }

    updateOrderStatus(orderId, 'CONFIRMED');
  };

  const handleDeclineOrder = (orderId) => {
    updateOrderStatus(orderId, 'CANCELLED');
    triggerNotification('Order Declined', 'You declined the order. Refund has been sent to the customer.', 'info');
  };

  // Listings operations (Section 5.4 check)
  const handleSaveListingEdits = (dishId) => {
    setDashboardError('');
    
    // Check pending accepted orders for this dish
    const dishOrders = activeOrders.filter(o => o.items.some(item => item.dishId === dishId));
    const committedQuantity = dishOrders.reduce((sum, o) => {
      const item = o.items.find(i => i.dishId === dishId);
      return sum + (item ? item.qty : 0);
    }, 0);

    if (editServings < committedQuantity) {
      setDashboardError(`You have ${committedQuantity} accepted orders for this item. You cannot reduce servings below ${committedQuantity}.`);
      triggerNotification('Listing Update Error', 'Cannot reduce servings below already-committed orders.', 'error');
      return;
    }

    if (editPrice < 1.00) {
      setDashboardError('Minimum price is $1.00 per serving.');
      return;
    }

    updateDish(dishId, { servings: editServings, price: editPrice });
    setEditingDishId(null);
    triggerNotification('Listing Updated', 'Item servings and price updated successfully.', 'success');
  };

  const handleDeleteListing = (dishId) => {
    setDashboardError('');
    const res = deleteDish(dishId);
    if (!res.success) {
      setDashboardError(res.message);
      triggerNotification('Delete Blocked', res.message, 'error');
    } else {
      triggerNotification('Listing Deleted', 'Item removed permanently.', 'success');
    }
  };

  // Settings Save & Deactivation limits (EC-CHEF-30 check)
  const handleSaveSettings = (e) => {
    e.preventDefault();
    const updatedUser = {
      ...currentUser,
      name: chefName,
      specialty: chefSpecialty,
      bio: chefBio,
      bankAccount
    };
    setCurrentUser(updatedUser);
    triggerNotification('Settings Saved', 'Profile settings updated successfully.', 'success');
  };

  const handleTogglePauseAccount = () => {
    setDashboardError('');
    // Chef tries to pause account with active orders (EC-CHEF-30)
    if (activeOrders.length > 0) {
      setDashboardError(`You have ${activeOrders.length} active orders in progress. Please complete them before pausing your account.`);
      triggerNotification('Pause Account Blocked', 'Active orders pending. Pause cancelled.', 'error');
      return;
    }

    triggerNotification('Account Paused', 'Your kitchen is temporarily paused and hidden from listings.', 'warning');
  };

  return (
    <div className="animate-fade-in-up" style={{ padding: '24px 0' }} id="chef-dashboard-element">
      
      {/* Top dashboard summary banner card */}
      <div className="glass-panel" style={{
        background: 'linear-gradient(135deg, rgba(110, 58, 237, 0.08), rgba(255, 126, 64, 0.05))',
        padding: '24px',
        borderRadius: 'var(--radius-lg)',
        marginBottom: '24px',
        border: '1px solid var(--border-light)'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '4px' }}>Welcome, {currentUser.name}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>Specialty: {currentUser.specialty || 'General homestyle cuisine'}</p>
          </div>
          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            <div style={{ background: 'white', padding: '12px 20px', borderRadius: 'var(--radius-md)', textAlign: 'center', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Listed Servings</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--secondary)' }}>{totalListedServings} left</div>
            </div>
            <div style={{ background: 'white', padding: '12px 20px', borderRadius: 'var(--radius-md)', textAlign: 'center', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Today's Earnings</div>
              <div style={{ fontSize: '1.25rem', fontWeight: 'bold', color: 'var(--color-success)' }}>${earningsToday.toFixed(2)}</div>
            </div>
          </div>
        </div>
      </div>

      {dashboardError && (
        <div className="glass-panel" style={{
          background: 'hsl(0, 75%, 97%)',
          border: '1px solid var(--color-error)',
          padding: '12px',
          borderRadius: 'var(--radius-sm)',
          color: 'var(--color-error)',
          fontSize: '0.85rem',
          marginBottom: '20px',
          display: 'flex',
          gap: '8px',
          alignItems: 'center'
        }} id="chef-error-banner">
          <AlertTriangle size={18} />
          <span>{dashboardError}</span>
        </div>
      )}

      {/* Tabs Menu Selection */}
      <div style={{
        display: 'flex',
        borderBottom: '2px solid rgba(0, 0, 0, 0.06)',
        marginBottom: '20px'
      }} id="chef-dashboard-tab-headers">
        <button
          onClick={() => { setActiveSubTab('orders'); setDashboardError(''); }}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'orders' ? '3px solid var(--secondary)' : '3px solid transparent',
            color: activeSubTab === 'orders' ? 'var(--secondary)' : 'var(--text-muted)',
            padding: '12px 20px',
            fontSize: '0.95rem',
            fontWeight: 700,
            cursor: 'pointer'
          }}
          id="chef-tab-orders"
        >
          Orders ({pendingOrders.length} New)
        </button>
        <button
          onClick={() => { setActiveSubTab('listings'); setDashboardError(''); }}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'listings' ? '3px solid var(--secondary)' : '3px solid transparent',
            color: activeSubTab === 'listings' ? 'var(--secondary)' : 'var(--text-muted)',
            padding: '12px 20px',
            fontSize: '0.95rem',
            fontWeight: 700,
            cursor: 'pointer'
          }}
          id="chef-tab-listings"
        >
          My Listings ({chefDishes.length})
        </button>
        <button
          onClick={() => { setActiveSubTab('earnings'); setDashboardError(''); }}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'earnings' ? '3px solid var(--secondary)' : '3px solid transparent',
            color: activeSubTab === 'earnings' ? 'var(--secondary)' : 'var(--text-muted)',
            padding: '12px 20px',
            fontSize: '0.95rem',
            fontWeight: 700,
            cursor: 'pointer'
          }}
          id="chef-tab-earnings"
        >
          Earnings History
        </button>
        <button
          onClick={() => { setActiveSubTab('settings'); setDashboardError(''); }}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'settings' ? '3px solid var(--secondary)' : '3px solid transparent',
            color: activeSubTab === 'settings' ? 'var(--secondary)' : 'var(--text-muted)',
            padding: '12px 20px',
            fontSize: '0.95rem',
            fontWeight: 700,
            cursor: 'pointer'
          }}
          id="chef-tab-settings"
        >
          Kitchen Profile
        </button>
      </div>

      {/* 1. Orders Tab */}
      {activeSubTab === 'orders' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Pending Incoming Orders (with Acceptance SLA) */}
          <div className="glass-panel" style={{ background: 'white', padding: '20px', borderRadius: 'var(--radius-md)' }}>
            <h3 style={{ fontSize: '1.05rem', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '8px', marginBottom: '16px' }}>
              Incoming Request Tickets (Accept within 10m)
            </h3>

            {pendingOrders.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>
                No incoming orders. Place an order from customer feed to test live notifications!
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {pendingOrders.map(o => (
                  <div 
                    key={o.id}
                    style={{
                      border: '1px solid var(--border-light)',
                      borderRadius: 'var(--radius-sm)',
                      padding: '16px',
                      background: 'rgba(255, 126, 64, 0.02)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '16px'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '0.95rem' }}>Order from User {o.userName}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '4px' }}>
                        {o.items.map(i => `${i.name} (x${i.qty})`).join(', ')}
                      </div>
                      <div style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--color-warning)', marginTop: '6px' }}>
                        ⏰ SLA Countdown: {Math.floor((timers[o.id] || 600) / 60)}m {(timers[o.id] || 600) % 60}s left
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button 
                        onClick={() => handleAcceptOrder(o.id)}
                        className="btn btn-primary" 
                        style={{ padding: '8px 14px', borderRadius: 'var(--radius-sm)', background: 'var(--color-success)' }}
                        id={`chef-accept-btn-${o.id}`}
                      >
                        <Check size={14} />
                        <span style={{ fontSize: '0.8rem' }}>Accept</span>
                      </button>
                      
                      <button 
                        onClick={() => handleDeclineOrder(o.id)}
                        className="btn btn-outline" 
                        style={{ padding: '8px 14px', borderRadius: 'var(--radius-sm)', color: 'var(--color-error)' }}
                        id={`chef-decline-btn-${o.id}`}
                      >
                        <X size={14} />
                        <span style={{ fontSize: '0.8rem' }}>Decline</span>
                      </button>
                    </div>

                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Preparing & Active Orders in progress */}
          <div className="glass-panel" style={{ background: 'white', padding: '20px', borderRadius: 'var(--radius-md)' }}>
            <h3 style={{ fontSize: '1.05rem', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '8px', marginBottom: '16px' }}>
              Kitchen Cooking / Delivery progress
            </h3>

            {activeOrders.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>
                No active cooking orders in progress.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {activeOrders.map(o => (
                  <div key={o.id} className="flex-between" style={{ padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)', flexWrap: 'wrap', gap: '16px' }}>
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>Order {o.id}</div>
                      <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Status: {o.status}</div>
                    </div>

                    <div>
                      {o.status === 'CONFIRMED' && (
                        <button 
                          onClick={() => updateOrderStatus(o.id, 'PREPARING')}
                          className="btn btn-secondary" 
                          style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '4px' }}
                          id={`chef-prepare-btn-${o.id}`}
                        >
                          Mark Preparing
                        </button>
                      )}
                      {o.status === 'PREPARING' && (
                        <button 
                          onClick={() => updateOrderStatus(o.id, 'READY')}
                          className="btn btn-secondary" 
                          style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '4px' }}
                          id={`chef-ready-btn-${o.id}`}
                        >
                          Mark Ready for Pickup
                        </button>
                      )}
                      {o.status === 'READY' && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', fontStyle: 'italic' }}>
                          Awaiting courier collection...
                        </span>
                      )}
                      {o.status === 'OUT_FOR_DELIVERY' && (
                        <span style={{ fontSize: '0.75rem', color: 'var(--primary)', fontWeight: 'bold' }}>
                          Courier is delivering...
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 2. Listings Tab */}
      {activeSubTab === 'listings' && (
        <div className="glass-panel" style={{ background: 'white', padding: '20px', borderRadius: 'var(--radius-md)' }}>
          <h3 style={{ fontSize: '1.05rem', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '8px', marginBottom: '16px' }}>
            Manage Listed Dishes
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {chefDishes.map(d => (
              <div 
                key={d.id} 
                className="flex-between"
                style={{
                  border: '1px solid var(--border-light)',
                  borderRadius: 'var(--radius-sm)',
                  padding: '16px',
                  background: d.servings === 0 ? '#fafafa' : 'transparent',
                  flexWrap: 'wrap',
                  gap: '16px'
                }}
              >
                <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
                  <img src={d.image} alt={d.name} style={{ width: '50px', height: '50px', objectFit: 'cover', borderRadius: '8px', opacity: d.servings === 0 ? 0.5 : 1 }} />
                  <div>
                    <h4 style={{ fontSize: '0.9rem', margin: 0 }}>{d.name}</h4>
                    <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                      Category: {d.category} | Cuisine: {d.cuisine}
                    </span>
                  </div>
                </div>

                {editingDishId === d.id ? (
                  /* Edit inline fields forms */
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <div style={{ width: '80px' }}>
                      <label style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Servings</label>
                      <input 
                        type="number" 
                        className="form-input" 
                        value={editServings}
                        onChange={(e) => setEditServings(parseInt(e.target.value) || 0)}
                        style={{ padding: '4px' }}
                      />
                    </div>
                    <div style={{ width: '80px' }}>
                      <label style={{ fontSize: '0.65rem', color: 'var(--text-muted)' }}>Price ($)</label>
                      <input 
                        type="number" 
                        className="form-input" 
                        value={editPrice}
                        step="0.5"
                        onChange={(e) => setEditPrice(parseFloat(e.target.value) || 0)}
                        style={{ padding: '4px' }}
                      />
                    </div>
                    <button 
                      onClick={() => handleSaveListingEdits(d.id)}
                      className="btn btn-primary" 
                      style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '4px', background: 'var(--color-success)', marginTop: '16px' }}
                    >
                      Save
                    </button>
                  </div>
                ) : (
                  /* Display fields & listings operations (edit/delete/pause) */
                  <div style={{ display: 'flex', alignItems: 'center', gap: '20px' }}>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>${d.price.toFixed(2)}</div>
                      <div style={{ fontSize: '0.75rem', color: d.servings === 0 ? 'var(--color-error)' : 'var(--text-muted)' }}>
                        {d.servings} servings left
                      </div>
                    </div>

                    <div style={{ display: 'flex', gap: '6px' }}>
                      <button 
                        onClick={() => {
                          setEditingDishId(d.id);
                          setEditServings(d.servings);
                          setEditPrice(d.price);
                        }}
                        className="btn btn-outline" 
                        style={{ padding: '6px 10px', fontSize: '0.75rem', borderRadius: '4px' }}
                        id={`edit-listing-btn-${d.id}`}
                      >
                        Edit
                      </button>
                      <button 
                        onClick={() => updateDish(d.id, { servings: d.servings === 0 ? 10 : 0 })}
                        className="btn btn-outline" 
                        style={{ padding: '6px 10px', fontSize: '0.75rem', borderRadius: '4px' }}
                      >
                        {d.servings === 0 ? <Play size={12} /> : <Pause size={12} />}
                      </button>
                      <button 
                        onClick={() => handleDeleteListing(d.id)}
                        style={{ background: 'none', border: 'none', color: '#ff1744', cursor: 'pointer', padding: '6px' }}
                        id={`delete-listing-btn-${d.id}`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. Earnings History Tab */}
      {activeSubTab === 'earnings' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '10px' }}>
              Earnings Ledger
            </h3>

            {completedOrders.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', textAlign: 'center', padding: '20px 0' }}>
                No payout transactions completed yet. Completed orders will appear here.
              </p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {completedOrders.map(o => (
                  <div key={o.id} className="flex-between" style={{ padding: '12px 16px', border: '1px solid var(--border-light)', borderRadius: 'var(--radius-sm)' }}>
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>Order {o.id} payout</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Delivered: {new Date(o.timestamps.delivered).toLocaleDateString()}</div>
                    </div>
                    <div style={{ fontWeight: 'bold', color: 'var(--color-success)' }}>
                      +${(o.subtotal - o.discount).toFixed(2)}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* 4. Kitchen Settings Tab */}
      {activeSubTab === 'settings' && (
        <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '20px', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '10px' }}>
            Kitchen Configuration
          </h3>

          <form onSubmit={handleSaveSettings}>
            <div className="form-group">
              <label className="form-label" htmlFor="settings-chef-name">Chef Display Name</label>
              <input 
                type="text" 
                className="form-input" 
                value={chefName} 
                onChange={(e) => setChefName(e.target.value)} 
                id="settings-chef-name"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="settings-chef-specialty">Cuisine Specialties</label>
              <input 
                type="text" 
                className="form-input" 
                value={chefSpecialty} 
                onChange={(e) => setChefSpecialty(e.target.value)} 
                id="settings-chef-specialty"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="settings-chef-bio">Kitchen Bio</label>
              <textarea 
                className="form-input" 
                rows={3} 
                value={chefBio} 
                onChange={(e) => setChefBio(e.target.value)} 
                id="settings-chef-bio"
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="settings-bank-account">Linked Payout Bank Account (ACH)</label>
              <input 
                type="text" 
                className="form-input" 
                value={bankAccount} 
                onChange={(e) => setBankAccount(e.target.value)} 
                placeholder="Linked account (e.g. Chase Bank •••• 1234)"
                id="settings-bank-account"
                required
              />
              <small style={{ color: 'var(--text-muted)', fontSize: '0.7rem' }}>Weekly payouts are processed automatically via Stripe ACH.</small>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
              <button type="submit" className="btn btn-secondary" style={{ flex: 1 }} id="chef-save-profile-btn">
                Save Profile
              </button>

              <button 
                type="button" 
                onClick={handleTogglePauseAccount}
                className="btn btn-outline" 
                style={{ flex: 1, color: 'var(--color-error)' }}
                id="chef-pause-kitchen-btn"
              >
                Pause Kitchen (Go Offline)
              </button>
            </div>
          </form>
        </div>
      )}

    </div>
  );
};

export default ChefDashboard;
