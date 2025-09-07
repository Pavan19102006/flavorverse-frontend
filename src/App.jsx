import { useState, useEffect } from 'react';
import React from 'react';
import { motion } from 'framer-motion';
import RestaurantCard from './components/RestaurantCard.jsx';
import AuthForm from './components/Auth/AuthForm.jsx';
import CartIcon from './components/CartIcon.jsx';
import OrdersIcon from './components/OrdersIcon.jsx';
import CartModal from './components/CartModal.jsx';
import CheckoutModal from './components/CheckoutModal.jsx';
import MenuModal from './components/MenuModal.jsx';
import SearchAndFilter from './components/SimpleSearchAndFilter.jsx';
import OrdersModal from './components/OrdersModal.jsx';
import Sidebar from './components/Sidebar.jsx';
import ProfileModal from './components/ProfileModal.jsx';
import SettingsModal from './components/SettingsModal.jsx';
import BackendStatus from './components/BackendStatus.jsx';
import { useAuth } from './hooks/useAuth';
import { ThemeProvider } from './contexts/ThemeContext.jsx';
import { CartProvider } from './contexts/CartContext.jsx';
import { ToastProvider, useToast } from './contexts/ToastContext.jsx';
import { OrderProvider } from './contexts/OrderContext.jsx';

// Sample restaurant data
const sampleRestaurants = [
  {
    id: 1,
    name: "Bella Vista Italian",
    imageUrl: "https://images.unsplash.com/photo-1514362545857-3bc16c4c7d1b?w=400&h=200&fit=crop&auto=format&q=80",
    cuisineTypes: ["Italian", "Mediterranean", "Fine Dining"],
    rating: 4.7,
    cuisine: "Italian",
    priceRange: "$$",
    deliveryTime: 30
  },
  {
    id: 2,
    name: "Sakura Sushi Bar",
    imageUrl: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=200&fit=crop&auto=format&q=80",
    cuisineTypes: ["Japanese", "Sushi", "Asian"],
    rating: 4.5,
    cuisine: "Japanese",
    priceRange: "$$$",
    deliveryTime: 25
  },
  {
    id: 3,
    name: "The Rustic Grill",
    imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=200&fit=crop&auto=format&q=80",
    cuisineTypes: ["American", "BBQ", "Steakhouse"],
    rating: 4.3,
    cuisine: "American",
    priceRange: "$$",
    deliveryTime: 35
  },
  {
    id: 4,
    name: "Spice Garden Indian",
    imageUrl: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=200&fit=crop&auto=format&q=80",
    cuisineTypes: ["Indian", "Vegetarian", "Spicy"],
    rating: 4.6,
    cuisine: "Indian",
    priceRange: "$$",
    deliveryTime: 40
  },
  {
    id: 5,
    name: "Le Petit Bistro",
    imageUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=200&fit=crop&auto=format&q=80",
    cuisineTypes: ["French", "European", "Wine Bar"],
    rating: 4.8,
    cuisine: "French",
    priceRange: "$$$",
    deliveryTime: 45
  },
  {
    id: 6,
    name: "Dragon Palace",
    imageUrl: "https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=400&h=200&fit=crop&auto=format&q=80",
    cuisineTypes: ["Chinese", "Asian", "Dim Sum"],
    rating: 4.4,
    cuisine: "Chinese",
    priceRange: "$$",
    deliveryTime: 30
  }
];

// Container animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
      delayChildren: 0.2
    }
  }
};

function App() {
  return (
    <ThemeProvider>
      <CartProvider>
        <OrderProvider>
          <ToastProvider>
            <AppContent />
          </ToastProvider>
        </OrderProvider>
      </CartProvider>
    </ThemeProvider>
  );
}

function AppContent() {
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isOrdersOpen, setIsOrdersOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [selectedRestaurant, setSelectedRestaurant] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilters, setSelectedFilters] = useState({
    cuisine: '',
    rating: '',
    priceRange: '',
    deliveryTime: ''
  });

  // Use real Supabase authentication
  const { user, loading: authLoading, signOut } = useAuth();
  const restaurants = sampleRestaurants;
  const restaurantsLoading = false;
  const restaurantsError = null;
  
  // Mock favorites
  const [favorites, setFavorites] = useState([]);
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
      if (!restaurants || !Array.isArray(restaurants)) {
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

  const addToFavorites = async (restaurantId) => {
    const newFavorite = { restaurant_id: restaurantId, user_id: user?.id };
    setFavorites(prev => [...prev, newFavorite]);
    localStorage.setItem('mockFavorites', JSON.stringify([...favorites, newFavorite]));
  };

  const removeFromFavorites = async (restaurantId) => {
    const updatedFavorites = favorites.filter(fav => fav.restaurant_id !== restaurantId);
    setFavorites(updatedFavorites);
    localStorage.setItem('mockFavorites', JSON.stringify(updatedFavorites));
  };

  const isFavorite = (restaurantId) => {
    return favorites.some(fav => fav.restaurant_id === restaurantId);
  };

  const handleToggleFavorite = async (restaurantId) => {
    if (!user) {
      setIsAuthOpen(true);
      return;
    }

    try {
      if (isFavorite(restaurantId)) {
        await removeFromFavorites(restaurantId);
        showSuccess('Removed from favorites');
      } else {
        await addToFavorites(restaurantId);
        showSuccess('Added to favorites');
      }
    } catch (error) {
      console.error('Error toggling favorite:', error);
    }
  };

  const handleCheckout = () => {
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  // Load favorites on mount
  useEffect(() => {
    if (user?.id) {
      const savedFavorites = localStorage.getItem('mockFavorites');
      if (savedFavorites) {
        setFavorites(JSON.parse(savedFavorites));
      }
    }
  }, [user?.id]);

  if (isLoading) {
    return (
      <div className="w-screen min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="text-gray-500 dark:text-gray-400 mt-4">Loading FlavorVerse...</p>
        </div>
      </div>
    );
  }

  if (restaurantsError) {
    return (
      <div className="w-screen min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-500 mb-4">Error loading restaurants: {restaurantsError}</p>
          <button 
            onClick={() => window.location.reload()} 
            className="bg-orange-500 text-white px-4 py-2 rounded hover:bg-orange-600"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="w-screen min-h-screen bg-white dark:bg-gray-900 overflow-x-hidden">
      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        user={user}
        onOpenAuth={() => setIsAuthOpen(true)}
        onOpenOrders={() => setIsOrdersOpen(true)}
        onOpenProfile={() => setIsProfileOpen(true)}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onLogout={handleLogout}
      />

      {/* Main Content Container */}
      <div className="w-full px-6 py-8">
        <div className="max-w-7xl mx-auto">
          {/* Header */}
          <div className="flex items-center justify-between mb-8">
            <div className="flex items-center gap-4">
              {/* Hamburger Menu Button */}
              <button
                onClick={() => setIsSidebarOpen(true)}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <svg className="w-6 h-6 text-gray-700 dark:text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>
              
              <motion.h1 
                className="text-4xl font-bold text-gray-900 dark:text-white"
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.6 }}
              >
                FlavorVerse
              </motion.h1>
            </div>
            
            <div className="flex items-center gap-4">
              <OrdersIcon onClick={() => setIsOrdersOpen(true)} />
              <CartIcon onClick={() => setIsCartOpen(true)} />
              {!user ? (
                <button
                  onClick={() => setIsAuthOpen(true)}
                  className="bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
                >
                  Sign In
                </button>
              ) : (
                <div className="flex items-center gap-2">
                  <span className="text-gray-700 dark:text-gray-300">
                    Welcome, {user.user_metadata?.full_name || user.email}!
                  </span>
                  <button
                    onClick={handleLogout}
                    className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Search and Filter */}
          <SearchAndFilter
            searchTerm={searchTerm}
            onSearchChange={setSearchTerm}
            selectedFilters={selectedFilters}
            onFiltersChange={setSelectedFilters}
            restaurantCount={filteredRestaurants.length}
          />

          {/* Restaurants Grid */}
          <motion.div
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mt-8"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {filteredRestaurants.length > 0 ? (
              filteredRestaurants.map((restaurant) => (
                <RestaurantCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  isFavorite={isFavorite(restaurant.id)}
                  onToggleFavorite={() => handleToggleFavorite(restaurant.id)}
                  onMenuClick={() => handleViewMenu(restaurant)}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-500 dark:text-gray-400 text-lg">
                  No restaurants found matching your criteria
                </p>
              </div>
            )}
          </motion.div>
        </div>
      </div>

      {/* Modals */}
      <AuthForm 
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
      />
      
      <CartModal 
        isOpen={isCartOpen}
        onClose={() => setIsCartOpen(false)}
        onCheckout={handleCheckout}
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
        userId={user?.id}
      />
      
      <ProfileModal 
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        user={user}
      />
      
      <SettingsModal 
        isOpen={isSettingsOpen}
        onClose={() => setIsSettingsOpen(false)}
        user={user}
        onLogout={handleLogout}
      />

      {/* Backend Status Indicator */}
      <BackendStatus />
    </div>
  );
}

export default App;
