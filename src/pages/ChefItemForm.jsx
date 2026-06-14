import React, { useContext, useState, useEffect } from 'react';
import { AppContext } from '../context/AppContext';
import { Upload, Plus, X, List, Sparkles, AlertCircle } from 'lucide-react';

const ChefItemForm = () => {
  const { 
    addDish, 
    dishes, 
    currentUser, 
    setActiveTab, 
    triggerNotification,
    networkOffline
  } = useContext(AppContext);

  // Form mode toggles
  const [formMode, setFormMode] = useState('new'); // 'new' | 'quick-add'

  // Input states
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Veg'); // 'Veg' | 'Non-Veg' | 'Vegan'
  const [cuisine, setCuisine] = useState('');
  const [image, setImage] = useState('');
  const [description, setDescription] = useState('');
  const [price, setPrice] = useState(10.00);
  const [servings, setServings] = useState(10);
  const [spiceLevel, setSpiceLevel] = useState('Mild');

  // Tag style ingredients list
  const [ingredientInput, setIngredientInput] = useState('');
  const [ingredients, setIngredients] = useState([]);
  
  // Checkbox allergens
  const [allergens, setAllergens] = useState({
    Nuts: false, Dairy: false, Gluten: false, Eggs: false, Shellfish: false, Soy: false
  });

  // Time picker slots
  const [availableFrom, setAvailableFrom] = useState('Now');
  const [availableUntil, setAvailableUntil] = useState('');

  // Validation errors
  const [formErrors, setFormErrors] = useState({});

  // Mock list of delicious photos for the food creation
  const mockFoodPhotos = [
    { name: 'Spaghetti', url: 'https://images.unsplash.com/photo-1612874742237-6526221588e3?w=500&auto=format&fit=crop&q=60' },
    { name: 'Tacos', url: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500&auto=format&fit=crop&q=60' },
    { name: 'Risotto', url: 'https://images.unsplash.com/photo-1476124369491-e7addf5db371?w=500&auto=format&fit=crop&q=60' },
    { name: 'Buddha Bowl', url: 'https://images.unsplash.com/photo-1512621776951-a57141f2eefd?w=500&auto=format&fit=crop&q=60' },
    { name: 'Soup', url: 'https://images.unsplash.com/photo-1547592165-e1d17fed6005?w=500&auto=format&fit=crop&q=60' },
    { name: 'Salad', url: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500&auto=format&fit=crop&q=60' }
  ];

  // Past items listed by this chef (filtering out flagged or admin removed)
  const pastChefDishes = dishes.filter(d => d.chefId === currentUser.id);

  // Draft auto-save (EC-CHEF-06)
  useEffect(() => {
    if (formMode === 'new') {
      const draft = localStorage.getItem(`hs_draft_${currentUser.id}`);
      if (draft) {
        const parsed = JSON.parse(draft);
        setName(parsed.name || '');
        setCategory(parsed.category || 'Veg');
        setCuisine(parsed.cuisine || '');
        setImage(parsed.image || '');
        setDescription(parsed.description || '');
        setPrice(parsed.price || 10.00);
        setServings(parsed.servings || 10);
        setIngredients(parsed.ingredients || []);
        triggerNotification('Draft Restored', 'We loaded your locally saved listing draft.', 'info');
      }
    }
  }, [formMode]);

  // Save draft periodically
  useEffect(() => {
    if (formMode === 'new' && (name || cuisine || description || ingredients.length > 0)) {
      const draftData = { name, category, cuisine, image, description, price, servings, ingredients };
      localStorage.setItem(`hs_draft_${currentUser.id}`, JSON.stringify(draftData));
    }
  }, [name, category, cuisine, image, description, price, servings, ingredients]);

  const handleAddIngredient = (e) => {
    e.preventDefault();
    if (!ingredientInput.trim()) return;
    if (ingredients.includes(ingredientInput.trim())) return;
    setIngredients(prev => [...prev, ingredientInput.trim()]);
    setIngredientInput('');
  };

  const handleRemoveIngredient = (tag) => {
    setIngredients(prev => prev.filter(t => t !== tag));
  };

  const handleToggleAllergen = (key) => {
    setAllergens(prev => ({ ...prev, [key]: !prev[key] }));
  };

  const validateDishForm = () => {
    const errs = {};
    if (!name.trim()) errs.name = 'Food name is required';
    if (name.length > 60) errs.name = 'Food name cannot exceed 60 characters';
    if (!cuisine.trim()) errs.cuisine = 'Cuisine type is required';
    
    // EC-CHEF-01 check photo
    if (!image) {
      errs.image = 'Please select or upload a photo of your dish.';
      triggerNotification('Validation Failed', 'Dish photo is required.', 'warning');
    }

    // EC-CHEF-03 check price
    if (price < 1.00) {
      errs.price = 'Minimum price is $1.00 per serving.';
    }

    // EC-CHEF-07 check servings
    if (servings < 1 || servings > 999) {
      errs.servings = 'Servings count must be between 1 and 999.';
    }

    // EC-CHEF-05 check ingredients
    if (ingredients.length === 0) {
      errs.ingredients = 'Please add at least one ingredient.';
      triggerNotification('Validation Failed', 'Please add at least one ingredient.', 'warning');
    }

    // EC-CHEF-04 check time pickers
    if (!availableUntil) {
      errs.until = 'End availability time is required';
    } else {
      const endTimestamp = new Date(availableUntil).getTime();
      if (endTimestamp <= Date.now()) {
        errs.until = 'Availability end time must be in the future.';
      }
    }

    setFormErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const handleSubmitListing = (e) => {
    e.preventDefault();
    if (!validateDishForm()) return;

    const allergenTagsList = Object.keys(allergens).filter(key => allergens[key]);

    const dishData = {
      name,
      category,
      cuisine,
      image,
      description,
      price: parseFloat(price),
      servings: parseInt(servings),
      initialServings: parseInt(servings),
      ingredients,
      allergens: allergenTagsList,
      spiceLevel,
      availableFrom,
      availableUntil: new Date(availableUntil).getTime()
    };

    const res = addDish(dishData);
    if (res.success) {
      // Clear draft
      localStorage.removeItem(`hs_draft_${currentUser.id}`);
      setActiveTab('chef-dashboard');
    }
  };

  // Quick Add pre filler (EC-CHEF-10 check)
  const handleSelectPastDish = (pastDish) => {
    setName(pastDish.name);
    setCategory(pastDish.category);
    setCuisine(pastDish.cuisine);
    setImage(pastDish.image);
    setDescription(pastDish.description);
    setPrice(pastDish.price);
    setIngredients(pastDish.ingredients || []);
    
    const allergenState = { Nuts: false, Dairy: false, Gluten: false, Eggs: false, Shellfish: false, Soy: false };
    if (pastDish.allergens) {
      pastDish.allergens.forEach(tag => {
        allergenState[tag] = true;
      });
    }
    setAllergens(allergenState);
    setSpiceLevel(pastDish.spiceLevel || 'Mild');

    setFormMode('new');
    triggerNotification('Quick Add Loaded', 'All fields pre-filled. Update servings and publish!', 'success');
  };

  return (
    <div className="animate-fade-in-up" style={{ padding: '24px 0', maxWidth: '720px', margin: '0 auto' }} id="chef-listings-form-screen">
      
      {/* Form Page Navigation Back */}
      <div className="flex-between" style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '1.6rem', fontFamily: 'var(--font-family-title)' }}>
          {formMode === 'new' ? 'List a New Dish' : 'Relist Past Dish (Quick Add)'}
        </h2>
        <button 
          onClick={() => setActiveTab('chef-dashboard')}
          className="btn btn-outline"
          style={{ padding: '8px 16px', fontSize: '0.85rem' }}
        >
          Cancel
        </button>
      </div>

      {/* Selector switches between new list and Quick Add */}
      <div style={{
        display: 'flex',
        background: 'rgba(0,0,0,0.04)',
        padding: '4px',
        borderRadius: 'var(--radius-sm)',
        marginBottom: '24px'
      }} id="form-mode-switch-hud">
        <button
          onClick={() => setFormMode('new')}
          style={{
            flex: 1,
            padding: '10px 0',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            background: formMode === 'new' ? 'white' : 'transparent',
            fontWeight: 700,
            fontSize: '0.85rem',
            cursor: 'pointer'
          }}
          id="btn-relist-new"
        >
          + Create New Listing
        </button>
        <button
          onClick={() => setFormMode('quick-add')}
          style={{
            flex: 1,
            padding: '10px 0',
            border: 'none',
            borderRadius: 'var(--radius-sm)',
            background: formMode === 'quick-add' ? 'white' : 'transparent',
            fontWeight: 700,
            fontSize: '0.85rem',
            cursor: 'pointer'
          }}
          id="btn-relist-past"
        >
          ⚡ Quick Add (Relist Past)
        </button>
      </div>

      {/* Quick Add Catalog View */}
      {formMode === 'quick-add' && (
        <div className="glass-panel" style={{ background: 'white', padding: '24px', borderRadius: 'var(--radius-md)' }} id="quick-add-catalog">
          <h3 style={{ fontSize: '1.05rem', borderBottom: '1px solid rgba(0,0,0,0.06)', paddingBottom: '8px', marginBottom: '16px' }}>
            Choose from Past Listings catalog
          </h3>

          {pastChefDishes.length === 0 ? (
            /* EC-CHEF-10: No previous items exist */
            <div style={{ textAlign: 'center', padding: '30px 0', color: 'var(--text-muted)' }}>
              <p style={{ fontSize: '0.9rem', marginBottom: '12px' }}>No previous dishes found. Tap + New Item to create your first listing.</p>
              <button className="btn btn-secondary" onClick={() => setFormMode('new')} style={{ padding: '6px 14px', fontSize: '0.8rem' }}>
                Create New
              </button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '12px' }} id="quick-add-items-list">
              {pastChefDishes.map((dish) => (
                <div 
                  key={dish.id} 
                  className="flex-between"
                  style={{
                    padding: '12px',
                    border: '1px solid var(--border-light)',
                    borderRadius: 'var(--radius-sm)',
                    background: 'rgba(110, 58, 237, 0.01)'
                  }}
                >
                  <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                    <img src={dish.image} alt={dish.name} style={{ width: '40px', height: '40px', objectFit: 'cover', borderRadius: '4px' }} />
                    <div>
                      <div style={{ fontWeight: 'bold', fontSize: '0.85rem' }}>{dish.name}</div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{dish.cuisine} | ${dish.price.toFixed(2)}</div>
                    </div>
                  </div>

                  <button
                    onClick={() => handleSelectPastDish(dish)}
                    className="btn btn-secondary"
                    style={{ padding: '6px 12px', fontSize: '0.75rem', borderRadius: '4px' }}
                    id={`select-past-dish-${dish.id}`}
                  >
                    Select & Load
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* New listing form layout */}
      {formMode === 'new' && (
        <form onSubmit={handleSubmitListing} className="glass-panel" style={{ background: 'white', padding: '28px', borderRadius: 'var(--radius-md)', display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* Dish name */}
          <div className="form-group">
            <label className="form-label" htmlFor="dish-name-field">Food Name</label>
            <input 
              type="text" 
              className="form-input" 
              placeholder="e.g. Handmade Fettuccine Alfredo"
              value={name}
              onChange={(e) => setName(e.target.value)}
              id="dish-name-field"
              required
            />
            {formErrors.name && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem' }}>{formErrors.name}</span>}
          </div>

          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {/* Category selection */}
            <div className="form-group" style={{ flex: 1, minWidth: '140px' }}>
              <label className="form-label" htmlFor="dish-category-field">Category</label>
              <select
                id="dish-category-field"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid var(--border-light)' }}
              >
                <option value="Veg">Vegetarian</option>
                <option value="Non-Veg">Non-Vegetarian</option>
                <option value="Vegan">Vegan</option>
              </select>
            </div>

            {/* Cuisine type */}
            <div className="form-group" style={{ flex: 1, minWidth: '140px' }}>
              <label className="form-label" htmlFor="dish-cuisine-field">Cuisine Style</label>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Italian, Thai"
                value={cuisine}
                onChange={(e) => setCuisine(e.target.value)}
                id="dish-cuisine-field"
                required
              />
              {formErrors.cuisine && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem' }}>{formErrors.cuisine}</span>}
            </div>
          </div>

          {/* Dish image mock upload */}
          <div className="form-group" style={{ borderBottom: '1px solid #eee', paddingBottom: '16px' }}>
            <label className="form-label">Food Photo</label>
            
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '12px' }}>
              {mockFoodPhotos.map((photo, idx) => (
                <div 
                  key={idx}
                  onClick={() => setImage(photo.url)}
                  style={{
                    width: '60px',
                    height: '60px',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    cursor: 'pointer',
                    border: image === photo.url ? '3px solid var(--secondary)' : '1px solid var(--border-light)',
                    transform: image === photo.url ? 'scale(1.05)' : 'none',
                    transition: 'all 0.1s ease'
                  }}
                >
                  <img src={photo.url} alt={photo.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
                </div>
              ))}
            </div>

            {image && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                <span style={{ fontSize: '0.8rem', color: 'var(--color-success)', fontWeight: 600 }}>
                  ✓ Image asset attached successfully
                </span>
                <button type="button" onClick={() => setImage('')} style={{ background: 'none', border: 'none', color: '#ff1744', fontSize: '0.75rem', cursor: 'pointer' }}>
                  Clear Photo
                </button>
              </div>
            )}
            
            {formErrors.image && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem', display: 'block' }}>{formErrors.image}</span>}
          </div>

          {/* Description */}
          <div className="form-group">
            <label className="form-label" htmlFor="dish-desc-field">Description / Chef's Note</label>
            <textarea 
              className="form-input" 
              rows={3} 
              maxLength={200}
              placeholder="Tell customers about the taste, ingredients story, and preparation..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              id="dish-desc-field"
            />
          </div>

          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {/* Price */}
            <div className="form-group" style={{ flex: 1, minWidth: '140px' }}>
              <label className="form-label" htmlFor="dish-price-field">Price per serving ($)</label>
              <input 
                type="number" 
                className="form-input" 
                step="0.5"
                value={price}
                onChange={(e) => setPrice(parseFloat(e.target.value) || 0)}
                id="dish-price-field"
                required
              />
              {formErrors.price && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem' }}>{formErrors.price}</span>}
            </div>

            {/* Servings */}
            <div className="form-group" style={{ flex: 1, minWidth: '140px' }}>
              <label className="form-label" htmlFor="dish-servings-field">Total Servings Available</label>
              <input 
                type="number" 
                className="form-input" 
                value={servings}
                onChange={(e) => setServings(parseInt(e.target.value) || 0)}
                id="dish-servings-field"
                required
              />
              {formErrors.servings && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem' }}>{formErrors.servings}</span>}
            </div>
          </div>

          {/* Ingredients list tag uploader */}
          <div className="form-group">
            <label className="form-label" htmlFor="dish-ingredient-input">Ingredients List (Tag Entry)</label>
            
            <div style={{ display: 'flex', gap: '8px', marginBottom: '8px' }}>
              <input 
                type="text" 
                className="form-input" 
                placeholder="e.g. Organic flour, Eggs (Press Add)"
                value={ingredientInput}
                onChange={(e) => setIngredientInput(e.target.value)}
                id="dish-ingredient-input"
              />
              <button 
                type="button" 
                onClick={handleAddIngredient}
                className="btn btn-secondary" 
                style={{ padding: '0 16px', borderRadius: '4px' }}
                id="add-ingredient-tag-btn"
              >
                Add
              </button>
            </div>

            {/* Render added tags */}
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginTop: '10px' }} id="added-ingredients-tags">
              {ingredients.map(tag => (
                <span 
                  key={tag}
                  style={{
                    background: 'var(--secondary-light)',
                    color: 'var(--secondary)',
                    padding: '4px 10px',
                    borderRadius: 'var(--radius-sm)',
                    fontSize: '0.8rem',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <span>{tag}</span>
                  <X 
                    size={12} 
                    style={{ cursor: 'pointer' }} 
                    onClick={() => handleRemoveIngredient(tag)} 
                    id={`remove-tag-${tag}`}
                  />
                </span>
              ))}
            </div>
            
            {formErrors.ingredients && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem', display: 'block', marginTop: '6px' }}>{formErrors.ingredients}</span>}
          </div>

          {/* Allergens checkbox list */}
          <div className="form-group">
            <label className="form-label">Allergen Tags</label>
            <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }} id="allergens-checklist">
              {Object.keys(allergens).map(key => (
                <label key={key} style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '0.85rem', cursor: 'pointer' }}>
                  <input 
                    type="checkbox" 
                    checked={allergens[key]} 
                    onChange={() => handleToggleAllergen(key)} 
                  />
                  <span>{key}</span>
                </label>
              ))}
            </div>
          </div>

          <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap' }}>
            {/* Spice level */}
            <div className="form-group" style={{ flex: 1, minWidth: '140px' }}>
              <label className="form-label" htmlFor="dish-spice-field">Spice Level</label>
              <select
                id="dish-spice-field"
                value={spiceLevel}
                onChange={(e) => setSpiceLevel(e.target.value)}
                style={{ width: '100%', padding: '10px', borderRadius: '4px', border: '1px solid var(--border-light)' }}
              >
                <option value="Mild">Mild</option>
                <option value="Medium">Medium</option>
                <option value="Hot">Hot</option>
                <option value="Extra Hot">Extra Hot</option>
              </select>
            </div>

            {/* Time Listing Available until */}
            <div className="form-group" style={{ flex: 1, minWidth: '180px' }}>
              <label className="form-label" htmlFor="dish-until-field">Available Until (Future Time)</label>
              <input 
                type="datetime-local" 
                className="form-input" 
                value={availableUntil}
                onChange={(e) => setAvailableUntil(e.target.value)}
                id="dish-until-field"
                required
              />
              {formErrors.until && <span style={{ color: 'var(--color-error)', fontSize: '0.75rem' }}>{formErrors.until}</span>}
            </div>
          </div>

          <button
            type="submit"
            className="btn btn-secondary"
            style={{ width: '100%', marginTop: '16px' }}
            disabled={networkOffline}
            id="dish-submit-publish-btn"
          >
            Publish Live Listing
          </button>
        </form>
      )}
    </div>
  );
};

export default ChefItemForm;
