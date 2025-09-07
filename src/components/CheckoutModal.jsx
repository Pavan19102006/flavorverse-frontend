import { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useCart } from '../contexts/CartContext';
import { useToast } from '../contexts/ToastContext';
import { useAuth } from '../hooks/useAuth';
import { useOrder } from '../contexts/OrderContext';

const CheckoutModal = ({ isOpen, onClose }) => {
  const { items, getCartTotal, clearCart } = useCart();
  const { showSuccess, showError } = useToast();
  const { user } = useAuth();
  const { addOrder } = useOrder();
  
  const [currentStep, setCurrentStep] = useState(1);
  const [isLocationLoading, setIsLocationLoading] = useState(false);
  const [formData, setFormData] = useState({
    fullName: '',
    phoneNumber: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    zipCode: '',
    deliveryInstructions: '',
    paymentMethod: 'card',
    cardNumber: '',
    expiryDate: '',
    cvv: '',
    nameOnCard: '',
    upiId: ''
  });

  const handleInputChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  // Function to fetch current location and reverse geocode
  const fetchMyLocation = async () => {
    setIsLocationLoading(true);
    
    try {
      if (!navigator.geolocation) {
        throw new Error('Geolocation is not supported');
      }

      const position = await new Promise((resolve, reject) => {
        navigator.geolocation.getCurrentPosition(resolve, reject, {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 60000
        });
      });

      const { latitude, longitude } = position.coords;
      
      const apiUrl = `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`;
      const response = await fetch(apiUrl, {
        headers: { 'User-Agent': 'FlavorVerse-App/1.0' }
      });

      if (!response.ok) throw new Error('Failed to fetch address');

      const data = await response.json();
      
      if (data && data.address) {
        const addr = data.address;
        const houseNumber = addr.house_number || '';
        const road = addr.road || addr.street || '';
        const addressLine1 = houseNumber && road ? `${houseNumber} ${road}` : road;
        
        setFormData(prev => ({
          ...prev,
          addressLine1: addressLine1,
          addressLine2: addr.suburb || addr.neighbourhood || '',
          city: addr.city || addr.town || addr.village || '',
          state: addr.state || addr.region || '',
          zipCode: addr.postcode || ''
        }));

        showSuccess('Location fetched successfully! Please verify the details.');
      } else {
        throw new Error('Could not determine address');
      }
    } catch (error) {
      let errorMessage = 'Failed to fetch your location. ';
      if (error.code === 1) errorMessage += 'Please allow location access.';
      else if (error.code === 2) errorMessage += 'Location unavailable.';
      else if (error.code === 3) errorMessage += 'Request timed out.';
      else errorMessage += 'Please enter address manually.';
      showError(errorMessage);
    } finally {
      setIsLocationLoading(false);
    }
  };

  const validateStep = (step) => {
    switch (step) {
      case 1:
        return formData.fullName && formData.phoneNumber && formData.addressLine1 && 
               formData.city && formData.state && formData.zipCode;
      case 2:
        if (formData.paymentMethod === 'card') {
          return formData.cardNumber && formData.expiryDate && formData.cvv && formData.nameOnCard;
        } else if (formData.paymentMethod === 'upi') {
          return formData.upiId;
        }
        return true; // COD doesn't need validation
      case 3:
        return true; // Summary step, just review
      default:
        return false;
    }
  };

  const handleNext = () => {
    if (currentStep < 3) {
      setCurrentStep(currentStep + 1);
    } else {
      handlePlaceOrder();
    }
  };

  const handleBack = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handlePlaceOrder = async () => {
    try {
      // Debug logging
      console.log('=== DEBUG: Place Order Attempt ===');
      console.log('User:', user);
      console.log('Cart Items:', items);
      console.log('Cart Total:', getCartTotal());
      
      if (!user?.id) {
        showError('Please sign in to place an order.');
        return;
      }

      if (!items || items.length === 0) {
        showError('Your cart is empty. Please add items before checkout.');
        return;
      }

      // Get restaurant info from the first item (all items should be from same restaurant)
      const firstItem = items[0];
      const restaurantInfo = firstItem ? {
        restaurantId: firstItem.restaurantId,
        restaurantName: firstItem.restaurantName
      } : {};

      console.log('Restaurant Info:', restaurantInfo);

      const orderData = {
        ...restaurantInfo,
        items: items.map(item => ({
          id: item.id,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
          restaurantId: item.restaurantId,
          restaurantName: item.restaurantName
        })),
        total: getCartTotal(),
        address: {
          fullName: formData.fullName,
          phoneNumber: formData.phoneNumber,
          addressLine1: formData.addressLine1,
          addressLine2: formData.addressLine2,
          city: formData.city,
          state: formData.state,
          zipCode: formData.zipCode,
          deliveryInstructions: formData.deliveryInstructions
        },
        payment: {
          method: formData.paymentMethod,
          ...(formData.paymentMethod === 'card' && {
            cardNumber: `****-****-****-${formData.cardNumber.slice(-4)}`,
            nameOnCard: formData.nameOnCard
          }),
          ...(formData.paymentMethod === 'upi' && {
            upiId: formData.upiId
          })
        },
        userId: user?.id || 'guest'
      };

      console.log('Order Data to Submit:', orderData);

      const newOrder = await addOrder(orderData);
      console.log('Order Result:', newOrder);
      
      if (newOrder) {
        clearCart();
        showSuccess(`Order placed successfully! 🎉\nOrder ID: ${newOrder.id}`, 'Order Confirmed');
        onClose();
        
        setCurrentStep(1);
        setFormData({
          fullName: '',
          phoneNumber: '',
          addressLine1: '',
          addressLine2: '',
          city: '',
          state: '',
          zipCode: '',
          deliveryInstructions: '',
          paymentMethod: 'card',
          cardNumber: '',
          expiryDate: '',
          cvv: '',
          nameOnCard: '',
          upiId: ''
        });
      } else {
        showError('Failed to create order. Please try again.');
      }
    } catch (error) {
      console.error('=== DEBUG: Order Error ===', error);
      showError('Failed to place order. Please try again.');
    }
  };

  const getStepTitle = () => {
    switch (currentStep) {
      case 1: return 'Delivery Address';
      case 2: return 'Payment Method';
      case 3: return 'Order Summary';
      default: return '';
    }
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          exit={{ opacity: 0, scale: 0.95 }}
          className="bg-white dark:bg-gray-800 rounded-lg w-full max-w-2xl max-h-[90vh] overflow-hidden"
        >
          <div className="flex items-center justify-between p-6 border-b border-gray-200 dark:border-gray-700">
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">
              {getStepTitle()}
            </h2>
            <button
              onClick={onClose}
              className="text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
            >
              ✕
            </button>
          </div>

          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-4">
              {[1, 2, 3].map((step) => (
                <div key={step} className="flex items-center">
                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-medium ${
                    step === currentStep
                      ? 'bg-orange-500 text-white'
                      : step < currentStep
                      ? 'bg-green-500 text-white'
                      : 'bg-gray-200 text-gray-600 dark:bg-gray-600 dark:text-gray-300'
                  }`}>
                    {step < currentStep ? '✓' : step}
                  </div>
                  {step < 3 && (
                    <div className={`w-12 h-0.5 ml-2 ${
                      step < currentStep ? 'bg-green-500' : 'bg-gray-200 dark:bg-gray-600'
                    }`} />
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-6">
            {currentStep === 1 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <div className="flex items-center justify-between mb-4">
                  <h3 className="font-medium text-gray-900 dark:text-white">Delivery Address</h3>
                  <button
                    onClick={fetchMyLocation}
                    disabled={isLocationLoading}
                    className="flex items-center gap-2 text-sm text-orange-500 hover:text-orange-600 disabled:opacity-50"
                  >
                    {isLocationLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-orange-500 border-t-transparent rounded-full animate-spin" />
                        Fetching...
                      </>
                    ) : (
                      <>
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        Use My Location
                      </>
                    )}
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <input
                    type="text"
                    placeholder="Full Name"
                    value={formData.fullName}
                    onChange={(e) => handleInputChange('fullName', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                  <input
                    type="tel"
                    placeholder="Phone Number"
                    value={formData.phoneNumber}
                    onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>

                <input
                  type="text"
                  placeholder="Address Line 1"
                  value={formData.addressLine1}
                  onChange={(e) => handleInputChange('addressLine1', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
                
                <input
                  type="text"
                  placeholder="Address Line 2 (Optional)"
                  value={formData.addressLine2}
                  onChange={(e) => handleInputChange('addressLine2', e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <input
                    type="text"
                    placeholder="City"
                    value={formData.city}
                    onChange={(e) => handleInputChange('city', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="State"
                    value={formData.state}
                    onChange={(e) => handleInputChange('state', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                  <input
                    type="text"
                    placeholder="ZIP Code"
                    value={formData.zipCode}
                    onChange={(e) => handleInputChange('zipCode', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                  />
                </div>

                <textarea
                  placeholder="Delivery Instructions (Optional)"
                  value={formData.deliveryInstructions}
                  onChange={(e) => handleInputChange('deliveryInstructions', e.target.value)}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                />
              </motion.div>
            )}

            {currentStep === 2 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-4"
              >
                <h3 className="font-medium text-gray-900 dark:text-white mb-4">Payment Method</h3>
                
                <div className="space-y-3">
                  <label className="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="card"
                      checked={formData.paymentMethod === 'card'}
                      onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                      className="text-orange-500"
                    />
                    <div className="ml-3">
                      <div className="font-medium text-gray-900 dark:text-white">Credit/Debit Card</div>
                      <div className="text-sm text-gray-500">Pay with your card</div>
                    </div>
                  </label>

                  <label className="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="upi"
                      checked={formData.paymentMethod === 'upi'}
                      onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                      className="text-orange-500"
                    />
                    <div className="ml-3">
                      <div className="font-medium text-gray-900 dark:text-white">UPI</div>
                      <div className="text-sm text-gray-500">Pay using UPI</div>
                    </div>
                  </label>

                  <label className="flex items-center p-4 border border-gray-300 rounded-lg cursor-pointer hover:bg-gray-50 dark:border-gray-600 dark:hover:bg-gray-700">
                    <input
                      type="radio"
                      name="paymentMethod"
                      value="cod"
                      checked={formData.paymentMethod === 'cod'}
                      onChange={(e) => handleInputChange('paymentMethod', e.target.value)}
                      className="text-orange-500"
                    />
                    <div className="ml-3">
                      <div className="font-medium text-gray-900 dark:text-white">Cash on Delivery</div>
                      <div className="text-sm text-gray-500">Pay when your order arrives</div>
                    </div>
                  </label>
                </div>

                {formData.paymentMethod === 'card' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="space-y-4 mt-4"
                  >
                    <input
                      type="text"
                      placeholder="Card Number"
                      value={formData.cardNumber}
                      onChange={(e) => handleInputChange('cardNumber', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="MM/YY"
                        value={formData.expiryDate}
                        onChange={(e) => handleInputChange('expiryDate', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      />
                      <input
                        type="text"
                        placeholder="CVV"
                        value={formData.cvv}
                        onChange={(e) => handleInputChange('cvv', e.target.value)}
                        className="px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                      />
                    </div>
                    <input
                      type="text"
                      placeholder="Name on Card"
                      value={formData.nameOnCard}
                      onChange={(e) => handleInputChange('nameOnCard', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </motion.div>
                )}

                {formData.paymentMethod === 'upi' && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    className="mt-4"
                  >
                    <input
                      type="text"
                      placeholder="UPI ID (e.g., yourname@paytm)"
                      value={formData.upiId}
                      onChange={(e) => handleInputChange('upiId', e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-orange-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                    />
                  </motion.div>
                )}
              </motion.div>
            )}

            {currentStep === 3 && (
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="space-y-6"
              >
                <h3 className="font-medium text-gray-900 dark:text-white">Order Summary</h3>
                
                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">Items ({items.length})</h4>
                  <div className="space-y-2">
                    {items.map((item) => (
                      <div key={item.id} className="flex justify-between items-center">
                        <span className="text-gray-700 dark:text-gray-300">
                          {item.quantity}x {item.name}
                        </span>
                        <span className="font-medium text-gray-900 dark:text-white">
                          ${(item.price * item.quantity).toFixed(2)}
                        </span>
                      </div>
                    ))}
                    <div className="border-t border-gray-200 dark:border-gray-600 pt-2 mt-2">
                      <div className="flex justify-between items-center font-bold text-lg">
                        <span className="text-gray-900 dark:text-white">Total</span>
                        <span className="text-orange-500">${getCartTotal().toFixed(2)}</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">Delivery Address</h4>
                  <div className="text-gray-700 dark:text-gray-300">
                    <p>{formData.fullName}</p>
                    <p>{formData.phoneNumber}</p>
                    <p>{formData.addressLine1}</p>
                    {formData.addressLine2 && <p>{formData.addressLine2}</p>}
                    <p>{formData.city}, {formData.state} {formData.zipCode}</p>
                    {formData.deliveryInstructions && (
                      <p className="text-sm text-gray-500 mt-2">
                        Instructions: {formData.deliveryInstructions}
                      </p>
                    )}
                  </div>
                </div>

                <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900 dark:text-white mb-3">Payment Method</h4>
                  <div className="text-gray-700 dark:text-gray-300">
                    {formData.paymentMethod === 'card' && (
                      <>
                        <p>Credit/Debit Card</p>
                        {formData.cardNumber && (
                          <p className="text-sm">****-****-****-{formData.cardNumber.slice(-4)}</p>
                        )}
                      </>
                    )}
                    {formData.paymentMethod === 'upi' && (
                      <>
                        <p>UPI Payment</p>
                        <p className="text-sm">{formData.upiId}</p>
                      </>
                    )}
                    {formData.paymentMethod === 'cod' && (
                      <p>Cash on Delivery</p>
                    )}
                  </div>
                </div>
              </motion.div>
            )}
          </div>

          <div className="flex items-center justify-between p-6 border-t border-gray-200 dark:border-gray-700">
            <button
              onClick={handleBack}
              disabled={currentStep === 1}
              className={`px-6 py-2 rounded-lg font-medium ${
                currentStep === 1
                  ? 'bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-gray-600 dark:text-gray-400'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300 dark:bg-gray-600 dark:text-gray-300 dark:hover:bg-gray-500'
              }`}
            >
              ← Back
            </button>
            
            <div className="flex-1" />
            
            <button
              onClick={handleNext}
              disabled={!validateStep(currentStep)}
              className={`px-6 py-2 rounded-lg font-medium ${
                validateStep(currentStep)
                  ? 'bg-orange-500 text-white hover:bg-orange-600'
                  : 'bg-gray-300 text-gray-500 cursor-not-allowed dark:bg-gray-600 dark:text-gray-400'
              }`}
            >
              {currentStep === 3 ? 'Place Order' : 'Continue →'}
            </button>
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
};

export default CheckoutModal;