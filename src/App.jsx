import React, { useContext } from 'react';
import { AppProvider, AppContext } from './context/AppContext';
import Navigation from './components/Navigation';
import NotificationManager from './components/NotificationManager';
import SimulatorConsole from './components/SimulatorConsole';

// Pages
import Auth from './pages/Auth';
import UserHome from './pages/UserHome';
import ChefProfile from './pages/ChefProfile';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import Payment from './pages/Payment';
import OrderTracking from './pages/OrderTracking';
import ChefDashboard from './pages/ChefDashboard';
import ChefItemForm from './pages/ChefItemForm';
import AdminDashboard from './pages/AdminDashboard';

const AppContent = () => {
  const { currentUser, activeTab, networkOffline, gpsOffline } = useContext(AppContext);

  // Router dispatcher
  const renderPage = () => {
    // Force Auth if not logged in
    if (!currentUser) {
      return <Auth />;
    }

    // Direct routing based on activeTab
    switch (activeTab) {
      case 'user-home':
        return <UserHome />;
      case 'chef-profile':
        return <ChefProfile />;
      case 'cart':
        return <Cart />;
      case 'checkout':
        return <Checkout />;
      case 'payment':
        return <Payment />;
      case 'order-tracking':
        return <OrderTracking />;
      case 'chef-dashboard':
        return <ChefDashboard />;
      case 'chef-item-form':
        return <ChefItemForm />;
      case 'admin-dashboard':
        return <AdminDashboard />;
      case 'auth':
        return <Auth />;
      default:
        return <UserHome />;
    }
  };

  return (
    <div className="app-container">
      {/* Offline indicators */}
      {networkOffline && (
        <div style={{
          background: 'var(--color-error)',
          color: 'white',
          padding: '8px 16px',
          textAlign: 'center',
          fontWeight: 'bold',
          fontSize: '0.85rem',
          position: 'sticky',
          top: 0,
          zIndex: 1100,
          boxShadow: 'var(--shadow-sm)'
        }} id="offline-network-banner">
          ⚠️ You are offline. Showing last available menus. Cart and checkout are disabled.
        </div>
      )}

      {gpsOffline && (
        <div style={{
          background: 'var(--color-warning)',
          color: 'white',
          padding: '6px 16px',
          textAlign: 'center',
          fontWeight: '500',
          fontSize: '0.8rem',
          position: 'sticky',
          top: networkOffline ? 36 : 0,
          zIndex: 1090
        }} id="offline-gps-banner">
          📍 GPS location is unavailable. Enable GPS or set your location manually to view nearby chefs.
        </div>
      )}

      {/* Header & Navigation */}
      {currentUser && <Navigation />}

      {/* Current Page View */}
      <main className="main-content">
        {renderPage()}
      </main>

      {/* Float Toasty Manager */}
      <NotificationManager />

      {/* Simulator Hub */}
      <SimulatorConsole />
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;
