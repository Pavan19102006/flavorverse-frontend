import { motion } from 'framer-motion';
import { useCart } from '../contexts/CartContext';

const CartIcon = ({ onClick }) => {
  const { getCartItemsCount } = useCart();
  const itemCount = getCartItemsCount();

  return (
    <motion.button
      onClick={onClick}
      className="relative p-2 text-gray-600 dark:text-gray-300 hover:text-orange-500 transition-colors"
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.95 }}
    >
      <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 11V7a4 4 0 00-8 0v4M5 9h14l-1 12H6L5 9z" />
      </svg>
      
      {itemCount > 0 && (
        <motion.span
          className="absolute -top-1 -right-1 bg-orange-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center"
          initial={{ scale: 0 }}
          animate={{ scale: 1 }}
          transition={{ type: "spring", stiffness: 500, damping: 15 }}
        >
          {itemCount}
        </motion.span>
      )}
    </motion.button>
  );
};

export default CartIcon;
