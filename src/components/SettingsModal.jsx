import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useToast } from '../contexts/ToastContext';

const SettingsModal = ({ isOpen, onClose, user, onLogout }) => {
  const { showSuccess, showError } = useToast();
  
  // Settings state
  const [settings, setSettings] = useState({
    notifications: {
      orderUpdates: true,
      promotions: true,
      newRestaurants: false,
      emailNotifications: true,
      pushNotifications: true
    },
    privacy: {
      shareLocation: true,
      shareOrderHistory: false,
      personalizedAds: true
    },
    preferences: {
      defaultDeliveryTime: 'asap',
      preferredCuisine: 'all',
      dietaryRestrictions: [],
      language: 'english',
      currency: 'usd'
    },
    appearance: {
      theme: 'system', // auto, light, dark
      compactView: false,
      animations: true
    }
  });

  // Load settings from localStorage on mount
  useEffect(() => {
    const savedSettings = localStorage.getItem('userSettings');
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings);
        setSettings(prev => ({ ...prev, ...parsed }));
      } catch (error) {
        console.error('Error loading settings:', error);
      }
    }
  }, []);

  // Save settings to localStorage
  const saveSettings = () => {
    try {
      localStorage.setItem('userSettings', JSON.stringify(settings));
      showSuccess('Settings saved successfully!');
    } catch (error) {
      console.error('Error saving settings:', error);
      showError('Failed to save settings');
    }
  };

  // Prevent body scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const updateSetting = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  const toggleArraySetting = (category, key, value) => {
    setSettings(prev => {
      const currentArray = prev[category][key] || [];
      const isSelected = currentArray.includes(value);
      const newArray = isSelected 
        ? currentArray.filter(item => item !== value)
        : [...currentArray, value];
      
      return {
        ...prev,
        [category]: {
          ...prev[category],
          [key]: newArray
        }
      };
    });
  };

  const handleDeleteAccount = async () => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete your account? This action cannot be undone.'
    );
    
    if (confirmDelete) {
      try {
        // In a real app, you'd call an API to delete the account
        if (onLogout) {
          await onLogout();
        }
        showSuccess('Account deletion initiated. You have been logged out.');
        onClose();
      } catch (error) {
        showError('Failed to delete account. Please try again.');
      }
    }
  };

  const ToggleSwitch = ({ checked, onChange, label, description }) => (
    <div className="flex items-center justify-between py-3">
      <div className="flex-1">
        <label className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
          {label}
        </label>
        {description && (
          <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
            {description}
          </p>
        )}
      </div>
      <button
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
          checked ? 'bg-orange-500' : 'bg-gray-300'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
            checked ? 'translate-x-6' : 'translate-x-1'
          }`}
        />
      </button>
    </div>
  );

  const SelectField = ({ value, onChange, options, label, description }) => (
    <div className="py-3">
      <label className="text-sm font-medium block mb-2" style={{ color: 'var(--text-primary)' }}>
        {label}
      </label>
      {description && (
        <p className="text-xs mb-2" style={{ color: 'var(--text-secondary)' }}>
          {description}
        </p>
      )}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-orange-500"
        style={{
          backgroundColor: 'var(--bg-primary)',
          borderColor: 'var(--border-color)',
          color: 'var(--text-primary)'
        }}
      >
        {options.map(option => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );

  const CheckboxGroup = ({ values, onChange, options, label, description }) => (
    <div className="py-3">
      <label className="text-sm font-medium block mb-2" style={{ color: 'var(--text-primary)' }}>
        {label}
      </label>
      {description && (
        <p className="text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
          {description}
        </p>
      )}
      <div className="space-y-2">
        {options.map(option => (
          <label key={option.value} className="flex items-center">
            <input
              type="checkbox"
              checked={values.includes(option.value)}
              onChange={() => onChange(option.value)}
              className="mr-2 text-orange-500 focus:ring-orange-500"
            />
            <span className="text-sm" style={{ color: 'var(--text-primary)' }}>
              {option.label}
            </span>
          </label>
        ))}
      </div>
    </div>
  );

  const SettingsSection = ({ title, children }) => (
    <div className="mb-6">
      <h3 
        className="text-lg font-semibold mb-4 pb-2 border-b"
        style={{ 
          color: 'var(--text-primary)',
          borderBottomColor: 'var(--border-color)'
        }}
      >
        {title}
      </h3>
      {children}
    </div>
  );

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        className="fixed inset-0 z-50 flex items-center justify-center p-4"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {/* Backdrop */}
        <motion.div
          className="absolute inset-0 bg-black bg-opacity-50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
        />

        {/* Modal */}
        <motion.div
          className="relative w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl"
          style={{ backgroundColor: 'var(--card-bg)' }}
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.9, opacity: 0 }}
          transition={{ type: "spring", duration: 0.5 }}
        >
          {/* Header */}
          <div 
            className="sticky top-0 z-10 flex items-center justify-between p-6 border-b"
            style={{ 
              backgroundColor: 'var(--card-bg)',
              borderBottomColor: 'var(--border-color)'
            }}
          >
            <h2 
              className="text-2xl font-bold"
              style={{ color: 'var(--text-primary)' }}
            >
              Settings
            </h2>
            <div className="flex items-center space-x-3">
              <button
                onClick={saveSettings}
                className="px-4 py-2 bg-orange-500 text-white rounded-lg hover:bg-orange-600 transition-colors text-sm font-medium"
              >
                Save Changes
              </button>
              <button
                onClick={onClose}
                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                style={{ color: 'var(--text-secondary)' }}
              >
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Notifications Settings */}
            <SettingsSection title="Notifications">
              <ToggleSwitch
                checked={settings.notifications.orderUpdates}
                onChange={(value) => updateSetting('notifications', 'orderUpdates', value)}
                label="Order Updates"
                description="Receive notifications about your order status"
              />
              <ToggleSwitch
                checked={settings.notifications.promotions}
                onChange={(value) => updateSetting('notifications', 'promotions', value)}
                label="Promotions & Offers"
                description="Get notified about special deals and discounts"
              />
              <ToggleSwitch
                checked={settings.notifications.newRestaurants}
                onChange={(value) => updateSetting('notifications', 'newRestaurants', value)}
                label="New Restaurants"
                description="Be the first to know when new restaurants join"
              />
              <ToggleSwitch
                checked={settings.notifications.emailNotifications}
                onChange={(value) => updateSetting('notifications', 'emailNotifications', value)}
                label="Email Notifications"
                description="Receive notifications via email"
              />
              <ToggleSwitch
                checked={settings.notifications.pushNotifications}
                onChange={(value) => updateSetting('notifications', 'pushNotifications', value)}
                label="Push Notifications"
                description="Receive push notifications on your device"
              />
            </SettingsSection>

            {/* Privacy Settings */}
            <SettingsSection title="Privacy">
              <ToggleSwitch
                checked={settings.privacy.shareLocation}
                onChange={(value) => updateSetting('privacy', 'shareLocation', value)}
                label="Share Location"
                description="Allow location sharing for better delivery service"
              />
              <ToggleSwitch
                checked={settings.privacy.shareOrderHistory}
                onChange={(value) => updateSetting('privacy', 'shareOrderHistory', value)}
                label="Share Order History"
                description="Share anonymized order data to improve recommendations"
              />
              <ToggleSwitch
                checked={settings.privacy.personalizedAds}
                onChange={(value) => updateSetting('privacy', 'personalizedAds', value)}
                label="Personalized Ads"
                description="Show ads based on your preferences"
              />
            </SettingsSection>

            {/* Preferences */}
            <SettingsSection title="Preferences">
              <SelectField
                value={settings.preferences.defaultDeliveryTime}
                onChange={(value) => updateSetting('preferences', 'defaultDeliveryTime', value)}
                label="Default Delivery Time"
                description="Your preferred delivery timing"
                options={[
                  { value: 'asap', label: 'As Soon As Possible' },
                  { value: '30min', label: 'Within 30 minutes' },
                  { value: '1hour', label: 'Within 1 hour' },
                  { value: '2hours', label: 'Within 2 hours' }
                ]}
              />
              
              <SelectField
                value={settings.preferences.preferredCuisine}
                onChange={(value) => updateSetting('preferences', 'preferredCuisine', value)}
                label="Preferred Cuisine"
                description="Show more restaurants of this type"
                options={[
                  { value: 'all', label: 'All Cuisines' },
                  { value: 'italian', label: 'Italian' },
                  { value: 'chinese', label: 'Chinese' },
                  { value: 'indian', label: 'Indian' },
                  { value: 'mexican', label: 'Mexican' },
                  { value: 'american', label: 'American' },
                  { value: 'japanese', label: 'Japanese' }
                ]}
              />

              <CheckboxGroup
                values={settings.preferences.dietaryRestrictions}
                onChange={(value) => toggleArraySetting('preferences', 'dietaryRestrictions', value)}
                label="Dietary Restrictions"
                description="Filter restaurants based on your dietary needs"
                options={[
                  { value: 'vegetarian', label: 'Vegetarian' },
                  { value: 'vegan', label: 'Vegan' },
                  { value: 'gluten-free', label: 'Gluten-Free' },
                  { value: 'halal', label: 'Halal' },
                  { value: 'kosher', label: 'Kosher' },
                  { value: 'dairy-free', label: 'Dairy-Free' }
                ]}
              />

              <SelectField
                value={settings.preferences.language}
                onChange={(value) => updateSetting('preferences', 'language', value)}
                label="Language"
                options={[
                  { value: 'english', label: 'English' },
                  { value: 'spanish', label: 'Español' },
                  { value: 'french', label: 'Français' },
                  { value: 'german', label: 'Deutsch' },
                  { value: 'italian', label: 'Italiano' }
                ]}
              />

              <SelectField
                value={settings.preferences.currency}
                onChange={(value) => updateSetting('preferences', 'currency', value)}
                label="Currency"
                options={[
                  { value: 'usd', label: 'USD ($)' },
                  { value: 'eur', label: 'EUR (€)' },
                  { value: 'gbp', label: 'GBP (£)' },
                  { value: 'cad', label: 'CAD (C$)' },
                  { value: 'aud', label: 'AUD (A$)' }
                ]}
              />
            </SettingsSection>

            {/* Appearance */}
            <SettingsSection title="Appearance">
              <SelectField
                value={settings.appearance.theme}
                onChange={(value) => updateSetting('appearance', 'theme', value)}
                label="Theme"
                description="Choose your preferred color scheme"
                options={[
                  { value: 'system', label: 'System Default' },
                  { value: 'light', label: 'Light Mode' },
                  { value: 'dark', label: 'Dark Mode' }
                ]}
              />
              
              <ToggleSwitch
                checked={settings.appearance.compactView}
                onChange={(value) => updateSetting('appearance', 'compactView', value)}
                label="Compact View"
                description="Show more content in less space"
              />
              
              <ToggleSwitch
                checked={settings.appearance.animations}
                onChange={(value) => updateSetting('appearance', 'animations', value)}
                label="Animations"
                description="Enable smooth animations and transitions"
              />
            </SettingsSection>

            {/* Account Actions */}
            <SettingsSection title="Account">
              <div className="space-y-4">
                <button
                  onClick={() => {
                    // Clear all settings
                    localStorage.removeItem('userSettings');
                    setSettings({
                      notifications: {
                        orderUpdates: true,
                        promotions: true,
                        newRestaurants: false,
                        emailNotifications: true,
                        pushNotifications: true
                      },
                      privacy: {
                        shareLocation: true,
                        shareOrderHistory: false,
                        personalizedAds: true
                      },
                      preferences: {
                        defaultDeliveryTime: 'asap',
                        preferredCuisine: 'all',
                        dietaryRestrictions: [],
                        language: 'english',
                        currency: 'usd'
                      },
                      appearance: {
                        theme: 'system',
                        compactView: false,
                        animations: true
                      }
                    });
                    showSuccess('Settings reset to defaults');
                  }}
                  className="w-full py-2 px-4 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors text-sm"
                >
                  Reset to Defaults
                </button>
                
                <button
                  onClick={handleDeleteAccount}
                  className="w-full py-2 px-4 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors text-sm font-medium"
                >
                  Delete Account
                </button>
              </div>
            </SettingsSection>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default SettingsModal;
