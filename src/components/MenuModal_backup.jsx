import { motion } from 'framer-motion';
import { useState, useEffect } from 'react';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';

// Sample menu data - in a real app, this would come from your database
const sampleMenuItems = {
  1: [ // Bella Vista Italian
    {
      id: 101,
      name: "Margherita Pizza",
      description: "Fresh mozzarella, tomato sauce, basil",
      price: 18.99,
      category: "Pizza",
      image: "https://images.unsplash.com/photo-1604382354936-07c5d9983bd3?w=300&h=200&fit=crop"
    },
    {
      id: 102,
      name: "Spaghetti Carbonara",
      description: "Eggs, cheese, pancetta, black pepper",
      price: 22.99,
      category: "Pasta",
      image: "https://images.unsplash.com/photo-1621996346565-e3dbc353d2e5?w=300&h=200&fit=crop"
    },
    {
      id: 103,
      name: "Tiramisu",
      description: "Coffee-flavored Italian dessert",
      price: 8.99,
      category: "Dessert",
      image: "https://images.unsplash.com/photo-1571877227200-a0d98ea607e9?w=300&h=200&fit=crop"
    }
  ],
  2: [ // Sakura Sushi Bar
    {
      id: 201,
      name: "Salmon Roll",
      description: "Fresh salmon, avocado, cucumber",
      price: 12.99,
      category: "Rolls",
      image: "https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=300&h=200&fit=crop"
    },
    {
      id: 202,
      name: "Chirashi Bowl",
      description: "Assorted sashimi over sushi rice",
      price: 24.99,
      category: "Bowls",
      image: "https://images.unsplash.com/photo-1553621042-f6e147245754?w=300&h=200&fit=crop"
    }
  ]
};

const MenuModal = ({ restaurant, isOpen, onClose }) => {
  const [selectedCategory, setSelectedCategory] = useState('All');
  const { addItem } = useCart();
  const { showSuccess } = useToast();

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      // Save current scroll position
      const scrollY = window.scrollY;
      document.body.style.position = 'fixed';
      document.body.style.top = `-${scrollY}px`;
      document.body.style.width = '100%';
    } else {
      // Restore scroll position
      const scrollY = document.body.style.top;
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
      if (scrollY) {
        window.scrollTo(0, parseInt(scrollY || '0') * -1);
      }
    }

    // Cleanup function
    return () => {
      document.body.style.position = '';
      document.body.style.top = '';
      document.body.style.width = '';
    };
  }, [isOpen]);

  if (!isOpen || !restaurant) return null;

  const menuItems = sampleMenuItems[restaurant.id] || [];
  const categories = ['All', ...new Set(menuItems.map(item => item.category))];
  
  const filteredItems = selectedCategory === 'All' 
    ? menuItems 
    : menuItems.filter(item => item.category === selectedCategory);

  const backdropVariants = {
    visible: { opacity: 1 },
    hidden: { opacity: 0 }
  };

  const modalVariants = {
    hidden: {
      y: "100vh",
      opacity: 0
    },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        duration: 0.4,
        ease: "easeOut"
      }
    },
    exit: {
      y: "100vh",
      opacity: 0,
      transition: {
        duration: 0.3
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { 
      opacity: 1, 
      y: 0,
      transition: { duration: 0.3 }
    }
  };

  const handleAddToCart = (item) => {
    addItem({
      ...item,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name
    });
    
    // Show success toast
    showSuccess(`${item.name} added to cart!`, '🛒 Added to Cart');
  };

  return (
    <motion.div
      className="fixed inset-0 z-50 overflow-hidden"
      style={{ backgroundColor: 'var(--auth-overlay-bg)' }}
      variants={backdropVariants}
      initial="hidden"
      animate="visible"
      exit="hidden"
      onClick={onClose}
    >
      <div className="flex items-center justify-center min-h-full p-4">
        <motion.div
          className="relative w-full max-w-4xl max-h-[90vh] flex flex-col rounded-lg shadow-xl overflow-hidden"
          style={{ backgroundColor: 'var(--card-bg)' }}
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Header */}
          <div className="flex-shrink-0 flex items-center justify-between p-6 border-b" style={{ borderBottomColor: 'var(--border-color)' }}>
            <div>
              <h2 className="text-2xl font-bold" style={{ color: 'var(--text-primary)' }}>
                {restaurant.name}
              </h2>
              <p style={{ color: 'var(--text-secondary)' }}>
                {restaurant.cuisineTypes?.join(', ')}
              </p>
            </div>
            <button
              onClick={onClose}
              className="transition-colors"
              style={{ color: 'var(--text-secondary)' }}
              onMouseEnter={(e) => e.target.style.color = 'var(--text-primary)'}
              onMouseLeave={(e) => e.target.style.color = 'var(--text-secondary)'}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>

          {/* Category Filter */}
          <div className="flex-shrink-0 p-6 border-b" style={{ borderBottomColor: 'var(--border-color)' }}>
            <div className="flex flex-wrap gap-2">
              {categories.map(category => (
                <button
                  key={category}
                  onClick={() => setSelectedCategory(category)}
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors`}
                  style={{
                    backgroundColor: selectedCategory === category ? 'var(--accent-color)' : 'var(--bg-tertiary)',
                    color: selectedCategory === category ? 'white' : 'var(--text-primary)'
                  }}
                  onMouseEnter={(e) => {
                    if (selectedCategory !== category) {
                      e.target.style.backgroundColor = 'var(--bg-secondary)';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedCategory !== category) {
                      e.target.style.backgroundColor = 'var(--bg-tertiary)';
                    }
                  }}
                >
                  {category}
                </button>
              ))}
            </div>
          </div>

          {/* Menu Items - Scrollable Area */}
          <div className="flex-1 overflow-y-auto p-6" style={{ maxHeight: 'calc(90vh - 200px)' }}>
            {filteredItems.length === 0 ? (
              <div className="text-center py-8">
                <p style={{ color: 'var(--text-secondary)' }}>
                  Menu coming soon for this restaurant!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {filteredItems.map((item, index) => (
                  <motion.div
                    key={item.id}
                    className="rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                    style={{ backgroundColor: 'var(--bg-tertiary)' }}
                    variants={itemVariants}
                    initial="hidden"
                    animate="visible"
                    transition={{ delay: index * 0.1 }}
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-full h-48 object-cover"
                    />
                    
                    <div className="p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                          {item.name}
                        </h3>
                        <span className="text-lg font-bold" style={{ color: 'var(--accent-color)' }}>
                          ${item.price.toFixed(2)}
                        </span>
                      </div>
                      
                      <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>
                        {item.description}
                      </p>
                      
                      <motion.button
                        onClick={() => handleAddToCart(item)}
                        className="w-full font-medium py-2 px-4 rounded-lg transition-all duration-300 text-white"
                        style={{ backgroundColor: 'var(--accent-color)' }}
                        onMouseEnter={(e) => e.target.style.backgroundColor = 'var(--accent-hover)'}
                        onMouseLeave={(e) => e.target.style.backgroundColor = 'var(--accent-color)'}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                      >
                        Add to Cart
                      </motion.button>
                    </div>
                  </motion.div>
                ))}
              </div>
            )}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default MenuModal;
