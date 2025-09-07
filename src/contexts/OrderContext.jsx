import React, { createContext, useContext, useState, useEffect } from 'react';
import { dbHelpers } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';

const OrderContext = createContext();

export const useOrder = () => {
  const context = useContext(OrderContext);
  if (!context) {
    throw new Error('useOrder must be used within an OrderProvider');
  }
  return context;
};

export const OrderProvider = ({ children }) => {
  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const { user } = useAuth();

  // Load orders from Supabase when user is available
  useEffect(() => {
    const loadUserOrders = async () => {
      if (!user?.id) {
        setOrders([]);
        return;
      }

      setIsLoading(true);
      try {
        const userOrders = await dbHelpers.getUserOrders(user.id);
        setOrders(userOrders || []);
      } catch (error) {
        console.error('Error loading orders:', error);
        // Fallback to localStorage for offline support
        const savedOrders = localStorage.getItem(`userOrders_${user.id}`);
        if (savedOrders) {
          try {
            setOrders(JSON.parse(savedOrders));
          } catch (parseError) {
            console.error('Error parsing saved orders:', parseError);
            setOrders([]);
          }
        }
      } finally {
        setIsLoading(false);
      }
    };

    loadUserOrders();
  }, [user?.id]);

  // Save to localStorage as backup whenever orders change
  useEffect(() => {
    if (user?.id && orders.length > 0) {
      localStorage.setItem(`userOrders_${user.id}`, JSON.stringify(orders));
    }
  }, [orders, user?.id]);

  const addOrder = async (orderData) => {
    console.log('=== OrderContext: addOrder called ===');
    console.log('User ID:', user?.id);
    console.log('Order Data:', orderData);
    
    if (!user?.id) {
      console.error('Cannot add order: User not authenticated');
      return null;
    }

    const newOrder = {
      id: `order_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      user_id: user.id,
      restaurant_id: orderData.restaurantId,
      restaurant_name: orderData.restaurantName,
      items: orderData.items,
      total: orderData.total,
      address: orderData.address,
      payment: orderData.payment,
      status: 'confirmed',
      placed_at: new Date().toISOString(),
      estimated_delivery: new Date(Date.now() + 45 * 60 * 1000).toISOString(), // 45 minutes from now
      tracking_steps: [
        {
          status: 'confirmed',
          timestamp: new Date().toISOString(),
          description: 'Order confirmed by restaurant'
        }
      ],
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };

    console.log('New Order Object:', newOrder);

    try {
      // Save to Supabase
      console.log('Attempting to save to Supabase...');
      const savedOrder = await dbHelpers.addOrder(newOrder);
      console.log('Supabase Save Success:', savedOrder);
      
      // Update local state with the saved order (which includes Supabase-generated ID)
      setOrders(prev => [savedOrder, ...prev]);
      
      return savedOrder;
    } catch (error) {
      console.error('Error saving order to Supabase:', error);
      
      // Fallback: save locally if Supabase fails
      console.log('Falling back to local storage...');
      setOrders(prev => [newOrder, ...prev]);
      return newOrder;
    }
  };

  const updateOrderStatus = async (orderId, newStatus, description = '') => {
    const orderToUpdate = orders.find(order => order.id === orderId);
    if (!orderToUpdate) return;

    const updatedTrackingSteps = [
      ...orderToUpdate.tracking_steps,
      {
        status: newStatus,
        timestamp: new Date().toISOString(),
        description: description || getStatusDescription(newStatus)
      }
    ];

    const updatedOrder = {
      ...orderToUpdate,
      status: newStatus,
      tracking_steps: updatedTrackingSteps,
      updated_at: new Date().toISOString()
    };

    // Update estimated delivery for certain statuses
    if (newStatus === 'preparing') {
      updatedOrder.estimated_delivery = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    } else if (newStatus === 'on_the_way') {
      updatedOrder.estimated_delivery = new Date(Date.now() + 15 * 60 * 1000).toISOString();
    }

    try {
      // Update in Supabase
      await dbHelpers.updateOrderStatus(orderId, newStatus, updatedTrackingSteps);
      
      // Update local state
      setOrders(prev => prev.map(order => 
        order.id === orderId ? updatedOrder : order
      ));
    } catch (error) {
      console.error('Error updating order status in Supabase:', error);
      
      // Fallback: update locally if Supabase fails
      setOrders(prev => prev.map(order => 
        order.id === orderId ? updatedOrder : order
      ));
    }
  };

  const getStatusDescription = (status) => {
    const descriptions = {
      confirmed: 'Order confirmed by restaurant',
      preparing: 'Your food is being prepared',
      on_the_way: 'Order is on the way',
      delivered: 'Order delivered successfully',
      cancelled: 'Order cancelled'
    };
    return descriptions[status] || 'Status updated';
  };

  const getOrdersByStatus = (status) => {
    return orders.filter(order => order.status === status);
  };

  const getActiveOrders = () => {
    return orders.filter(order => 
      !['delivered', 'cancelled'].includes(order.status)
    );
  };

  const getOrderHistory = () => {
    return orders.filter(order => 
      ['delivered', 'cancelled'].includes(order.status)
    );
  };

  const getOrderById = (orderId) => {
    return orders.find(order => order.id === orderId);
  };

  const cancelOrder = (orderId, reason = 'Cancelled by user') => {
    updateOrderStatus(orderId, 'cancelled', reason);
  };

  const reorderItems = (orderId) => {
    const order = getOrderById(orderId);
    if (order) {
      return order.items;
    }
    return [];
  };

  const getTotalOrdersCount = () => {
    return orders.length;
  };

  const getTotalSpent = () => {
    return orders
      .filter(order => order.status === 'delivered')
      .reduce((total, order) => total + order.total, 0);
  };

  const value = {
    orders,
    isLoading,
    addOrder,
    updateOrderStatus,
    getOrdersByStatus,
    getActiveOrders,
    getOrderHistory,
    getOrderById,
    cancelOrder,
    reorderItems,
    getTotalOrdersCount,
    getTotalSpent
  };

  return (
    <OrderContext.Provider value={value}>
      {children}
    </OrderContext.Provider>
  );
};

export default OrderContext;
