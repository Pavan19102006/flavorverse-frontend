// Utility functions for handling restaurant images

// Generate a reliable placeholder image with the restaurant name
export const generatePlaceholderImage = (restaurantName, width = 400, height = 200) => {
  const encodedName = encodeURIComponent(restaurantName);
  return `https://placehold.co/${width}x${height}/e5e7eb/374151?text=${encodedName}`;
};

// Generate a food-themed placeholder based on cuisine type
export const generateCuisineImage = (cuisineType, width = 400, height = 200) => {
  const cuisineEmojis = {
    'Italian': '🍝',
    'Japanese': '🍣',
    'Chinese': '🥢',
    'Indian': '🍛',
    'French': '🥐',
    'American': '🍔',
    'Mexican': '🌮',
    'Thai': '🌶️',
    'Greek': '🫒',
    'Mediterranean': '🫒',
    'BBQ': '🔥',
    'Steakhouse': '🥩',
    'Sushi': '🍣',
    'Pizza': '🍕',
    'default': '🍽️'
  };
  
  const emoji = cuisineEmojis[cuisineType] || cuisineEmojis.default;
  const text = `${emoji}+${encodeURIComponent(cuisineType)}`;
  
  return `https://placehold.co/${width}x${height}/f3f4f6/6b7280?text=${text}`;
};

// List of reliable food images from different sources
export const fallbackImages = [
  'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=400&h=200&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1579871494447-9811cf80d66c?w=400&h=200&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=200&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=200&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=200&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=400&h=200&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=400&h=200&fit=crop&auto=format&q=80',
  'https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=400&h=200&fit=crop&auto=format&q=80'
];

// Get a fallback image based on restaurant index
export const getFallbackImage = (index = 0) => {
  return fallbackImages[index % fallbackImages.length];
};

// Test if an image URL is accessible
export const testImageUrl = (url) => {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(true);
    img.onerror = () => resolve(false);
    img.src = url;
    
    // Timeout after 5 seconds
    setTimeout(() => resolve(false), 5000);
  });
};

// Get the best available image URL with fallbacks
export const getBestImageUrl = async (primaryUrl, restaurantId, restaurantName, cuisineType) => {
  // Test primary URL first
  if (primaryUrl && await testImageUrl(primaryUrl)) {
    return primaryUrl;
  }
  
  // Try cuisine-based fallback
  const cuisineUrl = generateCuisineImage(cuisineType);
  if (await testImageUrl(cuisineUrl)) {
    return cuisineUrl;
  }
  
  // Try restaurant-specific fallback
  const fallbackUrl = getFallbackImage(restaurantId);
  if (await testImageUrl(fallbackUrl)) {
    return fallbackUrl;
  }
  
  // Final fallback
  return generatePlaceholderImage(restaurantName);
};
