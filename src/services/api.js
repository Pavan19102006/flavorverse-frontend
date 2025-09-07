// API service for FlavorVerse Backend
// This service can be used to interact with the backend API when needed

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://flavorverse-backend-1ygk.onrender.com/api';

class ApiService {
  constructor() {
    this.baseURL = API_BASE_URL;
  }

  async request(endpoint, options = {}) {
    const url = `${this.baseURL}${endpoint}`;
    const token = localStorage.getItem('auth_token');
    
    const config = {
      headers: {
        'Content-Type': 'application/json',
        ...(token && { Authorization: `Bearer ${token}` }),
        ...options.headers,
      },
      ...options,
    };

    try {
      const response = await fetch(url, config);
      
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      
      return await response.json();
    } catch (error) {
      console.error(`API request failed: ${endpoint}`, error);
      throw error;
    }
  }

  // Health check
  async healthCheck() {
    return this.request('/health');
  }

  // Authentication
  async register(userData) {
    return this.request('/auth/register', {
      method: 'POST',
      body: JSON.stringify(userData),
    });
  }

  async login(credentials) {
    return this.request('/auth/login', {
      method: 'POST',
      body: JSON.stringify(credentials),
    });
  }

  // Orders
  async getOrders() {
    return this.request('/orders');
  }

  async createOrder(orderData) {
    return this.request('/orders', {
      method: 'POST',
      body: JSON.stringify(orderData),
    });
  }

  async updateOrderStatus(orderId, status) {
    return this.request(`/orders/${orderId}`, {
      method: 'PUT',
      body: JSON.stringify({ status }),
    });
  }

  // Restaurants
  async getRestaurants() {
    return this.request('/restaurants');
  }

  async searchRestaurants(cuisine) {
    return this.request(`/restaurants/search?cuisine=${encodeURIComponent(cuisine)}`);
  }

  async getRestaurant(id) {
    return this.request(`/restaurants/${id}`);
  }
}

export const apiService = new ApiService();

// Test function to check if backend is available
export const testBackendConnection = async () => {
  try {
    const health = await apiService.healthCheck();
    console.log('✅ Backend connection successful:', health);
    return true;
  } catch (error) {
    console.log('❌ Backend connection failed:', error.message);
    return false;
  }
};

export default apiService;
