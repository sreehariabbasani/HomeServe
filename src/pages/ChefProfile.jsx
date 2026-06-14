import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Star, Award, ShieldCheck, ShoppingCart, Calendar, ArrowLeft } from 'lucide-react';

const ChefProfile = () => {
  const { 
    selectedChefId, 
    users, 
    dishes, 
    addToCart, 
    networkOffline,
    setActiveTab, 
    triggerNotification 
  } = useContext(AppContext);

  const [activeSubTab, setActiveSubTab] = useState('today'); // 'today' | 'week'

  const chef = users.find(u => u.id === selectedChefId);

  // EC-USER-12: Chef not found or deactivated
  if (!chef || chef.status !== 'approved') {
    return (
      <div style={{ textAlign: 'center', padding: '60px 20px', background: 'white' }} className="glass-panel animate-fade-in-up" id="chef-deactivated-banner">
        <h3 style={{ fontSize: '1.25rem', marginBottom: '8px', color: 'var(--color-error)' }}>Chef Not Available</h3>
        <p style={{ color: 'var(--text-muted)', marginBottom: '20px' }}>
          This chef is no longer available.
        </p>
        <button className="btn btn-primary" onClick={() => setActiveTab('user-home')}>
          Back to Explore
        </button>
      </div>
    );
  }

  // Get active dishes today for this chef
  const chefDishesToday = dishes.filter(d => d.chefId === chef.id && d.servings > -1);

  // Mock schedule for "This Week's Menu" (EC-USER-11 fallback test)
  const weeklySchedule = [
    { day: 'Monday (Yesterday)', name: 'Handmade Potato Gnocchi', status: 'past', price: 13.00, category: 'Veg' },
    { day: 'Tuesday (Today)', name: 'Spaghetti Carbonara', status: 'active', price: 14.50, category: 'Non-Veg' },
    { day: 'Wednesday (Tomorrow)', name: 'Truffle Mushroom Risotto', status: 'upcoming', price: 16.50, category: 'Veg' },
    { day: 'Thursday', name: 'Tiramisu (Classic)', status: 'upcoming', price: 6.00, category: 'Veg' },
    { day: 'Friday', name: 'Wood-Fired Margherita Pizza', status: 'upcoming', price: 12.00, category: 'Veg' }
  ];

  return (
    <div className="animate-fade-in-up" style={{ padding: '24px 0' }} id={`chef-profile-screen-${chef.id}`}>
      {/* Back button */}
      <button 
        onClick={() => setActiveTab('user-home')}
        style={{
          background: 'none',
          border: 'none',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          gap: '6px',
          fontWeight: 600,
          marginBottom: '20px',
          color: 'var(--text-muted)'
        }}
        id="back-to-home-btn"
      >
        <ArrowLeft size={16} />
        <span>Back to Explore</span>
      </button>

      {/* Chef Profile Header Card */}
      <div className="glass-panel" style={{
        background: 'white',
        borderRadius: 'var(--radius-lg)',
        padding: '24px',
        marginBottom: '24px',
        border: '1px solid var(--border-light)',
        display: 'flex',
        flexDirection: 'column',
        gap: '20px'
      }} id="chef-profile-card">
        
        <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', alignItems: 'center' }}>
          {/* Chef Image Mock */}
          <div style={{
            width: '90px',
            height: '90px',
            borderRadius: '50%',
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            color: 'white',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontSize: '2.5rem',
            fontFamily: 'var(--font-family-title)',
            fontWeight: 800,
            boxShadow: 'var(--shadow-sm)'
          }}>
            {chef.name.charAt(5) || chef.name.charAt(0)}
          </div>

          <div style={{ flex: 1 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '1.5rem', margin: 0 }}>{chef.name}</h2>
              <span className="badge badge-veg" style={{ fontSize: '0.65rem', background: 'var(--secondary-light)', color: 'var(--secondary)' }}>
                {chef.specialty} Specialist
              </span>
            </div>
            
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '4px' }}>
              📍 {chef.location || 'Columbus, OH'}
            </p>
            
            <p style={{ fontSize: '0.9rem', color: 'var(--text-main)', marginTop: '8px', fontStyle: 'italic', maxWidth: '600px' }}>
              "{chef.bio}"
            </p>
          </div>
        </div>

        {/* Stats strip */}
        <div style={{
          display: 'flex',
          gap: '24px',
          borderTop: '1px solid rgba(0,0,0,0.06)',
          paddingTop: '16px',
          flexWrap: 'wrap'
        }} id="chef-stats-dashboard">
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              background: 'var(--primary-light)',
              color: 'var(--primary)',
              padding: '8px',
              borderRadius: '8px'
            }}>
              <Star size={16} fill="var(--primary)" />
            </div>
            <div>
              {/* EC-USER-13: Rating is not yet available (< 3 reviews) */}
              {chef.reviewCount >= 3 ? (
                <>
                  <div style={{ fontWeight: 'bold', fontSize: '1rem', lineHeight: 1.1 }}>★ {chef.rating}</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Average ({chef.reviewCount} Reviews)</div>
                </>
              ) : (
                <>
                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem', lineHeight: 1.1, color: 'var(--primary)' }}>New Chef</div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Awaiting reviews</div>
                </>
              )}
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              background: 'var(--secondary-light)',
              color: 'var(--secondary)',
              padding: '8px',
              borderRadius: '8px'
            }}>
              <Award size={16} />
            </div>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '1rem', lineHeight: 1.1 }}>{chef.ordersFulfilled || 12} fulfilled</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Social Proof Fulfillment</div>
            </div>
          </div>

          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{
              background: 'hsl(134, 61%, 92%)',
              color: 'var(--color-success)',
              padding: '8px',
              borderRadius: '8px'
            }}>
              <ShieldCheck size={16} />
            </div>
            <div>
              <div style={{ fontWeight: 'bold', fontSize: '1rem', lineHeight: 1.1 }}>Approved</div>
              <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Verified Safe Kitchen</div>
            </div>
          </div>
        </div>

      </div>

      {/* Tabs Menu Selection */}
      <div style={{
        display: 'flex',
        borderBottom: '2px solid rgba(0, 0, 0, 0.06)',
        marginBottom: '20px'
      }} id="chef-menu-tab-headers">
        <button
          onClick={() => setActiveSubTab('today')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'today' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeSubTab === 'today' ? 'var(--primary)' : 'var(--text-muted)',
            padding: '12px 20px',
            fontSize: '0.95rem',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'var(--transition-fast)'
          }}
          id="chef-tab-today"
        >
          Today's Menu ({chefDishesToday.length})
        </button>
        <button
          onClick={() => setActiveSubTab('week')}
          style={{
            background: 'none',
            border: 'none',
            borderBottom: activeSubTab === 'week' ? '3px solid var(--primary)' : '3px solid transparent',
            color: activeSubTab === 'week' ? 'var(--primary)' : 'var(--text-muted)',
            padding: '12px 20px',
            fontSize: '0.95rem',
            fontWeight: 700,
            cursor: 'pointer',
            transition: 'var(--transition-fast)'
          }}
          id="chef-tab-week"
        >
          Weekly Schedule
        </button>
      </div>

      {/* Today's Menu Tab */}
      {activeSubTab === 'today' && (
        <div id="chef-today-menu-grid">
          {chefDishesToday.length === 0 ? (
            /* EC-USER-10: Chef has no items listed today */
            <div className="glass-panel" style={{ padding: '40px', textAlign: 'center', background: 'white' }}>
              <p style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>
                This chef hasn't listed any dishes for today. Check back tomorrow!
              </p>
            </div>
          ) : (
            <div style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
              gap: '24px'
            }}>
              {chefDishesToday.map(dish => {
                const isSoldOut = dish.servings === 0;
                return (
                  <div 
                    key={dish.id} 
                    className="glass-panel"
                    style={{
                      background: 'white',
                      borderRadius: 'var(--radius-md)',
                      overflow: 'hidden',
                      border: '1px solid var(--border-light)',
                      position: 'relative',
                      display: 'flex',
                      flexDirection: 'column'
                    }}
                  >
                    {isSoldOut && (
                      <div className="sold-out-overlay">
                        <span className="sold-out-tag">Sold Out</span>
                      </div>
                    )}

                    <div style={{ position: 'relative', height: '160px', overflow: 'hidden' }}>
                      <img src={dish.image} alt={dish.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                      
                      {dish.demandBadge && !isSoldOut && (
                        <div style={{ position: 'absolute', top: '10px', left: '10px', zIndex: 5 }}>
                          <span className="badge badge-demand">🔥 High Demand</span>
                        </div>
                      )}

                      <div style={{ position: 'absolute', bottom: '10px', right: '10px', zIndex: 5 }}>
                        <span className={`badge badge-${dish.category.toLowerCase().replace('-', '')}`}>
                          {dish.category}
                        </span>
                      </div>
                    </div>

                    <div style={{ padding: '16px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                      <div className="flex-between" style={{ marginBottom: '8px' }}>
                        <h3 style={{ fontSize: '1rem', margin: 0 }}>{dish.name}</h3>
                        <span style={{ fontWeight: 'bold', color: 'var(--primary)' }}>${dish.price.toFixed(2)}</span>
                      </div>

                      <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '16px', flex: 1 }}>
                        {dish.description}
                      </p>

                      <div style={{ borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '10px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                        <span style={{ fontSize: '0.75rem', fontWeight: 600 }}>
                          {dish.servings} Servings Available
                        </span>
                        
                        <button
                          onClick={() => addToCart(dish, 1)}
                          className="btn btn-primary"
                          style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '4px' }}
                          disabled={isSoldOut || networkOffline}
                        >
                          <ShoppingCart size={12} />
                          <span>Add to Cart</span>
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Weekly Schedule Tab */}
      {activeSubTab === 'week' && (
        <div className="glass-panel" style={{ background: 'white', padding: '20px' }} id="chef-weekly-menu-grid">
          <h3 style={{ fontSize: '1.1rem', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Calendar size={18} style={{ color: 'var(--secondary)' }} />
            <span>Upcoming Menu Plan</span>
          </h3>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {weeklySchedule.map((item, idx) => (
              <div 
                key={idx}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  padding: '12px 16px',
                  borderRadius: 'var(--radius-sm)',
                  background: item.status === 'past' ? 'rgba(0,0,0,0.02)' : 'rgba(110, 58, 237, 0.02)',
                  border: `1px solid ${item.status === 'active' ? 'var(--primary)' : 'var(--border-light)'}`,
                  opacity: item.status === 'past' ? 0.6 : 1
                }}
              >
                <div>
                  <div style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--text-muted)' }}>{item.day}</div>
                  <div style={{ fontWeight: 'bold', fontSize: '0.9rem', color: item.status === 'past' ? 'var(--text-muted)' : 'var(--dark-slate)' }}>
                    {item.name}
                  </div>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 600 }}>${item.price.toFixed(2)}</span>
                  {item.status === 'past' && (
                    <span className="badge" style={{ background: '#ddd', color: '#666', fontSize: '0.6rem' }}>Completed</span>
                  )}
                  {item.status === 'active' && (
                    <span className="badge" style={{ background: 'var(--primary-light)', color: 'var(--primary)', fontSize: '0.6rem' }}>Live Today</span>
                  )}
                  {item.status === 'upcoming' && (
                    <span className="badge" style={{ background: 'var(--secondary-light)', color: 'var(--secondary)', fontSize: '0.6rem' }}>Scheduled</span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ChefProfile;
