import React, { useContext, useEffect, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { AlertCircle, CheckCircle, Info, Bell } from 'lucide-react';

const NotificationManager = () => {
  const { notifications } = useContext(AppContext);
  const [visibleToasts, setVisibleToasts] = useState([]);

  // Sync state with incoming notifications
  useEffect(() => {
    if (notifications.length > 0) {
      const latest = notifications[0];
      // Check if already in display list
      if (!visibleToasts.some(t => t.id === latest.id)) {
        setVisibleToasts(prev => [latest, ...prev].slice(0, 4)); // Max 4 toasts
        
        // Auto remove after 5 seconds
        setTimeout(() => {
          setVisibleToasts(prev => prev.filter(t => t.id !== latest.id));
        }, 5000);
      }
    }
  }, [notifications]);

  const getIcon = (type) => {
    switch (type) {
      case 'success':
        return <CheckCircle style={{ color: 'var(--color-success)' }} size={20} />;
      case 'warning':
      case 'error':
        return <AlertCircle style={{ color: 'var(--color-error)' }} size={20} />;
      default:
        return <Info style={{ color: 'var(--secondary)' }} size={20} />;
    }
  };

  const removeToast = (id) => {
    setVisibleToasts(prev => prev.filter(t => t.id !== id));
  };

  if (visibleToasts.length === 0) return null;

  return (
    <div style={{
      position: 'fixed',
      bottom: '24px',
      left: '24px',
      zIndex: 2000,
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
      maxWidth: '350px',
      width: '100%'
    }} id="toast-notification-panel">
      {visibleToasts.map((toast) => (
        <div 
          key={toast.id}
          className="glass-panel animate-fade-in-up"
          style={{
            background: 'white',
            borderLeft: `5px solid ${
              toast.type === 'success' ? 'var(--color-success)' :
              toast.type === 'warning' ? 'var(--color-warning)' :
              toast.type === 'error' ? 'var(--color-error)' : 'var(--secondary)'
            }`,
            padding: '16px',
            borderRadius: 'var(--radius-sm)',
            boxShadow: 'var(--shadow-lg)',
            display: 'flex',
            gap: '12px',
            alignItems: 'flex-start',
            cursor: 'pointer',
            position: 'relative'
          }}
          onClick={() => removeToast(toast.id)}
        >
          {getIcon(toast.type)}
          
          <div style={{ flex: 1, paddingRight: '12px' }}>
            <h4 style={{ fontSize: '0.85rem', margin: '0 0 4px 0', fontFamily: 'var(--font-family-title)' }}>
              {toast.title}
            </h4>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-muted)', margin: 0 }}>
              {toast.message}
            </p>
          </div>

          <button 
            style={{
              position: 'absolute',
              top: '8px',
              right: '8px',
              border: 'none',
              background: 'none',
              fontSize: '0.8rem',
              color: 'var(--text-muted)',
              cursor: 'pointer'
            }}
          >
            ×
          </button>
        </div>
      ))}
    </div>
  );
};

export default NotificationManager;
