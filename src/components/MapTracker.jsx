import React, { useEffect, useState } from 'react';
import { ChefHat, MapPin, Navigation, User } from 'lucide-react';

const MapTracker = ({ order, chefCoords = { x: 35, y: 40 }, userCoords = { x: 75, y: 70 } }) => {
  const [driverPos, setDriverPos] = useState({ x: 15, y: 20 });
  const [routeProgress, setRouteProgress] = useState(0);

  // Dynamic driver location based on order status
  useEffect(() => {
    if (!order) return;

    const status = order.status;
    
    // Check if simulation coordinates are already set in order context
    if (order.driverCoords) {
      setDriverPos(order.driverCoords);
      return;
    }

    // Default status-based movement simulator
    if (status === 'PLACED' || status === 'CONFIRMED' || status === 'PREPARING') {
      // Driver moving to Chef
      // Interpolate from (15,20) to Chef (35,40)
      setDriverPos({ x: 25, y: 30 });
    } else if (status === 'READY') {
      // Driver at Chef
      setDriverPos(chefCoords);
    } else if (status === 'OUT_FOR_DELIVERY') {
      // Driver moving to User
      // Interpolate from Chef (35,40) to User (75,70)
      setDriverPos({ x: 55, y: 55 });
    } else if (status === 'DELIVERED') {
      // Driver at User
      setDriverPos(userCoords);
    }
  }, [order, chefCoords, userCoords]);

  return (
    <div className="glass-panel" style={{
      width: '100%',
      height: '350px',
      overflow: 'hidden',
      position: 'relative',
      borderRadius: 'var(--radius-md)',
      border: '1px solid var(--border-light)',
      background: 'hsl(80, 20%, 93%)', // Soft green parkland background
      boxShadow: 'var(--shadow-md)'
    }}>
      {/* SVG Canvas Map */}
      <svg width="100%" height="100%" viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', top: 0, left: 0 }}>
        {/* Stylized River */}
        <path d="M 0,90 Q 30,85 50,50 T 100,10" fill="none" stroke="hsl(200, 70%, 82%)" strokeWidth="6" opacity="0.6" />

        {/* Faint Grid Streets */}
        {/* Horizontal Streets */}
        <line x1="0" y1="20" x2="100" y2="20" stroke="white" strokeWidth="1" strokeDasharray="1,1" />
        <line x1="0" y1="50" x2="100" y2="50" stroke="white" strokeWidth="1" />
        <line x1="0" y1="80" x2="100" y2="80" stroke="white" strokeWidth="1" strokeDasharray="1,1" />
        
        {/* Vertical Streets */}
        <line x1="20" y1="0" x2="20" y2="100" stroke="white" strokeWidth="1" strokeDasharray="1,1" />
        <line x1="50" y1="0" x2="50" y2="100" stroke="white" strokeWidth="1" />
        <line x1="80" y1="0" x2="80" y2="100" stroke="white" strokeWidth="1" strokeDasharray="1,1" />

        {/* Diagonal Streets */}
        <line x1="0" y1="0" x2="100" y2="100" stroke="white" strokeWidth="0.8" opacity="0.7" />

        {/* Route Connection Path */}
        {order && (
          <>
            {/* Out for delivery path: Chef to User */}
            {order.status === 'OUT_FOR_DELIVERY' || order.status === 'DELIVERED' ? (
              <line 
                x1={chefCoords.x} 
                y1={chefCoords.y} 
                x2={userCoords.x} 
                y2={userCoords.y} 
                stroke="var(--primary)" 
                strokeWidth="1.2" 
                strokeDasharray="2,2" 
                opacity="0.8"
              />
            ) : (
              /* Preparing / driver pickup path: Driver starting point to Chef */
              <line 
                x1="15" 
                y1="20" 
                x2={chefCoords.x} 
                y2={chefCoords.y} 
                stroke="var(--secondary)" 
                strokeWidth="1.2" 
                strokeDasharray="2,2" 
                opacity="0.8"
              />
            )}
          </>
        )}

        {/* Dynamic Ripple around markers */}
        {order && order.status === 'OUT_FOR_DELIVERY' && (
          <circle cx={driverPos.x} cy={driverPos.y} r="5" fill="none" stroke="var(--primary)" strokeWidth="0.5">
            <animate attributeName="r" values="3;9;3" dur="2s" repeatCount="indefinite" />
            <animate attributeName="opacity" values="1;0;1" dur="2s" repeatCount="indefinite" />
          </circle>
        )}
      </svg>

      {/* HTML absolute overlays for Pins (enables gorgeous styled icons) */}
      
      {/* 1. Chef Location Pin */}
      <div style={{
        position: 'absolute',
        left: `${chefCoords.x}%`,
        top: `${chefCoords.y}%`,
        transform: 'translate(-50%, -50%)',
        zIndex: 5,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        <div style={{
          background: 'var(--secondary)',
          color: 'white',
          padding: '6px',
          borderRadius: '50%',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }} title="Chef's Kitchen">
          <ChefHat size={16} />
        </div>
        <span style={{
          background: 'rgba(0,0,0,0.7)',
          color: 'white',
          fontSize: '0.65rem',
          padding: '2px 6px',
          borderRadius: '4px',
          marginTop: '2px',
          fontWeight: 600,
          whiteSpace: 'nowrap'
        }}>
          Chef {order ? order.chefName : 'Kitchen'}
        </span>
      </div>

      {/* 2. Customer Location Pin */}
      <div style={{
        position: 'absolute',
        left: `${userCoords.x}%`,
        top: `${userCoords.y}%`,
        transform: 'translate(-50%, -50%)',
        zIndex: 5,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center'
      }}>
        <div style={{
          background: 'var(--dark-slate)',
          color: 'white',
          padding: '6px',
          borderRadius: '50%',
          boxShadow: 'var(--shadow-sm)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center'
        }}>
          <MapPin size={16} style={{ color: 'var(--primary)' }} />
        </div>
        <span style={{
          background: 'rgba(0,0,0,0.7)',
          color: 'white',
          fontSize: '0.65rem',
          padding: '2px 6px',
          borderRadius: '4px',
          marginTop: '2px',
          fontWeight: 600,
          whiteSpace: 'nowrap'
        }}>
          Delivery Point
        </span>
      </div>

      {/* 3. Driver/Courier Pin */}
      {order && !['PLACED', 'CANCELLED', 'REFUNDED'].includes(order.status) && (
        <div style={{
          position: 'absolute',
          left: `${driverPos.x}%`,
          top: `${driverPos.y}%`,
          transform: 'translate(-50%, -50%)',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          transition: 'left 1s linear, top 1s linear' // Smooth coordinate movement interpolation
        }} id="map-driver-pin">
          <div style={{
            background: 'var(--primary)',
            color: 'white',
            padding: '8px',
            borderRadius: '50%',
            boxShadow: '0 4px 10px rgba(0,0,0,0.15)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center'
          }}>
            <Navigation size={18} style={{ transform: 'rotate(45deg)' }} />
          </div>
          <span style={{
            background: 'var(--primary)',
            color: 'white',
            fontSize: '0.65rem',
            padding: '2px 6px',
            borderRadius: '4px',
            marginTop: '2px',
            fontWeight: 700,
            whiteSpace: 'nowrap',
            boxShadow: 'var(--shadow-sm)'
          }}>
            Driver ({order.status === 'OUT_FOR_DELIVERY' ? 'ETA 12m' : 'Pickup'})
          </span>
        </div>
      )}

      {/* Small floating HUD displaying telemetry data */}
      <div style={{
        position: 'absolute',
        top: '12px',
        left: '12px',
        background: 'rgba(255, 255, 255, 0.9)',
        padding: '8px 12px',
        borderRadius: 'var(--radius-sm)',
        fontSize: '0.75rem',
        border: '1px solid var(--border-light)',
        fontFamily: 'monospace',
        zIndex: 20,
        boxShadow: 'var(--shadow-sm)'
      }}>
        <div style={{ fontWeight: 'bold', borderBottom: '1px solid #ddd', paddingBottom: '3px', marginBottom: '3px' }}>
          GPS Simulator Telemetry
        </div>
        <div>Driver Lat: {(40.0123 + (driverPos.y / 1000)).toFixed(4)}° N</div>
        <div>Driver Lon: {(-83.0123 - (driverPos.x / 1000)).toFixed(4)}° W</div>
        <div>Status: {order ? order.status : 'OFFLINE'}</div>
      </div>
    </div>
  );
};

export default MapTracker;
