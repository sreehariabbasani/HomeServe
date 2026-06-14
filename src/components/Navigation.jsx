import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { 
  ShoppingBag, 
  User, 
  MapPin, 
  LogOut, 
  TrendingUp, 
  PlusCircle, 
  ShieldCheck, 
  Home, 
  ClipboardList 
} from 'lucide-react';

const Navigation = () => {
  const { 
    currentUser, 
    cart, 
    logoutUser, 
    activeTab, 
    setActiveTab, 
    adminSettings 
  } = useContext(AppContext);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // Cart count calculation
  const totalCartItems = cart.reduce((sum, item) => sum + item.qty, 0);

  const handleLogout = () => {
    setProfileDropdownOpen(false);
    logoutUser();
    setActiveTab('auth');
  };

  const getRoleLabel = () => {
    if (currentUser.role === 'admin') return 'Admin Portal';
    if (currentUser.role === 'chef') return 'Chef Portal';
    return 'Customer';
  };

  return (
    <header className="glass-panel" style={{
      position: 'fixed',
      top: 0,
      left: 0,
      width: '100%',
      zIndex: 1000,
      borderRadius: '0 0 var(--radius-md) var(--radius-md)',
      height: '70px',
      display: 'flex',
      alignItems: 'center',
      padding: '0 24px',
      background: 'rgba(255, 255, 255, 0.85)',
      borderBottom: '1px solid var(--border-light)'
    }} id="app-header-nav">
      <div className="flex-between" style={{ width: '100%' }}>
        {/* Brand Title / Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' }} onClick={() => {
          if (currentUser.role === 'user') setActiveTab('user-home');
          if (currentUser.role === 'chef') setActiveTab('chef-dashboard');
          if (currentUser.role === 'admin') setActiveTab('admin-dashboard');
        }}>
          <div style={{
            background: 'linear-gradient(135deg, var(--primary), var(--secondary))',
            color: 'white',
            width: '36px',
            height: '36px',
            borderRadius: '10px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            fontWeight: 'bold',
            fontSize: '1.2rem',
            fontFamily: 'var(--font-family-title)'
          }}>
            H
          </div>
          <div>
            <h1 style={{ fontSize: '1.25rem', lineHeight: 1, fontFamily: 'var(--font-family-title)' }}>HomeServe</h1>
            <span style={{ fontSize: '0.65rem', textTransform: 'uppercase', tracking: '0.1em', color: 'var(--text-muted)', fontWeight: 700 }}>
              {getRoleLabel()}
            </span>
          </div>
        </div>

        {/* Address Selector (Customer Mode only) */}
        {currentUser.role === 'user' && (
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(0, 0, 0, 0.04)',
            padding: '8px 14px',
            borderRadius: 'var(--radius-full)',
            fontSize: '0.85rem',
            fontWeight: 600,
            cursor: 'pointer',
            maxWidth: '280px'
          }} id="nav-address-picker" onClick={() => setActiveTab('checkout')}>
            <MapPin size={15} style={{ color: 'var(--primary)' }} />
            <span style={{
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis'
            }}>
              {currentUser.address || 'Set Delivery Address'}
            </span>
            <span style={{ fontSize: '0.7rem' }}>▼</span>
          </div>
        )}

        {/* Actions Panel */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
          
          {/* User Links */}
          {currentUser.role === 'user' && (
            <>
              {/* Home */}
              <button 
                onClick={() => setActiveTab('user-home')} 
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px',
                  color: activeTab === 'user-home' ? 'var(--primary)' : 'var(--text-main)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 600,
                  fontSize: '0.9rem'
                }}
                id="nav-user-home-btn"
              >
                <Home size={18} />
                <span className="desktop-only" style={{ display: 'inline' }}>Explore</span>
              </button>

              {/* Cart Button */}
              <button 
                onClick={() => setActiveTab('cart')}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '8px',
                  position: 'relative',
                  color: activeTab === 'cart' ? 'var(--primary)' : 'var(--text-main)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                  fontWeight: 600,
                  fontSize: '0.9rem'
                }}
                id="nav-cart-btn"
              >
                <ShoppingBag size={18} />
                <span className="desktop-only" style={{ display: 'inline' }}>Cart</span>
                {totalCartItems > 0 && (
                  <span style={{
                    position: 'absolute',
                    top: '-2px',
                    right: '-2px',
                    background: 'var(--primary)',
                    color: 'white',
                    fontSize: '0.65rem',
                    width: '16px',
                    height: '16px',
                    borderRadius: '50%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 'bold',
                    boxShadow: 'var(--shadow-sm)'
                  }} id="nav-cart-count-badge">
                    {totalCartItems}
                  </span>
                )}
              </button>
            </>
          )}

          {/* Chef Links */}
          {currentUser.role === 'chef' && (
            <>
              <button 
                onClick={() => setActiveTab('chef-dashboard')}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: activeTab === 'chef-dashboard' ? 'var(--secondary)' : 'var(--text-main)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <TrendingUp size={18} />
                <span>Dashboard</span>
              </button>
              
              <button 
                onClick={() => setActiveTab('chef-item-form')}
                style={{
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  color: activeTab === 'chef-item-form' ? 'var(--secondary)' : 'var(--text-main)',
                  fontWeight: 600,
                  fontSize: '0.9rem',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <PlusCircle size={18} />
                <span>Add Food</span>
              </button>
            </>
          )}

          {/* Admin Links */}
          {currentUser.role === 'admin' && (
            <button 
              onClick={() => setActiveTab('admin-dashboard')}
              style={{
                background: 'none',
                border: 'none',
                cursor: 'pointer',
                color: activeTab === 'admin-dashboard' ? 'var(--secondary)' : 'var(--text-main)',
                fontWeight: 600,
                fontSize: '0.9rem',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <ShieldCheck size={18} />
              <span>Admin Panel</span>
            </button>
          )}

          {/* Profile Dropdown Trigger */}
          <div style={{ position: 'relative' }}>
            <button 
              onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
              style={{
                background: 'rgba(0, 0, 0, 0.04)',
                border: 'none',
                width: '38px',
                height: '38px',
                borderRadius: '50%',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: 'var(--text-main)',
                transition: 'var(--transition-fast)'
              }}
              id="profile-dropdown-trigger"
            >
              <User size={18} />
            </button>

            {profileDropdownOpen && (
              <div className="glass-panel" style={{
                position: 'absolute',
                top: '46px',
                right: 0,
                width: '180px',
                background: 'white',
                borderRadius: 'var(--radius-sm)',
                boxShadow: 'var(--shadow-md)',
                border: '1px solid var(--border-light)',
                overflow: 'hidden',
                zIndex: 1010
              }} id="profile-dropdown-menu">
                <div style={{ padding: '12px 16px', borderBottom: '1px solid var(--border-light)' }}>
                  <div style={{ fontWeight: 'bold', fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {currentUser.name}
                  </div>
                  <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {currentUser.email}
                  </div>
                </div>

                {currentUser.role === 'user' && (
                  <button 
                    onClick={() => { setProfileDropdownOpen(false); setActiveTab('checkout'); }}
                    style={{
                      width: '100%',
                      padding: '10px 16px',
                      background: 'none',
                      border: 'none',
                      textAlign: 'left',
                      fontSize: '0.85rem',
                      cursor: 'pointer',
                      display: 'block'
                    }}
                  >
                    Delivery Details
                  </button>
                )}

                <button 
                  onClick={handleLogout}
                  style={{
                    width: '100%',
                    padding: '10px 16px',
                    background: 'none',
                    border: 'none',
                    textAlign: 'left',
                    color: 'var(--color-error)',
                    fontSize: '0.85rem',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px'
                  }}
                  id="nav-logout-btn"
                >
                  <LogOut size={14} />
                  <span>Log Out</span>
                </button>
              </div>
            )}
          </div>

        </div>
      </div>

      <style>{`
        @media (max-width: 767px) {
          .desktop-only {
            display: none !important;
          }
        }
      `}</style>
    </header>
  );
};

export default Navigation;
