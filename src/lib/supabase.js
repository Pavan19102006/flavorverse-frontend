import { createClient } from '@supabase/supabase-js'

// Supabase configuration
// Get credentials from environment variables
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY

// Debug logging for production
console.log('Supabase Config Check:', {
  hasUrl: !!supabaseUrl,
  hasKey: !!supabaseAnonKey,
  url: supabaseUrl,
  nodeEnv: import.meta.env.NODE_ENV
})

// Check if credentials are available
if (!supabaseUrl || !supabaseAnonKey) {
  console.warn('Supabase credentials not found in environment variables! Using mock data instead.')
}

// Create Supabase client
export const supabase = createClient(supabaseUrl, supabaseAnonKey)

// Database table names
export const TABLES = {
  RESTAURANTS: 'restaurants',
  USER_FAVORITES: 'user_favorites',
  REVIEWS: 'reviews',
  ORDERS: 'orders'
}

// Helper functions for database operations
export const dbHelpers = {
  // Restaurants
  async getRestaurants() {
    const { data, error } = await supabase
      .from(TABLES.RESTAURANTS)
      .select('*')
      .order('rating', { ascending: false })
    
    if (error) throw error
    return data
  },

  async addRestaurant(restaurant) {
    const { data, error } = await supabase
      .from(TABLES.RESTAURANTS)
      .insert([restaurant])
      .select()
    
    if (error) throw error
    return data[0]
  },

  // User Favorites
  async getUserFavorites(userId) {
    const { data, error } = await supabase
      .from(TABLES.USER_FAVORITES)
      .select(`
        *,
        restaurants (*)
      `)
      .eq('user_id', userId)
    
    if (error) throw error
    return data
  },

  async addToFavorites(userId, restaurantId) {
    const { data, error } = await supabase
      .from(TABLES.USER_FAVORITES)
      .insert([
        { user_id: userId, restaurant_id: restaurantId }
      ])
      .select()
    
    if (error) throw error
    return data[0]
  },

  async removeFromFavorites(userId, restaurantId) {
    const { error } = await supabase
      .from(TABLES.USER_FAVORITES)
      .delete()
      .eq('user_id', userId)
      .eq('restaurant_id', restaurantId)
    
    if (error) throw error
  },

  // Reviews
  async getRestaurantReviews(restaurantId) {
    const { data, error } = await supabase
      .from(TABLES.REVIEWS)
      .select('*')
      .eq('restaurant_id', restaurantId)
      .order('created_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  async addReview(review) {
    const { data, error } = await supabase
      .from(TABLES.REVIEWS)
      .insert([review])
      .select()
    
    if (error) throw error
    return data[0]
  },

  // Orders
  async getUserOrders(userId) {
    const { data, error } = await supabase
      .from(TABLES.ORDERS)
      .select('*')
      .eq('user_id', userId)
      .order('placed_at', { ascending: false })
    
    if (error) throw error
    return data
  },

  async addOrder(orderData) {
    const { data, error } = await supabase
      .from(TABLES.ORDERS)
      .insert([orderData])
      .select()
    
    if (error) throw error
    return data[0]
  },

  async updateOrderStatus(orderId, status, trackingSteps) {
    const { data, error } = await supabase
      .from(TABLES.ORDERS)
      .update({ 
        status: status,
        tracking_steps: trackingSteps,
        updated_at: new Date().toISOString()
      })
      .eq('id', orderId)
      .select()
    
    if (error) throw error
    return data[0]
  }
}
