import { motion } from 'framer-motion';
import { useState } from 'react';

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
      className="bg-white rounded-xl shadow-md overflow-hidden"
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

const RestaurantCard = ({ restaurant, isLoading = false }) => {
  const [imageLoaded, setImageLoaded] = useState(false);

  // Show skeleton while loading
  if (isLoading || !restaurant) {
    return <SkeletonCard />;
  }

  const {
    imageUrl = "https://via.placeholder.com/400x200?text=Restaurant+Image",
    name = "Restaurant Name",
    cuisineTypes = [],
    rating = 0
  } = restaurant;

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
      className="bg-white rounded-xl shadow-md overflow-hidden cursor-pointer group"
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
          src={imageUrl}
          alt={name}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          variants={imageVariants}
          onLoad={() => setImageLoaded(true)}
          style={{
            filter: imageLoaded ? 'none' : 'blur(5px)',
            transition: 'filter 0.3s ease-out'
          }}
        />
        
        {/* Gradient overlay for better text readability if needed */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
        
        {/* Rating badge overlay */}
        <motion.div
          className="absolute top-3 right-3 bg-white/90 backdrop-blur-sm rounded-full px-2 py-1 shadow-lg"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ delay: 0.3, duration: 0.3 }}
        >
          <div className="flex items-center gap-1">
            <span className="text-yellow-400 text-sm">★</span>
            <span className="text-sm font-semibold text-gray-800">
              {rating.toFixed(1)}
            </span>
          </div>
        </motion.div>
      </div>

      {/* Card Content */}
      <motion.div className="p-6" variants={contentVariants}>
        {/* Restaurant Name */}
        <motion.h3
          className="text-xl font-bold text-gray-900 mb-2 line-clamp-1"
          variants={contentVariants}
        >
          {name}
        </motion.h3>

        {/* Cuisine Types */}
        <motion.div
          className="flex flex-wrap gap-2 mb-3"
          variants={contentVariants}
        >
          {cuisineTypes.slice(0, 3).map((cuisine, index) => (
            <motion.span
              key={index}
              className="px-3 py-1 bg-gray-100 text-gray-700 text-sm rounded-full font-medium"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
            >
              {cuisine}
            </motion.span>
          ))}
          {cuisineTypes.length > 3 && (
            <span className="px-3 py-1 bg-gray-100 text-gray-500 text-sm rounded-full font-medium">
              +{cuisineTypes.length - 3} more
            </span>
          )}
        </motion.div>

        {/* Rating Display */}
        <motion.div
          className="flex items-center gap-2"
          variants={contentVariants}
        >
          <div className="flex items-center">
            {renderStars(rating)}
          </div>
          <span className="text-gray-600 text-sm font-medium">
            ({rating.toFixed(1)})
          </span>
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
