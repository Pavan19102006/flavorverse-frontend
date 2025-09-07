import { motion } from 'framer-motion';
import { useState } from 'react';

const SearchAndFilter = ({ 
  searchTerm, 
  onSearchChange, 
  selectedFilters, 
  onFiltersChange, 
  restaurantCount 
}) => {
  const [isFilterOpen, setIsFilterOpen] = useState(false);

  const handleSearchChange = (e) => {
    const value = e.target.value;
    onSearchChange(value);
  };

  const handleCuisineChange = (cuisine) => {
    onFiltersChange({
      ...selectedFilters,
      cuisine: cuisine === 'All' ? '' : cuisine
    });
  };

  const handleRatingChange = (newRating) => {
    onFiltersChange({
      ...selectedFilters,
      rating: newRating === 0 ? '' : newRating.toString()
    });
  };

  const handlePriceRangeChange = (priceRange) => {
    onFiltersChange({
      ...selectedFilters,
      priceRange: priceRange === 'All' ? '' : priceRange
    });
  };

  const handleDeliveryTimeChange = (deliveryTime) => {
    onFiltersChange({
      ...selectedFilters,
      deliveryTime: deliveryTime === 'All' ? '' : deliveryTime
    });
  };

  const clearFilters = () => {
    onSearchChange('');
    onFiltersChange({
      cuisine: '',
      rating: '',
      priceRange: '',
      deliveryTime: ''
    });
  };

  // Available filter options
  const cuisineTypes = ['All', 'Italian', 'Chinese', 'Indian', 'Mexican', 'American', 'Thai', 'Japanese'];
  const priceRanges = ['All', '$', '$$', '$$$', '$$$$'];
  const deliveryTimes = ['All', '15', '30', '45', '60'];

  return (
    <div 
      className="rounded-lg shadow-lg p-6 mb-8"
      style={{ backgroundColor: 'var(--card-bg)' }}
    >
      {/* Search Bar */}
      <div className="relative mb-6">
        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
          <svg 
            className="h-5 w-5" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
            style={{ color: 'var(--text-secondary)' }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
        </div>
        <input
          type="text"
          placeholder="Search restaurants..."
          value={searchTerm}
          onChange={handleSearchChange}
          className="block w-full pl-10 pr-3 py-3 border rounded-lg leading-5 focus:outline-none focus:ring-2 transition-colors search-input"
          style={{
            backgroundColor: 'var(--bg-primary)',
            borderColor: 'var(--border-color)',
            color: 'var(--text-primary)'
          }}
        />
      </div>

      {/* Filter Toggle */}
      <div className="flex items-center justify-between mb-4">
        <h3 
          className="text-lg font-semibold"
          style={{ color: 'var(--text-primary)' }}
        >
          Filters
        </h3>
        <button
          onClick={() => setIsFilterOpen(!isFilterOpen)}
          className="flex items-center space-x-2 transition-colors"
          style={{ color: 'var(--primary-color)' }}
        >
          <span className="text-sm font-medium">
            {isFilterOpen ? 'Hide Filters' : 'Show Filters'}
          </span>
          <motion.svg
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            animate={{ rotate: isFilterOpen ? 180 : 0 }}
            transition={{ duration: 0.2 }}
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </motion.svg>
        </button>
      </div>

      {/* Filters */}
      <motion.div
        initial={false}
        animate={{
          height: isFilterOpen ? 'auto' : 0,
          opacity: isFilterOpen ? 1 : 0
        }}
        transition={{ duration: 0.3 }}
        className="overflow-hidden"
      >
        <div className="space-y-6">
          {/* Cuisine Filter */}
          <div>
            <label 
              className="block text-sm font-medium mb-3"
              style={{ color: 'var(--text-secondary)' }}
            >
              Cuisine Type
            </label>
            <div className="flex flex-wrap gap-2">
              {cuisineTypes.map(cuisine => (
                <button
                  key={cuisine}
                  onClick={() => handleCuisineChange(cuisine)}
                  className="px-4 py-2 rounded-full text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: (selectedFilters.cuisine === cuisine) || (cuisine === 'All' && !selectedFilters.cuisine)
                      ? 'var(--primary-color)'
                      : 'var(--bg-tertiary)',
                    color: (selectedFilters.cuisine === cuisine) || (cuisine === 'All' && !selectedFilters.cuisine)
                      ? 'white'
                      : 'var(--text-primary)'
                  }}
                >
                  {cuisine}
                </button>
              ))}
            </div>
          </div>

          {/* Rating Filter */}
          <div>
            <label 
              className="block text-sm font-medium mb-3"
              style={{ color: 'var(--text-secondary)' }}
            >
              Minimum Rating
            </label>
            <div className="flex items-center space-x-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => handleRatingChange(star === parseFloat(selectedFilters.rating) ? 0 : star)}
                  className="text-2xl transition-colors"
                  style={{
                    color: star <= parseFloat(selectedFilters.rating || 0)
                      ? '#fbbf24'
                      : 'var(--text-tertiary)'
                  }}
                >
                  ★
                </button>
              ))}
              <span 
                className="text-sm ml-2"
                style={{ color: 'var(--text-secondary)' }}
              >
                {selectedFilters.rating ? `${selectedFilters.rating}+ stars` : 'Any rating'}
              </span>
            </div>
          </div>

          {/* Price Range Filter */}
          <div>
            <label 
              className="block text-sm font-medium mb-3"
              style={{ color: 'var(--text-secondary)' }}
            >
              Price Range
            </label>
            <div className="flex flex-wrap gap-2">
              {priceRanges.map(price => (
                <button
                  key={price}
                  onClick={() => handlePriceRangeChange(price)}
                  className="px-4 py-2 rounded-full text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: (selectedFilters.priceRange === price) || (price === 'All' && !selectedFilters.priceRange)
                      ? 'var(--primary-color)'
                      : 'var(--bg-tertiary)',
                    color: (selectedFilters.priceRange === price) || (price === 'All' && !selectedFilters.priceRange)
                      ? 'white'
                      : 'var(--text-primary)'
                  }}
                >
                  {price}
                </button>
              ))}
            </div>
          </div>

          {/* Delivery Time Filter */}
          <div>
            <label 
              className="block text-sm font-medium mb-3"
              style={{ color: 'var(--text-secondary)' }}
            >
              Max Delivery Time (minutes)
            </label>
            <div className="flex flex-wrap gap-2">
              {deliveryTimes.map(time => (
                <button
                  key={time}
                  onClick={() => handleDeliveryTimeChange(time)}
                  className="px-4 py-2 rounded-full text-sm font-medium transition-colors"
                  style={{
                    backgroundColor: (selectedFilters.deliveryTime === time) || (time === 'All' && !selectedFilters.deliveryTime)
                      ? 'var(--primary-color)'
                      : 'var(--bg-tertiary)',
                    color: (selectedFilters.deliveryTime === time) || (time === 'All' && !selectedFilters.deliveryTime)
                      ? 'white'
                      : 'var(--text-primary)'
                  }}
                >
                  {time === 'All' ? 'Any time' : `${time} min`}
                </button>
              ))}
            </div>
          </div>

          {/* Clear Filters */}
          <div className="flex justify-between items-center">
            <span 
              className="text-sm"
              style={{ color: 'var(--text-secondary)' }}
            >
              {restaurantCount} restaurant{restaurantCount !== 1 ? 's' : ''} found
            </span>
            <button
              onClick={clearFilters}
              className="text-sm transition-colors"
              style={{ 
                color: 'var(--text-secondary)',
                ':hover': { color: 'var(--error-color)' }
              }}
              onMouseEnter={(e) => e.target.style.color = 'var(--error-color)'}
              onMouseLeave={(e) => e.target.style.color = 'var(--text-secondary)'}
            >
              Clear all filters
            </button>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default SearchAndFilter;
