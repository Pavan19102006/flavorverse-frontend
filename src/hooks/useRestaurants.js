import { useState, useEffect } from 'react'
import { dbHelpers } from '../lib/supabase'

// Check if we should use mock data (if Supabase credentials are missing)
const shouldUseMockData = !import.meta.env.VITE_SUPABASE_URL || !import.meta.env.VITE_SUPABASE_ANON_KEY

// Sample restaurant data as fallback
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
  },
  {
    id: 3,
    name: "The Rustic Grill",
    imageUrl: "https://images.unsplash.com/photo-1555939594-58d7cb561ad1?w=400&h=200&fit=crop&auto=format&q=80",
    cuisineTypes: ["American", "BBQ", "Steakhouse"],
    rating: 4.3
  },
  {
    id: 4,
    name: "Spice Garden Indian",
    imageUrl: "https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=400&h=200&fit=crop&auto=format&q=80",
    cuisineTypes: ["Indian", "Vegetarian", "Spicy"],
    rating: 4.6
  },
  {
    id: 5,
    name: "Le Petit Bistro",
    imageUrl: "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=400&h=200&fit=crop&auto=format&q=80",
    cuisineTypes: ["French", "European", "Wine Bar"],
    rating: 4.8
  },
  {
    id: 6,
    name: "Dragon Palace",
    imageUrl: "https://images.unsplash.com/photo-1526318896980-cf78c088247c?w=400&h=200&fit=crop&auto=format&q=80",
    cuisineTypes: ["Chinese", "Asian", "Dim Sum"],
    rating: 4.4
  }
];

export const useRestaurants = () => {
  const [restaurants, setRestaurants] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchRestaurants = async () => {
    setLoading(true)
    setError(null)
    
    try {
      // Always use sample data for now to avoid connection issues
      console.log('Using sample restaurant data')
      setRestaurants(sampleRestaurants)
    } catch (error) {
      console.warn('Error loading restaurants:', error.message)
      setRestaurants(sampleRestaurants)
      setError(null)
    } finally {
      setLoading(false)
    }
  }

  const addRestaurant = async (restaurant) => {
    try {
      const newRestaurant = await dbHelpers.addRestaurant(restaurant)
      setRestaurants(prev => [newRestaurant, ...prev])
      return { data: newRestaurant, error: null }
    } catch (error) {
      setError(error.message)
      return { data: null, error: error.message }
    }
  }

  useEffect(() => {
    fetchRestaurants()
  }, [])

  return {
    restaurants,
    loading,
    error,
    fetchRestaurants,
    addRestaurant,
    refetch: fetchRestaurants
  }
}

export const useFavorites = (userId) => {
  const [favorites, setFavorites] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState(null)

  const fetchFavorites = async () => {
    if (!userId) return
    
    setLoading(true)
    setError(null)
    
    try {
      // Always use mock data from localStorage for now
      const savedFavorites = localStorage.getItem('mockFavorites')
      if (savedFavorites) {
        setFavorites(JSON.parse(savedFavorites))
      }
    } catch (error) {
      setError(error.message)
      console.error('Error fetching favorites:', error)
    } finally {
      setLoading(false)
    }
  }

  const addToFavorites = async (restaurantId) => {
    if (!userId) return { error: 'User not authenticated' }
    
    try {
      // Use localStorage for mock favorites
      const newFavorite = { restaurant_id: restaurantId, user_id: userId }
      const updatedFavorites = [...favorites, newFavorite]
      setFavorites(updatedFavorites)
      localStorage.setItem('mockFavorites', JSON.stringify(updatedFavorites))
      return { error: null }
    } catch (error) {
      setError(error.message)
      return { error: error.message }
    }
  }

  const removeFromFavorites = async (restaurantId) => {
    if (!userId) return { error: 'User not authenticated' }
    
    try {
      // Use localStorage for mock favorites
      const updatedFavorites = favorites.filter(fav => fav.restaurant_id !== restaurantId)
      setFavorites(updatedFavorites)
      localStorage.setItem('mockFavorites', JSON.stringify(updatedFavorites))
      return { error: null }
    } catch (error) {
      setError(error.message)
      return { error: error.message }
    }
  }

  const isFavorite = (restaurantId) => {
    return favorites.some(fav => fav.restaurant_id === restaurantId)
  }

  useEffect(() => {
    fetchFavorites()
  }, [userId])

  return {
    favorites,
    loading,
    error,
    addToFavorites,
    removeFromFavorites,
    isFavorite,
    refetch: fetchFavorites
  }
}
