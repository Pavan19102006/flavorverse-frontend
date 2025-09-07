import { useState, useEffect } from 'react';
import React from 'react';
import { motion } from 'framer-motion';
import { ThemeProvider } from './contexts/ThemeContext.jsx';

function App() {
  return (
    <ThemeProvider>
      <div className="min-h-screen bg-white dark:bg-gray-900">
        <div className="container mx-auto px-4 py-8">
          <h1 className="text-4xl font-bold text-center mb-8 text-gray-900 dark:text-white">
            FlavorVerse
          </h1>
          <p className="text-center text-gray-600 dark:text-gray-300">
            Food delivery app is loading...
          </p>
        </div>
      </div>
    </ThemeProvider>
  );
}

export default App;

function AppContent() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    cuisine: '',
    rating: '',
    priceRange: '',
    deliveryTime: ''
  });

  // Use custom hooks for authentication and data
  const { user, loading: authLoading, signOut } = useMockAuth();
  
  const { restaurants, loading: restaurantsLoading, error: restaurantsError } = useRestaurants();
  
  const { favorites, addToFavorites, removeFromFavorites, isFavorite } = useFavorites(user?.id);
  
  const { showSuccess } = useToast();

  // Combine loading states
  const isLoading = authLoading || restaurantsLoading;

  const handleLogout = async () => {
    try {
      await signOut();
      showSuccess('Logged out successfully!');
    } catch (error) {
      console.error('Error signing out:', error);
    }
  };

  // Filter restaurants based on search and filters
  const filteredRestaurants = React.useMemo(() => {
    try {
      console.log('Filtering restaurants:', { 
        restaurants: restaurants?.length, 
        searchTerm, 
        selectedFilters 
      });
      
      if (!restaurants || !Array.isArray(restaurants)) {
        console.log('No restaurants array found');
        return [];
      }

      return restaurants.filter(restaurant => {
        if (!restaurant) return false;
        
        const matchesSearch = !searchTerm || 
          (restaurant.name && restaurant.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (restaurant.cuisine && restaurant.cuisine.toLowerCase().includes(searchTerm.toLowerCase()));
        
        const matchesCuisine = !selectedFilters?.cuisine || restaurant.cuisine === selectedFilters.cuisine;
        const matchesRating = !selectedFilters?.rating || restaurant.rating >= parseFloat(selectedFilters.rating);
        const matchesPriceRange = !selectedFilters?.priceRange || restaurant.priceRange === selectedFilters.priceRange;
        const matchesDeliveryTime = !selectedFilters?.deliveryTime || restaurant.deliveryTime <= parseInt(selectedFilters.deliveryTime);

        return matchesSearch && matchesCuisine && matchesRating && matchesPriceRange && matchesDeliveryTime;
      });
    } catch (error) {
      console.error('Error filtering restaurants:', error);
      return [];
    }
  }, [restaurants, searchTerm, selectedFilters]);

  const handleViewMenu = (restaurant) => {
    setSelectedRestaurant(restaurant);
    setIsMenuOpen(true);
  };

  return (
    <div className="min-h-screen" style={{ backgroundColor: 'var(--bg-secondary)' }}>
          {/* Header */}
          <motion.header
            className="shadow-sm border-b"
            style={{ 
              backgroundColor: 'var(--header-bg)',
              borderBottomColor: 'var(--border-color)'
            }}
            initial={{ opacity: 0, y: -50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
          >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
            <div className="flex justify-between items-center">
              {/* Left side with hamburger menu and title */}
              <div className="flex items-center space-x-4">
                {/* Sidebar/Hamburger Menu */}
                <Sidebar 
                  onProfileClick={() => setIsProfileOpen(true)}
                  onSettingsClick={() => setIsSettingsOpen(true)}
                />
                
                <div>
                  <motion.h1
                    className="text-3xl font-bold"
                    style={{ color: 'var(--text-primary)' }}
                    variants={titleVariants}
                    initial="hidden"
                    animate="visible"
                  >
                    � FlavorVerse
                  </motion.h1>
                  <motion.p
                    className="mt-2"
                    style={{ color: 'var(--text-secondary)' }}
                    variants={titleVariants}
                    initial="hidden"
                    animate="visible"
                    transition={{ delay: 0.1 }}
                  >
                    Embark on a culinary journey through endless flavors and extraordinary dining experiences
                  </motion.p>
                </div>
              </div>
              
              {/* Auth Section */}
              <motion.div
                className="flex items-center space-x-4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.3 }}
              >
                {/* Cart Icon */}
                <CartIcon onClick={() => setIsCartOpen(true)} />
                
                {user ? (
                  <div className="flex items-center space-x-3">
                    {/* Orders Button */}
                    <motion.button
                      onClick={() => setIsOrdersOpen(true)}
                      className="flex items-center space-x-2 transition-colors"
                      style={{ color: 'var(--text-secondary)' }}
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      onMouseEnter={(e) => e.target.style.color = 'var(--accent-color)'}
                      onMouseLeave={(e) => e.target.style.color = 'var(--text-secondary)'}
                    >
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
                      </svg>
                      <span className="text-sm font-medium">Orders</span>
                    </motion.button>
                    
                    <span style={{ color: 'var(--text-primary)' }}>
                      Welcome, <span className="font-semibold" style={{ color: 'var(--accent-color)' }}>
                        {user.user_metadata?.username || user.email?.split('@')[0]}
                      </span>!
                    </span>
                  </div>
                ) : (
                  <motion.button
                    onClick={() => setIsAuthOpen(true)}
                    className="px-6 py-2 rounded-lg transition-colors duration-200 font-medium text-white"
                    style={{ 
                      backgroundColor: 'var(--accent-color)'
                    }}
                    whileHover={{ 
                      scale: 1.05,
                      backgroundColor: 'var(--accent-hover)'
                    }}
                    whileTap={{ scale: 0.95 }}
                  >
                    Login / Register
                  </motion.button>
                )}
              </motion.div>
            </div>
          </div>
        </motion.header>

        {/* Search and Filter Section */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <SearchAndFilter
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedFilters={selectedFilters}
            onFiltersChange={setSelectedFilters}
            restaurantCount={filteredRestaurants.length}
          />
        </div>

        {/* Main Content */}
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-8">
          {/* Error Display */}
          {restaurantsError && (
            <motion.div
              className="mb-8 p-4 rounded-lg text-center"
              style={{ 
                backgroundColor: 'var(--error-color)',
                color: 'white'
              }}
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              Error loading restaurants: {restaurantsError}
            </motion.div>
          )}

          {/* Restaurant Grid */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {isLoading
              ? // Show skeleton cards while loading
                Array.from({ length: 6 }).map((_, index) => (
                  <RestaurantCard key={`skeleton-${index}`} isLoading={true} />
                ))
              : filteredRestaurants.length > 0 
              ? // Show actual restaurant cards
                filteredRestaurants.map((restaurant) => (
                  <RestaurantCard
                    key={restaurant.id}
                    restaurant={restaurant}
                    isLoading={false}
                    isFavorite={isFavorite(restaurant.id)}
                    onFavoriteToggle={(restaurantId) => 
                      isFavorite(restaurantId) 
                        ? removeFromFavorites(restaurantId)
                        : addToFavorites(restaurantId)
                    }
                    onMenuClick={() => handleViewMenu(restaurant)}
                  />
                ))
              : // Show empty state
                <div className="col-span-full text-center py-12">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.5 }}
                  >
                    <div className="text-6xl mb-4">🍽️</div>
                    <p 
                      className="text-lg mb-2" 
                      style={{ color: 'var(--text-primary)' }}
                    >
                      No restaurants found
                    </p>
                    <p 
                      className="text-sm"
                      style={{ color: 'var(--text-secondary)' }}
                    >
                      {searchTerm || Object.values(selectedFilters).some(v => v) 
                        ? 'Try adjusting your search or filters'
                        : 'Add some restaurants to get started!'
                      }
                    </p>
                  </motion.div>
                </div>
            }
          </motion.div>
        </main>

        {/* Modals */}
        <AuthForm 
          isOpen={isAuthOpen}
          onClose={() => setIsAuthOpen(false)}
        />
        
        <CartModal 
          isOpen={isCartOpen}
          onClose={() => setIsCartOpen(false)}
          onCheckout={() => setIsCheckoutOpen(true)}
        />
        
        <CheckoutModal 
          isOpen={isCheckoutOpen}
          onClose={() => setIsCheckoutOpen(false)}
        />
        
        <MenuModal 
          isOpen={isMenuOpen}
          onClose={() => setIsMenuOpen(false)}
          restaurant={selectedRestaurant}
        />
        
        <OrdersModal 
          isOpen={isOrdersOpen}
          onClose={() => setIsOrdersOpen(false)}
        />
        
        <ProfileModal 
          isOpen={isProfileOpen}
          onClose={() => setIsProfileOpen(false)}
        />
        
        <SettingsModal 
          isOpen={isSettingsOpen}
          onClose={() => setIsSettingsOpen(false)}
        />
      </div>
  );
}

export default App;
