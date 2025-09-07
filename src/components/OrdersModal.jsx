import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useOrder } from '../contexts/OrderContext';

const OrdersModal = ({ isOpen, onClose, userId }) => {
  const { orders, isLoading: ordersLoading } = useOrder();
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('active'); // 'active' or 'history'

  // Filter orders based on active tab
  const filteredOrders = activeTab === 'active' 
    ? orders.filter(order => ['pending', 'confirmed', 'preparing', 'on_the_way'].includes(order.status))
    : orders.filter(order => ['delivered', 'cancelled'].includes(order.status));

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

  // Sample orders data (in a real app, this would come from your database)
  const sampleOrders = [
    {
      id: 1,
      restaurantName: "Bella Vista Italian",
      items: [
        { name: "Margherita Pizza", quantity: 1, price: 18.99 },
        { name: "Tiramisu", quantity: 1, price: 8.99 }
      ],
      total: 27.98,
      status: "delivered",
      orderDate: "2024-01-15T10:30:00Z"
    },
    {
      id: 2,
      restaurantName: "Sakura Sushi Bar",
      items: [
        { name: "Salmon Roll", quantity: 2, price: 12.99 },
        { name: "Chirashi Bowl", quantity: 1, price: 24.99 }
      ],
      total: 50.97,
      status: "preparing",
      orderDate: "2024-01-16T12:15:00Z"
    }
  ];

  useEffect(() => {
    if (isOpen && userId) {
      // Orders are already available from context, no need to fetch
      setLoading(false);
    }
  }, [isOpen, userId]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered':
        return 'text-green-600 bg-green-100';
      case 'preparing':
        return 'text-yellow-600 bg-yellow-100';
      case 'confirmed':
        return 'text-blue-600 bg-blue-100';
      case 'on_the_way':
        return 'text-purple-600 bg-purple-100';
      case 'pending':
        return 'text-orange-600 bg-orange-100';
      case 'cancelled':
        return 'text-red-600 bg-red-100';
      default:
        return 'text-gray-600 bg-gray-100';
    }
  };

  const getStatusText = (status) => {
    switch (status) {
      case 'pending':
        return 'Order Placed';
      case 'confirmed':
        return 'Confirmed';
      case 'preparing':
        return 'Preparing';
      case 'on_the_way':
        return 'On the Way';
      case 'delivered':
        return 'Delivered';
      case 'cancelled':
        return 'Cancelled';
      default:
        return status;
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
      >
      <motion.div
        className="bg-white dark:bg-gray-800 rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-hidden"
        initial={{ y: "100vh", opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        exit={{ y: "100vh", opacity: 0 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
            My Orders
          </h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 transition-colors"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={() => setActiveTab('active')}
            className={`flex-1 py-3 px-4 text-center font-medium transition-colors ${
              activeTab === 'active'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
          >
            Active Orders ({orders.filter(order => ['pending', 'confirmed', 'preparing', 'on_the_way'].includes(order.status)).length})
          </button>
          <button
            onClick={() => setActiveTab('history')}
            className={`flex-1 py-3 px-4 text-center font-medium transition-colors ${
              activeTab === 'history'
                ? 'text-blue-600 border-b-2 border-blue-600 bg-blue-50 dark:bg-blue-900/20'
                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200'
            }`}
          >
            Order History ({orders.filter(order => ['delivered', 'cancelled'].includes(order.status)).length})
          </button>
        </div>
        {/* Orders List */}
        <div className="flex-1 overflow-y-auto p-6">
          {ordersLoading || loading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto"></div>
              <p className="text-gray-500 dark:text-gray-400 mt-4">Loading orders...</p>
            </div>
          ) : filteredOrders.length === 0 ? (
            <div className="text-center py-8">
              <svg className="w-16 h-16 mx-auto text-gray-400 mb-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" />
              </svg>
              <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                {activeTab === 'active' ? 'No active orders' : 'No order history'}
              </h3>
              <p className="text-gray-500 dark:text-gray-400 mb-4">
                {activeTab === 'active' 
                  ? 'You don\'t have any active orders at the moment.' 
                  : 'You haven\'t placed any orders yet.'
                }
              </p>
              <p className="text-sm text-gray-400 dark:text-gray-500">
                Total orders in system: {orders.length}
              </p>
              {activeTab === 'history' && orders.length === 0 && (
                <button
                  onClick={onClose}
                  className="mt-4 bg-orange-500 text-white px-4 py-2 rounded-lg hover:bg-orange-600 transition-colors"
                >
                  Start Shopping
                </button>
              )}
            </div>
          ) : (
            <div className="space-y-6">
              {filteredOrders.map((order, index) => (
                <motion.div
                  key={order.id}
                  className="bg-gray-50 dark:bg-gray-700 rounded-lg p-6"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.1 }}
                >
                  {/* Order Header */}
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {order.restaurant_name || order.restaurantName || 'Restaurant Order'}
                      </h3>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Order #{order.id}
                      </p>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        Placed on {formatDate(order.placed_at || order.placedAt || order.created_at)}
                      </p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                      {getStatusText(order.status)}
                    </span>
                  </div>

                  {/* Order Items */}
                  <div className="space-y-2 mb-4">
                    {order.items.map((item, itemIndex) => (
                      <div key={itemIndex} className="flex justify-between items-center">
                        <span className="text-gray-700 dark:text-gray-300">
                          {item.quantity}x {item.name}
                        </span>
                        <span className="text-gray-900 dark:text-white font-medium">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Delivery Address */}
                  <div className="mb-4 p-3 bg-white dark:bg-gray-600 rounded border">
                    <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">Delivery Address:</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {order.address.fullName} • {order.address.phoneNumber}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {order.address.addressLine1}
                      {order.address.addressLine2 && `, ${order.address.addressLine2}`}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {order.address.city}, {order.address.state} {order.address.zipCode}
                    </p>
                  </div>

                  {/* Payment Method */}
                  <div className="mb-4 p-3 bg-white dark:bg-gray-600 rounded border">
                    <p className="text-sm font-medium text-gray-900 dark:text-white mb-1">Payment Method:</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {order.payment?.method === 'card' && `Card ending in ${order.payment.cardNumber?.slice(-4) || '****'}`}
                      {order.payment?.method === 'upi' && `UPI: ${order.payment.upiId || 'UPI Payment'}`}
                      {order.payment?.method === 'cod' && 'Cash on Delivery'}
                      {!order.payment?.method && 'Payment Method'}
                    </p>
                  </div>

                  {/* Order Total */}
                  <div className="flex justify-between items-center pt-4 border-t border-gray-200 dark:border-gray-600">
                    <span className="text-lg font-semibold text-gray-900 dark:text-white">
                      Total
                    </span>
                    <span className="text-lg font-bold text-orange-500">
                      ${order.total.toFixed(2)}
                    </span>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </motion.div>
    </motion.div>
    </AnimatePresence>
  );
};

export default OrdersModal;
