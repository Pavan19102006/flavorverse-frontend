import { motion } from 'framer-motion';
import { useState } from 'react';
import { generateCuisineImage, generatePlaceholderImage, getFallbackImage } from '../utils/imageUtils';

// Animation variants for the card
const cardVariants = {
  hidden: {
    opacity: 0,
    y: 20,
    scale: 0.98
  },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      duration: 0.5,
      ease: [0.6, -0.05, 0.01, 0.99],
      staggerChildren: 0.1
    }
  },
  hover: {
    scale: 1.03,
    y: -5,
    transition: {
      duration: 0.3,
      ease: "easeOut"
    }
  }
};

// Animation variants for the image
const imageVariants = {
  hidden: {
    opacity: 0,
    scale: 1.1
  },
  visible: {
    opacity: 1,
    scale: 1,
    transition: {
      duration: 0.6,
      ease: "easeOut"
    }
  }
};

// Animation variants for content elements
const contentVariants = {
  hidden: {
    opacity: 0,
    y: 10
  },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: "easeOut"
    }
  }
};

// Skeleton loading component
const SkeletonCard = () => {
  return (
    <motion.div
      className="backdrop-blur-md bg-white/10 rounded-xl shadow-md overflow-hidden border border-white/20"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.3 }}
    >
      {/* Skeleton Image */}
      <div className="h-48 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 animate-pulse relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 -translate-x-full animate-[shimmer_1.5s_infinite]"></div>
      </div>
      
      {/* Skeleton Content */}
      <div className="p-6 space-y-4">
        {/* Restaurant Name Skeleton */}
        <div className="h-6 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 -translate-x-full animate-[shimmer_1.5s_infinite_0.2s]"></div>
        </div>
        
        {/* Cuisine Types Skeleton */}
        <div className="flex gap-2">
          <div className="h-4 w-16 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 -translate-x-full animate-[shimmer_1.5s_infinite_0.4s]"></div>
          </div>
          <div className="h-4 w-20 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 -translate-x-full animate-[shimmer_1.5s_infinite_0.6s]"></div>
          </div>
        </div>
        
        {/* Rating Skeleton */}
        <div className="h-4 w-24 bg-gradient-to-r from-gray-200 via-gray-300 to-gray-200 rounded animate-pulse relative overflow-hidden">
          <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white to-transparent opacity-30 -translate-x-full animate-[shimmer_1.5s_infinite_0.8s]"></div>
        </div>
      </div>
    </motion.div>
  );
};

const RestaurantCard = ({ 
  restaurant, 
  isLoading = false, 
  isFavorite = false, 
  onFavoriteToggle = () => {}, 
  onMenuClick = () => {} 
}) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);
  const [retryCount, setRetryCount] = useState(0);

  // Show skeleton while loading
  if (isLoading || !restaurant) {
    return <SkeletonCard />;
  }

  const {
    id,
    imageUrl,
    name = "Restaurant Name",
    cuisineTypes = [],
    rating = 0
  } = restaurant;

  // Get primary cuisine type for fallback image
  const primaryCuisine = cuisineTypes && cuisineTypes.length > 0 ? cuisineTypes[0] : 'default';
  
  // Multiple fallback options
  const getImageUrl = () => {
    if (!imageError && imageUrl) {
      return imageUrl;
    }
    
    // First fallback: cuisine-based image
    if (retryCount === 0) {
      return generateCuisineImage(primaryCuisine);
    }
    
    // Second fallback: restaurant-specific fallback image
    if (retryCount === 1) {
      return getFallbackImage(id || 0);
    }
    
    // Final fallback: simple placeholder
    return generatePlaceholderImage(name);
  };

  // Handle image error with retry logic
  const handleImageError = () => {
    console.log(`Image loading failed for ${name}, retry count: ${retryCount}`);
    
    if (retryCount < 2) {
      setRetryCount(prev => prev + 1);
      setImageError(false);
      setImageLoaded(false);
    } else {
      setImageError(true);
      setImageLoaded(true);
    }
  };

  // Generate star rating display
  const renderStars = (rating) => {
    const stars = [];
    const fullStars = Math.floor(rating);
    const hasHalfStar = rating % 1 !== 0;
    
    for (let i = 0; i < fullStars; i++) {
      stars.push(
        <span key={i} className="text-yellow-400">★</span>
      );
    }
    
    if (hasHalfStar) {
      stars.push(
        <span key="half" className="text-yellow-400">☆</span>
      );
    }
    
    const emptyStars = 5 - Math.ceil(rating);
    for (let i = 0; i < emptyStars; i++) {
      stars.push(
        <span key={`empty-${i}`} className="text-gray-300">☆</span>
      );
    }
    
    return stars;
  };

  return (
    <motion.div
      className="backdrop-blur-md bg-white/10 rounded-xl shadow-md overflow-hidden cursor-pointer group border border-white/20"
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      whileTap={{ scale: 0.98 }}
      style={{
        willChange: 'transform, box-shadow',
      }}
    >
      {/* Restaurant Image */}
      <div className="relative h-48 overflow-hidden">
        <motion.img
          key={`${id}-${retryCount}`} // Force re-render on retry
          src={getImageUrl()}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          variants={imageVariants}
          onLoad={() => {
            console.log(`Image loaded successfully for ${name}`);
            setImageLoaded(true);
            setImageError(false);
          }}
          onError={handleImageError}
          loading="lazy"
          style={{
            filter: imageLoaded ? 'none' : 'blur(5px)',
            transition: 'filter 0.3s ease-out'
          }}
        />
        
        {/* Loading placeholder */}
        {!imageLoaded && !imageError && (
          <div className="absolute inset-0 bg-gray-200 animate-pulse flex items-center justify-center">
            <div className="text-gray-400">
              <svg className="w-12 h-12" fill="currentColor" viewBox="0 0 20 20">
                <path fillRule="evenodd" d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2H4zm12 12H4l4-8 3 6 2-4 3 6z" clipRule="evenodd" />
              </svg>
            </div>
          </div>
        )}
        
        {/* Gradient overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
        
        {/* Rating badge overlay */}
        <motion.div
          className="absolute top-3 right-3 bg-black/40 backdrop-blur-sm rounded-full px-3 py-1.5 shadow-lg border border-white/20"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.3 }}
        >
          <div className="flex items-center gap-1">
            <span className="text-yellow-400 text-sm font-medium">★</span>
            <span className="text-sm font-bold text-white">
              {rating.toFixed(1)}
            </span>
          </div>
        </motion.div>

        {/* Restaurant name overlay on image */}
        <motion.div
          className="absolute bottom-0 left-0 right-0 p-3"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4, duration: 0.3 }}
        >
          <div className="bg-black/40 backdrop-blur-sm rounded-lg p-2 shadow-lg border border-white/20">
            <div className="flex flex-wrap gap-1">
              {cuisineTypes.slice(0, 2).map((cuisine, index) => (
                <span
                  key={index}
                  className="px-2 py-0.5 bg-orange-500/80 text-white text-xs rounded-full font-medium"
                >
                  {cuisine}
                </span>
              ))}
              {cuisineTypes.length > 2 && (
                <span className="px-2 py-0.5 bg-gray-500/80 text-white text-xs rounded-full font-medium">
                  +{cuisineTypes.length - 2}
                </span>
              )}
            </div>
          </div>
        </motion.div>
      </div>

      {/* Card Content */}
      <motion.div className="p-6" variants={contentVariants}>
        {/* Restaurant Name */}
        <motion.h3
          className="text-xl font-bold text-white mb-2 line-clamp-1 drop-shadow-lg"
          variants={contentVariants}
        >
          {name}
        </motion.h3>

        {/* Rating Display */}
        <motion.div
          className="flex items-center gap-2 mb-4"
          variants={contentVariants}
        >
          <div className="flex items-center">
            {renderStars(rating)}
          </div>
          <span className="text-white text-sm font-medium drop-shadow-lg">
            ({rating.toFixed(1)})
          </span>
          <span className="text-white/80 text-sm ml-auto drop-shadow-lg">
            {cuisineTypes.length > 2 ? `+${cuisineTypes.length - 2} more` : ''}
          </span>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          className="flex gap-2"
          variants={contentVariants}
        >
          <motion.button
            onClick={() => onMenuClick(restaurant)}
            className="flex-1 bg-gradient-to-r from-orange-500 to-red-500 text-white font-medium py-3 px-4 rounded-lg hover:from-orange-600 hover:to-red-600 transition-all duration-300 shadow-md"
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
          >
            View Menu
          </motion.button>
          
          <motion.button
            onClick={() => onFavoriteToggle(restaurant.id)}
            className={`p-3 rounded-lg border transition-colors shadow-md backdrop-blur-sm ${
              isFavorite 
                ? 'bg-red-500 text-white border-red-500' 
                : 'bg-black/20 text-white border-white/30 hover:bg-red-500/20 hover:border-red-500'
            }`}
            whileHover={{ scale: 1.1 }}
            whileTap={{ scale: 0.9 }}
          >
            <svg className="w-5 h-5" fill={isFavorite ? "currentColor" : "none"} stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
            </svg>
          </motion.button>
        </motion.div>
      </motion.div>

      {/* Hover Effect - Enhanced Shadow */}
      <motion.div
        className="absolute inset-0 rounded-xl pointer-events-none"
        style={{
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)',
          opacity: 0,
        }}
        whileHover={{
          opacity: 1,
          transition: { duration: 0.3 }
        }}
      />
    </motion.div>
  );
};

export default RestaurantCard;
