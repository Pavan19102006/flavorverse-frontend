import { motion } from 'framer-motion';
import { useOrder } from '../contexts/OrderContext';

const OrdersIcon = ({ onClick }) => {
  const { getActiveOrders } = useOrder();
  const activeOrders = getActiveOrders();
  const activeOrdersCount = activeOrders.length;

  return (
    <motion.button
      onClick={onClick}
      className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-orange-500 transition-colors"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
      title="My Orders"
    >
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
      </svg>
      
      {activeOrdersCount > 0 && (
        <motion.span
          className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 15 }}
        >
          {activeOrdersCount}
        </motion.span>
      )}
    </motion.button>
  );
};

export default OrdersIcon;
