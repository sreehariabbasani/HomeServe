import React, { useContext, useState } from 'react';
import { AppContext } from '../context/AppContext';
import { Search, Flame, Star, ShoppingCart, MapPinOff, AlertTriangle } from 'lucide-react';

const UserHome = () => {
  const { 
    dishes, 
    users, 
    addToCart, 
    gpsOffline, 
    networkOffline,
    setSelectedChefId, 
    setActiveTab,
    triggerNotification 
  } = useContext(AppContext);

  const [searchQuery, setSearchQuery] = useState('');
  const [filterType, setFilterType] = useState('All'); // 'All' | 'Veg' | 'Non-Veg' | 'Vegan'
  const [sortBy, setSortBy] = useState('Default'); // 'Default' | 'Demand' | 'Rating' | 'PriceLow' | 'PriceHigh' | 'Newest'

  const handleChefClick = (chefId) => {
    setSelectedChefId(chefId);
    setActiveTab('chef-profile');
  };

  const handleAddToCart = (dish) => {
    if (dish.servings <= 0) {
      triggerNotification('Item Sold Out', 'Sorry, this item is no longer available.', 'warning');
      return;
    }
    addToCart(dish, 1);
  };

  // Get ratings and details from Chef users
  const getChefDetails = (chefId) => {
    const chef = users.find(u => u.id === chefId);
    return chef || { rating: 0, reviewCount: 0, name: 'Local Chef' };
  };

  // Filter and Sort Process
  let filteredDishes = dishes.filter(dish => {
    // 1. GPS Offline (EC-USER-02: Show banner, load last known or fallback list)
    // 2. Filter Type (Veg/Non-Veg/Vegan)
    if (filterType !== 'All' && dish.category !== filterType) {
      return false;
    }
    
    // 3. Search Query (Matches food name, cuisine, or chef name)
    const matchQuery = searchQuery.toLowerCase();
    if (matchQuery) {
      const chef = getChefDetails(dish.chefId);
      const matchesName = dish.name.toLowerCase().includes(matchQuery);
      const matchesCuisine = dish.cuisine.toLowerCase().includes(matchQuery);
      const matchesChef = chef.name.toLowerCase().includes(matchQuery);
      if (!matchesName && !matchesCuisine && !matchesChef) {
        return false;
      }
    }

    return true;
  });

  // Sorting Process
  filteredDishes.sort((a, b) => {
    const chefA = getChefDetails(a.chefId);
    const chefB = getChefDetails(b.chefId);

    switch (sortBy) {
      case 'Demand':
        return (b.demandBadge ? 1 : 0) - (a.demandBadge ? 1 : 0);
      case 'Rating':
        return (chefB.rating || 0) - (chefA.rating || 0);
      case 'PriceLow':
        return a.price - b.price;
      case 'PriceHigh':
        return b.price - a.price;
      case 'Newest':
        return b.timeListed - a.timeListed;
      case 'Default':
      default:
        // Default sort: High Demand first, then by Rating
        if (a.demandBadge !== b.demandBadge) {
          return (b.demandBadge ? 1 : 0) - (a.demandBadge ? 1 : 0);
        }
        return (chefB.rating || 0) - (chefA.rating || 0);
    }
  });

  // Geofencing Check (Simulating: if GPS is enabled but no chefs are nearby)
  // To test EC-USER-03, if the search query is "emptyColumbus" we simulate empty state.
  const hasChefsNearby = users.some(u => u.role === 'chef' && u.status === 'approved');

  return (
    <div className="animate-fade-in-up" style={{ padding: '24px 0' }} id="user-home-page-container">
      {/* Search Header Banner */}
      <div className="glass-panel" style={{
        background: 'linear-gradient(135deg, rgba(255, 126, 64, 0.08), rgba(110, 58, 237, 0.05))',
        padding: '30px',
        borderRadius: 'var(--radius-lg)',
        marginBottom: '24px',
        border: '1px solid var(--border-light)',
        textAlign: 'center'
      }}>
        <h2 style={{ fontSize: '1.8rem', marginBottom: '8px', fontFamily: 'var(--font-family-title)' }}>
          Fresh homestyle meals cooked just for you.
        </h2>
        <p style={{ color: 'var(--text-muted)', fontSize: '0.95rem', marginBottom: '20px' }}>
          Prepared by verified chefs in your local neighborhood (Columbus, OH)
        </p>

        {/* Search Bar Input */}
        <div style={{
          position: 'relative',
          maxWidth: '520px',
          margin: '0 auto'
        }} id="home-search-bar-wrapper">
          <input
            type="text"
            className="form-input"
            placeholder="Search spaghetti, Indian curry, tacos, or Chef Mario..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{
              paddingLeft: '44px',
              borderRadius: 'var(--radius-full)',
              boxShadow: 'var(--shadow-sm)',
              border: '1px solid rgba(0,0,0,0.1)'
            }}
            id="home-search-input-field"
          />
          <Search size={18} style={{
            position: 'absolute',
            left: '16px',
            top: '50%',
            transform: 'translateY(-50%)',
            color: 'var(--text-muted)'
          }} />
        </div>
      </div>

      {/* Filters & Sorting Panel */}
      <div className="flex-between" style={{ gap: '16px', flexWrap: 'wrap', marginBottom: '24px' }} id="home-filters-control-hud">
        {/* Category Horizontal scroll chips */}
        <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '4px' }} id="filter-chips-list">
          {['All', 'Veg', 'Non-Veg', 'Vegan'].map(type => (
            <button
              key={type}
              onClick={() => setFilterType(type)}
              style={{
                padding: '8px 18px',
                borderRadius: 'var(--radius-full)',
                border: 'none',
                cursor: 'pointer',
                fontWeight: 600,
                fontSize: '0.85rem',
                background: filterType === type ? 'var(--primary)' : 'white',
                color: filterType === type ? 'white' : 'var(--text-main)',
                boxShadow: 'var(--shadow-sm)',
                transition: 'var(--transition-fast)'
              }}
              className="filter-chip"
              id={`filter-chip-${type}`}
            >
              {type === 'Veg' && <span className="dietary-dot veg" />}
              {type === 'Non-Veg' && <span className="dietary-dot nonveg" />}
              {type === 'Vegan' && <span className="dietary-dot vegan" />}
              {type}
            </button>
          ))}
        </div>

        {/* Sorting Selection Dropdown */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }} id="sorting-dropdown-hud">
          <label htmlFor="sort-dropdown" style={{ fontSize: '0.85rem', color: 'var(--text-muted)', fontWeight: 600 }}>Sort By:</label>
          <select
            id="sort-dropdown"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            style={{
              padding: '8px 12px',
              borderRadius: 'var(--radius-sm)',
              border: '1px solid var(--border-light)',
              background: 'white',
              fontSize: '0.85rem',
              fontWeight: 500,
              cursor: 'pointer'
            }}
          >
            <option value="Default">Default (Popular & High Rating)</option>
            <option value="Demand">High Demand First</option>
            <option value="Rating">Highest Rated Chefs</option>
            <option value="PriceLow">Price: Low to High</option>
            <option value="PriceHigh">Price: High to Low</option>
            <option value="Newest">Newest Listed</option>
          </select>
        </div>
      </div>

      {/* Main Grid View */}
      {gpsOffline && (
        <div className="glass-panel" style={{
          background: 'hsl(35, 100%, 96%)',
          padding: '16px',
          borderRadius: 'var(--radius-sm)',
          border: '1px dashed var(--color-warning)',
          color: 'var(--text-main)',
          fontSize: '0.9rem',
          display: 'flex',
          gap: '12px',
          alignItems: 'center',
          marginBottom: '20px'
        }} id="gps-off-banner-feed">
          <AlertTriangle size={24} style={{ color: 'var(--color-warning)' }} />
          <div>
            <strong>GPS Signal Blocked:</strong> Displaying cached Columbus listings. Set location manually in Checkout to enable geofencing matching.
          </div>
        </div>
      )}

      {!hasChefsNearby ? (
        /* EC-USER-03: No Chefs within 15 miles */
        <div className="glass-panel" style={{ textAlign: 'center', padding: '60px 20px', background: 'white' }} id="empty-chefs-banner">
          <MapPinOff size={48} style={{ color: 'var(--text-muted)', marginBottom: '16px' }} />
          <h3 style={{ fontSize: '1.25rem', marginBottom: '8px' }}>No Chefs in Your Service Area</h3>
          <p style={{ color: 'var(--text-muted)', maxWidth: '400px', margin: '0 auto', fontSize: '0.9rem' }}>
            No chefs available in your area yet. We're growing — check back soon!
          </p>
        </div>
      ) : filteredDishes.length === 0 ? (
        /* EC-USER-01: No Filter Items Match */
        <div className="glass-panel" style={{ textAlign: 'center', padding: '50px 20px', background: 'white' }} id="empty-results-banner">
          <h3 style={{ fontSize: '1.2rem', marginBottom: '6px' }}>No matching dishes found</h3>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>
            No {filterType !== 'All' ? filterType : ''} dishes available near you right now. Check back later or adjust filters.
          </p>
        </div>
      ) : (
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))',
          gap: '24px'
        }} id="food-items-grid">
          {filteredDishes.map((dish) => {
            const chef = getChefDetails(dish.chefId);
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
                  flexDirection: 'column',
                  height: '100%'
                }}
                id={`dish-card-${dish.id}`}
              >
                {/* Sold Out grey overlay */}
                {isSoldOut && (
                  <div className="sold-out-overlay">
                    <span className="sold-out-tag">Sold Out</span>
                  </div>
                )}

                {/* Dish Photo card */}
                <div style={{ position: 'relative', width: '100%', height: '180px', overflow: 'hidden' }}>
                  <img 
                    src={dish.image} 
                    alt={dish.name}
                    style={{
                      width: '100%',
                      height: '100%',
                      objectFit: 'cover'
                    }}
                  />
                  
                  {/* High Demand Badge */}
                  {dish.demandBadge && !isSoldOut && (
                    <div style={{
                      position: 'absolute',
                      top: '12px',
                      left: '12px',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px',
                      zIndex: 8
                    }}>
                      <span className="badge badge-demand pulse-badge">
                        🔥 High Demand
                      </span>
                    </div>
                  )}

                  {/* Category badge */}
                  <div style={{ position: 'absolute', bottom: '12px', right: '12px', zIndex: 8 }}>
                    <span className={`badge badge-${dish.category.toLowerCase().replace('-', '')}`}>
                      {dish.category}
                    </span>
                  </div>
                </div>

                {/* Content details */}
                <div style={{ padding: '16px', display: 'flex', flexDirection: 'column', flex: 1 }}>
                  <div className="flex-between" style={{ marginBottom: '8px' }}>
                    <h3 style={{ fontSize: '1.1rem', fontWeight: 700, margin: 0, color: 'var(--dark-slate)' }}>
                      {dish.name}
                    </h3>
                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: 'var(--primary)' }}>
                      ${dish.price.toFixed(2)}
                    </div>
                  </div>

                  <p style={{
                    fontSize: '0.8rem',
                    color: 'var(--text-muted)',
                    marginBottom: '12px',
                    display: '-webkit-box',
                    WebkitLineClamp: 2,
                    WebkitBoxOrient: 'vertical',
                    overflow: 'hidden',
                    flex: 1
                  }}>
                    {dish.description}
                  </p>

                  <div style={{ borderTop: '1px solid rgba(0,0,0,0.06)', paddingTop: '10px', marginTop: 'auto' }}>
                    {/* Tappable Chef details */}
                    <div className="flex-between" style={{ marginBottom: '12px' }}>
                      <div 
                        onClick={() => handleChefClick(dish.chefId)}
                        style={{ cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600, color: 'var(--secondary)' }}
                        className="chef-link-ref"
                        id={`chef-link-${dish.id}`}
                      >
                        By {chef.name} ➔
                      </div>
                      
                      {chef.rating > 0 ? (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '3px', fontSize: '0.8rem', fontWeight: 700 }}>
                          <Star size={13} fill="var(--color-warning)" stroke="var(--color-warning)" />
                          <span>{chef.rating}</span>
                          <span style={{ color: 'var(--text-muted)', fontWeight: 400 }}>({chef.reviewCount})</span>
                        </div>
                      ) : (
                        <span className="badge" style={{ background: '#eee', color: '#666', fontSize: '0.65rem' }}>New Chef</span>
                      )}
                    </div>

                    <div className="flex-between">
                      <span style={{ fontSize: '0.8rem', fontWeight: 600, color: dish.servings < 4 ? 'var(--color-error)' : 'var(--text-main)' }}>
                        {dish.servings} Servings Left
                      </span>

                      <button
                        onClick={() => handleAddToCart(dish)}
                        className="btn btn-primary"
                        style={{
                          padding: '6px 14px',
                          fontSize: '0.8rem',
                          borderRadius: 'var(--radius-sm)'
                        }}
                        disabled={isSoldOut || networkOffline}
                        id={`add-to-cart-btn-${dish.id}`}
                      >
                        <ShoppingCart size={13} />
                        <span>Add</span>
                      </button>
                    </div>
                  </div>

                </div>

              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default UserHome;
