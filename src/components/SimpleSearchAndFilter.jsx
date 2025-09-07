import { useState } from 'react';

const SimpleSearchAndFilter = ({ 
  searchTerm, 
  onSearchChange, 
  selectedFilters, 
  onFiltersChange, 
  restaurantCount 
}) => {
  const handleSearchChange = (e) => {
    try {
      const value = e.target.value;
      console.log('Search input changed:', value); // Debug log
      if (onSearchChange) {
        onSearchChange(value);
      }
    } catch (error) {
      console.error('Error in search change:', error);
    }
  };

  const clearFilters = () => {
    try {
      console.log('Clearing filters'); // Debug log
      if (onSearchChange) {
        onSearchChange('');
      }
      if (onFiltersChange) {
        onFiltersChange({
          cuisine: '',
          rating: '',
          priceRange: '',
          deliveryTime: ''
        });
      }
    } catch (error) {
      console.error('Error clearing filters:', error);
    }
  };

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
          value={searchTerm || ''}
          onChange={handleSearchChange}
          className="block w-full pl-10 pr-3 py-3 border rounded-lg leading-5 focus:outline-none focus:ring-2 transition-colors search-input"
          style={{
            backgroundColor: 'var(--bg-primary)',
            borderColor: 'var(--border-color)',
            color: 'var(--text-primary)'
          }}
        />
      </div>

      {/* Results count and clear button - only show when searching */}
      {searchTerm && searchTerm.length > 0 && (
        <div className="flex justify-between items-center">
          <span 
            className="text-sm"
            style={{ color: 'var(--text-secondary)' }}
          >
            {restaurantCount || 0} restaurant{(restaurantCount || 0) !== 1 ? 's' : ''} found
          </span>
          <button
            onClick={clearFilters}
            className="text-sm transition-colors px-3 py-1 rounded"
            style={{ 
              color: 'var(--text-secondary)',
              backgroundColor: 'var(--bg-tertiary)'
            }}
            onMouseEnter={(e) => e.target.style.color = 'var(--error-color)'}
            onMouseLeave={(e) => e.target.style.color = 'var(--text-secondary)'}
          >
            Clear search
          </button>
        </div>
      )}
    </div>
  );
};

export default SimpleSearchAndFilter;
