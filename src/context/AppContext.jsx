import React, { createContext, useState, useEffect } from 'react';

export const AppContext = createContext();

// Mock Initial Data for Database Tables
const defaultUsers = [
  {
    id: 'u1',
    name: 'Sreehari',
    email: 'sree@gmail.com',
    phone: '1234567890',
    password: 'Password123',
    role: 'user',
    address: '123 High Street, Columbus, OH 43210'
  },
  {
    id: 'c1',
    name: 'Chef Mario',
    email: 'mario@gmail.com',
    phone: '0987654321',
    password: 'Password123',
    role: 'chef',
    status: 'approved',
    specialty: 'Italian',
    bio: 'Cooking fresh homemade pasta, lasagna and specialty salads since 2012.',
    rating: 4.8,
    reviewCount: 15,
    ordersFulfilled: 120,
    location: 'Downtown Columbus, OH',
    coords: { x: 35, y: 40 }, // Simulated coordinates on 0-100 grid
    bankAccount: 'Stripe Linked (•••• 4321)'
  },
  {
    id: 'c2',
    name: 'Chef Elena',
    email: 'elena@gmail.com',
    phone: '5551234567',
    password: 'Password123',
    role: 'chef',
    status: 'pending',
    specialty: 'Mediterranean',
    bio: 'Authentic Greek recipes made with organic, locally sourced olive oil.',
    docs: {
      idCard: 'id_elena.jpg',
      cert: 'food_safety_cert.jpg'
    },
    coords: { x: 65, y: 70 }
  },
  {
    id: 'admin1',
    name: 'System Admin',
    email: 'admin@homeserve.com',
    phone: '9999999999',
    password: 'Password123',
    role: 'admin'
  }
];

const defaultDishes = [
  {
    id: 'd1',
    chefId: 'c1',
    chefName: 'Chef Mario',
    name: 'Spaghetti Carbonara',
    price: 14.50,
    servings: 6,
    initialServings: 20,
    soldCount: 14,
    category: 'Non-Veg',
    cuisine: 'Italian',
    description: 'Fresh homemade spaghetti tossed with creamy egg yolk, guanciale, pecorino romano, and coarse black pepper.',
    image: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    ingredients: ['Fresh Egg Yolk', 'Guanciale (Pork Cheek)', 'Pecorino Romano', 'Black Pepper', 'Handmade Spaghetti'],
    allergens: ['Dairy', 'Gluten', 'Eggs'],
    spiceLevel: 'Mild',
    timeListed: Date.now() - 3600000, // 1 hour ago
    availableUntil: Date.now() + 7200000, // 2 hours left
    demandBadge: true // Sold count is high relative to listing time
  },
  {
    id: 'd2',
    chefId: 'c1',
    chefName: 'Chef Mario',
    name: 'Veggie Lasagna',
    price: 12.00,
    servings: 0,
    initialServings: 10,
    soldCount: 10,
    category: 'Veg',
    cuisine: 'Italian',
    description: 'Rich layers of fresh pasta sheets, spinach, ricotta cheese, dynamic tomato sauce, and bubbly toasted mozzarella.',
    image: 'https://images.unsplash.com/photo-1574894709920-11b28e7367e3?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    ingredients: ['Pasta Sheets', 'Spinach', 'Ricotta', 'Tomato Sauce', 'Mozzarella', 'Parmesan'],
    allergens: ['Dairy', 'Gluten'],
    spiceLevel: 'Mild',
    timeListed: Date.now() - 7200000,
    availableUntil: Date.now() + 100000, // almost expired
    demandBadge: false
  },
  {
    id: 'd3',
    chefId: 'c1',
    chefName: 'Chef Mario',
    name: 'Vegan Quinoa Buddha Bowl',
    price: 11.50,
    servings: 12,
    initialServings: 15,
    soldCount: 3,
    category: 'Vegan',
    cuisine: 'Mediterranean',
    description: 'Flavorful organic quinoa topped with crispy spiced chickpeas, dynamic sliced avocado, shredded carrots, roasted sweet potatoes, and creamy sesame tahini drizzle.',
    image: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&auto=format&fit=crop&q=60&ixlib=rb-4.0.3',
    ingredients: ['Quinoa', 'Chickpeas', 'Avocado', 'Carrot', 'Sweet Potato', 'Tahini Drizzle'],
    allergens: ['Sesame'],
    spiceLevel: 'Mild',
    timeListed: Date.now(),
    availableUntil: Date.now() + 14400000,
    demandBadge: false
  }
];

const defaultAdminSettings = {
  baseDeliveryFee: 3.50,
  perMileRate: 1.25,
  platformFeePercent: 10,
  codEnabled: true,
  geofencingRadius: 15, // miles
  chefApprovalSla: 48 // hours
};

const defaultPromoCodes = [
  { code: 'WELCOME10', discountPercent: 10, minOrder: 15.00 },
  { code: 'FRESHHOME', discountPercent: 15, minOrder: 20.00 }
];

export const AppProvider = ({ children }) => {
  // Database state persisting in LocalStorage
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem('hs_users');
    return saved ? JSON.parse(saved) : defaultUsers;
  });

  const [dishes, setDishes] = useState(() => {
    const saved = localStorage.getItem('hs_dishes');
    return saved ? JSON.parse(saved) : defaultDishes;
  });

  const [orders, setOrders] = useState(() => {
    const saved = localStorage.getItem('hs_orders');
    return saved ? JSON.parse(saved) : [];
  });

  const [adminSettings, setAdminSettings] = useState(() => {
    const saved = localStorage.getItem('hs_settings');
    return saved ? JSON.parse(saved) : defaultAdminSettings;
  });

  const [notifications, setNotifications] = useState(() => {
    const saved = localStorage.getItem('hs_notifications');
    return saved ? JSON.parse(saved) : [];
  });

  // Current session & interactive state
  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem('hs_current_user');
    return saved ? JSON.parse(saved) : null;
  });

  const [cart, setCart] = useState(() => {
    const saved = localStorage.getItem('hs_cart');
    return saved ? JSON.parse(saved) : [];
  });

  // Simulator controls
  const [gpsOffline, setGpsOffline] = useState(false);
  const [networkOffline, setNetworkOffline] = useState(false);
  const [activeTab, setActiveTab] = useState('user-home'); // Current active screen identifier
  const [selectedChefId, setSelectedChefId] = useState(null); // For detail page routing
  const [trackingOrderId, setTrackingOrderId] = useState(null); // Active tracking page ID

  // Persistent synchronizations
  useEffect(() => {
    localStorage.setItem('hs_users', JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem('hs_dishes', JSON.stringify(dishes));
  }, [dishes]);

  useEffect(() => {
    localStorage.setItem('hs_orders', JSON.stringify(orders));
  }, [orders]);

  useEffect(() => {
    localStorage.setItem('hs_settings', JSON.stringify(adminSettings));
  }, [adminSettings]);

  useEffect(() => {
    localStorage.setItem('hs_notifications', JSON.stringify(notifications));
  }, [notifications]);

  useEffect(() => {
    localStorage.setItem('hs_current_user', currentUser ? JSON.stringify(currentUser) : '');
  }, [currentUser]);

  useEffect(() => {
    localStorage.setItem('hs_cart', JSON.stringify(cart));
  }, [cart]);

  // Real-time loop simulators (eg. stock check, driver coordinate movements, timeouts)
  useEffect(() => {
    const interval = setInterval(() => {
      // 1. Order timeouts simulation: cancel if chef doesn't accept in 10 minutes (simulated as 2 minutes here)
      setOrders(prevOrders => {
        let changed = false;
        const updated = prevOrders.map(order => {
          if (order.status === 'PLACED' && Date.now() - order.timestamps.placed > 120000) {
            changed = true;
            // Notify Customer & Chef
            triggerNotification('Order Cancelled', `Order from Chef ${order.chefName} timed out and was automatically refunded.`, 'warning');
            return {
              ...order,
              status: 'CANCELLED',
              timestamps: { ...order.timestamps, cancelled: Date.now() }
            };
          }
          return order;
        });
        return changed ? updated : prevOrders;
      });
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  // Notification helper
  const triggerNotification = (title, message, type = 'info') => {
    const newAlert = {
      id: Math.random().toString(36).substring(7),
      title,
      message,
      type,
      timestamp: Date.now(),
      read: false
    };
    setNotifications(prev => [newAlert, ...prev]);
  };

  // Auth Operations
  const registerUser = (userData) => {
    const existing = users.find(u => u.email === userData.email);
    if (existing) {
      return { success: false, code: 'ERR_USER_002', message: 'This email is already registered.' };
    }

    const newUser = {
      id: 'usr_' + Math.random().toString(36).substring(7),
      ...userData,
      coords: userData.role === 'chef' ? { x: Math.floor(Math.random() * 40) + 10, y: Math.floor(Math.random() * 40) + 10 } : null,
      status: userData.role === 'chef' ? 'pending' : 'approved',
      reviewCount: 0,
      rating: 0,
      ordersFulfilled: 0,
      bankAccount: null
    };

    setUsers(prev => [...prev, newUser]);
    
    if (newUser.role === 'chef') {
      triggerNotification('Chef Application Submitted', `Application from ${newUser.name} is now pending admin review.`, 'info');
      return { success: true, user: newUser, reviewRequired: true };
    } else {
      triggerNotification('Welcome to HomeServe', `Thanks for registering, ${newUser.name}!`, 'success');
      setCurrentUser(newUser);
      return { success: true, user: newUser };
    }
  };

  const loginUser = (emailOrPhone, password) => {
    const user = users.find(u => (u.email === emailOrPhone || u.phone === emailOrPhone));
    if (!user) {
      return { success: false, code: 'ERR_USER_001', message: 'Account not found. Please register.' };
    }

    if (user.password !== password) {
      // Simulating incremental lockouts (standard in FRD)
      return { success: false, code: 'ERR_AUTH_005', message: 'Incorrect password. Please try again.' };
    }

    if (user.role === 'chef' && user.status === 'pending') {
      return { success: false, code: 'ERR_AUTH_003', message: 'Your account is under review. We\'ll notify you once approved.' };
    }

    if (user.role === 'chef' && user.status === 'rejected') {
      return { success: false, code: 'ERR_AUTH_003', message: `Your application was not approved. Reason: ${user.reviewReason || 'Incomplete files'}` };
    }

    setCurrentUser(user);
    triggerNotification('Logged In Successfully', `Welcome back, ${user.name}!`, 'success');
    return { success: true, user };
  };

  const logoutUser = () => {
    setCurrentUser(null);
    setCart([]);
    triggerNotification('Logged Out', 'You have been successfully logged out.', 'info');
  };

  // Dish Operations (Chef Side)
  const addDish = (dishData) => {
    const newDish = {
      id: 'dish_' + Math.random().toString(36).substring(7),
      chefId: currentUser.id,
      chefName: currentUser.name,
      soldCount: 0,
      timeListed: Date.now(),
      demandBadge: false,
      ...dishData
    };
    setDishes(prev => [newDish, ...prev]);
    triggerNotification('Listing Created', `"${newDish.name}" has been listed.`, 'success');
    return { success: true, dish: newDish };
  };

  const updateDish = (dishId, updatedData) => {
    let quantityAlertNeeded = false;
    let priceAlertNeeded = false;
    let oldDishName = '';

    setDishes(prev => prev.map(d => {
      if (d.id === dishId) {
        oldDishName = d.name;
        if (updatedData.servings !== undefined && updatedData.servings < d.servings) {
          quantityAlertNeeded = true;
        }
        if (updatedData.price !== undefined && updatedData.price !== d.price) {
          priceAlertNeeded = true;
        }
        return { ...d, ...updatedData };
      }
      return d;
    }));

    // Trigger cart notifications for users who might have this item in their cart
    if (quantityAlertNeeded) {
      triggerNotification('Inventory Update', `Only limited servings left of ${oldDishName}.`, 'warning');
    }
    if (priceAlertNeeded) {
      triggerNotification('Price Updated', `Price of ${oldDishName} has been adjusted by the chef.`, 'info');
    }

    return { success: true };
  };

  const deleteDish = (dishId) => {
    // Check if there are active orders for this dish
    const hasActiveOrders = orders.some(o => 
      o.items.some(item => item.dishId === dishId) && 
      !['DELIVERED', 'CANCELLED', 'REFUNDED'].includes(o.status)
    );

    if (hasActiveOrders) {
      return { success: false, message: 'This item has pending orders and cannot be deleted. Take it offline (servings = 0) instead.' };
    }

    setDishes(prev => prev.filter(d => d.id !== dishId));
    setCart(prev => prev.filter(item => item.dishId !== dishId));
    return { success: true };
  };

  // Cart Operations
  const addToCart = (dish, quantity) => {
    if (networkOffline) {
      triggerNotification('Offline Mode', 'Your internet connection is offline. Cart actions are disabled.', 'warning');
      return;
    }

    // Check chef active state
    const chef = users.find(u => u.id === dish.chefId);
    if (!chef || chef.status !== 'approved') {
      triggerNotification('Chef Unavailable', 'Chef is no longer active.', 'warning');
      return;
    }

    setCart(prev => {
      const existing = prev.find(item => item.dishId === dish.id);
      if (existing) {
        const newQty = Math.min(existing.qty + quantity, dish.servings);
        return prev.map(item => item.dishId === dish.id ? { ...item, qty: newQty } : item);
      } else {
        return [...prev, {
          dishId: dish.id,
          chefId: dish.chefId,
          chefName: dish.chefName,
          name: dish.name,
          price: dish.price,
          qty: Math.min(quantity, dish.servings),
          image: dish.image,
          category: dish.category
        }];
      }
    });
    triggerNotification('Added to Cart', `${dish.name} added to cart.`, 'success');
  };

  const updateCartQty = (dishId, quantity) => {
    const dish = dishes.find(d => d.id === dishId);
    if (!dish) return;

    if (quantity <= 0) {
      setCart(prev => prev.filter(item => item.dishId !== dishId));
    } else {
      setCart(prev => prev.map(item => 
        item.dishId === dishId ? { ...item, qty: Math.min(quantity, dish.servings) } : item
      ));
    }
  };

  const removeFromCart = (dishId) => {
    setCart(prev => prev.filter(item => item.dishId !== dishId));
  };

  const clearCart = () => setCart([]);

  // Order Operations
  const placeOrder = (deliveryAddress, deliveryTime, paymentMethod, promoCodeObj = null) => {
    if (cart.length === 0) return { success: false, message: 'Cart is empty' };

    // Group items by chef
    const chefGroups = cart.reduce((groups, item) => {
      if (!groups[item.chefId]) groups[item.chefId] = [];
      groups[item.chefId].push(item);
      return groups;
    }, {});

    const placedOrders = [];

    // Create a separate order per chef group (standard multi-chef cart routing)
    Object.keys(chefGroups).forEach(chefId => {
      const items = chefGroups[chefId];
      const chef = users.find(u => u.id === chefId);
      const subtotal = items.reduce((sum, i) => sum + (i.price * i.qty), 0);
      
      // Calculate dynamic fees
      const chefDistance = 3.5; // Simulated distance in miles
      const deliveryFee = adminSettings.baseDeliveryFee + (chefDistance * adminSettings.perMileRate);
      const serviceFee = subtotal * (adminSettings.platformFeePercent / 100);
      const tax = subtotal * 0.08; // 8% local tax
      
      let discount = 0;
      if (promoCodeObj && subtotal >= promoCodeObj.minOrder) {
        discount = subtotal * (promoCodeObj.discountPercent / 100);
      }

      const total = subtotal + deliveryFee + serviceFee + tax - discount;

      // Deduct inventory
      items.forEach(cartItem => {
        setDishes(prevDishes => prevDishes.map(d => {
          if (d.id === cartItem.dishId) {
            const remaining = Math.max(0, d.servings - cartItem.qty);
            const newSoldCount = d.soldCount + cartItem.qty;
            
            // Check high demand condition (>= 70% sold in 2 hours)
            const isHighDemand = (newSoldCount / d.initialServings) >= 0.7 && (Date.now() - d.timeListed) <= 7200000;
            return {
              ...d,
              servings: remaining,
              soldCount: newSoldCount,
              demandBadge: isHighDemand
            };
          }
          return d;
        }));
      });

      const newOrder = {
        id: 'ord_' + Math.random().toString(36).substring(7),
        chefId,
        chefName: chef.name,
        userId: currentUser.id,
        userName: currentUser.name,
        items,
        subtotal,
        deliveryFee,
        serviceFee,
        tax,
        discount,
        total,
        address: deliveryAddress,
        deliveryTime,
        paymentMethod,
        status: 'PLACED',
        driverName: 'Robert Johnson',
        driverPhone: '555-019-9821',
        driverLocationStatus: 'active',
        driverCoords: { x: chef.coords.x - 10, y: chef.coords.y - 10 },
        eta: 25,
        timestamps: {
          placed: Date.now(),
          confirmed: null,
          preparing: null,
          ready: null,
          outForDelivery: null,
          delivered: null,
          cancelled: null
        },
        rating: null
      };

      placedOrders.push(newOrder);
      triggerNotification('Order Placed Successfully', `Your order for Chef ${chef.name} is awaiting chef confirmation.`, 'success');
      
      // Auto-alert Chef (simulation)
      triggerNotification('New Order Received', `New order incoming from ${currentUser.name}! Accept within 10 minutes.`, 'info');
    });

    setOrders(prev => [...placedOrders, ...prev]);
    setCart([]); // Clear cart
    return { success: true, orders: placedOrders };
  };

  const updateOrderStatus = (orderId, newStatus) => {
    setOrders(prevOrders => prevOrders.map(order => {
      if (order.id === orderId) {
        const timestamps = { ...order.timestamps, [newStatus.toLowerCase().replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())]: Date.now() };
        
        let clientMessage = '';
        if (newStatus === 'CONFIRMED') {
          clientMessage = `Chef ${order.chefName} accepted your order and is preparing!`;
        } else if (newStatus === 'PREPARING') {
          clientMessage = `Chef is preparing your meal.`;
        } else if (newStatus === 'READY') {
          clientMessage = `Chef marked your order ready! Driver is heading for pickup.`;
        } else if (newStatus === 'OUT_FOR_DELIVERY') {
          clientMessage = `Your driver is out for delivery! Track them live.`;
        } else if (newStatus === 'DELIVERED') {
          clientMessage = `Your food has been delivered. Enjoy!`;
          // Increment fulfilled orders count
          setUsers(prevUsers => prevUsers.map(u => 
            u.id === order.chefId ? { ...u, ordersFulfilled: (u.ordersFulfilled || 0) + 1 } : u
          ));
        } else if (newStatus === 'CANCELLED') {
          clientMessage = `Your order from Chef ${order.chefName} was cancelled. Refund initiated.`;
        }

        triggerNotification(`Order Update`, clientMessage, newStatus === 'CANCELLED' ? 'warning' : 'success');

        return { ...order, status: newStatus, timestamps };
      }
      return order;
    }));
  };

  const rateOrder = (orderId, ratingData) => {
    setOrders(prev => prev.map(o => {
      if (o.id === orderId) {
        // Recalculate rolling average for chef
        const chefOrders = orders.filter(x => x.chefId === o.chefId && x.rating);
        const allRatings = chefOrders.map(x => x.rating.chefRating);
        allRatings.push(ratingData.chefRating);
        const newAvg = parseFloat((allRatings.reduce((a,b)=>a+b, 0) / allRatings.length).toFixed(1));

        setUsers(prevUsers => prevUsers.map(u => {
          if (u.id === o.chefId) {
            return {
              ...u,
              rating: newAvg,
              reviewCount: allRatings.length
            };
          }
          return u;
        }));

        return { ...o, rating: { ...ratingData, timestamp: Date.now() } };
      }
      return o;
    }));
    triggerNotification('Review Submitted', 'Thank you for your rating!', 'success');
  };

  // Admin Actions
  const approveChef = (chefId) => {
    setUsers(prev => prev.map(u => u.id === chefId ? { ...u, status: 'approved' } : u));
    triggerNotification('Chef Approved', `Chef application for ${users.find(u=>u.id===chefId)?.name} has been approved.`, 'success');
  };

  const rejectChef = (chefId, reason) => {
    setUsers(prev => prev.map(u => u.id === chefId ? { ...u, status: 'rejected', reviewReason: reason } : u));
    triggerNotification('Chef Rejected', `Chef application rejected: ${reason}`, 'warning');
  };

  return (
    <AppContext.Provider value={{
      users,
      dishes,
      orders,
      adminSettings,
      notifications,
      currentUser,
      cart,
      gpsOffline,
      networkOffline,
      activeTab,
      selectedChefId,
      trackingOrderId,
      promoCodes: defaultPromoCodes,
      setGpsOffline,
      setNetworkOffline,
      setActiveTab,
      setSelectedChefId,
      setTrackingOrderId,
      setCurrentUser,
      registerUser,
      loginUser,
      logoutUser,
      addDish,
      updateDish,
      deleteDish,
      addToCart,
      updateCartQty,
      removeFromCart,
      clearCart,
      placeOrder,
      updateOrderStatus,
      rateOrder,
      approveChef,
      rejectChef,
      triggerNotification,
      setAdminSettings
    }}>
      {children}
    </AppContext.Provider>
  );
};
