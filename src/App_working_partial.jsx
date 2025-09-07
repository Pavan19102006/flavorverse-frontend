import { useState, useEffect } from 'react';
import React from 'react';
import { motion } from 'framer-motion';
import RestaurantCard from './components/RestaurantCard.jsx';
import Sidebar from './components/Sidebar.jsx';
import { useMockAuth } from './hooks/useMockAuth';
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
    rating: 4.7
  },
  {
    id: 2,
    name: "Sakura Sushi Bar",
    imageUrl: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=200&fit=crop&auto=format&q=80",
    cuisineTypes: ["Japanese", "Sushi", "Asian"],
    rating: 4.5
  }
];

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
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const { user, loading: authLoading, signOut } = useMockAuth();
  const { showSuccess } = useToast();

  if (authLoading) {
    return (
      <div className="min-h-screen bg-white dark:bg-gray-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
          <p className="text-gray-500 dark:text-gray-400 mt-4">Loading FlavorVerse...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white dark:bg-gray-900">
      {/* Sidebar */}
      <Sidebar
        isOpen={isSidebarOpen}
        onClose={() => setIsSidebarOpen(false)}
        user={user}
        onOpenAuth={() => showSuccess('Auth would open')}
        onOpenOrders={() => showSuccess('Orders would open')}
        onOpenProfile={() => showSuccess('Profile would open')}
        onOpenSettings={() => showSuccess('Settings would open')}
        onLogout={() => {
          signOut();
          showSuccess('Logged out successfully!');
        }}
      />
      
      <div className="container mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-4">
            {/* Hamburger Menu Button */}
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 text-gray-600 dark:text-gray-300 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
            
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              FlavorVerse
            </h1>
          </div>
          <div className="flex items-center gap-4">
            {!user ? (
              <button
                onClick={() => showSuccess('Sign in clicked!')}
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
                  onClick={() => {
                    signOut();
                    showSuccess('Logged out successfully!');
                  }}
                  className="text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  Logout
                </button>
              </div>
            )}
          </div>
        </div>
        
        <div className="text-center py-12">
          <p className="text-gray-600 dark:text-gray-300 text-lg mb-8">
            Testing with RestaurantCard components:
          </p>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-4xl mx-auto">
            {sampleRestaurants.map((restaurant) => (
              <RestaurantCard
                key={restaurant.id}
                restaurant={restaurant}
                isFavorite={false}
                onToggleFavorite={() => showSuccess('Favorite toggled!')}
                onViewMenu={() => showSuccess('Menu clicked!')}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;
