import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { Sliders, RefreshCw, Smartphone, WifiOff, Map, Play, UserCheck } from 'lucide-react';

const SimulatorConsole = () => {
  const {
    users,
    orders,
    currentUser,
    setCurrentUser,
    activeTab,
    setActiveTab,
    gpsOffline,
    setGpsOffline,
    networkOffline,
    setNetworkOffline,
    updateOrderStatus,
    triggerNotification
  } = useContext(AppContext);

  const [isOpen, setIsOpen] = useState(false);
  const [activeSimulationOrder, setActiveSimulationOrder] = useState(null);
  const [driverTimer, setDriverTimer] = useState(null);

  // Sync active order for tracking simulation
  useEffect(() => {
    const trackable = orders.find(o => !['DELIVERED', 'CANCELLED', 'REFUNDED'].includes(o.status));
    setActiveSimulationOrder(trackable || null);
  }, [orders]);

  const switchRole = (userId, targetTab) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setCurrentUser(user);
      setActiveTab(targetTab);
      triggerNotification('Simulator Role Switch', `Switched session to ${user.name} (${user.role})`, 'info');
      setIsOpen(false);
    }
  };

  // Automated delivery run simulation (wow factor)
  const runDeliverySimulation = () => {
    if (!activeSimulationOrder) return;
    const orderId = activeSimulationOrder.id;

    triggerNotification('Simulation Started', 'Simulating order workflow: Confirmation to Delivery...', 'info');

    // Step 1: Accept Order (Wait 2s)
    setTimeout(() => {
      updateOrderStatus(orderId, 'CONFIRMED');
      
      // Step 2: Preparing (Wait 5s)
      setTimeout(() => {
        updateOrderStatus(orderId, 'PREPARING');
        
        // Step 3: Ready (Wait 8s)
        setTimeout(() => {
          updateOrderStatus(orderId, 'READY');
          
          // Step 4: Out for Delivery & Animate coordinates (Wait 11s)
          setTimeout(() => {
            updateOrderStatus(orderId, 'OUT_FOR_DELIVERY');
            
            // Move driver on coordinates (from Chef at 35,40 to User at 75,70)
            let step = 0;
            const steps = 5;
            const startX = 35;
            const startY = 40;
            const endX = 75;
            const endY = 70;
            
            const timer = setInterval(() => {
              step++;
              const currentX = startX + ((endX - startX) * (step / steps));
              const currentY = startY + ((endY - startY) * (step / steps));
              
              // Direct inject into order coordinates
              activeSimulationOrder.driverCoords = { x: currentX, y: currentY };
              activeSimulationOrder.eta = Math.max(0, 25 - (step * 5));
              
              // Force state refresh
              updateOrderStatus(orderId, 'OUT_FOR_DELIVERY');

              if (step >= steps) {
                clearInterval(timer);
                updateOrderStatus(orderId, 'DELIVERED');
              }
            }, 2000);

          }, 3000);
        }, 3000);
      }, 3000);
    }, 2000);

    setIsOpen(false);
  };

  return (
    <>
      {/* Floating Toggle Button */}
      <button 
        onClick={() => setIsOpen(!isOpen)} 
        className="simulator-console-btn"
        id="dev-simulator-toggle-btn"
        title="Open Simulator Controls"
      >
        <Sliders size={22} />
      </button>

      {/* Expanded Simulator Console Modal */}
      {isOpen && (
        <div style={{
          position: 'fixed',
          bottom: '144px',
          right: '16px',
          width: '320px',
          maxHeight: '480px',
          overflowY: 'auto',
          background: 'rgba(30, 34, 42, 0.95)', // Sleek dark aesthetic
          backdropFilter: 'blur(10px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: 'var(--radius-md)',
          boxShadow: 'var(--shadow-lg)',
          color: 'white',
          padding: '20px',
          zIndex: 1000,
          fontFamily: 'var(--font-family-body)',
          animation: 'fadeInUp 0.3s cubic-bezier(0.16, 1, 0.3, 1) forwards'
        }} id="dev-simulator-hud">
          <div className="flex-between" style={{ borderBottom: '1px solid rgba(255, 255, 255, 0.1)', paddingBottom: '10px', marginBottom: '16px' }}>
            <h3 style={{ color: 'white', fontSize: '1rem', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <RefreshCw size={16} style={{ color: 'var(--primary)' }} />
              <span>Interactive Simulator</span>
            </h3>
            <button 
              onClick={() => setIsOpen(false)}
              style={{ background: 'none', border: 'none', color: '#999', cursor: 'pointer', fontSize: '1.2rem' }}
            >
              ×
            </button>
          </div>

          {/* Quick Switch Profiles */}
          <div style={{ marginBottom: '16px' }}>
            <h4 style={{ fontSize: '0.8rem', color: '#aaa', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 600 }}>
              Quick Switch Session
            </h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
              <button 
                onClick={() => switchRole('u1', 'user-home')}
                style={{
                  background: currentUser?.id === 'u1' ? 'var(--primary)' : 'rgba(255,255,255,0.06)',
                  color: 'white',
                  padding: '8px 12px',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
                id="sim-switch-user-btn"
              >
                <span>Customer (Sreehari)</span>
                {currentUser?.id === 'u1' && <UserCheck size={14} />}
              </button>
              
              <button 
                onClick={() => switchRole('c1', 'chef-dashboard')}
                style={{
                  background: currentUser?.id === 'c1' ? 'var(--secondary)' : 'rgba(255,255,255,0.06)',
                  color: 'white',
                  padding: '8px 12px',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
                id="sim-switch-chef-approved-btn"
              >
                <span>Approved Chef (Mario)</span>
                {currentUser?.id === 'c1' && <UserCheck size={14} />}
              </button>
              
              <button 
                onClick={() => switchRole('c2', 'chef-dashboard')}
                style={{
                  background: currentUser?.id === 'c2' ? '#e65100' : 'rgba(255,255,255,0.06)',
                  color: 'white',
                  padding: '8px 12px',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
                id="sim-switch-chef-pending-btn"
              >
                <span>Pending Chef (Elena)</span>
                {currentUser?.id === 'c2' && <UserCheck size={14} />}
              </button>

              <button 
                onClick={() => switchRole('admin1', 'admin-dashboard')}
                style={{
                  background: currentUser?.id === 'admin1' ? '#2e7d32' : 'rgba(255,255,255,0.06)',
                  color: 'white',
                  padding: '8px 12px',
                  border: 'none',
                  borderRadius: 'var(--radius-sm)',
                  textAlign: 'left',
                  cursor: 'pointer',
                  fontSize: '0.85rem',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between'
                }}
                id="sim-switch-admin-btn"
              >
                <span>System Admin</span>
                {currentUser?.id === 'admin1' && <UserCheck size={14} />}
              </button>
            </div>
          </div>

          {/* Network and GPS Fallback Toggles */}
          <div style={{ marginBottom: '16px', borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
            <h4 style={{ fontSize: '0.8rem', color: '#aaa', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 600 }}>
              Device State Simulation
            </h4>
            <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={networkOffline} 
                  onChange={(e) => setNetworkOffline(e.target.checked)}
                  id="sim-network-checkbox"
                />
                <WifiOff size={14} />
                <span>Internet Offline</span>
              </label>

              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.8rem', cursor: 'pointer' }}>
                <input 
                  type="checkbox" 
                  checked={gpsOffline} 
                  onChange={(e) => setGpsOffline(e.target.checked)}
                  id="sim-gps-checkbox"
                />
                <Map size={14} />
                <span>GPS Disabled</span>
              </label>
            </div>
          </div>

          {/* Order Lifecycle Workflow simulation (Accept -> Prepare -> Deliver) */}
          <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '12px' }}>
            <h4 style={{ fontSize: '0.8rem', color: '#aaa', textTransform: 'uppercase', marginBottom: '8px', fontWeight: 600 }}>
              Delivery Simulation
            </h4>
            {activeSimulationOrder ? (
              <div style={{ background: 'rgba(0,0,0,0.2)', padding: '10px', borderRadius: '4px' }}>
                <div style={{ fontSize: '0.75rem', marginBottom: '6px' }}>
                  Active Order: <strong>{activeSimulationOrder.id}</strong> ({activeSimulationOrder.status})
                </div>
                <button 
                  onClick={runDeliverySimulation}
                  style={{
                    width: '100%',
                    background: 'var(--primary)',
                    color: 'white',
                    padding: '8px',
                    border: 'none',
                    borderRadius: '4px',
                    cursor: 'pointer',
                    fontSize: '0.8rem',
                    fontWeight: 'bold',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    gap: '6px'
                  }}
                  id="sim-run-delivery-btn"
                >
                  <Play size={12} fill="white" />
                  <span>Animate Full Delivery Workflow</span>
                </button>
              </div>
            ) : (
              <div style={{ fontSize: '0.75rem', color: '#888', textAlign: 'center', padding: '10px 0' }}>
                No active orders to track. Place an order in user mode to unlock GPS pathing simulation!
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};

export default SimulatorConsole;
